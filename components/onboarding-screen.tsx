"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Camera, BookOpen, Sparkles, Volume2, Trophy, ArrowRight, CheckCircle } from "lucide-react"

interface OnboardingScreenProps {
  onComplete: () => void
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [currentStep, setCurrentStep] = useState(0)

  const steps = [
    {
      icon: <BookOpen className="h-12 w-12 text-primary" />,
      title: "Welcome to AR Textbooks",
      description: "Transform your learning experience with augmented reality",
      content:
        "Scan any textbook page and watch as complex concepts come to life through interactive 3D models, engaging stories, and immersive experiences.",
    },
    {
      icon: <Camera className="h-12 w-12 text-secondary" />,
      title: "Scan & Discover",
      description: "Point your camera at textbook pages",
      content:
        "Our advanced scanning technology instantly recognizes text and converts it into engaging, story-based narratives that make learning fun and memorable.",
    },
    {
      icon: <Sparkles className="h-12 w-12 text-accent" />,
      title: "Experience in AR",
      description: "See 3D models in your real environment",
      content:
        "Watch as plants photosynthesize, planets orbit, or molecules interact - all projected into your real world with interactive labels and animations.",
    },
    {
      icon: <Volume2 className="h-12 w-12 text-chart-1" />,
      title: "Listen & Learn",
      description: "Voice narration guides your journey",
      content:
        "Follow along with professional narration that highlights text as it's spoken, making complex topics accessible for all learning styles.",
    },
    {
      icon: <Trophy className="h-12 w-12 text-chart-2" />,
      title: "Test Your Knowledge",
      description: "Interactive quizzes in AR",
      content:
        "Engage with gamified quizzes directly in the AR environment. Tap on parts of 3D models, answer questions, and track your progress.",
    },
  ]

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      onComplete()
    }
  }

  const handleSkip = () => {
    onComplete()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Progress Indicators */}
        <div className="flex justify-center gap-2 mb-8">
          {steps.map((_, index) => (
            <div
              key={index}
              className={`h-2 w-8 rounded-full transition-all duration-300 ${
                index <= currentStep ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>

        {/* Main Content Card */}
        <Card className="text-center shadow-lg border-0 bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-muted rounded-full">{steps[currentStep].icon}</div>
            </div>
            <CardTitle className="text-xl text-balance" style={{ fontFamily: "var(--font-manrope)" }}>
              {steps[currentStep].title}
            </CardTitle>
            <CardDescription className="text-base">{steps[currentStep].description}</CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <p className="text-sm text-muted-foreground leading-relaxed text-pretty">{steps[currentStep].content}</p>

            {/* Feature Highlights for first step */}
            {currentStep === 0 && (
              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-chart-2" />
                  <span className="text-xs">3D AR Models</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-chart-2" />
                  <span className="text-xs">Voice Narration</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-chart-2" />
                  <span className="text-xs">Interactive Quizzes</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-chart-2" />
                  <span className="text-xs">Story Mode</span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button variant="ghost" onClick={handleSkip} className="flex-1">
                Skip
              </Button>
              <Button onClick={handleNext} className="flex-1">
                {currentStep === steps.length - 1 ? "Get Started" : "Next"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Bottom Badge */}
        <div className="flex justify-center mt-6">
          <Badge variant="secondary" className="text-xs">
            Step {currentStep + 1} of {steps.length}
          </Badge>
        </div>
      </div>
    </div>
  )
}
