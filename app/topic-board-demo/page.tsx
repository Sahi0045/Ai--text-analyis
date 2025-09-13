"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Eye, Headphones, Gamepad2, BarChart3, Zap } from "lucide-react"
import TopicBoard from "@/components/topic-board"

export default function TopicBoardDemo() {
  const [selectedTopicId, setSelectedTopicId] = useState<string | undefined>()

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Topic Board Demo</h1>
          <p className="text-muted-foreground">
            Explore educational topics with integrated audio narration and AR features
          </p>
        </div>

        <Tabs defaultValue="board" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="board">
              <BookOpen className="h-4 w-4 mr-2" />
              Topic Board
            </TabsTrigger>
            <TabsTrigger value="features">
              <Zap className="h-4 w-4 mr-2" />
              Features
            </TabsTrigger>
            <TabsTrigger value="data">
              <BarChart3 className="h-4 w-4 mr-2" />
              Data Structure
            </TabsTrigger>
          </TabsList>

          <TabsContent value="board" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Interactive Topic Board</CardTitle>
                <CardDescription>
                  Click on any topic to explore its content, audio narration, and AR features
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TopicBoard 
                  selectedTopicId={selectedTopicId}
                  onTopicSelect={setSelectedTopicId}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="features" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Headphones className="h-5 w-5 mr-2" />
                    Audio Features
                  </CardTitle>
                  <CardDescription>
                    Rich audio narration with voice settings and timing
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Voice Settings</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Tone: Enthusiastic, Professional, Friendly</li>
                        <li>• Pace: Slow, Moderate, Fast</li>
                        <li>• Emphasis: Keyword highlighting</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Audio Controls</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Play/Pause functionality</li>
                        <li>• Duration tracking</li>
                        <li>• Text synchronization</li>
                        <li>• Multiple audio providers</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Eye className="h-5 w-5 mr-2" />
                    AR Features
                  </CardTitle>
                  <CardDescription>
                    Interactive 3D models and real-time visualizations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">3D Models</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Interactive cross-sections</li>
                        <li>• Animated processes</li>
                        <li>• Tap-to-zoom functionality</li>
                        <li>• 360° rotation</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Real-Time Data</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Live simulations</li>
                        <li>• Dynamic visualizations</li>
                        <li>• Interactive parameters</li>
                        <li>• Real-world data integration</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Gamepad2 className="h-5 w-5 mr-2" />
                    Interactive Quizzes
                  </CardTitle>
                  <CardDescription>
                    Gamified learning with multiple question types
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Question Types</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Multiple choice questions</li>
                        <li>• AR interaction tasks</li>
                        <li>• Visual identification</li>
                        <li>• Scenario-based problems</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Audio Feedback</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Correct answer narration</li>
                        <li>• Incorrect answer guidance</li>
                        <li>• Encouraging feedback</li>
                        <li>• Learning reinforcement</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BookOpen className="h-5 w-5 mr-2" />
                    Content Structure
                  </CardTitle>
                  <CardDescription>
                    Organized learning content with clear objectives
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Learning Objectives</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Clear learning goals</li>
                        <li>• Measurable outcomes</li>
                        <li>• Progressive difficulty</li>
                        <li>• Skill-based organization</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Key Terms</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Definition highlighting</li>
                        <li>• Contextual explanations</li>
                        <li>• Visual associations</li>
                        <li>• Memory reinforcement</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="data" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Data Structure</CardTitle>
                <CardDescription>
                  The JSON structure used for educational content with audio and AR features
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-2">Content Location</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      <code className="bg-muted px-2 py-1 rounded">/data/educational-content.json</code>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Contains comprehensive educational content with integrated audio narration and AR elements.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Audio Data Structure</h4>
                    <div className="bg-muted/30 rounded-lg p-4">
                      <pre className="text-xs overflow-x-auto">
{`{
  "audioNarration": {
    "text": "Narration text content",
    "estimatedDuration": 25,
    "voiceSettings": {
      "tone": "enthusiastic",
      "pace": "moderate",
      "emphasis": ["key terms"]
    }
  }
}`}
                      </pre>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">AR Data Structure</h4>
                    <div className="bg-muted/30 rounded-lg p-4">
                      <pre className="text-xs overflow-x-auto">
{`{
  "arElements": {
    "3dModels": [{
      "id": "model-id",
      "description": "Interactive 3D model",
      "animations": ["animation1", "animation2"],
      "interactions": ["tap-to-zoom", "rotate-360"]
    }],
    "realTimeData": {
      "parameter": {
        "description": "Live data description",
        "units": "measurement units",
        "factors": ["factor1", "factor2"]
      }
    }
  }
}`}
                      </pre>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Quiz Data Structure</h4>
                    <div className="bg-muted/30 rounded-lg p-4">
                      <pre className="text-xs overflow-x-auto">
{`{
  "interactiveQuiz": {
    "questions": [{
      "id": "q1",
      "type": "multiple-choice",
      "question": "Question text",
      "options": ["Option 1", "Option 2"],
      "correctAnswer": 1,
      "audioFeedback": {
        "correct": "Correct answer feedback",
        "incorrect": "Incorrect answer guidance"
      }
    }]
  }
}`}
                      </pre>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Features</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• <strong>Audio Narration:</strong> Text-to-speech with voice settings and timing</li>
                      <li>• <strong>AR Models:</strong> Interactive 3D visualizations with animations</li>
                      <li>• <strong>Real-Time Data:</strong> Live simulations and dynamic content</li>
                      <li>• <strong>Interactive Quizzes:</strong> Multiple question types with audio feedback</li>
                      <li>• <strong>Learning Objectives:</strong> Clear goals and measurable outcomes</li>
                      <li>• <strong>Key Terms:</strong> Definition highlighting and contextual explanations</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
