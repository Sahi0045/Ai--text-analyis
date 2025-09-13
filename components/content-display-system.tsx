"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Play, Pause, Volume2, VolumeX, Sparkles, Eye, BookOpen, Lightbulb } from "lucide-react"
import { cn } from "@/lib/utils"
import { api, ScanResult } from "@/lib/api"

interface ContentDisplaySystemProps {
  onEnterAR: () => void
}

export default function ContentDisplaySystem({ onEnterAR }: ContentDisplaySystemProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [currentHighlight, setCurrentHighlight] = useState(0)
  const [readingProgress, setReadingProgress] = useState(0)
  const [storyContent, setStoryContent] = useState<ScanResult | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load scan result from storage or API
  useEffect(() => {
    const loadContent = async () => {
      try {
        // Try to get from localStorage first
        const savedResult = localStorage.getItem('ar-scan-result')
        if (savedResult) {
          setStoryContent(JSON.parse(savedResult))
        } else {
          // Fallback to mock content for demo
          const result = await api.generateMockContent()
          setStoryContent(result)
        }
      } catch (error) {
        console.error('Failed to load content:', error)
        // Use fallback content
        setStoryContent({
          originalText: "Photosynthesis is the process by which plants convert sunlight into energy using chlorophyll, water, and carbon dioxide to produce glucose and oxygen.",
          storyNarrative: [
            "Imagine a tiny green factory inside every leaf, working tirelessly to create food from sunlight!",
            "This magical process is called photosynthesis, and it's like having a solar-powered kitchen in every plant.",
            "The leaves act as solar panels, capturing the golden rays of the sun with special green helpers called chlorophyll.",
            "Water travels up from the roots like a delivery system, bringing the essential ingredients to the leaf factory.",
            "Carbon dioxide from the air enters through tiny doors called stomata, ready to be transformed.",
            "Inside the chloroplasts, the real magic happens - sunlight energy converts water and carbon dioxide into sweet glucose sugar!",
            "As a bonus, oxygen is released back into the air, giving us the fresh air we breathe every day.",
            "This incredible process feeds not just the plant, but creates the foundation for all life on Earth!",
          ],
          keyTerms: [
            { term: "Chlorophyll", definition: "Green pigment that captures sunlight energy" },
            { term: "Stomata", definition: "Tiny pores in leaves that allow gas exchange" },
            { term: "Glucose", definition: "Sugar produced during photosynthesis" },
            { term: "Chloroplasts", definition: "Organelles where photosynthesis occurs" },
          ]
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadContent()
  }, [])

  // Simulate narration progress
  useEffect(() => {
    if (!isPlaying || !storyContent) return

    const interval = setInterval(() => {
      setCurrentHighlight((prev) => {
        const next = (prev + 1) % storyContent.storyNarrative.length
        setReadingProgress(((next + 1) / storyContent.storyNarrative.length) * 100)
        return next
      })
    }, 3000)

    return () => clearInterval(interval)
  }, [isPlaying, storyContent])

  const togglePlayback = () => {
    setIsPlaying(!isPlaying)
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-80 mx-4">
          <CardContent className="pt-6 text-center">
            <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            </div>
            <h3 className="font-semibold mb-2">Loading Story Content</h3>
            <p className="text-sm text-muted-foreground">Converting your scan into an interactive narrative...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!storyContent) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-80 mx-4">
          <CardContent className="pt-6 text-center">
            <h3 className="font-semibold mb-2">Content Not Available</h3>
            <p className="text-sm text-muted-foreground mb-4">Please scan a textbook page first.</p>
            <Button onClick={() => window.history.back()}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="font-semibold text-lg text-balance" style={{ fontFamily: "var(--font-manrope)" }}>
                  Interactive Photosynthesis Story
                </h1>
                <p className="text-sm text-muted-foreground">Biology - Plant Science</p>
              </div>
            </div>

            <Badge variant="secondary" className="gap-1">
              <BookOpen className="h-3 w-3" />
              5-7 min read
            </Badge>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Story Content */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-balance mb-2" style={{ fontFamily: "var(--font-manrope)" }}>
                  Interactive Story Mode
                </CardTitle>
                <CardDescription>
                  Follow along as we transform complex concepts into an engaging narrative
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={toggleMute}>
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={togglePlayback}>
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <Progress value={readingProgress} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progress: {Math.round(readingProgress)}%</span>
                <span>
                  Paragraph {currentHighlight + 1} of {storyContent.storyNarrative.length}
                </span>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              {storyContent.storyNarrative.map((paragraph, index) => (
                <p
                  key={index}
                  className={cn(
                    "text-base leading-relaxed transition-all duration-500 p-3 rounded-lg",
                    index === currentHighlight && isPlaying
                      ? "story-highlight bg-accent/10 border-l-4 border-accent"
                      : "text-muted-foreground",
                  )}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Key Terms */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-accent" />
              Key Terms
            </CardTitle>
            <CardDescription>Important concepts from this lesson</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {storyContent.keyTerms.map((term, index) => (
                <div key={index} className="p-4 rounded-lg border bg-muted/30">
                  <h4 className="font-semibold text-sm mb-1">{term.term}</h4>
                  <p className="text-xs text-muted-foreground">{term.definition}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* AR Experience Card */}
        <Card className="mb-6 border-accent/20 bg-gradient-to-br from-accent/5 to-secondary/5">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent/10 rounded-lg">
                <Sparkles className="h-6 w-6 text-accent" />
              </div>
              <div>
                <CardTitle className="text-balance" style={{ fontFamily: "var(--font-manrope)" }}>
                  Ready for AR Experience?
                </CardTitle>
                <CardDescription>See photosynthesis come to life in 3D with interactive models</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="p-3">
                  <div className="w-12 h-12 bg-chart-1/10 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Eye className="h-6 w-6 text-chart-1" />
                  </div>
                  <h4 className="font-medium text-sm">3D Plant Model</h4>
                  <p className="text-xs text-muted-foreground">Interactive leaf structure</p>
                </div>
                <div className="p-3">
                  <div className="w-12 h-12 bg-chart-2/10 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Sparkles className="h-6 w-6 text-chart-2" />
                  </div>
                  <h4 className="font-medium text-sm">Process Animation</h4>
                  <p className="text-xs text-muted-foreground">Watch energy conversion</p>
                </div>
                <div className="p-3">
                  <div className="w-12 h-12 bg-chart-3/10 rounded-full flex items-center justify-center mx-auto mb-2">
                    <BookOpen className="h-6 w-6 text-chart-3" />
                  </div>
                  <h4 className="font-medium text-sm">Interactive Labels</h4>
                  <p className="text-xs text-muted-foreground">Tap to learn more</p>
                </div>
              </div>

              <Button size="lg" className="w-full" onClick={onEnterAR}>
                <Eye className="mr-2 h-5 w-5" />
                Experience in AR
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Original Text Reference */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Original Textbook Content</CardTitle>
            <CardDescription>Reference material from your scanned page</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-muted/30 rounded-lg border-l-4 border-muted">
              <p className="text-sm text-muted-foreground italic">"{storyContent.originalText}"</p>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="outline" className="text-xs">
                Scanned Content
              </Badge>
              <span>•</span>
              <span>Transformed into interactive story format</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
