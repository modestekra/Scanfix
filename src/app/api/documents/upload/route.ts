import { NextRequest, NextResponse } from "next/server"
import { writeFile } from "fs/promises"
import { join } from "path"
import { db } from "@/lib/db"
import { v4 as uuidv4 } from "uuid"
import { createWorker } from "tesseract.js"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth/config"
import ZAI from "z-ai-web-dev-sdk"

export async function POST(request: NextRequest) {
  try {
    // ================================================================
    // SECTION 1: AUTHENTICATION AND AUTHORIZATION
    // ================================================================
    // Verify that the user is authenticated before allowing file uploads
    // This ensures that only logged-in users can upload documents
    // ================================================================
    
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // ================================================================
    // SECTION 2: FILE UPLOAD AND VALIDATION
    // ================================================================
    // Handle the file upload process:
    // 1. Extract file from form data
    // 2. Validate file type (images and PDFs only)
    // 3. Generate unique filename
    // 4. Save file to disk
    // 5. Create database records
    // ================================================================
    
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      )
    }

    // Validate file type - only accept images and PDFs
    const allowedTypes = [
      "image/jpeg",
      "image/jpg", 
      "image/png",
      "image/gif",
      "image/webp",
      "application/pdf"
    ]

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "File type not supported" },
        { status: 400 }
      )
    }

    // Generate unique filename to prevent conflicts
    const fileExtension = file.name.split(".").pop()
    const filename = `${uuidv4()}.${fileExtension}`
    
    // Set up file storage path
    const uploadsDir = join(process.cwd(), "uploads")
    const filePath = join(uploadsDir, filename)
    
    // Convert file to buffer for storage
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Ensure uploads directory exists
    const { mkdir } = await import("fs/promises")
    try {
      await mkdir(uploadsDir, { recursive: true })
    } catch (error) {
      // Directory already exists - ignore error
    }

    // Write file to disk
    await writeFile(filePath, buffer)

    // Create document record in database
    const document = await db.document.create({
      data: {
        filename,
        originalName: file.name,
        filePath: `/uploads/${filename}`,
        fileSize: file.size,
        mimeType: file.type,
      }
    })

    // Get or create user and link document to user
    let user = await db.user.findFirst({
      where: { email: session.user.email }
    })

    if (!user) {
      // Create user if doesn't exist (for new users)
      user = await db.user.create({
        data: {
          email: session.user.email!,
          name: session.user.name || session.user.email!
        }
      })
    }

    // Create link between user and document
    await db.userDocument.create({
      data: {
        userId: user.id,
        documentId: document.id
      }
    })

    // ================================================================
  // SECTION 3: OCR TEXT EXTRACTION
  // ================================================================
  // This section performs Optical Character Recognition (OCR) on uploaded
  // documents to extract text content for AI analysis.
  //
  // For image files (JPEG, PNG, etc.), we use Tesseract.js for OCR
  // For PDF files, we currently use a placeholder (would need PDF library)
  //
  // The OCR process is wrapped in a try-catch block to ensure the upload
  // process continues even if text extraction fails.
  // ================================================================
  
  let extractedText = ""
  let ocrConfidence = 0

  try {
    if (file.type.startsWith("image/")) {
      // Use Tesseract.js for image OCR
      const worker = await createWorker()
      
      // Load English language by default
      await worker.loadLanguage('eng')
      await worker.initialize('eng')
      
      // Recognize text from image buffer
      const { data: { text, confidence } } = await worker.recognize(buffer)
      
      extractedText = text
      ocrConfidence = confidence
      
      await worker.terminate()
    } else if (file.type === "application/pdf") {
      // For PDF files, we'll use a placeholder for now
      // In a real implementation, you'd use a PDF text extraction library
      // such as pdf-parse, pdfjs-dist, or similar
      extractedText = "PDF text extraction would be implemented here"
      ocrConfidence = 0.8
    }

    // Save OCR text to database for future reference
    if (extractedText) {
      await db.oCRText.create({
        data: {
          documentId: document.id,
          extractedText: extractedText,
          confidence: ocrConfidence
        }
      })
    }
  } catch (ocrError) {
    // OCR processing failed, but we continue the upload process
    // The document will still be available, just without extracted text
    console.error("OCR processing error:", ocrError)
    // Continue even if OCR fails
  }

    // ================================================================
    // SECTION 4: AI DOCUMENT ANALYSIS AND CLASSIFICATION
    // ================================================================
    // This section uses the Z-AI SDK to perform intelligent document analysis
    // including automatic title generation, description creation, and classification
    // into document types and categories.
    //
    // The AI analysis is performed in three main steps:
    // 1. Title and Description Generation
    // 2. Document Type Classification
    // 3. Category Assignment
    //
    // All AI operations are wrapped in try-catch blocks to ensure the upload
    // process continues even if AI analysis fails.
    // ================================================================
    
    let documentType = null
    let categories = []
    let aiTitle = null
    let aiDescription = null

    try {
      if (extractedText) {
        // Initialize Z-AI SDK for document analysis
        // This SDK provides access to advanced AI models for text analysis
        const zai = await ZAI.create()

        // ================================================================
        // STEP 1: TITLE AND DESCRIPTION GENERATION
        // ================================================================
        // Generate a concise title and brief description for the document
        // using AI analysis of the extracted text content.
        //
        // The title is limited to 60 characters for optimal display
        // The description is limited to 150 characters for brevity
        // ================================================================
        
        const titleDescriptionPrompt = `
          Analyze the following text extracted from a document and generate:
          1. A concise, descriptive title (max 60 characters)
          2. A brief description summarizing the content (max 150 characters)

          Text content: "${extractedText.substring(0, 1000)}"

          Respond in this format exactly:
          TITLE: [generated title]
          DESCRIPTION: [generated description]
        `

        const titleDescriptionResult = await zai.chat.completions.create({
          messages: [
            {
              role: "user",
              content: titleDescriptionPrompt
            }
          ],
          max_tokens: 200,
          temperature: 0.3  // Lower temperature for more consistent results
        })

        const titleDescriptionText = titleDescriptionResult.choices[0]?.message?.content || ""
        const titleMatch = titleDescriptionText.match(/TITLE:\s*(.+)/)
        const descriptionMatch = titleDescriptionText.match(/DESCRIPTION:\s*(.+)/)

        if (titleMatch) {
          aiTitle = titleMatch[1].trim()
        }
        if (descriptionMatch) {
          aiDescription = descriptionMatch[1].trim()
        }

        // ================================================================
        // STEP 2: DOCUMENT TYPE CLASSIFICATION
        // ================================================================
        // Classify the document into one of 8 predefined types:
        // - invoice: Contains invoice numbers, amounts due, payment terms
        // - contract: Contains legal terms, signatures, parties involved
        // - receipt: Contains proof of purchase, transaction details
        // - id_card: Contains personal identification, ID numbers
        // - letter: Contains correspondence, personal communication
        // - form: Contains structured fields, checkboxes, form data
        // - report: Contains analysis, data, findings, summaries
        // - other: Doesn't fit into any of the above categories
        //
        // The AI returns both the category and a confidence score (0-1)
        // ================================================================
        
        const classificationPrompt = `
          Analyze the following text extracted from a document and classify it into one of these categories:
          - invoice: Contains invoice numbers, amounts due, payment terms, billing information
          - contract: Contains legal terms, signatures, parties involved, obligations
          - receipt: Contains proof of purchase, transaction details, payment confirmation
          - id_card: Contains personal identification, name, address, ID numbers
          - letter: Contains correspondence, greetings, personal communication
          - form: Contains structured fields, checkboxes, form data
          - report: Contains analysis, data, findings, summaries
          - other: Doesn't fit into any of the above categories

          Text content: "${extractedText.substring(0, 1000)}"

          Respond with only the category name and a confidence score between 0 and 1, in this format:
          category:confidence
        `

        const classificationResult = await zai.chat.completions.create({
          messages: [
            {
              role: "user",
              content: classificationPrompt
            }
          ],
          max_tokens: 50,
          temperature: 0.1  // Very low temperature for precise classification
        })

        const classificationText = classificationResult.choices[0]?.message?.content || ""
        const [category, confidenceStr] = classificationText.split(":")
        const confidence = parseFloat(confidenceStr) || 0.5

        if (category && confidence > 0.3) {
          // Save document type to database if confidence is above threshold
          documentType = await db.documentType.create({
            data: {
              documentId: document.id,
              name: category.trim(),
              confidence: Math.min(confidence, 1.0)
            }
          })
        }

        // ================================================================
        // STEP 3: CATEGORY ASSIGNMENT
        // ================================================================
        // Assign the document to broader categories for better organization:
        // - financial: Contains money, payments, invoices, receipts
        // - legal: Contains contracts, agreements, legal terms
        // - personal: Contains personal information, letters, private data
        // - business: Contains business documents, reports, company info
        // - official: Contains official documents, certificates, government forms
        //
        // A document can belong to multiple categories (max 3)
        // Each category gets a unique color for visual identification
        // ================================================================
        
        const categorizationPrompt = `
          Based on the following document text, assign it to the most appropriate categories from this list:
          - financial: Contains money, payments, invoices, receipts, financial data
          - legal: Contains contracts, agreements, legal terms, regulations
          - personal: Contains personal information, letters, private correspondence
          - business: Contains business documents, reports, company information
          - official: Contains official documents, certificates, government forms

          Text content: "${extractedText.substring(0, 1000)}"

          Respond with only the category names separated by commas, that are relevant (max 3 categories).
        `

        const categorizationResult = await zai.chat.completions.create({
          messages: [
            {
              role: "user",
              content: categorizationPrompt
            }
          ],
          max_tokens: 100,
          temperature: 0.2  // Low temperature for consistent categorization
        })

        const categoryNames = (categorizationResult.choices[0]?.message?.content || "")
          .split(",")
          .map(name => name.trim())
          .filter(name => name.length > 0)

        // Create or get categories and link them to the document
        for (const categoryName of categoryNames.slice(0, 3)) {
          let category = await db.documentCategory.findFirst({
            where: { name: categoryName }
          })

          if (!category) {
            // Create new category if it doesn't exist
            category = await db.documentCategory.create({
              data: {
                name: categoryName,
                description: `AI-generated category for ${categoryName} documents`,
                color: getRandomColor()  // Assign a random color for visual distinction
              }
            })
          }

          // Link category to document through junction table
          await db.documentCategoryLink.create({
            data: {
              documentId: document.id,
              categoryId: category.id
            }
          })

          categories.push({
            name: category.name,
            color: category.color
          })
        }
      }
    } catch (aiError) {
      // AI analysis failed, but we continue the upload process
      // The document will still be available, just without AI-generated metadata
      console.error("AI classification error:", aiError)
      // Continue even if AI classification fails
    }

    // ================================================================
    // SECTION 5: RESPONSE PREPARATION
    // ================================================================
    // Prepare and return the success response with all document information
    // including AI-generated metadata (title, description, type, categories)
    // ================================================================
    
    return NextResponse.json({
      success: true,
      document: {
        id: document.id,
        filename: document.filename,
        originalName: document.originalName,
        fileSize: document.fileSize,
        mimeType: document.mimeType,
        uploadedAt: document.uploadedAt,
        aiTitle: aiTitle,                    // AI-generated title
        aiDescription: aiDescription,        // AI-generated description
        documentType: documentType ? {      // AI-classified document type
          name: documentType.name,
          confidence: documentType.confidence
        } : null,
        categories: categories               // AI-assigned categories with colors
      }
    })

  } catch (error) {
    // ================================================================
    // ERROR HANDLING
    // ================================================================
    // Handle any unexpected errors during the upload process
    // This is a catch-all for any unhandled exceptions
    // ================================================================
    
    console.error("Upload error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// ================================================================
// HELPER FUNCTION: RANDOM COLOR GENERATOR
// ================================================================
// Generates a random color from a predefined palette for document categories
// This helps visually distinguish different categories in the UI
// ================================================================

function getRandomColor() {
  const colors = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"]
  return colors[Math.floor(Math.random() * colors.length)]
}