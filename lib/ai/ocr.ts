import { createWorker } from 'tesseract.js'
import { Jimp } from 'jimp'

export interface OCRResult {
  success: boolean
  text: string
  confidence: number
  error?: string
}

export async function processImageWithOCR(imageUrl: string): Promise<OCRResult> {
  try {
    // Download and preprocess image
    const image = await Jimp.read(imageUrl)
    
    // Enhance image for better OCR
    image
      .greyscale()
      .contrast(0.3)
      .normalize()
    
    // Convert to buffer
    const buffer = await image.getBufferAsync(Jimp.MIME_PNG)
    
    // Initialize Tesseract worker
    const worker = await createWorker('eng')
    
    try {
      // Perform OCR
      const { data } = await worker.recognize(buffer)
      
      // Clean up text
      const cleanedText = data.text
        .replace(/\n\s*\n/g, '\n') // Remove empty lines
        .replace(/\s+/g, ' ') // Normalize whitespace
        .trim()
      
      await worker.terminate()
      
      return {
        success: true,
        text: cleanedText,
        confidence: data.confidence / 100, // Convert to 0-1 range
      }
      
    } catch (ocrError) {
      await worker.terminate()
      throw ocrError
    }
    
  } catch (error) {
    console.error('OCR processing error:', error)
    return {
      success: false,
      text: '',
      confidence: 0,
      error: (error as Error).message,
    }
  }
}

export async function processImageWithGoogleVision(imageUrl: string): Promise<OCRResult> {
  try {
    // This would use Google Cloud Vision API
    // You'll need to set up Google Cloud credentials
    const { ImageAnnotatorClient } = await import('@google-cloud/vision')
    const client = new ImageAnnotatorClient()
    
    const [result] = await client.textDetection(imageUrl)
    const detections = result.textAnnotations
    
    if (!detections || detections.length === 0) {
      return {
        success: false,
        text: '',
        confidence: 0,
        error: 'No text detected in image',
      }
    }
    
    const text = detections[0].description || ''
    const confidence = detections[0].confidence || 0.8
    
    return {
      success: true,
      text: text.trim(),
      confidence,
    }
    
  } catch (error) {
    console.error('Google Vision OCR error:', error)
    return {
      success: false,
      text: '',
      confidence: 0,
      error: (error as Error).message,
    }
  }
}

// Helper function to choose OCR method based on image quality
export async function processImageWithBestOCR(imageUrl: string): Promise<OCRResult> {
  // Try Tesseract first (free and offline)
  const tesseractResult = await processImageWithOCR(imageUrl)
  
  // If confidence is low and Google Cloud Vision is available, try it
  if (tesseractResult.confidence < 0.7 && process.env.GOOGLE_CLOUD_KEY) {
    try {
      const visionResult = await processImageWithGoogleVision(imageUrl)
      
      // Return the result with higher confidence
      if (visionResult.success && visionResult.confidence > tesseractResult.confidence) {
        return visionResult
      }
    } catch (error) {
      console.warn('Google Vision fallback failed:', error)
    }
  }
  
  return tesseractResult
}