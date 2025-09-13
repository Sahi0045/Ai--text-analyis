"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  BookOpen, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX,
  Eye, 
  Brain, 
  Clock, 
  Award,
  Zap,
  Target,
  ChevronRight,
  Headphones,
  Video,
  Gamepad2,
  BarChart3,
  Star,
  Users,
  TrendingUp,
  Sparkles
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useGestureControls } from "@/hooks/use-gesture-controls"

interface Topic {
  id: string
  title: string
  category: string
  difficulty: string
  estimatedDuration: string
  description: string
  learningObjectives: string[]
  content: {
    introduction: {
      text: string
      audioNarration?: {
        text: string
        estimatedDuration: number
        voiceSettings?: {
          tone: string
          pace: string
          emphasis: string[]
        }
      }
      arElements?: {
        "3dModels"?: Array<{
          id: string
          description: string
          position: string
          animations: string[]
          interactions: string[]
        }>
      }
    }
    sections: Array<{
      id: string
      title: string
      content: {
        text: string
        audioNarration?: {
          text: string
          estimatedDuration: number
        }
        keyTerms?: Array<{
          term: string
          definition: string
        }>
        arElements?: {
          "3dModels"?: Array<{
            id: string
            description: string
            animations: string[]
          }>
          realTimeData?: Record<string, {
            description: string
            units: string
            factors: string[]
          }>
        }
      }
    }>
  }
  interactiveQuiz?: {
    questions: Array<{
      id: string
      type: string
      question: string
      options?: string[]
      correctAnswer?: number
      audioFeedback?: {
        correct: string
        incorrect: string
      }
    }>
  }
  features?: {
    arExperience?: {
      interactions: string[]
      visualizations: string[]
      accessibility: string[]
    }
    audioSystem?: {
      generation: string[]
      controls: string[]
      personalization: string[]
    }
    intelligentContent?: {
      autoGeneration: string
      adaptation: string
      multilingual: string
    }
  }
}

interface TopicBoardProps {
  className?: string
  selectedTopicId?: string
  onTopicSelect?: (topicId: string) => void
}

