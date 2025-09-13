"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Howl, Howler } from "howler"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  RotateCcw,
  Settings,
  Headphones,
  ChevronUp,
  ChevronDown,
  Download,
  Mic,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { api } from "@/lib/api"

interface AudioNarrationControlsProps {
  audioData?: {
    segments: Array<{
      text: string
      audioUrl: string
      startTime: number
      endTime: number
    }>
    totalDuration: number
  }
  onTextHighlight?: (segmentIndex: number) => void
}

export default function AudioNarrationControls({ 
  audioData, 
  onTextHighlight 
}: AudioNarrationControlsProps = {}) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState([75])
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(audioData?.totalDuration || 180)
  const [playbackSpeed, setPlaybackSpeed] = useState(1)
  const [isExpanded, setIsExpanded] = useState(false)
  const [currentSegment, setCurrentSegment] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [audioInitialized, setAudioInitialized] = useState(false)
  const [visualizerData, setVisualizerData] = useState<number[]>([])
  const [useBrowserSpeech, setUseBrowserSpeech] = useState(false)
  
  const soundRef = useRef<Howl | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animationRef = useRef<number>(0)
  const audioRef = useRef<HTMLAudioElement>(null)
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  // Mock audio segments with real audio URLs
  const audioSegments = audioData?.segments || [
    { 
      text: "Welcome to the fascinating world of photosynthesis, where plants transform sunlight into life-sustaining energy.",
      audioUrl: "/audio/intro-photosynthesis.mp3",
      startTime: 0,
      endTime: 45
    },
    { 
      text: "Deep within every leaf, chlorophyll molecules act as nature's solar panels, capturing precious photons of light.",
      audioUrl: "/audio/sunlight-absorption.mp3",
      startTime: 45,
      endTime: 105
    },
    { 
      text: "Through an intricate dance of chemistry, water and carbon dioxide are transformed into glucose and oxygen.",
      audioUrl: "/audio/chemical-conversion.mp3",
      startTime: 105,
      endTime: 180
    },
  ]

  // Initialize Web Audio API and Howler
  useEffect(() => {
    const initializeAudio = async () => {
      try {
        // Set global volume
        Howler.volume(volume[0] / 100)
        
        // Initialize AudioContext for visualization
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
          analyserRef.current = audioContextRef.current.createAnalyser()
          analyserRef.current.fftSize = 256
        }
        
        setAudioInitialized(true)
      } catch (error) {
        console.error('Audio initialization failed:', error)
      }
    }
    
    initializeAudio()
    
    return () => {
      if (soundRef.current) {
        soundRef.current.unload()
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      // Stop any ongoing speech synthesis
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        speechSynthesis.cancel()
      }
    }
  }, [])

  // Audio visualizer
  const startVisualizer = useCallback(() => {
    if (!analyserRef.current || !audioContextRef.current) return
    
    const bufferLength = analyserRef.current.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)
    
    const updateVisualizer = () => {
      if (analyserRef.current && isPlaying) {
        analyserRef.current.getByteFrequencyData(dataArray)
        
        // Convert to normalized array for visualization
        const normalizedData = Array.from(dataArray, val => val / 255)
        setVisualizerData(normalizedData.slice(0, 20)) // Use first 20 frequency bins
        
        animationRef.current = requestAnimationFrame(updateVisualizer)
      }
    }
    updateVisualizer()
  }, [isPlaying])
  
  const stopVisualizer = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }
    setVisualizerData([])
  }, [])

  // Update current time and handle text highlighting
  useEffect(() => {
    if (!isPlaying || !soundRef.current) return
    
    const interval = setInterval(() => {
      if (soundRef.current) {
        const seek = soundRef.current.seek()
        const currentTimeWithOffset = audioSegments[currentSegment]?.startTime + seek
        setCurrentTime(currentTimeWithOffset)
        
        // Trigger text highlighting
        if (onTextHighlight) {
          onTextHighlight(currentSegment)
        }
      }
    }, 100)
    
    return () => clearInterval(interval)
  }, [isPlaying, currentSegment, onTextHighlight, audioSegments])
  
  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2]
  
  // Load and play audio segment
  const loadAudioSegment = useCallback((segmentIndex: number) => {
    if (soundRef.current) {
      soundRef.current.unload()
    }
    
    const segment = audioSegments[segmentIndex]
    if (!segment) return
    
    setIsLoading(true)
    
    soundRef.current = new Howl({
      src: [segment.audioUrl],
      volume: (volume[0] / 100) * (isMuted ? 0 : 1),
      rate: playbackSpeed,
      onload: () => {
        setIsLoading(false)
        setDuration(soundRef.current?.duration() || 0)
      },
      onplay: () => {
        setIsPlaying(true)
        startVisualizer()
      },
      onpause: () => {
        setIsPlaying(false)
        stopVisualizer()
      },
      onstop: () => {
        setIsPlaying(false)
        setCurrentTime(0)
        stopVisualizer()
      },
      onend: () => {
        // Auto-play next segment
        if (segmentIndex < audioSegments.length - 1) {
          setCurrentSegment(segmentIndex + 1)
          loadAudioSegment(segmentIndex + 1)
          setTimeout(() => soundRef.current?.play(), 100)
        } else {
          setIsPlaying(false)
          stopVisualizer()
        }
      },
      onloaderror: (id: number, error: any) => {
        console.error('Audio loading error:', error)
        setIsLoading(false)
        setIsPlaying(false)
        
        // Try to use browser speech synthesis as fallback
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          console.log('Falling back to browser speech synthesis')
          handleBrowserSpeechFallback(segment.text)
        }
      },
      onplayerror: (id: number, error: any) => {
        console.error('Audio playback error:', error)
        setIsLoading(false)
        setIsPlaying(false)
        
        // Try to use browser speech synthesis as fallback
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          console.log('Falling back to browser speech synthesis')
          handleBrowserSpeechFallback(segment.text)
        }
      }
    })
  }, [volume, isMuted, playbackSpeed, audioSegments])

  // Browser speech synthesis fallback
  const handleBrowserSpeechFallback = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      console.error('Speech synthesis not available')
      return
    }
    
    // Stop any existing speech
    speechSynthesis.cancel()
    
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = playbackSpeed * 0.8
    utterance.pitch = 1
    utterance.volume = isMuted ? 0 : volume[0] / 100
    
    utterance.onstart = () => {
      setIsPlaying(true)
      setUseBrowserSpeech(true)
    }
    
    utterance.onend = () => {
      setIsPlaying(false)
      setUseBrowserSpeech(false)
      
      // Auto-play next segment if available
      if (currentSegment < audioSegments.length - 1) {
        setTimeout(() => {
          setCurrentSegment(currentSegment + 1)
          const nextSegment = audioSegments[currentSegment + 1]
          if (nextSegment) {
            handleBrowserSpeechFallback(nextSegment.text)
          }
        }, 500)
      }
    }
    
    utterance.onerror = (error) => {
      console.error('Speech synthesis error:', error)
      setIsPlaying(false)
      setUseBrowserSpeech(false)
    }
    
    speechUtteranceRef.current = utterance
    speechSynthesis.speak(utterance)
  }, [playbackSpeed, isMuted, volume, currentSegment, audioSegments])

  const togglePlayback = () => {
    // If using browser speech synthesis
    if (useBrowserSpeech) {
      if (isPlaying) {
        speechSynthesis.pause()
        setIsPlaying(false)
      } else {
        speechSynthesis.resume()
        setIsPlaying(true)
      }
      return
    }
    
    // Standard Howler audio playback
    if (!soundRef.current) {
      // Try loading audio first, with fallback to browser speech
      const segment = audioSegments[currentSegment]
      if (segment) {
        // Test if audio URL is accessible
        fetch(segment.audioUrl, { method: 'HEAD' })
          .then(response => {
            if (response.ok) {
              loadAudioSegment(currentSegment)
            } else {
              // Fallback to browser speech
              handleBrowserSpeechFallback(segment.text)
            }
          })
          .catch(() => {
            // Fallback to browser speech
            handleBrowserSpeechFallback(segment.text)
          })
      }
      return
    }
    
    if (isPlaying) {
      soundRef.current.pause()
    } else {
      soundRef.current.play()
    }
  }

  const toggleMute = () => {
    const newMutedState = !isMuted
    setIsMuted(newMutedState)
    
    if (soundRef.current) {
      soundRef.current.volume(newMutedState ? 0 : volume[0] / 100)
    }
    Howler.mute(newMutedState)
  }

  const handleSeek = (value: number[]) => {
    const newTime = value[0]
    setCurrentTime(newTime)
    
    // Find which segment this time belongs to
    let targetSegment = 0
    for (let i = 0; i < audioSegments.length; i++) {
      if (newTime >= audioSegments[i].startTime && newTime <= audioSegments[i].endTime) {
        targetSegment = i
        break
      }
    }
    
    if (targetSegment !== currentSegment) {
      setCurrentSegment(targetSegment)
      loadAudioSegment(targetSegment)
    }
    
    if (soundRef.current) {
      const segmentTime = newTime - audioSegments[targetSegment].startTime
      soundRef.current.seek(Math.max(0, segmentTime))
    }
  }

  const handleVolumeChange = (value: number[]) => {
    setVolume(value)
    const newVolume = value[0] / 100
    
    if (value[0] === 0) {
      setIsMuted(true)
    } else if (isMuted) {
      setIsMuted(false)
    }
    
    if (soundRef.current) {
      soundRef.current.volume(isMuted ? 0 : newVolume)
    }
    Howler.volume(newVolume)
  }

  const skipBackward = () => {
    if (soundRef.current) {
      const currentSeek = soundRef.current.seek()
      const newSeek = Math.max(0, currentSeek - 15)
      soundRef.current.seek(newSeek)
      setCurrentTime(audioSegments[currentSegment]?.startTime + newSeek)
    }
  }

  const skipForward = () => {
    if (soundRef.current) {
      const currentSeek = soundRef.current.seek()
      const segmentDuration = soundRef.current.duration()
      const newSeek = Math.min(segmentDuration, currentSeek + 15)
      soundRef.current.seek(newSeek)
      setCurrentTime(audioSegments[currentSegment]?.startTime + newSeek)
    }
  }

  const restart = () => {
    if (soundRef.current) {
      soundRef.current.seek(0)
      soundRef.current.play()
      setCurrentTime(audioSegments[currentSegment]?.startTime || 0)
    }
  }
  
  // Change playback speed
  const changePlaybackSpeed = (speed: number) => {
    setPlaybackSpeed(speed)
    if (soundRef.current) {
      soundRef.current.rate(speed)
    }
  }
  
  // Download current audio segment
  const downloadCurrentSegment = () => {
    const segment = audioSegments[currentSegment]
    if (segment) {
      const link = document.createElement('a')
      link.href = segment.audioUrl
      link.download = `audio-segment-${currentSegment + 1}.mp3`
      link.click()
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const totalDuration = audioSegments[audioSegments.length - 1]?.endTime || duration;

  return (
    <Card className="bg-card/95 backdrop-blur-sm border shadow-lg">
      <CardContent className="p-4">
        {/* Expand/Collapse Button */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent/10 rounded-lg">
              <Headphones className="h-4 w-4 text-accent" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">Audio Narration</h4>
              <p className="text-xs text-muted-foreground">
                {audioSegments[currentSegment]?.text?.slice(0, 60)}...
              </p>
            </div>
          </div>

          <Button variant="ghost" size="icon" onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </Button>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2 mb-4">
          <Slider 
            value={[currentTime]} 
            max={totalDuration} 
            step={1} 
            onValueChange={handleSeek} 
            className="w-full" 
            disabled={isLoading}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{formatTime(currentTime)}</span>
            <div className="flex items-center gap-2">
              {isLoading && <span className="animate-pulse">Loading...</span>}
              <span>{formatTime(totalDuration)}</span>
            </div>
          </div>
        </div>

        {/* Main Controls */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <Button variant="ghost" size="icon" onClick={skipBackward}>
            <SkipBack className="h-4 w-4" />
          </Button>

          <Button variant="ghost" size="icon" onClick={restart}>
            <RotateCcw className="h-4 w-4" />
          </Button>

          <Button size="icon" onClick={togglePlayback} className="w-12 h-12" disabled={isLoading}>
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5" />
            )}
          </Button>

          <Button variant="ghost" size="icon" onClick={skipForward}>
            <SkipForward className="h-4 w-4" />
          </Button>

          <Button variant="ghost" size="icon" onClick={toggleMute}>
            {isMuted || volume[0] === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Button>
          
          <Button variant="ghost" size="icon" onClick={downloadCurrentSegment}>
            <Download className="h-4 w-4" />
          </Button>
        </div>

        {/* Expanded Controls */}
        {isExpanded && (
          <div className="space-y-4 pt-4 border-t">
            {/* Volume Control */}
            <div className="flex items-center gap-3">
              <Volume2 className="h-4 w-4 text-muted-foreground" />
              <Slider value={volume} max={100} step={1} onValueChange={handleVolumeChange} className="flex-1" />
              <span className="text-xs text-muted-foreground w-8">{volume[0]}%</span>
            </div>

            {/* Playback Speed */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Playback Speed</span>
              <div className="flex gap-1">
                {speedOptions.map((speed) => (
                  <Button
                    key={speed}
                    variant={playbackSpeed === speed ? "default" : "ghost"}
                    size="sm"
                    className="h-8 px-2 text-xs"
                    onClick={() => changePlaybackSpeed(speed)}
                  >
                    {speed}x
                  </Button>
                ))}
              </div>
            </div>

            {/* Audio Segments */}
            <div className="space-y-2">
              <span className="text-sm font-medium">Audio Segments</span>
              <div className="space-y-1">
                {audioSegments.map((segment, index) => (
                  <div
                    key={index}
                    className={cn(
                      "flex items-center justify-between p-2 rounded-lg text-sm cursor-pointer transition-colors",
                      index === currentSegment
                        ? "bg-accent/10 text-accent"
                        : "hover:bg-muted/50 text-muted-foreground",
                    )}
                    onClick={() => {
                      setCurrentSegment(index)
                      loadAudioSegment(index)
                      if (isPlaying) {
                        setTimeout(() => soundRef.current?.play(), 100)
                      }
                    }}
                  >
                    <span className="flex-1 truncate">{segment.text.slice(0, 40)}...</span>
                    <Badge variant="secondary" className="text-xs">
                      {formatTime(segment.endTime - segment.startTime)}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Settings */}
            <div className="flex items-center justify-between pt-2 border-t">
              <span className="text-sm font-medium">Audio Settings</span>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={downloadCurrentSegment}>
                  <Download className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Status Indicators */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t">
          <div className="flex items-center gap-2">
            <div
              className={cn("w-2 h-2 rounded-full", isPlaying ? "bg-chart-2 animate-pulse" : "bg-muted-foreground")}
            />
            <span className="text-xs text-muted-foreground">
              {isLoading ? "Loading..." : isPlaying ? "Playing" : "Paused"}
            </span>
            {audioInitialized && (
              <Badge variant="outline" className="text-xs">
                <Mic className="h-3 w-3 mr-1" />
                Web Audio
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {playbackSpeed}x
            </Badge>
            {!isMuted && volume[0] > 0 && (
              <Badge variant="secondary" className="text-xs">
                {volume[0]}%
              </Badge>
            )}
          </div>
        </div>
      </CardContent>

      {/* Hidden Audio Element - keeping for fallback */}
      <audio ref={audioRef} preload="metadata" style={{ display: 'none' }}>
        <source src="/placeholder-audio.mp3" type="audio/mpeg" />
        Your browser does not support the audio element.
      </audio>
    </Card>
  )
}
