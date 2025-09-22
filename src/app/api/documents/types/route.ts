import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const documentTypes = await db.documentType.findMany({
      include: {
        _count: {
          select: {
            document: true
          }
        }
      },
      orderBy: {
        name: "asc"
      }
    })

    return NextResponse.json({
      success: true,
      documentTypes: documentTypes.map(type => ({
        id: type.id,
        name: type.name,
        description: type.description,
        confidence: type.confidence,
        documentCount: type._count.document
      }))
    })

  } catch (error) {
    console.error("Get document types error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}