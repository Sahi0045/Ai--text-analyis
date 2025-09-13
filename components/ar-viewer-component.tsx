"use client"

import type React from "react"
import { useState, useRef, useEffect, useCallback, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  ArrowLeft,
  RotateCcw,
  ZoomIn,
  Info,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  HelpCircle,
  Target,
  Layers,
  Sun,
  Droplets,
  Leaf,
  Sparkles,
  Volume2,
  VolumeX,
  Hand,
  Maximize,
  Settings,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface ARViewerComponentProps {
  onStartQuiz: () => void
  arContent?: any
  onInteraction?: (data: any) => void
  activeModel?: string | null
  realTimeData?: any
  gestureControls?: boolean
}

// Fallback AR Plant Model Component using CSS animations and SVG
function ARPlantModel({ step, onLabelClick }: { step: number; onLabelClick: (labelId: string) => void }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* CSS-based 3D Plant Model */}
      <div 
        className="relative transition-transform duration-1000 ease-in-out"
        style={{
          transform: `rotateY(${step * 45}deg) scale(1.2)`,
        }}
      >
        {/* Plant SVG Model */}
        <svg
          width="200"
          height="300"
          viewBox="0 0 200 300"
          className="filter drop-shadow-lg"
        >
          {/* Stem */}
          <rect
            x="95"
            y="150"
            width="10"
            height="100"
            fill="#2d7d32"
            className="animate-pulse"
          />
          
          {/* Leaves */}
          <ellipse
            cx="70"
            cy="120"
            rx="25"
            ry="15"
            fill="#4caf50"
            transform="rotate(-30 70 120)"
            className={cn(
              "transition-all duration-1000",
              step >= 1 && "animate-bounce"
            )}
          />
          
          <ellipse
            cx="130"
            cy="140"
            rx="20"
            ry="12"
            fill="#66bb6a"
            transform="rotate(30 130 140)"
            className={cn(
              "transition-all duration-1000 delay-200",
              step >= 1 && "animate-bounce"
            )}
          />
          
          {/* Flower */}
          <circle
            cx="100"
            cy="80"
            r="12"
            fill="#ffeb3b"
            className={cn(
              "transition-all duration-1000 delay-400",
              step >= 2 && "animate-pulse"
            )}
          />
          
          {/* Roots (underground) */}
          <path
            d="M90 250 Q85 270 80 290 M100 250 Q95 275 90 300 M110 250 Q115 275 120 300"
            stroke="#8d6e63"
            strokeWidth="3"
            fill="none"
            className="opacity-70"
          />
          
          {/* Photosynthesis particles */}
          {step === 0 && (
            <g className="animate-pulse">
              <circle cx="60" cy="50" r="2" fill="#ffeb3b" className="animate-ping" />
              <circle cx="80" cy="30" r="1.5" fill="#ffc107" className="animate-ping" style={{ animationDelay: '0.5s' }} />
              <circle cx="120" cy="40" r="2" fill="#ff9800" className="animate-ping" style={{ animationDelay: '1s' }} />
              <circle cx="140" cy="60" r="1.5" fill="#ffeb3b" className="animate-ping" style={{ animationDelay: '1.5s' }} />
            </g>
          )}
        </svg>
        
        {/* Interactive Labels */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Sun Label */}
          <div 
            className="absolute top-4 left-8 pointer-events-auto cursor-pointer transform transition-transform hover:scale-110"
            onClick={() => onLabelClick('sun')}
          >
            <div className="w-8 h-8 rounded-full bg-yellow-500/90 flex items-center justify-center shadow-lg">
              <Sun className="h-4 w-4 text-white" />
            </div>
          </div>
          
          {/* Leaf Label */}
          <div 
            className="absolute top-16 right-8 pointer-events-auto cursor-pointer transform transition-transform hover:scale-110"
            onClick={() => onLabelClick('leaf')}
          >
            <div className="w-8 h-8 rounded-full bg-green-500/90 flex items-center justify-center shadow-lg">
              <Leaf className="h-4 w-4 text-white" />
            </div>
          </div>
          
          {/* Roots Label */}
          <div 
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2 pointer-events-auto cursor-pointer transition-transform hover:scale-110"
            onClick={() => onLabelClick('roots')}
          >
            <div className="w-8 h-8 rounded-full bg-blue-500/90 flex items-center justify-center shadow-lg">
              <Droplets className="h-4 w-4 text-white" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Fallback AR Scene Component using CSS animations instead of Three.js
function ARScene({ currentStep, selectedLabel, onLabelClick }: { 
  currentStep: number; 
  selectedLabel: string | null; 
  onLabelClick: (labelId: string) => void 
}) {
  return (
    <div className="w-full h-full bg-gradient-to-br from-green-400/10 to-green-600/20 rounded-lg overflow-hidden relative">
      {/* Background particles effect */}
      <div className="absolute inset-0">
        <div className="absolute top-4 left-4 w-2 h-2 bg-yellow-400/60 rounded-full animate-pulse" />
        <div className="absolute top-12 right-8 w-1 h-1 bg-yellow-300/50 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
        <div className="absolute bottom-8 left-8 w-1.5 h-1.5 bg-yellow-500/70 rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-green-400/50 rounded-full animate-pulse" style={{ animationDelay: '1.5s' }} />
        <div className="absolute bottom-1/3 left-1/3 w-2 h-2 bg-blue-400/40 rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>
      
      {/* Plant Model */}
      <ARPlantModel step={currentStep} onLabelClick={onLabelClick} />
      
      {/* Step-based visual effects */}
      {currentStep === 0 && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-4 h-4 bg-yellow-400/30 rounded-full animate-ping" />
          <div className="absolute top-1/3 right-1/3 w-3 h-3 bg-yellow-300/40 rounded-full animate-ping" style={{ animationDelay: '0.3s' }} />
          <div className="absolute bottom-1/2 left-1/2 w-2 h-2 bg-yellow-500/50 rounded-full animate-ping" style={{ animationDelay: '0.6s' }} />
        </div>
      )}
      
      {currentStep === 1 && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute bottom-1/4 left-1/2 transform -translate-x-1/2 w-1 h-8 bg-blue-400/60 animate-pulse" />
          <div className="absolute bottom-1/3 left-1/2 transform -translate-x-1/2 w-1 h-6 bg-blue-300/50 animate-pulse" style={{ animationDelay: '0.2s' }} />
        </div>
      )}
      
      {currentStep === 2 && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 right-1/4 w-3 h-3 bg-green-400/60 rounded-full animate-bounce" />
          <div className="absolute top-1/3 left-1/4 w-2 h-2 bg-green-300/50 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
          <div className="absolute bottom-1/3 right-1/3 w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
        </div>
      )}
    </div>
  )
}

