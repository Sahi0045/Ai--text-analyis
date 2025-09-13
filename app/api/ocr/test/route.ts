import { NextRequest, NextResponse } from 'next/server'
import { processImageWithOCR, processImageWithBestOCR } from '@/lib/ai/ocr'

export async function POST(request: NextRequest) {
  try {
    const { imageUrl, useAdvanced = false } = await request.json()

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Image URL is required' },
        { status: 400 }
      )
    }

    console.log('Testing OCR with image:', imageUrl)

    // Test the OCR with the fixed Jimp API
    const result = useAdvanced 
      ? await processImageWithBestOCR(imageUrl)
      : await processImageWithOCR(imageUrl)

    console.log('OCR Result:', result)

    return NextResponse.json({
      success: result.success,
      text: result.text,
      confidence: result.confidence,
      error: result.error,
      processingMethod: useAdvanced ? 'advanced' : 'basic',
      timestamp: new Date().toISOString(),
    })

  } catch (error) {
    console.error('OCR test API error:', error)
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    )
  }
}

// GET endpoint for testing with a sample image
export async function GET() {
  try {
    // Test with a simple image containing text (you can replace this with any public image URL with text)
    const testImageUrl = 'https://via.placeholder.com/800x200/000000/FFFFFF?text=Hello%20World%20Test%20OCR'
    
    const result = await processImageWithOCR(testImageUrl)
    
    return NextResponse.json({
      message: 'OCR test completed',
      testImageUrl,
      result,
      timestamp: new Date().toISOString(),
    })
    
  } catch (error) {
    console.error('OCR GET test error:', error)
    return NextResponse.json(
      { error: 'Test failed: ' + (error as Error).message },
      { status: 500 }
    )
  }
}