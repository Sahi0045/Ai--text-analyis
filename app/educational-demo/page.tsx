"use client"

import EducationalContentViewer from "@/components/educational-content-viewer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useState } from "react"
import { BookOpen, Cpu, Eye, BarChart3, Zap } from "lucide-react"

export default function EducationalDemoPage() {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)

  const topics = [
    {
      id: "topic-001",
      title: "Photosynthesis: Nature's Energy Factory",
      description: "Explore how plants convert sunlight into chemical energy through interactive AR and AI-powered narration.",
      category: "Biology",
      difficulty: "Intermediate",
      features: ["3D Molecular Models", "Real-time Simulations", "Interactive Quizzes", "AI Narration"],
      color: "bg-green-500"
    },
    {
      id: "topic-002", 
      title: "AR Textbook Project: Technology Overview",
      description: "Discover the cutting-edge technology stack powering this revolutionary educational platform.",
      category: "Technology",
      difficulty: "Advanced",
      features: ["System Architecture", "AI Integration", "Real-time Analytics", "AR Implementation"],
      color: "bg-blue-500"
    }
  ]

  if (selectedTopic) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto py-8">
          <div className="mb-6">
            <Button 
              variant="outline" 
              onClick={() => setSelectedTopic(null)}
              className="mb-4"
            >
              ← Back to Topics
            </Button>
          </div>
          <EducationalContentViewer topicId={selectedTopic} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            AR Textbook Educational Content
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Experience the future of education with AI-powered content generation, 
            immersive AR visualizations, and real-time learning analytics.
          </p>
        </div>

        {/* System Features Overview */}
        <Card className="bg-gradient-to-r from-primary/5 to-secondary/5">
          <CardHeader>
            <CardTitle className="flex items-center text-2xl">
              <Zap className="h-6 w-6 mr-2" />
              Real-Time Educational Technology
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Cpu className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">AI Content Generation</h3>
                  <p className="text-sm text-muted-foreground">
                    GPT-4 powered educational narratives with personalized difficulty adaptation
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <Eye className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold">Immersive AR Experience</h3>
                  <p className="text-sm text-muted-foreground">
                    WebXR-powered 3D visualizations with gesture controls and real-world placement
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold">Real-Time Analytics</h3>
                  <p className="text-sm text-muted-foreground">
                    Live learning progress tracking with ML-driven insights and predictions
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <BookOpen className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold">Adaptive Learning</h3>
                  <p className="text-sm text-muted-foreground">
                    Content automatically adjusts to individual learning styles and pace
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Topic Selection */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Choose a Learning Topic</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {topics.map((topic) => (
              <Card 
                key={topic.id} 
                className="cursor-pointer hover:shadow-lg transition-all duration-200 group border-2 hover:border-primary/50"
                onClick={() => setSelectedTopic(topic.id)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <CardTitle className="group-hover:text-primary transition-colors">
                        {topic.title}
                      </CardTitle>
                      <p className="text-muted-foreground">{topic.description}</p>
                    </div>
                    <div className={`w-4 h-4 rounded-full ${topic.color}`}></div>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="secondary">{topic.category}</Badge>
                    <Badge variant="outline">{topic.difficulty}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm">Key Features:</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {topic.features.map((feature, index) => (
                        <div key={index} className="flex items-center text-sm">
                          <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></div>
                          {feature}
                        </div>
                      ))}
                    </div>
                    <Button className="w-full mt-4 group-hover:bg-primary group-hover:text-primary-foreground">
                      Start Learning →
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Technology Stack Information */}
        <Card>
          <CardHeader>
            <CardTitle>Technology Stack & Real-Time Capabilities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <h3 className="font-semibold mb-3">Frontend Technology</h3>
                <ul className="space-y-2 text-sm">
                  <li>• Next.js 14 with App Router</li>
                  <li>• React 18 + TypeScript</li>
                  <li>• Tailwind CSS + Radix UI</li>
                  <li>• Three.js + WebXR for AR</li>
                  <li>• Howler.js for Audio</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold mb-3">AI & Backend</h3>
                <ul className="space-y-2 text-sm">
                  <li>• OpenAI GPT-4 Content Generation</li>
                  <li>• ElevenLabs + Google TTS</li>
                  <li>• Tesseract.js + Google Vision OCR</li>
                  <li>• Supabase Real-time Database</li>
                  <li>• Machine Learning Analytics</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold mb-3">Real-Time Features</h3>
                <ul className="space-y-2 text-sm">
                  <li>• Live Learning Analytics</li>
                  <li>• Adaptive Content Delivery</li>
                  <li>• Real-time Progress Tracking</li>
                  <li>• Dynamic Difficulty Adjustment</li>
                  <li>• Predictive Learning Insights</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Sources Information */}
        <Card className="bg-muted/30">
          <CardHeader>
            <CardTitle>Educational Data & Content Sources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                All educational content is stored in structured JSON format with comprehensive metadata, 
                real-time analytics tracking, and AI-generated enhancements including:
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="font-semibold mb-2">Content Features</h4>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Learning objectives and key terms</li>
                    <li>• Audio narration with timing metadata</li>
                    <li>• Interactive AR element definitions</li>
                    <li>• Adaptive quiz questions with feedback</li>
                    <li>• Real-time simulation parameters</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Analytics & Tracking</h4>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• User interaction pattern analysis</li>
                    <li>• Learning progression metrics</li>
                    <li>• AR engagement statistics</li>
                    <li>• Audio consumption analytics</li>
                    <li>• Performance prediction modeling</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}