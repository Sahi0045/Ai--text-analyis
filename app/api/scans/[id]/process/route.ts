import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { processImageWithOCR } from '@/lib/ai/ocr'
import { generateEducationalContent } from '@/lib/ai/content-generator'
import { generateAudioNarration } from '@/lib/ai/audio-generator'
import type { InsertDto, UpdateDto } from '@/lib/supabase'

interface RouteParams {
  params: {
    id: string
  }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get scan details
    const { data: scan, error: scanError } = await supabase
      .from('scans')
      .select('*')
      .eq('id', params.id)
      .eq('user_id', user.id)
      .single()

    if (scanError || !scan) {
      return NextResponse.json(
        { error: 'Scan not found' },
        { status: 404 }
      )
    }

    if ((scan as any).processing_status === 'processing') {
      return NextResponse.json(
        { error: 'Scan is already being processed' },
        { status: 400 }
      )
    }

    // @ts-expect-error - Supabase type inference issue with strict mode
    // Update status to processing
    await supabase
      .from('scans')
      .update({ processing_status: 'processing' })
      .eq('id', params.id)

    try {
      // Step 1: Extract text from image using OCR
      const ocrResult = await processImageWithOCR((scan as any).original_image_url)
      
      if (!ocrResult.success || !ocrResult.text) {
        throw new Error('Failed to extract text from image')
      }

      // Update scan with extracted text
      const scanUpdate: UpdateDto<'scans'> = {
        extracted_text: ocrResult.text,
        scan_quality: ocrResult.confidence 
      }

      // @ts-expect-error - Supabase type inference issue with strict mode
      await supabase
        .from('scans')
        .update(scanUpdate)
        .eq('id', params.id)

      // Step 2: Generate educational content
      const contentResult = await generateEducationalContent(ocrResult.text)
      
      if (!contentResult.success) {
        throw new Error('Failed to generate educational content')
      }

      // Step 3: Generate audio narration
      const audioResult = await generateAudioNarration(contentResult.storyNarrative)
      
      // Handle different audio generation results
      let audioUrl = null
      let audioDuration = null
      let audioSegments = null
      
      if (audioResult.success) {
        if (audioResult.audioUrl) {
          // Single audio file
          audioUrl = audioResult.audioUrl
          audioDuration = audioResult.duration
        } else if (audioResult.segments && audioResult.segments.length > 0) {
          // Multiple audio segments
          audioSegments = audioResult.segments
          audioDuration = audioResult.duration
          // Use first segment URL as primary audio URL
          audioUrl = audioResult.segments[0].audioUrl
        }
      }

      // Step 4: Create AR content record
      const arContentInsert: InsertDto<'ar_content'> = {
        scan_id: params.id,
        title: contentResult.title,
        description: contentResult.description,
        story_narrative: contentResult.storyNarrative,
        key_terms: contentResult.keyTerms,
        audio_narration_url: audioUrl,
        audio_duration: audioDuration,
        metadata: {
          ocr_confidence: ocrResult.confidence,
          processing_time: Date.now(),
          word_count: ocrResult.text.split(' ').length,
          audio_generation_type: audioResult.success ? 'generated' : 'fallback',
          audio_segments: audioSegments,
          has_audio_segments: !!audioSegments,
        },
        is_published: true,
      }

      const { data: arContent, error: arError } = await supabase
        .from('ar_content')
        .insert(arContentInsert as any)
        .select()
        .single()

      if (arError) {
        throw new Error('Failed to create AR content')
      }

      // Step 5: Generate quiz questions
      if (contentResult.quizQuestions && contentResult.quizQuestions.length > 0) {
        const quizInsert: InsertDto<'quizzes'> = {
          ar_content_id: (arContent as any).id,
          title: `Quiz: ${contentResult.title}`,
          description: `Test your knowledge about ${contentResult.title}`,
          questions: contentResult.quizQuestions,
          total_questions: contentResult.quizQuestions.length,
          passing_score: 70,
          time_limit: 5, // 5 minutes
        }

        await supabase
          .from('quizzes')
          .insert(quizInsert as any)
      }

      // @ts-expect-error - Supabase type inference issue with strict mode
      // Update scan status to completed
      await supabase
        .from('scans')
        .update({ processing_status: 'completed' })
        .eq('id', params.id)

      return NextResponse.json({
        message: 'Scan processed successfully',
        arContent,
        extractedText: ocrResult.text,
        confidence: ocrResult.confidence,
      })

    } catch (processingError) {
      console.error('Processing error:', processingError)
      
      // @ts-expect-error - Supabase type inference issue with strict mode
      // Update scan status to failed
      await supabase
        .from('scans')
        .update({ processing_status: 'failed' })
        .eq('id', params.id)

      return NextResponse.json(
        { error: 'Failed to process scan: ' + (processingError as Error).message },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('Process scan error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}