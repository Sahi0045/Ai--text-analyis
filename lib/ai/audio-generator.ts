export interface AudioGenerationResult {
  success: boolean
  audioUrl?: string
  duration?: number
  segments?: Array<{
    text: string
    audioUrl: string
    startTime: number
    endTime: number
  }>
  error?: string
}

export async function generateAudioNarration(storySegments: string[]): Promise<AudioGenerationResult> {
  try {
    // Check if ElevenLabs API is available
    if (process.env.ELEVENLABS_API_KEY) {
      return await generateWithElevenLabs(storySegments)
    }
    
    // Fallback to browser Speech Synthesis API (client-side only)
    return generateMockAudioUrls(storySegments)
    
  } catch (error) {
    console.error('Audio generation error:', error)
    return {
      success: false,
      error: (error as Error).message,
    }
  }
}

async function generateWithElevenLabs(storySegments: string[]): Promise<AudioGenerationResult> {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY!
    const voiceId = "21m00Tcm4TlvDq8ikWAM" // Default voice ID
    
    const segments = []
    let currentTime = 0
    
    for (let i = 0; i < storySegments.length; i++) {
      const text = storySegments[i]
      
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': apiKey,
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5,
          },
        }),
      })
      
      if (!response.ok) {
        throw new Error(`ElevenLabs API error: ${response.statusText}`)
      }
      
      const audioBuffer = await response.arrayBuffer()
      
      // Upload audio to Supabase Storage
      const { uploadFile } = await import('@/lib/supabase')
      const fileName = `narration-${Date.now()}-${i}.mp3`
      
      const { error: uploadError } = await uploadFile(
        'audio-narrations',
        fileName,
        Buffer.from(audioBuffer),
        {
          contentType: 'audio/mpeg',
        }
      )
      
      if (uploadError) {
        throw new Error(`Failed to upload audio: ${uploadError.message}`)
      }
      
      // Estimate duration (rough calculation: ~150 words per minute)
      const wordCount = text.split(' ').length
      const estimatedDuration = (wordCount / 150) * 60 // in seconds
      
      const { getPublicUrl } = await import('@/lib/supabase')
      const audioUrl = getPublicUrl('audio-narrations', fileName)
      
      segments.push({
        text,
        audioUrl,
        startTime: currentTime,
        endTime: currentTime + estimatedDuration,
      })
      
      currentTime += estimatedDuration
    }
    
    return {
      success: true,
      segments,
      duration: currentTime,
    }
    
  } catch (error) {
    console.error('ElevenLabs generation error:', error)
    throw error
  }
}

function generateMockAudioUrls(storySegments: string[]): AudioGenerationResult {
  // Generate mock audio URLs for development
  const segments = storySegments.map((text, index) => {
    const wordCount = text.split(' ').length
    const estimatedDuration = (wordCount / 150) * 60 // ~150 words per minute
    const startTime = index * estimatedDuration
    
    return {
      text,
      audioUrl: `/audio/mock-segment-${index + 1}.mp3`,
      startTime,
      endTime: startTime + estimatedDuration,
    }
  })
  
  const totalDuration = segments[segments.length - 1]?.endTime || 0
  
  return {
    success: true,
    segments,
    duration: totalDuration,
  }
}

export async function generateAudioWithGoogleTTS(text: string): Promise<AudioGenerationResult> {
  try {
    if (!process.env.GOOGLE_CLOUD_KEY) {
      throw new Error('Google Cloud TTS not configured')
    }
    
    const { TextToSpeechClient } = await import('@google-cloud/text-to-speech')
    const client = new TextToSpeechClient()
    
    const request = {
      input: { text },
      voice: {
        languageCode: 'en-US',
        ssmlGender: 'NEUTRAL',
      },
      audioConfig: {
        audioEncoding: 'MP3',
      },
    }
    
    const [response] = await client.synthesizeSpeech(request)
    
    // Upload to Supabase Storage
    const { uploadFile, getPublicUrl } = await import('@/lib/supabase')
    const fileName = `tts-${Date.now()}.mp3`
    
    const { error: uploadError } = await uploadFile(
      'audio-narrations',
      fileName,
      response.audioContent,
      {
        contentType: 'audio/mpeg',
      }
    )
    
    if (uploadError) {
      throw new Error(`Failed to upload audio: ${uploadError.message}`)
    }
    
    const audioUrl = getPublicUrl('audio-narrations', fileName)
    
    // Estimate duration
    const wordCount = text.split(' ').length
    const estimatedDuration = (wordCount / 150) * 60
    
    return {
      success: true,
      audioUrl,
      duration: estimatedDuration,
    }
    
  } catch (error) {
    console.error('Google TTS error:', error)
    throw error
  }
}

// Helper function to convert text to speech using browser API (client-side only)
export function generateBrowserSpeech(text: string): Promise<AudioGenerationResult> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve({
        success: false,
        error: 'Speech synthesis not available',
      })
      return
    }
    
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.8
    utterance.pitch = 1
    utterance.volume = 1
    
    // Estimate duration
    const wordCount = text.split(' ').length
    const estimatedDuration = (wordCount / 150) * 60
    
    utterance.onend = () => {
      resolve({
        success: true,
        duration: estimatedDuration,
      })
    }
    
    utterance.onerror = (error) => {
      resolve({
        success: false,
        error: error.error,
      })
    }
    
    speechSynthesis.speak(utterance)
  })
}

// Real-time audio generation function
export async function generateRealtimeAudio(text: string): Promise<AudioGenerationResult> {
  try {
    // For real-time audio, we'll use the browser speech synthesis as fallback
    // In a production environment, this could connect to streaming TTS services
    
    // Check if we have ElevenLabs API for real-time streaming
    if (process.env.ELEVENLABS_API_KEY) {
      // Use the standard generation for now, but this could be enhanced
      // with ElevenLabs streaming API in the future
      return await generateWithElevenLabs([text])
    }
    
    // Fallback to browser speech synthesis
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      return generateBrowserSpeech(text)
    }
    
    // Server-side fallback - generate mock audio URL
    const wordCount = text.split(' ').length
    const estimatedDuration = (wordCount / 150) * 60
    
    return {
      success: true,
      audioUrl: `/audio/realtime-${Date.now()}.mp3`,
      duration: estimatedDuration,
    }
    
  } catch (error) {
    console.error('Real-time audio generation error:', error)
    return {
      success: false,
      error: (error as Error).message,
    }
  }
}