export default function TopicBoard({ 
  className, 
  selectedTopicId,
  onTopicSelect 
}: TopicBoardProps) {
  const [topics, setTopics] = useState<Topic[]>([])
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentAudio, setCurrentAudio] = useState<string | null>(null)
  const [speechSynthesis, setSpeechSynthesis] = useState<SpeechSynthesis | null>(null)
  const [currentUtterance, setCurrentUtterance] = useState<SpeechSynthesisUtterance | null>(null)
  const [arActive, setArActive] = useState(false)
  const [currentArModel, setCurrentArModel] = useState<string | null>(null)
  const [arAudioPlaying, setArAudioPlaying] = useState(false)
  const [realTimeArData, setRealTimeArData] = useState<any>({})
  const [arMode, setArMode] = useState<'preview' | 'full' | 'overlay'>('preview')
  const [arAnimationSpeed, setArAnimationSpeed] = useState(1)
  const [selectedArElement, setSelectedArElement] = useState<string | null>(null)
  const [arVisualizationData, setArVisualizationData] = useState<any>({})

  useEffect(() => {
    loadTopics()
    
    // Initialize speech synthesis
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setSpeechSynthesis(window.speechSynthesis)
    }
  }, [])

  // Cleanup speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (speechSynthesis) {
        speechSynthesis.cancel()
      }
    }
  }, [speechSynthesis])

  // Initialize real-time AR data updates
  useEffect(() => {
    const interval = setInterval(() => {
      if (selectedTopic && arActive) {
        updateRealTimeArData()
      }
    }, 2000) // Update every 2 seconds for real-time effect

    return () => clearInterval(interval)
  }, [selectedTopic, arActive])

  // Gesture controls for AR interactions
  const arGestureEvents = {
    onPinch: (scale: number) => {
      if (arActive && currentArModel) {
        handleArGestureInteraction('pinch', { scale, modelId: currentArModel })
      }
    },
    onRotate: (rotation: number) => {
      if (arActive && currentArModel) {
        handleArGestureInteraction('rotate', { rotation, modelId: currentArModel })
      }
    },
    onTap: (x: number, y: number) => {
      if (arActive) {
        handleArTapInteraction(x, y)
      }
    },
    onDoubleTap: (x: number, y: number) => {
      if (arActive) {
        handleArDoubleTapInteraction(x, y)
      }
    }
  }

  const { elementRef: arElementRef, gestureState } = useGestureControls(arGestureEvents)

  useEffect(() => {
    if (selectedTopicId && topics.length > 0) {
      const topic = topics.find(t => t.id === selectedTopicId)
      if (topic) {
        setSelectedTopic(topic)
      }
    }
  }, [selectedTopicId, topics])

  const loadTopics = async () => {
    try {
      const response = await fetch('/educational-content.json')
      const data = await response.json()
      setTopics(data.topics)
      
      // Set first topic as selected if none specified
      if (!selectedTopicId && data.topics.length > 0) {
        setSelectedTopic(data.topics[0])
      }
    } catch (error) {
      console.error('Failed to load topics:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTopicSelect = (topic: Topic) => {
    setSelectedTopic(topic)
    onTopicSelect?.(topic.id)
  }

  const handleAudioPlay = (audioType: string, text: string) => {
    if (!speechSynthesis) {
      console.warn('Speech synthesis not available')
      return
    }

    if (isPlaying && currentAudio === audioType) {
      // Stop current audio
      speechSynthesis.cancel()
      setIsPlaying(false)
      setCurrentAudio(null)
      setCurrentUtterance(null)
    } else {
      // Stop any current audio first
      speechSynthesis.cancel()
      
      // Create new utterance
      const utterance = new SpeechSynthesisUtterance(text)
      
      // Configure voice settings based on the audio data
      const topic = selectedTopic
      let voiceSettings = null
      
      if (audioType === 'intro' && topic?.content?.introduction?.audioNarration?.voiceSettings) {
        voiceSettings = topic.content.introduction.audioNarration.voiceSettings
      } else if (topic?.content?.sections) {
        const section = topic.content.sections.find(s => s.id === audioType)
        voiceSettings = section?.content?.audioNarration?.voiceSettings
      }
      
      // Apply voice settings
      if (voiceSettings) {
        // Set rate based on pace
        switch (voiceSettings.pace) {
          case 'slow':
            utterance.rate = 0.7
            break
          case 'moderate':
            utterance.rate = 1.0
            break
          case 'fast':
            utterance.rate = 1.3
            break
          default:
            utterance.rate = 1.0
        }
        
        // Set pitch based on tone
        switch (voiceSettings.tone) {
          case 'enthusiastic':
            utterance.pitch = 1.2
            break
          case 'explanatory':
            utterance.pitch = 1.0
            break
          case 'fascinated':
            utterance.pitch = 1.1
            break
          default:
            utterance.pitch = 1.0
        }
      }
      
      // Set up event handlers
      utterance.onstart = () => {
        setIsPlaying(true)
        setCurrentAudio(audioType)
        setCurrentUtterance(utterance)
      }
      
      utterance.onend = () => {
        setIsPlaying(false)
        setCurrentAudio(null)
        setCurrentUtterance(null)
      }
      
      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event.error)
        setIsPlaying(false)
        setCurrentAudio(null)
        setCurrentUtterance(null)
      }
      
      // Start speaking
      speechSynthesis.speak(utterance)
    }
  }

  const handleArModelActivate = (modelId: string, description: string) => {
    if (!speechSynthesis) {
      console.warn('Speech synthesis not available for AR')
      return
    }

    setArActive(true)
    setCurrentArModel(modelId)
    
    // Play AR explanation audio
    const utterance = new SpeechSynthesisUtterance(description)
    utterance.rate = 0.8 // Slightly slower for AR explanations
    utterance.pitch = 1.1 // Slightly higher pitch for engagement
    
    utterance.onstart = () => {
      setArAudioPlaying(true)
    }
    
    utterance.onend = () => {
      setArAudioPlaying(false)
    }
    
    utterance.onerror = (event) => {
      console.error('AR audio error:', event.error)
      setArAudioPlaying(false)
    }
    
    speechSynthesis.speak(utterance)
  }

  const handleArModelDeactivate = () => {
    if (speechSynthesis) {
      speechSynthesis.cancel()
    }
    setArActive(false)
    setCurrentArModel(null)
    setArAudioPlaying(false)
  }

  const simulateArInteraction = (interaction: string, modelId: string) => {
    if (!speechSynthesis) return

    let interactionText = ""
    switch (interaction) {
      case "tap-to-zoom":
        interactionText = "Zooming into the model. You can see more details now."
        break
      case "rotate-360":
        interactionText = "Rotating the model. Notice the different angles and structures."
        break
      case "layer-peel":
        interactionText = "Peeling back layers to reveal internal structures."
        break
      case "cross-section-slice":
        interactionText = "Viewing cross-section to understand internal organization."
        break
      case "molecule-rotation":
        interactionText = "Rotating molecules to see their three-dimensional structure."
        break
      case "bond-highlight":
        interactionText = "Highlighting chemical bonds between atoms."
        break
      case "energy-flow":
        interactionText = "Following the flow of energy through the system."
        break
      default:
        interactionText = `Activating ${interaction} interaction.`
    }

    const utterance = new SpeechSynthesisUtterance(interactionText)
    utterance.rate = 0.9
    utterance.pitch = 1.0
    
    speechSynthesis.speak(utterance)
  }

  // Enhanced AR interaction handlers with real-time visualization
  const updateRealTimeArData = () => {
    if (!selectedTopic) return

    const newData: any = {}
    
    // Simulate real-time data for different AR elements
    selectedTopic.content?.sections?.forEach((section) => {
      if (section.content?.arElements?.realTimeData) {
        Object.keys(section.content.arElements.realTimeData).forEach((key) => {
          newData[key] = {
            value: Math.random() * 100,
            trend: Math.random() > 0.5 ? 'up' : 'down',
            timestamp: new Date().toISOString(),
            intensity: Math.random() * 10,
            particles: Math.floor(Math.random() * 50) + 10
          }
        })
      }
    })

    setRealTimeArData(newData)
    
    // Update visualization data for active AR model
    if (currentArModel) {
      setArVisualizationData({
        modelId: currentArModel,
        animationIntensity: Math.random() * 5 + 1,
        particleCount: Math.floor(Math.random() * 100) + 20,
        energyLevel: Math.random() * 100,
        temperature: Math.random() * 40 + 20,
        pressure: Math.random() * 10 + 1,
        timestamp: Date.now()
      })
    }
  }

  const handleArGestureInteraction = (gestureType: string, data: any) => {
    if (!speechSynthesis || !currentArModel) return

    let feedbackText = ""
    switch (gestureType) {
      case 'pinch':
        if (data.scale > 1) {
          feedbackText = "Zooming in to examine molecular structure in detail."
          setArAnimationSpeed(data.scale)
        } else {
          feedbackText = "Zooming out for broader view of the system."
          setArAnimationSpeed(Math.max(0.5, data.scale))
        }
        break
      case 'rotate':
        feedbackText = "Rotating model to view from different angles. Notice the spatial relationships."
        break
      default:
        feedbackText = `Gesture ${gestureType} activated.`
    }

    // Provide haptic feedback if available
    if (navigator.vibrate) {
      navigator.vibrate([50, 50, 100])
    }

    // Voice feedback
    const utterance = new SpeechSynthesisUtterance(feedbackText)
    utterance.rate = 1.0
    utterance.pitch = 1.1
    speechSynthesis.speak(utterance)

    // Update real-time data to reflect interaction
    updateRealTimeArData()
  }

  const handleArTapInteraction = (x: number, y: number) => {
    if (!currentArModel || !selectedTopic) return

    // Find AR elements near tap coordinates (simplified)
    const arElements = selectedTopic.content?.introduction?.arElements?.["3dModels"] || []
    const currentModel = arElements.find(model => model.id === currentArModel)
    
    if (currentModel && currentModel.interactions) {
      const randomInteraction = currentModel.interactions[Math.floor(Math.random() * currentModel.interactions.length)]
      simulateArInteraction(randomInteraction, currentArModel)
      
      // Set selected element for detailed view
      setSelectedArElement(`hotspot-${Date.now()}`)
      setTimeout(() => setSelectedArElement(null), 3000)
    }
  }

  const handleArDoubleTapInteraction = (x: number, y: number) => {
    if (!currentArModel) return

    // Toggle AR mode on double tap
    setArMode(prev => {
      const modes: Array<'preview' | 'full' | 'overlay'> = ['preview', 'full', 'overlay']
      const currentIndex = modes.indexOf(prev)
      return modes[(currentIndex + 1) % modes.length]
    })

    if (speechSynthesis) {
      const modeText = arMode === 'preview' ? 'full immersive mode' : 
                      arMode === 'full' ? 'overlay mode' : 'preview mode'
      const utterance = new SpeechSynthesisUtterance(`Switching to ${modeText}.`)
      speechSynthesis.speak(utterance)
    }

    // Haptic feedback for mode change
    if (navigator.vibrate) {
      navigator.vibrate([100, 50, 100, 50, 200])
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "intermediate":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "advanced":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "biology":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "technology":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "physics":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
      case "chemistry":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  if (loading) {
    return (
      <div className={cn("space-y-6", className)}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded mb-2"></div>
                <div className="h-6 bg-muted rounded mb-4"></div>
                <div className="h-3 bg-muted rounded mb-2"></div>
                <div className="h-3 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Topic Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {topics.map((topic) => (
          <Card 
            key={topic.id}
            className={cn(
              "cursor-pointer transition-all duration-200 hover:shadow-lg",
              selectedTopic?.id === topic.id && "ring-2 ring-primary shadow-lg"
            )}
            onClick={() => handleTopicSelect(topic)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg line-clamp-2">{topic.title}</CardTitle>
                  <CardDescription className="mt-1 line-clamp-2">
                    {topic.description}
                  </CardDescription>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground ml-2 flex-shrink-0" />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge className={getCategoryColor(topic.category)}>
                  {topic.category}
                </Badge>
                <Badge variant="outline" className={getDifficultyColor(topic.difficulty)}>
                  {topic.difficulty}
                </Badge>
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {topic.estimatedDuration}
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Learning Objectives</span>
                  <span className="font-medium">{topic.learningObjectives?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Sections</span>
                  <span className="font-medium">{topic.content?.sections?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">AR Models</span>
                  <span className="font-medium">
                    {topic.content?.introduction?.arElements?.["3dModels"]?.length || 0}
                  </span>
                </div>
                {topic.interactiveQuiz && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Quizzes</span>
                    <span className="font-medium">{topic.interactiveQuiz.questions?.length || 0}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Selected Topic Details */}
      {selectedTopic && (
        <Card className="mt-8">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl">{selectedTopic.title}</CardTitle>
                <CardDescription className="mt-2 text-base">
                  {selectedTopic.description}
                </CardDescription>
                <div className="flex flex-wrap gap-2 mt-4">
                  <Badge className={getCategoryColor(selectedTopic.category)}>
                    {selectedTopic.category}
                  </Badge>
                  <Badge variant="outline" className={getDifficultyColor(selectedTopic.difficulty)}>
                    {selectedTopic.difficulty}
                  </Badge>
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {selectedTopic.estimatedDuration}
                  </Badge>
                </div>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="content">Content</TabsTrigger>
                <TabsTrigger value="audio">Audio</TabsTrigger>
                <TabsTrigger value="ar">AR Features</TabsTrigger>
                <TabsTrigger value="quiz">Quiz</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                {/* Learning Objectives */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Target className="h-5 w-5 mr-2" />
                    Learning Objectives
                  </h3>
                  <ul className="space-y-2">
                    {selectedTopic.learningObjectives?.map((objective, index) => (
                      <li key={index} className="flex items-start">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-sm">{objective}</span>
                      </li>
                    )) || (
                      <li className="text-sm text-muted-foreground">No learning objectives available</li>
                    )}
                  </ul>
                </div>

                {/* Features Overview */}
                {selectedTopic.features && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <Zap className="h-5 w-5 mr-2" />
                      Available Features
                    </h3>
                    <div className="grid gap-4 md:grid-cols-3">
                      {selectedTopic.features.arExperience && (
                        <div className="p-4 border rounded-lg">
                          <h4 className="font-medium mb-2 flex items-center">
                            <Eye className="h-4 w-4 mr-2" />
                            AR Experience
                          </h4>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            <li>• {selectedTopic.features.arExperience.interactions.join(", ")}</li>
                            <li>• {selectedTopic.features.arExperience.visualizations.join(", ")}</li>
                          </ul>
                        </div>
                      )}
                      
                      {selectedTopic.features.audioSystem && (
                        <div className="p-4 border rounded-lg">
                          <h4 className="font-medium mb-2 flex items-center">
                            <Headphones className="h-4 w-4 mr-2" />
                            Audio System
                          </h4>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            <li>• {selectedTopic.features.audioSystem.generation.join(", ")}</li>
                            <li>• {selectedTopic.features.audioSystem.controls.join(", ")}</li>
                          </ul>
                        </div>
                      )}
                      
                      {selectedTopic.features.intelligentContent && (
                        <div className="p-4 border rounded-lg">
                          <h4 className="font-medium mb-2 flex items-center">
                            <Brain className="h-4 w-4 mr-2" />
                            Intelligent Content
                          </h4>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            <li>• {selectedTopic.features.intelligentContent.autoGeneration}</li>
                            <li>• {selectedTopic.features.intelligentContent.adaptation}</li>
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="content" className="space-y-6">
                {/* Introduction */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Introduction</h3>
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-lg p-6 mb-6">
                    <p className="text-muted-foreground leading-relaxed text-base">
                      {selectedTopic.content?.introduction?.text || "No introduction available"}
                    </p>
                  </div>
                </div>

                {/* Detailed Reading Content */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <BookOpen className="h-5 w-5 mr-2" />
                    Detailed Reading Content
                  </h3>
                  <div className="space-y-6">
                    {selectedTopic.content?.sections?.map((section, index) => (
                      <div key={section.id} className="border rounded-lg p-6 bg-white dark:bg-gray-900 shadow-sm">
                        <div className="flex items-start justify-between mb-4">
                          <h4 className="font-semibold text-lg text-gray-900 dark:text-gray-100">
                            {section.title}
                          </h4>
                          <Badge variant="outline" className="text-xs">
                            Section {index + 1}
                          </Badge>
                        </div>
                        
                        {/* Main Content */}
                        <div className="prose prose-sm max-w-none mb-4">
                          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                            {section.content?.text || "No content available"}
                          </p>
                        </div>

                        {/* Key Concepts */}
                        {section.content?.keyConcepts && section.content.keyConcepts.length > 0 && (
                          <div className="mb-4">
                            <h5 className="text-sm font-semibold mb-3 text-gray-900 dark:text-gray-100">
                              Key Concepts
                            </h5>
                            <div className="grid gap-2">
                              {section.content.keyConcepts.map((concept, conceptIndex) => (
                                <div key={conceptIndex} className="flex items-start bg-blue-50 dark:bg-blue-950 rounded-lg p-3">
                                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                                  <div>
                                    <span className="font-medium text-sm text-blue-900 dark:text-blue-100">
                                      {concept}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {/* Key Terms */}
                        {section.content?.keyTerms && section.content.keyTerms.length > 0 && (
                          <div className="mb-4">
                            <h5 className="text-sm font-semibold mb-3 text-gray-900 dark:text-gray-100">
                              Important Terms
                            </h5>
                            <div className="grid gap-3 md:grid-cols-2">
                              {section.content.keyTerms.map((term, termIndex) => (
                                <div key={termIndex} className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                                  <div className="text-sm">
                                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                                      {term.term}:
                                    </span>
                                    <span className="text-gray-700 dark:text-gray-300 ml-2">
                                      {term.definition}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Examples */}
                        {section.content?.examples && section.content.examples.length > 0 && (
                          <div className="mb-4">
                            <h5 className="text-sm font-semibold mb-3 text-gray-900 dark:text-gray-100">
                              Examples
                            </h5>
                            <div className="space-y-2">
                              {section.content.examples.map((example, exampleIndex) => (
                                <div key={exampleIndex} className="bg-green-50 dark:bg-green-950 rounded-lg p-3 border-l-4 border-green-500">
                                  <p className="text-sm text-gray-700 dark:text-gray-300">
                                    <span className="font-medium">Example:</span> {example}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Learning Tips */}
                        {section.content?.learningTips && section.content.learningTips.length > 0 && (
                          <div className="mb-4">
                            <h5 className="text-sm font-semibold mb-3 text-gray-900 dark:text-gray-100">
                              Learning Tips
                            </h5>
                            <div className="space-y-2">
                              {section.content.learningTips.map((tip, tipIndex) => (
                                <div key={tipIndex} className="flex items-start bg-yellow-50 dark:bg-yellow-950 rounded-lg p-3">
                                  <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                                  <p className="text-sm text-gray-700 dark:text-gray-300">
                                    {tip}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )) || (
                      <div className="text-center py-8">
                        <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No content sections available</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Summary */}
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">
                    Chapter Summary
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                    {selectedTopic.content?.summary || "This chapter covers the fundamental concepts and principles that form the foundation of this topic. Through detailed explanations, examples, and interactive elements, you'll gain a comprehensive understanding of the subject matter."}
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="audio" className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Headphones className="h-5 w-5 mr-2" />
                    Audio Narration & Reading
                  </h3>
                  
                  {/* Introduction Audio */}
                  {selectedTopic.content?.introduction?.audioNarration && (
                    <div className="border rounded-lg p-6 mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
                      <div className="flex items-start justify-between mb-4">
                        <h4 className="font-semibold text-lg text-gray-900 dark:text-gray-100">
                          Introduction Audio
                        </h4>
                        <Badge variant="outline" className="text-xs">
                          {selectedTopic.content.introduction.audioNarration.estimatedDuration}s
                        </Badge>
                      </div>
                      
                      {/* Audio Description */}
                      <div className="mb-4">
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-base">
                          {selectedTopic.content.introduction.audioNarration.text}
                        </p>
                      </div>

                      {/* Voice Settings */}
                      {selectedTopic.content.introduction.audioNarration.voiceSettings && (
                        <div className="mb-4 p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <h5 className="text-sm font-semibold mb-2 text-gray-900 dark:text-gray-100">
                            Voice Settings
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="secondary" className="text-xs">
                              Tone: {selectedTopic.content.introduction.audioNarration.voiceSettings.tone}
                            </Badge>
                            <Badge variant="secondary" className="text-xs">
                              Pace: {selectedTopic.content.introduction.audioNarration.voiceSettings.pace}
                            </Badge>
                            {selectedTopic.content.introduction.audioNarration.voiceSettings.emphasis && (
                              <Badge variant="outline" className="text-xs">
                                Emphasis: {selectedTopic.content.introduction.audioNarration.voiceSettings.emphasis.length} points
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Audio Controls */}
                      <div className="flex items-center gap-3">
                        <Button
                          size="sm"
                          variant={isPlaying && currentAudio === 'intro' ? "default" : "outline"}
                          onClick={() => handleAudioPlay('intro', selectedTopic.content.introduction.audioNarration!.text)}
                          className="flex items-center gap-2"
                          disabled={!speechSynthesis}
                        >
                          {isPlaying && currentAudio === 'intro' ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4" />
                          )}
                          {isPlaying && currentAudio === 'intro' ? 'Playing...' : 'Play Audio'}
                        </Button>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Listen to the full introduction
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Section Audio */}
                  <div className="space-y-6">
                    {selectedTopic.content?.sections?.map((section, index) => (
                      section.content?.audioNarration && (
                        <div key={section.id} className="border rounded-lg p-6 bg-white dark:bg-gray-900 shadow-sm">
                          <div className="flex items-start justify-between mb-4">
                            <h4 className="font-semibold text-lg text-gray-900 dark:text-gray-100">
                              {section.title}
                            </h4>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                Section {index + 1}
                              </Badge>
                              <Badge variant="secondary" className="text-xs">
                                {section.content.audioNarration.estimatedDuration}s
                              </Badge>
                            </div>
                          </div>
                          
                          {/* Audio Description */}
                          <div className="mb-4">
                            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                              {section.content.audioNarration.text}
                            </p>
                          </div>

                          {/* Voice Settings */}
                          {section.content.audioNarration.voiceSettings && (
                            <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                              <h5 className="text-sm font-semibold mb-2 text-gray-900 dark:text-gray-100">
                                Voice Settings
                              </h5>
                              <div className="flex flex-wrap gap-2">
                                <Badge variant="secondary" className="text-xs">
                                  Tone: {section.content.audioNarration.voiceSettings.tone}
                                </Badge>
                                <Badge variant="secondary" className="text-xs">
                                  Pace: {section.content.audioNarration.voiceSettings.pace}
                                </Badge>
                                {section.content.audioNarration.voiceSettings.emphasis && (
                                  <Badge variant="outline" className="text-xs">
                                    Emphasis: {section.content.audioNarration.voiceSettings.emphasis.length} points
                                  </Badge>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Audio Controls */}
                          <div className="flex items-center gap-3">
                            <Button
                              size="sm"
                              variant={isPlaying && currentAudio === section.id ? "default" : "outline"}
                              onClick={() => handleAudioPlay(section.id, section.content.audioNarration!.text)}
                              className="flex items-center gap-2"
                              disabled={!speechSynthesis}
                            >
                              {isPlaying && currentAudio === section.id ? (
                                <Pause className="h-4 w-4" />
                              ) : (
                                <Play className="h-4 w-4" />
                              )}
                              {isPlaying && currentAudio === section.id ? 'Playing...' : 'Play Audio'}
                            </Button>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              Listen to this section
                            </div>
                          </div>
                        </div>
                      )
                    )) || (
                      <div className="text-center py-8">
                        <Headphones className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No audio content available</p>
                      </div>
                    )}
                  </div>

                  {/* Audio Learning Tips */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 rounded-lg p-6 mt-6">
                    <h4 className="font-semibold text-lg mb-3 text-gray-900 dark:text-gray-100">
                      Audio Learning Tips
                    </h4>
                    <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                      <p>• Listen to each audio segment while following along with the text</p>
                      <p>• Take notes on key concepts mentioned in the audio</p>
                      <p>• Replay sections that you find challenging</p>
                      <p>• Use the audio as a review tool after reading the content</p>
                    </div>
                  </div>

                  {/* Speech Synthesis Status */}
                  {!speechSynthesis && (
                    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950 dark:to-orange-950 rounded-lg p-4 mt-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          <strong>Note:</strong> Text-to-speech is not available in this browser. 
                          The audio buttons will read the text aloud using your browser's built-in speech synthesis.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="ar" className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Eye className="h-5 w-5 mr-2" />
                    Real-Time AR Visualization System
                  </h3>
                  
                  {/* Enhanced AR Overview with Real-Time Data */}
                  <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950 dark:to-indigo-950 rounded-lg p-6 mb-6 border-2 border-purple-300">
                    <h4 className="font-semibold text-xl mb-3 text-gray-900 dark:text-gray-100 flex items-center">
                      <Sparkles className="h-6 w-6 mr-2 text-purple-600" />
                      🔴 LIVE Interactive AR Learning Experience
                    </h4>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg mb-4">
                      Experience {selectedTopic.title} through immersive Augmented Reality with REAL-TIME data visualization. 
                      Use gesture controls (tap, pinch, rotate) to interact with 3D models while exploring live data streams.
                    </p>
                    
                    {/* Real-Time AR Status Dashboard */}
                    <div className="grid gap-4 md:grid-cols-3 mb-4">
                      <div className="bg-white/30 dark:bg-black/30 rounded-lg p-4 border border-blue-300">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-blue-700 dark:text-blue-300">AR Mode:</span>
                          <Badge variant={arActive ? "default" : "outline"} className={arActive ? "bg-green-600 animate-pulse" : ""}>
                            {arActive ? `🟢 ${arMode.toUpperCase()}` : '⚫ Inactive'}
                          </Badge>
                        </div>
                        {arActive && (
                          <div className="mt-2 text-sm text-blue-600 dark:text-blue-400">
                            Model: {currentArModel || 'None'} • Speed: {arAnimationSpeed.toFixed(1)}x
                          </div>
                        )}
                      </div>
                      
                      <div className="bg-white/30 dark:bg-black/30 rounded-lg p-4 border border-green-300">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-green-700 dark:text-green-300">🎯 Gesture Control:</span>
                          <Badge variant="outline" className="bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300">
                            {gestureState.isGesturing ? '🟢 Active' : '⚫ Ready'}
                          </Badge>
                        </div>
                        <div className="mt-2 text-sm text-green-600 dark:text-green-400">
                          Scale: {gestureState.scale.toFixed(1)}x • Rotation: {gestureState.rotation.toFixed(0)}°
                        </div>
                      </div>
                      
                      <div className="bg-white/30 dark:bg-black/30 rounded-lg p-4 border border-orange-300">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-orange-700 dark:text-orange-300">📊 Live Data:</span>
                          <Badge variant="outline" className="bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 animate-pulse">
                            🔴 Streaming
                          </Badge>
                        </div>
                        <div className="mt-2 text-sm text-orange-600 dark:text-orange-400">
                          {Object.keys(realTimeArData).length} data streams active
                        </div>
                      </div>
                    </div>
                    
                    {/* AR Interaction Tips */}
                    <div className="bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900 dark:to-orange-900 rounded-lg p-4 border-l-4 border-yellow-500">
                      <h5 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">🎮 AR Interaction Guide:</h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-yellow-700 dark:text-yellow-300">
                        <div>• <strong>Single Tap:</strong> Activate hotspots & labels</div>
                        <div>• <strong>Double Tap:</strong> Switch AR modes (Preview/Full/Overlay)</div>
                        <div>• <strong>Pinch:</strong> Zoom in/out for detailed examination</div>
                        <div>• <strong>Drag:</strong> Rotate models to view all angles</div>
                      </div>
                    </div>

                    {/* Real-Time Data Visualization */}
                    {Object.keys(realTimeArData).length > 0 && (
                      <div className="mt-6 bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-950 dark:to-blue-950 rounded-lg p-4 border border-cyan-300">
                        <h5 className="font-semibold text-cyan-800 dark:text-cyan-200 mb-3 flex items-center">
                          <BarChart3 className="h-4 w-4 mr-2" />
                          📈 Real-Time AR Data Visualization
                        </h5>
                        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                          {Object.entries(realTimeArData).map(([key, data]: [string, any]) => (
                            <div key={key} className="bg-white/50 dark:bg-black/30 rounded-lg p-3 border border-cyan-200">
                              <div className="flex justify-between items-center mb-2">
                                <span className="font-medium text-cyan-700 dark:text-cyan-300 capitalize">
                                  {key.replace(/([A-Z])/g, ' $1')}
                                </span>
                                <Badge variant="outline" className={`text-xs ${
                                  data.trend === 'up' ? 'text-green-600 border-green-300' : 'text-red-600 border-red-300'
                                }`}>
                                  {data.trend === 'up' ? '↗️' : '↘️'} {data.value?.toFixed(1)}
                                </Badge>
                              </div>
                              <Progress 
                                value={data.value || 0} 
                                className="h-2 mb-2" 
                              />
                              <div className="text-xs text-cyan-600 dark:text-cyan-400">
                                Intensity: {data.intensity?.toFixed(1)} • Particles: {data.particles}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Introduction AR */}
                  {selectedTopic.content?.introduction?.arElements?.["3dModels"] && (
                    <div className="border rounded-lg p-6 mb-6 bg-white dark:bg-gray-900 shadow-sm">
                      <div className="flex items-start justify-between mb-4">
                        <h4 className="font-semibold text-lg text-gray-900 dark:text-gray-100">
                          Introduction AR Models
                        </h4>
                        <Badge variant="outline" className="text-xs">
                          Interactive 3D
                        </Badge>
                      </div>
                      
                      <div className="space-y-4">
                        {selectedTopic.content.introduction.arElements["3dModels"].map((model, index) => (
                          <div key={model.id} className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 rounded-lg p-4">
                            <div className="flex items-start justify-between mb-3">
                              <h5 className="font-semibold text-base text-gray-900 dark:text-gray-100">
                                {model.description}
                              </h5>
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="text-xs">
                                  Position: {model.position}
                                </Badge>
                                {currentArModel === model.id && (
                                  <Badge variant="default" className="text-xs bg-green-600">
                                    Active
                                  </Badge>
                                )}
                              </div>
                            </div>

                            {/* Enhanced 3D Model Simulation with Real-Time Gesture Integration */}
                            <div 
                              ref={currentArModel === model.id ? arElementRef : undefined}
                              className="mb-4"
                            >
                              <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 rounded-xl p-6 h-64 flex items-center justify-center relative overflow-hidden border-2 border-dashed border-blue-300">
                                {currentArModel === model.id ? (
                                  <div className="text-center relative">
                                    {/* Real-time AR visualization */}
                                    <div 
                                      className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl mx-auto mb-3 animate-pulse shadow-lg"
                                      style={{
                                        transform: `scale(${gestureState.scale}) rotate(${gestureState.rotation}deg)`,
                                        transition: 'transform 0.3s ease'
                                      }}
                                    >
                                      <div className="w-full h-full bg-white/20 rounded-xl flex items-center justify-center">
                                        <Sparkles className="h-8 w-8 text-white animate-spin" />
                                      </div>
                                    </div>
                                    
                                    {/* Real-time data overlay */}
                                    {arVisualizationData.modelId === model.id && (
                                      <div className="absolute inset-0 pointer-events-none">
                                        {/* Animated particles */}
                                        {Array.from({ length: Math.min(arVisualizationData.particleCount || 0, 10) }).map((_, i) => (
                                          <div
                                            key={i}
                                            className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-ping"
                                            style={{
                                              left: `${Math.random() * 100}%`,
                                              top: `${Math.random() * 100}%`,
                                              animationDelay: `${i * 0.2}s`
                                            }}
                                          />
                                        ))}
                                        
                                        {/* Energy level indicator */}
                                        <div className="absolute bottom-2 left-2 bg-green-500/80 text-white text-xs px-2 py-1 rounded">
                                          Energy: {arVisualizationData.energyLevel?.toFixed(0)}%
                                        </div>
                                        
                                        {/* Temperature indicator */}
                                        <div className="absolute top-2 right-2 bg-red-500/80 text-white text-xs px-2 py-1 rounded">
                                          {arVisualizationData.temperature?.toFixed(1)}°C
                                        </div>
                                      </div>
                                    )}
                                    
                                    <p className="text-base font-semibold text-blue-700 dark:text-blue-300">🟢 3D Model ACTIVE</p>
                                    <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                                      {arAudioPlaying ? "🔊 Audio playing..." : "📱 Use gestures to interact"}
                                    </p>
                                    <p className="text-xs text-blue-500 dark:text-blue-500 mt-2">
                                      Scale: {gestureState.scale.toFixed(1)}x • Rotation: {gestureState.rotation.toFixed(0)}°
                                    </p>
                                  </div>
                                ) : (
                                  <div className="text-center">
                                    <div className="w-20 h-20 bg-gray-300 dark:bg-gray-600 rounded-xl mx-auto mb-3 flex items-center justify-center">
                                      <Eye className="h-8 w-8 text-gray-500" />
                                    </div>
                                    <p className="text-base text-gray-600 dark:text-gray-400">3D Model Preview</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">Click to activate real-time AR</p>
                                  </div>
                                )}
                                
                                {/* Interactive gesture hints */}
                                {currentArModel === model.id && (
                                  <div className="absolute top-2 left-2 space-y-1">
                                    <div className="bg-white/90 dark:bg-black/90 text-xs px-2 py-1 rounded text-blue-700 dark:text-blue-300">
                                      📱 Tap to interact
                                    </div>
                                    <div className="bg-white/90 dark:bg-black/90 text-xs px-2 py-1 rounded text-purple-700 dark:text-purple-300">
                                      🤏 Pinch to zoom
                                    </div>
                                  </div>
                                )}
                              </div>
                              
                              {/* Enhanced AR Control Buttons */}
                              <div className="flex gap-3 mt-4">
                                {currentArModel === model.id ? (
                                  <>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => handleArModelDeactivate()}
                                      className="flex items-center gap-2"
                                    >
                                      <Eye className="h-4 w-4" />
                                      Exit AR
                                    </Button>
                                    
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        setArMode(prev => {
                                          const modes: Array<'preview' | 'full' | 'overlay'> = ['preview', 'full', 'overlay']
                                          const currentIndex = modes.indexOf(prev)
                                          return modes[(currentIndex + 1) % modes.length]
                                        })
                                      }}
                                      className="flex items-center gap-2"
                                    >
                                      <Target className="h-4 w-4" />
                                      Mode: {arMode}
                                    </Button>
                                  </>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="default"
                                    onClick={() => handleArModelActivate(model.id, model.description)}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
                                  >
                                    <Sparkles className="h-4 w-4" />
                                    Activate Real-Time AR
                                  </Button>
                                )}
                                
                                {arAudioPlaying && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => speechSynthesis?.cancel()}
                                    className="flex items-center gap-2"
                                  >
                                    <Pause className="h-4 w-4" />
                                    Stop Audio
                                  </Button>
                                )}
                              </div>
                            </div>
                            
                            {/* Animations */}
                            {model.animations && model.animations.length > 0 && (
                              <div className="mb-3">
                                <h6 className="text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                  Available Animations
                                </h6>
                                <div className="flex flex-wrap gap-2">
                                  {model.animations.map((animation, animIndex) => (
                                    <Button
                                      key={animIndex}
                                      size="sm"
                                      variant="outline"
                                      className="text-xs h-6"
                                      onClick={() => simulateArInteraction(animation, model.id)}
                                      disabled={!arActive || currentArModel !== model.id}
                                    >
                                      {animation}
                                    </Button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Interactions */}
                            {model.interactions && model.interactions.length > 0 && (
                              <div className="mb-3">
                                <h6 className="text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                  Interactive Controls
                                </h6>
                                <div className="flex flex-wrap gap-2">
                                  {model.interactions.map((interaction, intIndex) => (
                                    <Button
                                      key={intIndex}
                                      size="sm"
                                      variant="default"
                                      className="text-xs h-6 bg-blue-600 hover:bg-blue-700"
                                      onClick={() => simulateArInteraction(interaction, model.id)}
                                      disabled={!arActive || currentArModel !== model.id}
                                    >
                                      {interaction}
                                    </Button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* AR Instructions */}
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-3 mt-3">
                              <h6 className="text-sm font-medium mb-2 text-gray-900 dark:text-gray-100">
                                How to Use
                              </h6>
                              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                                <li>• Click "Activate AR" to start the 3D model with audio explanation</li>
                                <li>• Use interaction buttons to explore different features</li>
                                <li>• Audio will play automatically when AR is active</li>
                                <li>• Click "Exit AR" to stop the experience</li>
                              </ul>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Section AR */}
                  <div className="space-y-6">
                    {selectedTopic.content?.sections?.map((section, index) => (
                      section.content?.arElements && (
                        <div key={section.id} className="border rounded-lg p-6 bg-white dark:bg-gray-900 shadow-sm">
                          <div className="flex items-start justify-between mb-4">
                            <h4 className="font-semibold text-lg text-gray-900 dark:text-gray-100">
                              {section.title}
                            </h4>
                            <Badge variant="outline" className="text-xs">
                              Section {index + 1}
                            </Badge>
                          </div>
                          
                          {/* 3D Models */}
                          {section.content.arElements["3dModels"] && (
                            <div className="mb-6">
                              <h5 className="font-semibold text-base mb-3 text-gray-900 dark:text-gray-100">
                                3D Interactive Models
                              </h5>
                              <div className="space-y-4">
                                {section.content.arElements["3dModels"].map((model, modelIndex) => (
                                  <div key={model.id} className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 rounded-lg p-4">
                                    <div className="flex items-start justify-between mb-3">
                                      <h6 className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                                        {model.description}
                                      </h6>
                                      <div className="flex items-center gap-2">
                                        <Badge variant="secondary" className="text-xs">
                                          Position: {model.position}
                                        </Badge>
                                        {currentArModel === model.id && (
                                          <Badge variant="default" className="text-xs bg-green-600">
                                            Active
                                          </Badge>
                                        )}
                                      </div>
                                    </div>

                                    {/* 3D Model Simulation */}
                                    <div className="mb-3">
                                      <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3 h-32 flex items-center justify-center relative overflow-hidden">
                                        {currentArModel === model.id ? (
                                          <div className="text-center">
                                            <div className="w-12 h-12 bg-green-500 rounded-lg mx-auto mb-1 animate-pulse"></div>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">3D Model Active</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-500">
                                              {arAudioPlaying ? "Audio playing..." : "Ready"}
                                            </p>
                                          </div>
                                        ) : (
                                          <div className="text-center">
                                            <div className="w-12 h-12 bg-gray-300 dark:bg-gray-600 rounded-lg mx-auto mb-1"></div>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">3D Preview</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-500">Click to activate</p>
                                          </div>
                                        )}
                                      </div>
                                      
                                      {/* AR Control Buttons */}
                                      <div className="flex gap-1 mt-2">
                                        {currentArModel === model.id ? (
                                          <Button
                                            size="sm"
                                            variant="destructive"
                                            onClick={() => handleArModelDeactivate()}
                                            className="flex items-center gap-1 text-xs h-6"
                                          >
                                            <Eye className="h-3 w-3" />
                                            Exit
                                          </Button>
                                        ) : (
                                          <Button
                                            size="sm"
                                            variant="default"
                                            onClick={() => handleArModelActivate(model.id, model.description)}
                                            className="flex items-center gap-1 text-xs h-6 bg-green-600 hover:bg-green-700"
                                          >
                                            <Eye className="h-3 w-3" />
                                            Activate
                                          </Button>
                                        )}
                                        
                                        {arAudioPlaying && (
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => speechSynthesis?.cancel()}
                                            className="flex items-center gap-1 text-xs h-6"
                                          >
                                            <Pause className="h-3 w-3" />
                                            Stop
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                    
                                    {model.animations && model.animations.length > 0 && (
                                      <div className="mb-3">
                                        <h6 className="text-xs font-medium mb-2 text-gray-700 dark:text-gray-300">
                                          Animations
                                        </h6>
                                        <div className="flex flex-wrap gap-1">
                                          {model.animations.map((animation, animIndex) => (
                                            <Button
                                              key={animIndex}
                                              size="sm"
                                              variant="outline"
                                              className="text-xs h-5 px-2"
                                              onClick={() => simulateArInteraction(animation, model.id)}
                                              disabled={!arActive || currentArModel !== model.id}
                                            >
                                              {animation}
                                            </Button>
                                          ))}
                                        </div>
                                      </div>
                                    )}

                                    {model.interactions && model.interactions.length > 0 && (
                                      <div className="mb-3">
                                        <h6 className="text-xs font-medium mb-2 text-gray-700 dark:text-gray-300">
                                          Interactions
                                        </h6>
                                        <div className="flex flex-wrap gap-1">
                                          {model.interactions.map((interaction, intIndex) => (
                                            <Button
                                              key={intIndex}
                                              size="sm"
                                              variant="default"
                                              className="text-xs h-5 px-2 bg-green-600 hover:bg-green-700"
                                              onClick={() => simulateArInteraction(interaction, model.id)}
                                              disabled={!arActive || currentArModel !== model.id}
                                            >
                                              {interaction}
                                            </Button>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Enhanced Real-Time Data with Live AR Integration */}
                          {section.content.arElements.realTimeData && (
                            <div className="mb-4">
                              <h5 className="font-semibold text-xl mb-4 text-gray-900 dark:text-gray-100 flex items-center">
                                <BarChart3 className="h-5 w-5 mr-2 text-orange-600" />
                                🔴 Real-Time Data Visualization & AR Integration
                              </h5>
                              <div className="grid gap-4 md:grid-cols-2">
                                {Object.entries(section.content.arElements.realTimeData).map(([key, data]: [string, any]) => {
                                  const liveData = realTimeArData[key] || {
                                    value: Math.random() * 100,
                                    trend: 'up',
                                    intensity: Math.random() * 10,
                                    particles: Math.floor(Math.random() * 50) + 10
                                  }
                                  
                                  return (
                                    <div key={key} className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950 rounded-xl p-6 border-2 border-orange-300 shadow-lg">
                                      <div className="flex justify-between items-start mb-3">
                                        <span className="font-bold text-lg text-gray-900 dark:text-gray-100 capitalize flex items-center">
                                          <Zap className="h-4 w-4 mr-2 text-orange-600" />
                                          {key.replace(/([A-Z])/g, ' $1')}
                                        </span>
                                        <div className="flex items-center gap-2">
                                          <Badge variant="outline" className="text-xs bg-white dark:bg-gray-800">
                                            {data.units}
                                          </Badge>
                                          <Badge 
                                            variant="outline" 
                                            className={`text-xs animate-pulse ${
                                              liveData.trend === 'up' ? 'bg-green-100 text-green-700 border-green-300' : 'bg-red-100 text-red-700 border-red-300'
                                            }`}
                                          >
                                            {liveData.trend === 'up' ? '↗️ RISING' : '↘️ FALLING'}
                                          </Badge>
                                        </div>
                                      </div>
                                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                        {data.description}
                                      </p>
                                      
                                      {/* Enhanced Real-Time Visualization */}
                                      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 mb-4">
                                        <div className="flex justify-between items-center mb-3">
                                          <span className="text-2xl font-bold text-orange-600">
                                            {liveData.value.toFixed(1)} {data.units}
                                          </span>
                                          <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                                            <span className="text-xs text-gray-500">LIVE</span>
                                          </div>
                                        </div>
                                        
                                        {/* Progress bar with animation */}
                                        <div className="mb-3">
                                          <Progress 
                                            value={liveData.value} 
                                            className="h-3 bg-gray-200 dark:bg-gray-700" 
                                          />
                                          <div className="flex justify-between text-xs text-gray-500 mt-1">
                                            <span>0</span>
                                            <span>Current: {liveData.value.toFixed(1)}</span>
                                            <span>100</span>
                                          </div>
                                        </div>
                                        
                                        {/* Live metrics */}
                                        <div className="grid grid-cols-2 gap-3 text-sm">
                                          <div className="bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900 dark:to-cyan-900 rounded-lg p-2">
                                            <div className="text-xs text-blue-600 dark:text-blue-400">Intensity</div>
                                            <div className="font-bold text-blue-800 dark:text-blue-200">
                                              {liveData.intensity?.toFixed(2)}
                                            </div>
                                          </div>
                                          <div className="bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900 dark:to-pink-900 rounded-lg p-2">
                                            <div className="text-xs text-purple-600 dark:text-purple-400">Particles</div>
                                            <div className="font-bold text-purple-800 dark:text-purple-200">
                                              {liveData.particles}
                                            </div>
                                          </div>
                                        </div>
                                        
                                        {/* AR Integration Status */}
                                        {arActive && currentArModel && (
                                          <div className="mt-3 p-2 bg-green-100 dark:bg-green-900 rounded-lg border border-green-300">
                                            <div className="flex items-center gap-2">
                                              <Sparkles className="h-4 w-4 text-green-600 animate-spin" />
                                              <span className="text-sm font-medium text-green-800 dark:text-green-200">
                                                🟢 Live AR Model Sync: {currentArModel}
                                              </span>
                                            </div>
                                            <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                                              Data updates every 2 seconds • Gesture controls active
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                      
                                      {/* Data factors */}
                                      {data.factors && data.factors.length > 0 && (
                                        <div>
                                          <h6 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                                            🧠 Influencing Factors:
                                          </h6>
                                          <div className="flex flex-wrap gap-1">
                                            {data.factors.map((factor: string, index: number) => (
                                              <Badge 
                                                key={index} 
                                                variant="secondary" 
                                                className="text-xs bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300"
                                              >
                                                {factor}
                                              </Badge>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  )
                                })}
                              </div>
                              
                              {/* Real-Time Data Controls */}
                              <div className="mt-6 bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900 rounded-xl p-4 border border-blue-200">
                                <h6 className="font-semibold text-base mb-3 text-gray-900 dark:text-gray-100 flex items-center">
                                  🎆 Live Data Interaction Controls
                                </h6>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      updateRealTimeArData()
                                      if (navigator.vibrate) navigator.vibrate(50)
                                    }}
                                    className="flex items-center gap-2"
                                  >
                                    <BarChart3 className="h-4 w-4" />
                                    Refresh Data
                                  </Button>
                                  
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setArAnimationSpeed(prev => prev === 1 ? 2 : prev === 2 ? 0.5 : 1)
                                      if (speechSynthesis) {
                                        const speed = arAnimationSpeed === 1 ? 'double' : arAnimationSpeed === 2 ? 'half' : 'normal'
                                        const utterance = new SpeechSynthesisUtterance(`Animation speed set to ${speed}.`)
                                        speechSynthesis.speak(utterance)
                                      }
                                    }}
                                    className="flex items-center gap-2"
                                  >
                                    <Zap className="h-4 w-4" />
                                    Speed: {arAnimationSpeed}x
                                  </Button>
                                  
                                  <Button
                                    size="sm"
                                    variant={arActive ? "default" : "outline"}
                                    onClick={() => {
                                      if (arActive) {
                                        handleArModelDeactivate()
                                      } else {
                                        // Activate first available model
                                        const firstModel = section.content.arElements?.["3dModels"]?.[0]
                                        if (firstModel) {
                                          handleArModelActivate(firstModel.id, firstModel.description)
                                        }
                                      }
                                    }}
                                    className="flex items-center gap-2"
                                  >
                                    <Eye className="h-4 w-4" />
                                    {arActive ? 'Exit AR' : 'View in AR'}
                                  </Button>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* AR Learning Tips */}
                          <div className="bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-950 dark:to-amber-950 rounded-lg p-4">
                            <h6 className="font-semibold text-sm mb-2 text-gray-900 dark:text-gray-100">
                              AR Learning Tips
                            </h6>
                            <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                              <li>• Move around the 3D model to see it from different angles</li>
                              <li>• Use pinch gestures to zoom in and examine details</li>
                              <li>• Tap and hold to access additional information</li>
                              <li>• Try different lighting conditions for better visibility</li>
                            </ul>
                          </div>
                        </div>
                      )
                    )) || (
                      <div className="text-center py-8">
                        <Eye className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No AR content available</p>
                      </div>
                    )}
                  </div>

                  {/* Enhanced AR Gesture Training & Experience Modes */}
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 rounded-xl p-6 border-2 border-indigo-300">
                    <h4 className="font-bold text-xl mb-4 text-gray-900 dark:text-gray-100 flex items-center">
                      <Target className="h-6 w-6 mr-2 text-indigo-600" />
                      🎯 AR Gesture Training & Experience Modes
                    </h4>
                    
                    <div className="grid gap-6 md:grid-cols-2">
                      {/* Gesture Training */}
                      <div className="bg-white/50 dark:bg-black/30 rounded-xl p-5 border border-indigo-200">
                        <h5 className="font-semibold text-lg mb-3 text-indigo-800 dark:text-indigo-200 flex items-center">
                          <Eye className="h-5 w-5 mr-2" />
                          📱 Gesture Controls Training
                        </h5>
                        
                        <div className="space-y-3">
                          <div className="flex items-center justify-between p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">👆</span>
                              <span className="font-medium">Single Tap</span>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                if (speechSynthesis) {
                                  const utterance = new SpeechSynthesisUtterance("Single tap activates hotspots and labels. Try tapping on any AR model element.")
                                  speechSynthesis.speak(utterance)
                                }
                              }}
                              className="text-xs"
                            >
                              Practice
                            </Button>
                          </div>
                          
                          <div className="flex items-center justify-between p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">🤏</span>
                              <span className="font-medium">Pinch Zoom</span>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                if (speechSynthesis) {
                                  const utterance = new SpeechSynthesisUtterance("Pinch with two fingers to zoom in and out. Use this to examine molecular details.")
                                  speechSynthesis.speak(utterance)
                                }
                              }}
                              className="text-xs"
                            >
                              Practice
                            </Button>
                          </div>
                          
                          <div className="flex items-center justify-between p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">🔄</span>
                              <span className="font-medium">Drag Rotate</span>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                if (speechSynthesis) {
                                  const utterance = new SpeechSynthesisUtterance("Drag to rotate models and view from different angles. Great for understanding 3D structures.")
                                  speechSynthesis.speak(utterance)
                                }
                              }}
                              className="text-xs"
                            >
                              Practice
                            </Button>
                          </div>
                          
                          <div className="flex items-center justify-between p-3 bg-orange-100 dark:bg-orange-900 rounded-lg">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">👍</span>
                              <span className="font-medium">Double Tap</span>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                handleArDoubleTapInteraction(0, 0)
                              }}
                              className="text-xs"
                            >
                              Try Now
                            </Button>
                          </div>
                        </div>
                        
                        {/* Gesture Practice Status */}
                        <div className="mt-4 p-3 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-indigo-800 dark:text-indigo-200">Gesture Practice Score</span>
                            <Badge variant="outline" className="bg-indigo-200 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-300">
                              {gestureState.isGesturing ? '🟢 Active' : '⚫ Ready'}
                            </Badge>
                          </div>
                          <Progress value={50} className="h-2" />
                          <div className="text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                            Practice more gestures to improve your AR interaction skills!
                          </div>
                        </div>
                      </div>
                      
                      {/* AR Experience Modes */}
                      <div className="bg-white/50 dark:bg-black/30 rounded-xl p-5 border border-purple-200">
                        <h5 className="font-semibold text-lg mb-3 text-purple-800 dark:text-purple-200 flex items-center">
                          <Sparkles className="h-5 w-5 mr-2" />
                          🎆 AR Experience Modes
                        </h5>
                        
                        <div className="space-y-3">
                          <div 
                            className={`p-4 rounded-lg cursor-pointer transition-all ${
                              arMode === 'preview' 
                                ? 'bg-blue-200 dark:bg-blue-800 ring-2 ring-blue-400' 
                                : 'bg-blue-50 dark:bg-blue-950 hover:bg-blue-100 dark:hover:bg-blue-900'
                            }`}
                            onClick={() => {
                              setArMode('preview')
                              if (speechSynthesis) {
                                const utterance = new SpeechSynthesisUtterance("Preview mode activated. Basic AR models with simple interactions.")
                                speechSynthesis.speak(utterance)
                              }
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h6 className="font-medium text-blue-800 dark:text-blue-200">🔍 Preview Mode</h6>
                                <p className="text-sm text-blue-600 dark:text-blue-400">Simple AR models with basic interactions</p>
                              </div>
                              {arMode === 'preview' && <Badge variant="default" className="bg-blue-600">✓ Active</Badge>}
                            </div>
                          </div>
                          
                          <div 
                            className={`p-4 rounded-lg cursor-pointer transition-all ${
                              arMode === 'full' 
                                ? 'bg-green-200 dark:bg-green-800 ring-2 ring-green-400' 
                                : 'bg-green-50 dark:bg-green-950 hover:bg-green-100 dark:hover:bg-green-900'
                            }`}
                            onClick={() => {
                              setArMode('full')
                              if (speechSynthesis) {
                                const utterance = new SpeechSynthesisUtterance("Full immersive mode activated. Complete AR experience with all features.")
                                speechSynthesis.speak(utterance)
                              }
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h6 className="font-medium text-green-800 dark:text-green-200">🎆 Full Immersive</h6>
                                <p className="text-sm text-green-600 dark:text-green-400">Complete AR experience with real-time data</p>
                              </div>
                              {arMode === 'full' && <Badge variant="default" className="bg-green-600">✓ Active</Badge>}
                            </div>
                          </div>
                          
                          <div 
                            className={`p-4 rounded-lg cursor-pointer transition-all ${
                              arMode === 'overlay' 
                                ? 'bg-purple-200 dark:bg-purple-800 ring-2 ring-purple-400' 
                                : 'bg-purple-50 dark:bg-purple-950 hover:bg-purple-100 dark:hover:bg-purple-900'
                            }`}
                            onClick={() => {
                              setArMode('overlay')
                              if (speechSynthesis) {
                                const utterance = new SpeechSynthesisUtterance("Overlay mode activated. AR elements integrated with real environment.")
                                speechSynthesis.speak(utterance)
                              }
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h6 className="font-medium text-purple-800 dark:text-purple-200">🌐 Overlay Mode</h6>
                                <p className="text-sm text-purple-600 dark:text-purple-400">AR elements overlay on real environment</p>
                              </div>
                              {arMode === 'overlay' && <Badge variant="default" className="bg-purple-600">✓ Active</Badge>}
                            </div>
                          </div>
                        </div>
                        
                        {/* Current Mode Status */}
                        <div className="mt-4 p-3 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900 dark:to-pink-900 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <Sparkles className="h-4 w-4 text-purple-600 animate-pulse" />
                            <span className="font-medium text-purple-800 dark:text-purple-200">
                              Current Mode: {arMode.charAt(0).toUpperCase() + arMode.slice(1)}
                            </span>
                          </div>
                          <div className="text-xs text-purple-600 dark:text-purple-400">
                            {arMode === 'preview' && 'Basic AR models with simple tap interactions'}
                            {arMode === 'full' && 'Advanced AR with real-time data, animations, and gesture controls'}
                            {arMode === 'overlay' && 'AR elements integrated with camera view of real environment'}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* AR Performance Metrics */}
                    <div className="mt-6 bg-gradient-to-r from-gray-100 to-blue-100 dark:from-gray-800 dark:to-blue-800 rounded-xl p-4">
                      <h5 className="font-semibold text-lg mb-3 text-gray-900 dark:text-gray-100 flex items-center">
                        <BarChart3 className="h-5 w-5 mr-2 text-blue-600" />
                        📊 Real-Time AR Performance
                      </h5>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center p-3 bg-white/50 dark:bg-black/30 rounded-lg">
                          <div className="text-2xl font-bold text-blue-600">{gestureState.scale.toFixed(1)}x</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">Zoom Level</div>
                        </div>
                        <div className="text-center p-3 bg-white/50 dark:bg-black/30 rounded-lg">
                          <div className="text-2xl font-bold text-green-600">{gestureState.rotation.toFixed(0)}°</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">Rotation</div>
                        </div>
                        <div className="text-center p-3 bg-white/50 dark:bg-black/30 rounded-lg">
                          <div className="text-2xl font-bold text-purple-600">{arAnimationSpeed}x</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">Animation Speed</div>
                        </div>
                        <div className="text-center p-3 bg-white/50 dark:bg-black/30 rounded-lg">
                          <div className="text-2xl font-bold text-orange-600">{Object.keys(realTimeArData).length}</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">Data Streams</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* AR System Requirements */}
                  <div className="bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-950 dark:to-slate-950 rounded-lg p-6 mt-6">
                    <h4 className="font-semibold text-lg mb-3 text-gray-900 dark:text-gray-100">
                      AR System Requirements
                    </h4>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <h5 className="font-medium text-sm mb-2 text-gray-700 dark:text-gray-300">Device Requirements</h5>
                        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                          <li>• iOS 11+ or Android 7+</li>
                          <li>• ARCore/ARKit compatible device</li>
                          <li>• Camera with autofocus</li>
                          <li>• Gyroscope and accelerometer</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-medium text-sm mb-2 text-gray-700 dark:text-gray-300">Environment</h5>
                        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                          <li>• Well-lit environment</li>
                          <li>• Flat surface for model placement</li>
                          <li>• Stable internet connection</li>
                          <li>• 2-3 feet of space around you</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="quiz" className="space-y-6">
                {selectedTopic.interactiveQuiz ? (
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <Gamepad2 className="h-5 w-5 mr-2" />
                      Interactive Quiz
                    </h3>
                    <div className="space-y-4">
                      {selectedTopic.interactiveQuiz.questions?.map((question, index) => (
                        <div key={question.id} className="border rounded-lg p-4">
                          <h4 className="font-medium mb-3">
                            {index + 1}. {question.question}
                          </h4>
                          
                          {question.type === "multiple-choice" && question.options && (
                            <div className="space-y-2">
                              {question.options.map((option, optionIndex) => (
                                <div key={optionIndex} className="flex items-center space-x-2">
                                  <input
                                    type="radio"
                                    id={`${question.id}-${optionIndex}`}
                                    name={question.id}
                                    className="h-4 w-4"
                                  />
                                  <label htmlFor={`${question.id}-${optionIndex}`} className="text-sm">
                                    {option}
                                  </label>
                                </div>
                              ))}
                            </div>
                          )}
                          
                          {question.type === "ar-interaction" && (
                            <div className="bg-muted/30 rounded-lg p-3">
                              <p className="text-sm text-muted-foreground">
                                AR Task: {question.arTask}
                              </p>
                              <p className="text-sm text-muted-foreground mt-1">
                                Correct Region: {question.correctRegion}
                              </p>
                            </div>
                          )}
                          
                          {question.audioFeedback && (
                            <div className="mt-3 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                              <h5 className="font-medium text-sm mb-1">Audio Feedback</h5>
                              <p className="text-xs text-muted-foreground">
                                <strong>Correct:</strong> {question.audioFeedback.correct}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                <strong>Incorrect:</strong> {question.audioFeedback.incorrect}
                              </p>
                            </div>
                          )}
                        </div>
                      )) || (
                        <div className="text-center py-8">
                          <Gamepad2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                          <p className="text-muted-foreground">No quiz questions available</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Gamepad2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No quiz available for this topic</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  )
}