type ARStep = {
  id: number
  title: string
  description: string
  duration: number
  labels: Array<{
    id: string
    position: { x: number; y: number }
    title: string
    description: string
    icon: React.ReactNode
  }>
}

export default function ARViewerComponent({ 
  onStartQuiz, 
  arContent, 
  onInteraction, 
  activeModel, 
  realTimeData,
  gestureControls = true 
}: ARViewerComponentProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null)
  const [showLabels, setShowLabels] = useState(true)
  const [arInitialized, setArInitialized] = useState(false)
  const [, setIsFullscreen] = useState(false)
  const [audioEnabled, setAudioEnabled] = useState(true)
  const [gestureMode, setGestureMode] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [interactionCount, setInteractionCount] = useState(0)
  const [modelRotation, setModelRotation] = useState(0)
  const [, setIsRecording] = useState(false)
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordedChunksRef = useRef<Blob[]>([]);

  const arSteps: ARStep[] = useMemo(() => [
    {
      id: 1,
      title: "Sunlight Absorption",
      description:
        "Watch as chlorophyll molecules in the leaves capture and convert sunlight energy into chemical energy",
      duration: 6000,
      labels: [
        {
          id: "sun",
          position: { x: 20, y: 15 },
          title: "Solar Energy",
          description: "Electromagnetic radiation from the sun provides 174,000 terawatts of energy to Earth",
          icon: <Sun className="h-4 w-4 text-yellow-500" />,
        },
        {
          id: "leaf",
          position: { x: 60, y: 40 },
          title: "Chlorophyll Molecules",
          description: "Green pigments that absorb red and blue light while reflecting green wavelengths",
          icon: <Leaf className="h-4 w-4 text-green-500" />,
        },
        {
          id: "photons",
          position: { x: 40, y: 25 },
          title: "Light Photons",
          description: "Particles of light energy that excite electrons in chlorophyll molecules",
          icon: <Sparkles className="h-4 w-4 text-yellow-400" />,
        },
      ],
    },
    {
      id: 2,
      title: "Water Transport System",
      description: "Follow the journey of water molecules from soil through the plant's vascular system",
      duration: 5000,
      labels: [
        {
          id: "roots",
          position: { x: 50, y: 85 },
          title: "Root Hair Cells",
          description: "Specialized cells that increase surface area for maximum water and mineral absorption",
          icon: <Droplets className="h-4 w-4 text-blue-500" />,
        },
        {
          id: "xylem",
          position: { x: 50, y: 65 },
          title: "Xylem Vessels",
          description: "Hollow tubes that transport water upward through transpiration and cohesion forces",
          icon: <Layers className="h-4 w-4 text-blue-600" />,
        },
        {
          id: "transpiration",
          position: { x: 70, y: 35 },
          title: "Transpiration",
          description: "Water evaporation from leaf surfaces creates negative pressure that pulls water upward",
          icon: <Droplets className="h-4 w-4 text-blue-300" />,
        },
      ],
    },
    {
      id: 3,
      title: "Chemical Transformation",
      description: "Witness the miraculous conversion of simple molecules into life-sustaining glucose",
      duration: 7000,
      labels: [
        {
          id: "stomata",
          position: { x: 70, y: 50 },
          title: "Stomatal Pores",
          description: "Guard cells control opening and closing to regulate CO₂ intake and water loss",
          icon: <Target className="h-4 w-4 text-purple-500" />,
        },
        {
          id: "chloroplast",
          position: { x: 55, y: 45 },
          title: "Chloroplast Factory",
          description: "Organelles containing thylakoids where light-dependent reactions occur",
          icon: <Layers className="h-4 w-4 text-green-600" />,
        },
        {
          id: "calvin-cycle",
          position: { x: 45, y: 55 },
          title: "Calvin Cycle",
          description: "Light-independent reactions that fix CO₂ into glucose using ATP and NADPH",
          icon: <RotateCcw className="h-4 w-4 text-green-700" />,
        },
      ],
    },
  ], [])

  useEffect(() => {
    const initializeAR = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        })

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play()
          setArInitialized(true)
        }
      } catch (error) {
        console.error("AR initialization failed:", error)
      }
    }

    initializeAR()

    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  useEffect(() => {
    if (!isPlaying) return

    const stepDuration = arSteps[currentStep]?.duration || 5000
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (currentStep < arSteps.length - 1) {
            setCurrentStep(currentStep + 1)
            return 0
          } else {
            setIsPlaying(false)
            return 100
          }
        }
        return prev + 100 / (stepDuration / 100)
      })
    }, 100)

    return () => clearInterval(interval)
  }, [isPlaying, currentStep, arSteps])

  const togglePlayback = () => {
    setIsPlaying(!isPlaying)
  }

  const nextStep = () => {
    if (currentStep < arSteps.length - 1) {
      setCurrentStep(currentStep + 1)
      setProgress(0)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
      setProgress(0)
    }
  }

  const resetAnimation = () => {
    setCurrentStep(0)
    setProgress(0)
    setIsPlaying(false)
  }
  
  // Screenshot functionality (commented out for now)
  // const takeScreenshot = useCallback(() => {
  //   if (canvasRef.current) {
  //     const canvas = canvasRef.current
  //     const link = document.createElement('a')
  //     link.download = 'ar-session-screenshot.png'
  //     link.href = canvas.toDataURL()
  //     link.click()
  //   }
  // }, [])
  
  // Video recording functionality (commented out for now)
  // const toggleRecording = useCallback(() => {
  //   if (!isRecording) {
  //     // Start recording
  //     if (canvasRef.current) {
  //       const stream = canvasRef.current.captureStream(30)
  //       const mediaRecorder = new MediaRecorder(stream, {
  //         mimeType: 'video/webm;codecs=vp9'
  //       })
  //       
  //       mediaRecorderRef.current = mediaRecorder
  //       recordedChunksRef.current = []
  //       
  //       mediaRecorder.ondataavailable = (event) => {
  //         if (event.data.size > 0) {
  //           recordedChunksRef.current.push(event.data)
  //         }
  //       }
  //       
  //       mediaRecorder.onstop = () => {
  //         const blob = new Blob(recordedChunksRef.current, {
  //           type: 'video/webm'
  //         })
  //         const url = URL.createObjectURL(blob)
  //         const link = document.createElement('a')
  //         link.download = 'ar-session-recording.webm'
  //         link.href = url
  //         link.click()
  //         URL.revokeObjectURL(url)
  //       }
  //       
  //       mediaRecorder.start()
  //       setIsRecording(true)
  //     }
  //   } else {
  //     // Stop recording
  //     if (mediaRecorderRef.current) {
  //       mediaRecorderRef.current.stop()
  //       setIsRecording(false)
  //     }
  //   }
  // }, [isRecording])

  const handleLabelClick = (labelId: string) => {
    setSelectedLabel(selectedLabel === labelId ? null : labelId)
    setInteractionCount((prev) => prev + 1)

    if (navigator.vibrate) {
      navigator.vibrate(50)
    }
  }

  const handleGestureControl = (gesture: string) => {
    switch (gesture) {
      case "rotate":
        setModelRotation((prev) => (prev + 90) % 360)
        break
      case "zoom-in":
        setZoomLevel((prev) => Math.min(prev + 0.2, 2))
        break
      case "zoom-out":
        setZoomLevel((prev) => Math.max(prev - 0.2, 0.5))
        break
    }
    
    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(50)
    }
  }

  // Touch gesture handling for mobile AR experience
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      // Pinch gesture for zoom
      const touch1 = e.touches[0]
      const touch2 = e.touches[1]
      const distance = Math.sqrt(
        Math.pow(touch2.clientX - touch1.clientX, 2) + 
        Math.pow(touch2.clientY - touch1.clientY, 2)
      )
      // Store initial distance for pinch zoom calculation
      e.currentTarget.setAttribute('data-initial-distance', distance.toString())
    }
  }, [])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const touch1 = e.touches[0]
      const touch2 = e.touches[1]
      const distance = Math.sqrt(
        Math.pow(touch2.clientX - touch1.clientX, 2) + 
        Math.pow(touch2.clientY - touch1.clientY, 2)
      )
      
      const initialDistance = parseFloat(e.currentTarget.getAttribute('data-initial-distance') || '0')
      if (initialDistance > 0) {
        const scale = distance / initialDistance
        if (scale > 1.1) {
          handleGestureControl('zoom-in')
          e.currentTarget.setAttribute('data-initial-distance', distance.toString())
        } else if (scale < 0.9) {
          handleGestureControl('zoom-out')
          e.currentTarget.setAttribute('data-initial-distance', distance.toString())
        }
      }
    }
  }, [])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  const currentStepData = arSteps[currentStep]

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted />

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {/* AR Scene Container with Touch Gestures */}
        <div
          className="relative w-80 h-80 transition-transform duration-500 pointer-events-auto"
          style={{
            transform: `scale(${zoomLevel}) rotate(${modelRotation}deg)`,
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onDoubleClick={() => handleGestureControl('rotate')}
        >
          {/* Background gradient effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-green-400/30 to-green-600/40 rounded-full blur-xl animate-pulse" />
          
          {/* AR Scene */}
          <ARScene currentStep={currentStep} selectedLabel={selectedLabel} onLabelClick={handleLabelClick} />

          {isPlaying && (
            <>
              <div
                className="absolute top-0 left-1/2 w-2 h-2 bg-yellow-400 rounded-full animate-bounce"
                style={{ animationDelay: "0s" }}
              />
              <div
                className="absolute top-4 left-1/3 w-1 h-1 bg-yellow-300 rounded-full animate-bounce"
                style={{ animationDelay: "0.5s" }}
              />
              <div
                className="absolute top-2 right-1/3 w-1.5 h-1.5 bg-yellow-500 rounded-full animate-bounce"
                style={{ animationDelay: "1s" }}
              />
            </>
          )}

          {showLabels &&
            currentStepData?.labels.map((label) => (
              <div
                key={label.id}
                className="absolute pointer-events-auto cursor-pointer transform -translate-x-1/2 -translate-y-1/2 group"
                style={{
                  left: `${label.position.x}%`,
                  top: `${label.position.y}%`,
                }}
                onClick={() => handleLabelClick(label.id)}
              >
                <div
                  className={cn(
                    "w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm border-2 border-accent flex items-center justify-center transition-all duration-300 hover:scale-110 group-hover:shadow-lg",
                    selectedLabel === label.id && "scale-125 bg-accent text-white shadow-xl ring-4 ring-accent/30",
                  )}
                >
                  {label.icon}
                </div>

                <div className="absolute inset-0 rounded-full border-2 border-accent/50 animate-ping" />

                {selectedLabel === label.id && (
                  <Card className="absolute bottom-12 left-1/2 transform -translate-x-1/2 w-72 z-10 shadow-2xl">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-accent/10 rounded-lg">{label.icon}</div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm mb-1">{label.title}</h4>
                          <p className="text-xs text-muted-foreground leading-relaxed">{label.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="absolute top-1/2 left-1/2 w-px h-12 bg-gradient-to-b from-white/80 to-transparent transform -translate-x-1/2 animate-pulse" />
              </div>
            ))}
        </div>
      </div>

      <div className="absolute top-0 left-0 right-0 z-20 p-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="icon" className="bg-black/50 text-white hover:bg-black/70 backdrop-blur-sm">
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-black/50 text-white border-white/20 backdrop-blur-sm">
              🥽 Enhanced AR
            </Badge>
            <Badge variant="secondary" className="bg-black/50 text-white border-white/20 backdrop-blur-sm">
              Step {currentStep + 1}/{arSteps.length}
            </Badge>
            <Badge variant="secondary" className="bg-black/50 text-white border-white/20 backdrop-blur-sm">
              {interactionCount} interactions
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="bg-black/50 text-white hover:bg-black/70 backdrop-blur-sm"
              onClick={() => setAudioEnabled(!audioEnabled)}
            >
              {audioEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="bg-black/50 text-white hover:bg-black/70 backdrop-blur-sm"
              onClick={() => setGestureMode(!gestureMode)}
            >
              <Hand className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="bg-black/50 text-white hover:bg-black/70 backdrop-blur-sm"
              onClick={toggleFullscreen}
            >
              <Maximize className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="bg-black/50 text-white hover:bg-black/70 backdrop-blur-sm"
              onClick={() => setShowLabels(!showLabels)}
            >
              <Info className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="absolute top-20 left-4 right-4 z-20">
        <Card className="bg-black/90 text-white border-white/20 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-balance mb-1" style={{ fontFamily: "var(--font-manrope)" }}>
                  {currentStepData?.title}
                </h3>
                <p className="text-sm text-white/80 leading-relaxed">{currentStepData?.description}</p>
              </div>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <Settings className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-2">
              <Progress value={progress} className="h-3 bg-white/20" />
              <div className="flex justify-between text-xs text-white/70">
                <span>Progress: {Math.round(progress)}%</span>
                <span>Duration: {Math.round((currentStepData?.duration || 0) / 1000)}s</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {gestureMode && (
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20">
          <Card className="bg-black/80 text-white border-white/20 backdrop-blur-sm">
            <CardContent className="p-3">
              <h4 className="font-semibold text-sm mb-3">Gesture Controls</h4>
              <div className="space-y-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-white hover:bg-white/20"
                  onClick={() => handleGestureControl("rotate")}
                >
                  🔄 Rotate Model
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-white hover:bg-white/20"
                  onClick={() => handleGestureControl("zoom-in")}
                >
                  🔍 Zoom In
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-white hover:bg-white/20"
                  onClick={() => handleGestureControl("zoom-out")}
                >
                  🔍 Zoom Out
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 z-20 p-4">
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm"
              onClick={prevStep}
              disabled={currentStep === 0}
            >
              <SkipBack className="h-5 w-5" />
            </Button>

            <Button
              size="lg"
              className="bg-white text-black hover:bg-white/90 w-16 h-16 rounded-full shadow-2xl"
              onClick={togglePlayback}
            >
              {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm"
              onClick={nextStep}
              disabled={currentStep === arSteps.length - 1}
            >
              <SkipForward className="h-5 w-5" />
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Button variant="ghost" className="bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm">
              <ZoomIn className="mr-2 h-4 w-4" />
              Focus
            </Button>

            <Button className="bg-accent hover:bg-accent/90 shadow-lg" onClick={onStartQuiz}>
              <HelpCircle className="mr-2 h-4 w-4" />
              Take Quiz
            </Button>

            <Button
              variant="ghost"
              className="bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm"
              onClick={resetAnimation}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>

          <div className="text-center space-y-1">
            <p className="text-white/90 text-sm font-medium">
              {showLabels ? "Tap labels to explore • " : ""}
              {gestureMode ? "Use gesture controls • " : ""}
              Move device to explore
            </p>
            <p className="text-white/70 text-xs">
              {interactionCount > 0 ? `${interactionCount} interactions completed` : "Start exploring the 3D model"}
            </p>
          </div>
        </div>
      </div>

      {!arInitialized && (
        <div className="absolute inset-0 bg-black/95 flex items-center justify-center z-30">
          <Card className="w-80 mx-4">
            <CardContent className="pt-6 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-accent/30 to-accent/10 rounded-full flex items-center justify-center mx-auto mb-4 relative">
                <Target className="h-10 w-10 text-accent" />
                <div className="absolute inset-0 rounded-full border-2 border-accent/30 animate-ping" />
              </div>
              <h3 className="font-semibold mb-2 text-balance" style={{ fontFamily: "var(--font-manrope)" }}>
                Enhanced AR Experience Loading
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Initializing advanced camera tracking, 3D models, and interactive features...
              </p>
              <div className="space-y-2">
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-accent h-2 rounded-full animate-pulse transition-all duration-1000"
                    style={{ width: "75%" }}
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Camera: Ready</span>
                  <span>3D Models: Loading</span>
                  <span>AI: Standby</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
