"use client"

import type React from "react"

import { useState, useRef, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  Camera,
  Upload,
  ArrowLeft,
  Zap,
  CheckCircle,
  AlertCircle,
  RotateCcw,
  FishOff as FlashOff,
  Slash as Flash,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { api } from "@/lib/api"

interface CameraScanningInterfaceProps {
  onScanComplete: () => void
}

type ScanState = "idle" | "scanning" | "processing" | "success" | "error"

export default function CameraScanningInterface({ onScanComplete }: CameraScanningInterfaceProps) {
  const [scanState, setScanState] = useState<ScanState>("idle")
  const [progress, setProgress] = useState(0)
  const [hasCamera, setHasCamera] = useState(true)
  const [flashEnabled, setFlashEnabled] = useState(false)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
      }
      setHasCamera(true)
    } catch (error) {
      console.error("Camera access denied:", error)
      setHasCamera(false)
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach((track) => track.stop())
      videoRef.current.srcObject = null
    }
  }, [])

  const captureImage = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return

    const canvas = canvasRef.current
    const video = videoRef.current
    const context = canvas.getContext("2d")

    if (!context) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    context.drawImage(video, 0, 0)

    const imageData = canvas.toDataURL("image/jpeg", 0.8)
    setCapturedImage(imageData)

    // Start scanning process
    handleScan()
  }, [])

  const handleScan = useCallback(async () => {
    setScanState("scanning")
    setProgress(0)

    try {
      // Simulate scanning progress
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(progressInterval)
            setScanState("processing")
            return 100
          }
          return prev + Math.random() * 15
        })
      }, 200)

      // Call real API for text scanning
      let scanResult
      if (capturedImage) {
        // Convert base64 to File object for API
        const response = await fetch(capturedImage)
        const blob = await response.blob()
        const file = new File([blob], 'scan.jpg', { type: 'image/jpeg' })
        scanResult = await api.scanTextbook(file)
      } else {
        // Use mock content for demo
        scanResult = await api.generateMockContent()
      }
      
      // Store scan result for other components
      localStorage.setItem('ar-scan-result', JSON.stringify(scanResult))
      
      setTimeout(() => {
        setScanState("success")
        setTimeout(() => {
          onScanComplete()
        }, 1500)
      }, 2000)

      return () => clearInterval(progressInterval)
    } catch (error) {
      console.error('Scan failed:', error)
      setScanState("error")
    }
  }, [onScanComplete, capturedImage])

  const handleFileUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      if (!file) return

      const reader = new FileReader()
      reader.onload = (e) => {
        const imageData = e.target?.result as string
        setCapturedImage(imageData)
        handleScan()
      }
      reader.readAsDataURL(file)
    },
    [handleScan],
  )

  const resetScan = useCallback(() => {
    setScanState("idle")
    setProgress(0)
    setCapturedImage(null)
    startCamera()
  }, [startCamera])

  // Initialize camera on mount
  useEffect(() => {
    startCamera()
    return () => stopCamera()
  }, [])

  const renderScanningOverlay = () => {
    if (scanState === "idle") return null

    return (
      <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-10">
        <Card className="w-80 mx-4">
          <CardContent className="pt-6 text-center">
            {scanState === "scanning" && (
              <>
                <div className="mb-4">
                  <Zap className="h-12 w-12 text-accent mx-auto animate-pulse" />
                </div>
                <h3 className="font-semibold mb-2">Scanning Textbook</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Analyzing text and converting to interactive content...
                </p>
                <Progress value={progress} className="mb-2" />
                <p className="text-xs text-muted-foreground">{Math.round(progress)}% complete</p>
              </>
            )}

            {scanState === "processing" && (
              <>
                <div className="mb-4">
                  <div className="h-12 w-12 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
                </div>
                <h3 className="font-semibold mb-2">Processing Content</h3>
                <p className="text-sm text-muted-foreground">Creating your personalized AR experience...</p>
              </>
            )}

            {scanState === "success" && (
              <>
                <div className="mb-4">
                  <CheckCircle className="h-12 w-12 text-chart-2 mx-auto" />
                </div>
                <h3 className="font-semibold mb-2">Scan Complete!</h3>
                <p className="text-sm text-muted-foreground">
                  Your interactive content is ready. Loading AR experience...
                </p>
              </>
            )}

            {scanState === "error" && (
              <>
                <div className="mb-4">
                  <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
                </div>
                <h3 className="font-semibold mb-2">Scan Failed</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Unable to process the image. Please try again with better lighting.
                </p>
                <Button onClick={resetScan} size="sm">
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Try Again
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background relative">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="icon" className="bg-black/20 text-white hover:bg-black/40">
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <Badge variant="secondary" className="bg-black/20 text-white border-white/20">
            <Camera className="mr-1 h-3 w-3" />
            Scan Mode
          </Badge>

          <Button
            variant="ghost"
            size="icon"
            className="bg-black/20 text-white hover:bg-black/40"
            onClick={() => setFlashEnabled(!flashEnabled)}
          >
            {flashEnabled ? <Flash className="h-5 w-5" /> : <FlashOff className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Camera View */}
      <div className="relative h-screen">
        {hasCamera ? (
          <>
            <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
            <canvas ref={canvasRef} className="hidden" />

            {/* Scanning Frame Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative">
                {/* Scanning Frame */}
                <div className="w-80 h-60 border-2 border-white/50 rounded-lg relative">
                  {/* Corner Indicators */}
                  <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-accent rounded-tl-lg" />
                  <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-accent rounded-tr-lg" />
                  <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-accent rounded-bl-lg" />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-accent rounded-br-lg" />

                  {/* Scanning Line Animation */}
                  {scanState === "idle" && (
                    <div className="absolute inset-0 overflow-hidden rounded-lg">
                      <div
                        className="absolute w-full h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent animate-pulse"
                        style={{
                          top: "50%",
                          animation: "scan-line 2s ease-in-out infinite",
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Instructions */}
                <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 text-center">
                  <p className="text-white text-sm font-medium mb-1">Position textbook within frame</p>
                  <p className="text-white/70 text-xs">Ensure good lighting and clear text</p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="h-full bg-muted flex items-center justify-center">
            <Card className="w-80 mx-4">
              <CardContent className="pt-6 text-center">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold mb-2">Camera Not Available</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Please allow camera access or upload an image instead.
                </p>
                <Button onClick={startCamera} variant="outline" className="w-full bg-transparent">
                  <Camera className="mr-2 h-4 w-4" />
                  Enable Camera
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Scanning Overlay */}
        {renderScanningOverlay()}
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
        <div className="flex items-center justify-center gap-4">
          {/* Upload Button */}
          <Button
            variant="ghost"
            size="icon"
            className="bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={scanState !== "idle"}
          >
            <Upload className="h-5 w-5" />
          </Button>

          {/* Capture Button */}
          <Button
            size="lg"
            className={cn(
              "w-20 h-20 rounded-full bg-white text-black hover:bg-white/90 transition-all",
              scanState !== "idle" && "opacity-50 cursor-not-allowed",
            )}
            onClick={captureImage}
            disabled={scanState !== "idle" || !hasCamera}
          >
            <Camera className="h-8 w-8" />
          </Button>

          {/* Gallery Button (placeholder) */}
          <Button
            variant="ghost"
            size="icon"
            className="bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm"
            disabled={scanState !== "idle"}
          >
            <div className="w-5 h-5 bg-white/50 rounded border-2 border-white" />
          </Button>
        </div>

        {/* Instructions */}
        <div className="text-center mt-4">
          <p className="text-white/90 text-sm font-medium">Tap to scan textbook page</p>
          <p className="text-white/70 text-xs">Or upload an image from your device</p>
        </div>
      </div>

      {/* Hidden File Input */}
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />

      <style jsx>{`
        @keyframes scan-line {
          0% { top: 0%; opacity: 0; }
          50% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  )
}
