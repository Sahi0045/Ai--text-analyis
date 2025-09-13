import { NextRequest, NextResponse } from 'next/server'
import { generateAudioNarration, generateBrowserSpeech, generateRealtimeAudio } from '@/lib/ai/audio-generator'

export async function POST(request: NextRequest) {
  try {
    const { text, segments, mode = 'segments' } = await request.json()

    if (!text && !segments) {
      return NextResponse.json(
        { error: 'Text or segments are required' },
        { status: 400 }
      )
    }

    let result
    
    switch (mode) {
      case 'segments':
        // Generate audio for multiple segments
        const textSegments = segments || [text]
        result = await generateAudioNarration(textSegments)
        break
        
      case 'browser':
        // Use browser speech synthesis (client-side only)
        result = await generateBrowserSpeech(text)
        break
        
      case 'realtime':
        // Real-time audio generation
        result = await generateRealtimeAudio(text)
        break
        
      default:
        return NextResponse.json(
          { error: 'Invalid mode. Use: segments, browser, or realtime' },
          { status: 400 }
        )
    }

    return NextResponse.json({
      success: result.success,
      audioUrl: result.audioUrl,
      duration: result.duration,
      segments: result.segments,
      error: result.error,
      mode,
      timestamp: new Date().toISOString(),
    })

  } catch (error) {
    console.error('Audio generation API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}