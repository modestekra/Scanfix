import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth/config"

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q") || ""
    const category = searchParams.get("category") || ""
    const documentType = searchParams.get("type") || ""
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "12")

    if (!query && !category && !documentType) {
      return NextResponse.json(
        { error: "At least one search parameter is required" },
        { status: 400 }
      )
    }

    const skip = (page - 1) * limit

    // Build where clause for search
    const whereClause: any = {
      userDocuments: {
        user: {
          email: session.user.email
        }
      }
    }

    if (query) {
      whereClause.OR = [
        {
          originalName: {
            contains: query,
            mode: "insensitive" as const
          }
        },
        {
          ocrText: {
            extractedText: {
              contains: query,
              mode: "insensitive" as const
            }
          }
        },
        {
          documentType: {
            name: {
              contains: query,
              mode: "insensitive" as const
            }
          }
        }
      ]
    }

    if (category) {
      whereClause.categoryLinks = {
        some: {
          category: {
            name: {
              contains: category,
              mode: "insensitive" as const
            }
          }
        }
      }
    }

    if (documentType) {
      whereClause.documentType = {
        name: {
          contains: documentType,
          mode: "insensitive" as const
        }
      }
    }

    // Get total count for pagination
    const totalCount = await db.document.count({ where: whereClause })

    // Get documents with related data
    const documents = await db.document.findMany({
      where: whereClause,
      include: {
        ocrText: true,
        documentType: true,
        categoryLinks: {
          include: {
            category: true
          }
        },
        userDocuments: {
          include: {
            user: true
          }
        }
      },
      orderBy: {
        uploadedAt: "desc"
      },
      skip,
      take: limit
    })

    // Format response
    const formattedDocuments = documents.map(doc => ({
      id: doc.id,
      filename: doc.filename,
      originalName: doc.originalName,
      fileSize: doc.fileSize,
      mimeType: doc.mimeType,
      uploadedAt: doc.uploadedAt,
      documentType: doc.documentType ? {
        name: doc.documentType.name,
        confidence: doc.documentType.confidence
      } : null,
      categories: doc.categoryLinks.map(link => ({
        name: link.category.name,
        color: link.category.color
      })),
      ocrText: doc.ocrText ? {
        extractedText: doc.ocrText.extractedText,
        confidence: doc.ocrText.confidence
      } : null
    }))

    return NextResponse.json({
      success: true,
      documents: formattedDocuments,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    })

  } catch (error) {
    console.error("Search error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}