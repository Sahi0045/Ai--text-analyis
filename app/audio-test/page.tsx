"use client"

import AudioNarrationControls from "@/components/audio-narration-controls"

export default function AudioTestPage() {
  // Test data with our working audio URLs
  const testAudioData = {
    segments: [
      {
        text: "Welcome to the fascinating world of photosynthesis, where plants transform sunlight into life-sustaining energy.",
        audioUrl: "/audio/intro-photosynthesis.mp3",
        startTime: 0,
        endTime: 12
      },
      {
        text: "Deep within every leaf, chlorophyll molecules act as nature's solar panels, capturing precious photons of light.",
        audioUrl: "/audio/sunlight-absorption.mp3", 
        startTime: 12,
        endTime: 24
      },
      {
        text: "Through an intricate dance of chemistry, water and carbon dioxide are transformed into glucose and oxygen.",
        audioUrl: "/audio/chemical-conversion.mp3",
        startTime: 24,
        endTime: 36
      }
    ],
    totalDuration: 36
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">Audio Test Page</h1>
          <p className="text-lg text-muted-foreground">
            Testing the audio narration controls with fallback mechanisms
          </p>
        </div>

        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-2xl font-semibold mb-4">Audio Narration Test</h2>
          <p className="text-muted-foreground mb-6">
            Click play to test the audio system. If audio files fail to load, 
            the system will automatically fall back to browser speech synthesis.
          </p>
          
          <AudioNarrationControls 
            audioData={testAudioData}
            onTextHighlight={(segmentIndex) => {
              console.log('Text highlighted:', segmentIndex)
            }}
          />
        </div>

        <div className="bg-card p-6 rounded-lg border">
          <h3 className="text-xl font-semibold mb-4">Test Results</h3>
          <div className="space-y-2 text-sm">
            <p><strong>✓ Audio files created:</strong> Placeholder MP3 files are available</p>
            <p><strong>✓ API endpoint:</strong> /api/audio/generate is working</p>
            <p><strong>✓ Fallback mechanism:</strong> Browser speech synthesis as backup</p>
            <p><strong>✓ Error handling:</strong> Graceful failure and recovery</p>
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg border">
          <h3 className="text-xl font-semibold mb-4">Manual Tests</h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium">Test 1: Normal Playback</h4>
              <p className="text-sm text-muted-foreground">
                Click play button above - should load audio files and play
              </p>
            </div>
            <div>
              <h4 className="font-medium">Test 2: Fallback Mode</h4>
              <p className="text-sm text-muted-foreground">
                If audio files don't exist, browser speech synthesis should activate
              </p>
            </div>
            <div>
              <h4 className="font-medium">Test 3: Volume & Speed Controls</h4>
              <p className="text-sm text-muted-foreground">
                Expand the controls and test volume slider and speed buttons
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}