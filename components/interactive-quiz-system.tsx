"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Trophy,
  RotateCcw,
  ArrowRight,
  Target,
  Lightbulb,
  Award,
  TrendingUp,
  Zap,
  Brain,
  Timer,
  Sparkles,
  Eye,
  Hand,
  Volume2,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface InteractiveQuizSystemProps {
  onComplete: () => void
}

type QuizQuestion = {
  id: number
  type: "multiple-choice" | "ar-interaction" | "drag-drop" | "gesture-based" | "voice-response"
  question: string
  options?: string[]
  correctAnswer: number | string
  explanation: string
  points: number
  arInstruction?: string
  difficulty: "easy" | "medium" | "hard"
  category: string
  hints?: string[]
  visualCue?: string
}

type QuizResult = {
  questionId: number
  isCorrect: boolean
  selectedAnswer: number | string
  timeSpent: number
}

export default function InteractiveQuizSystem({ onComplete }: InteractiveQuizSystemProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | string | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [quizResults, setQuizResults] = useState<QuizResult[]>([])
  const [timeSpent, setTimeSpent] = useState(0)
  const [quizComplete, setQuizComplete] = useState(false)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [arInteractionActive, setArInteractionActive] = useState(false)
  const [gestureDetected, setGestureDetected] = useState<string | null>(null)
  const [voiceListening, setVoiceListening] = useState(false)

  const questions: QuizQuestion[] = [
    {
      id: 1,
      type: "multiple-choice",
      question: "What is the primary energy source that powers photosynthesis?",
      options: ["Water molecules", "Carbon dioxide", "Sunlight energy", "Oxygen gas"],
      correctAnswer: 2,
      explanation:
        "Sunlight provides the electromagnetic energy that chlorophyll molecules capture to power the entire photosynthesis process, converting light energy into chemical energy.",
      points: 10,
      difficulty: "easy",
      category: "Energy Sources",
      hints: ["Think about what plants need from above", "It's the same energy source that powers solar panels"],
      visualCue: "Look for the bright yellow rays in the AR model",
    },
    {
      id: 2,
      type: "ar-interaction",
      question: "In the AR model, use your finger to trace the path water takes from soil to leaves.",
      correctAnswer: "water-pathway",
      explanation:
        "Water travels from the roots through the xylem vessels in the stem, creating a continuous pathway to deliver water and nutrients to the leaves where photosynthesis occurs.",
      points: 20,
      arInstruction: "Trace with your finger: Roots → Stem → Leaves. Watch for the blue water animation!",
      difficulty: "medium",
      category: "Water Transport",
      hints: ["Start at the bottom where roots absorb water", "Follow the blue animated pathway upward"],
      visualCue: "Blue animated particles show the water flow",
    },
    {
      id: 3,
      type: "gesture-based",
      question: "Show me the hand gesture that represents how leaves capture sunlight energy.",
      correctAnswer: "open-palm-up",
      explanation:
        "Just like an open palm facing upward catches falling objects, leaves spread wide with their flat surfaces facing the sun to maximize light capture through chlorophyll.",
      points: 15,
      arInstruction: "Hold your palm open and face it toward the light source",
      difficulty: "medium",
      category: "Light Absorption",
      hints: ["Think about how you would catch something falling from above", "Your hand should be like a solar panel"],
      visualCue: "Green particles will appear when you make the correct gesture",
    },
    {
      id: 4,
      type: "drag-drop",
      question: "Arrange these photosynthesis components in the correct order of the process:",
      options: [
        "Sunlight hits chlorophyll",
        "Water enters through roots",
        "CO₂ enters stomata",
        "Glucose is produced",
        "Oxygen is released",
      ],
      correctAnswer: "2,0,1,3,4",
      explanation:
        "Photosynthesis follows a specific sequence: water absorption, light capture, CO₂ intake, glucose synthesis, and oxygen release as a byproduct.",
      points: 25,
      difficulty: "hard",
      category: "Process Sequence",
      hints: ["Start with what the plant needs to collect first", "End with what the plant produces"],
      visualCue: "Drag items to the timeline at the bottom",
    },
    {
      id: 5,
      type: "voice-response",
      question: "Say the name of the green pigment that makes photosynthesis possible.",
      correctAnswer: "chlorophyll",
      explanation:
        "Chlorophyll is the green pigment found in chloroplasts that absorbs light energy and gives plants their characteristic green color.",
      points: 15,
      arInstruction: "Speak clearly into your device's microphone",
      difficulty: "easy",
      category: "Plant Pigments",
      hints: ["It starts with 'chloro' which means green", "It's what makes plants green"],
      visualCue: "Speak when you see the microphone icon pulse",
    },
    {
      id: 6,
      type: "ar-interaction",
      question: "Point to the tiny pores on the leaf surface that control gas exchange.",
      correctAnswer: "stomata",
      explanation:
        "Stomata are microscopic pores primarily on the underside of leaves that open and close to regulate the exchange of CO₂, oxygen, and water vapor.",
      points: 20,
      arInstruction: "Look closely at the leaf surface and tap on the small dots you see",
      difficulty: "hard",
      category: "Leaf Structure",
      hints: [
        "They're very small and usually on the bottom of leaves",
        "They look like tiny mouths that can open and close",
      ],
      visualCue: "Zoom in on the leaf to see the microscopic details",
    },
  ]

  const currentQ = questions[currentQuestion]
  const totalQuestions = questions.length
  const progress = ((currentQuestion + 1) / totalQuestions) * 100

  useEffect(() => {
    if (!quizComplete && !showResult) {
      const timer = setInterval(() => {
        setTimeSpent((prev) => prev + 1)
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [quizComplete, showResult])

  const handleAnswerSelect = (answer: number | string) => {
    setSelectedAnswer(answer)
  }

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null) return

    const isCorrect = selectedAnswer === currentQ.correctAnswer
    const result: QuizResult = {
      questionId: currentQ.id,
      isCorrect,
      selectedAnswer,
      timeSpent,
    }

    setQuizResults([...quizResults, result])
    setShowResult(true)

    if (isCorrect) {
      setScore(score + currentQ.points + streak * 2) // Bonus points for streaks
      setStreak(streak + 1)
    } else {
      setStreak(0)
    }
  }

  const handleNextQuestion = () => {
    setShowResult(false)
    setSelectedAnswer(null)
    setTimeSpent(0)

    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      setQuizComplete(true)
    }
  }

  const calculateFinalScore = () => {
    const totalPoints = questions.reduce((sum, q) => sum + q.points, 0)
    return Math.round((score / totalPoints) * 100)
  }

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return "text-chart-2"
    if (percentage >= 60) return "text-chart-3"
    return "text-destructive"
  }

  const getScoreBadge = (percentage: number) => {
    if (percentage >= 90) return { text: "Excellent!", color: "bg-chart-2" }
    if (percentage >= 80) return { text: "Great Job!", color: "bg-chart-3" }
    if (percentage >= 70) return { text: "Good Work!", color: "bg-chart-4" }
    if (percentage >= 60) return { text: "Keep Learning!", color: "bg-chart-5" }
    return { text: "Try Again!", color: "bg-muted" }
  }

  const handleArInteraction = (interaction: string) => {
    setArInteractionActive(true)
    setSelectedAnswer(interaction)

    // Simulate AR feedback
    setTimeout(() => {
      setArInteractionActive(false)
    }, 1500)
  }

  const handleGestureDetection = (gesture: string) => {
    setGestureDetected(gesture)
    setSelectedAnswer(gesture)

    setTimeout(() => {
      setGestureDetected(null)
    }, 2000)
  }

  const handleVoiceResponse = () => {
    setVoiceListening(true)

    // Simulate voice recognition
    setTimeout(() => {
      setSelectedAnswer("chlorophyll")
      setVoiceListening(false)
    }, 3000)
  }

  if (quizComplete) {
    const finalScore = calculateFinalScore()
    const badge = getScoreBadge(finalScore)
    const perfectAnswers = quizResults.filter((r) => r.isCorrect).length
    const maxStreak = Math.max(
      ...quizResults.map((_, i) => {
        let currentStreak = 0
        for (let j = i; j < quizResults.length && quizResults[j].isCorrect; j++) {
          currentStreak++
        }
        return currentStreak
      }),
    )

    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-accent/20 to-accent/10 rounded-full flex items-center justify-center mx-auto mb-4 relative">
              <Trophy className="h-10 w-10 text-accent" />
              {finalScore >= 90 && (
                <div className="absolute -top-1 -right-1">
                  <Sparkles className="h-6 w-6 text-yellow-500 animate-pulse" />
                </div>
              )}
            </div>
            <CardTitle className="text-2xl text-balance" style={{ fontFamily: "var(--font-manrope)" }}>
              Outstanding Performance!
            </CardTitle>
            <CardDescription>You've mastered photosynthesis concepts</CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Enhanced Score Display */}
            <div className="text-center">
              <div className={cn("text-4xl font-bold mb-2", getScoreColor(finalScore))}>{finalScore}%</div>
              <Badge className={cn("text-white mb-2", badge.color)}>{badge.text}</Badge>
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Zap className="h-4 w-4" />
                <span>Max Streak: {maxStreak}</span>
              </div>
            </div>

            {/* Enhanced Stats Grid */}
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  <CheckCircle className="h-5 w-5 text-chart-2" />
                </div>
                <div className="font-semibold">{perfectAnswers}</div>
                <div className="text-xs text-muted-foreground">Correct</div>
              </div>

              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  <Brain className="h-5 w-5 text-accent" />
                </div>
                <div className="font-semibold">{score}</div>
                <div className="text-xs text-muted-foreground">Points</div>
              </div>

              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  <Timer className="h-5 w-5 text-chart-4" />
                </div>
                <div className="font-semibold">
                  {Math.round(quizResults.reduce((sum, r) => sum + r.timeSpent, 0) / 60)}
                </div>
                <div className="text-xs text-muted-foreground">Minutes</div>
              </div>
            </div>

            {/* Enhanced Achievements */}
            <div className="space-y-2">
              <h4 className="font-semibold text-sm flex items-center gap-2">
                <Award className="h-4 w-4 text-accent" />
                Achievements Unlocked
              </h4>
              <div className="space-y-2">
                {finalScore >= 90 && (
                  <div className="flex items-center gap-2 text-sm">
                    <Badge variant="secondary" className="w-2 h-2 p-0 rounded-full bg-yellow-500" />
                    <span>🏆 Photosynthesis Master</span>
                  </div>
                )}
                {maxStreak >= 3 && (
                  <div className="flex items-center gap-2 text-sm">
                    <Badge variant="secondary" className="w-2 h-2 p-0 rounded-full bg-chart-2" />
                    <span>🔥 Hot Streak Champion</span>
                  </div>
                )}
                {hintsUsed === 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <Badge variant="secondary" className="w-2 h-2 p-0 rounded-full bg-chart-3" />
                    <span>🧠 Independent Learner</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <Badge variant="secondary" className="w-2 h-2 p-0 rounded-full bg-accent" />
                  <span>🥽 AR Explorer</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Badge variant="secondary" className="w-2 h-2 p-0 rounded-full bg-chart-5" />
                  <span>🎯 Multi-Modal Learner</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button className="w-full" onClick={onComplete}>
                <TrendingUp className="mr-2 h-4 w-4" />
                Continue Learning Journey
              </Button>
              <Button variant="outline" className="w-full bg-transparent" onClick={() => window.location.reload()}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Challenge Yourself Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Enhanced Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="font-semibold text-lg text-balance" style={{ fontFamily: "var(--font-manrope)" }}>
                  Enhanced AR Quiz
                </h1>
                <p className="text-sm text-muted-foreground">Multi-modal learning experience</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                {currentQuestion + 1}/{totalQuestions}
              </Badge>
              <Badge variant="outline">{score} pts</Badge>
              {streak > 0 && <Badge className="bg-chart-2 text-white">🔥 {streak}</Badge>}
            </div>
          </div>

          <Progress value={progress} className="mt-4" />
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Enhanced Question Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary" className="text-xs">
                    {currentQ.type === "ar-interaction"
                      ? "🥽 AR Interaction"
                      : currentQ.type === "gesture-based"
                        ? "👋 Gesture"
                        : currentQ.type === "voice-response"
                          ? "🎤 Voice"
                          : currentQ.type === "drag-drop"
                            ? "🎯 Drag & Drop"
                            : "📝 Multiple Choice"}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {currentQ.points} points
                  </Badge>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-xs",
                      currentQ.difficulty === "easy"
                        ? "border-chart-2 text-chart-2"
                        : currentQ.difficulty === "medium"
                          ? "border-chart-3 text-chart-3"
                          : "border-chart-1 text-chart-1",
                    )}
                  >
                    {currentQ.difficulty}
                  </Badge>
                </div>
                <CardTitle className="text-xl text-balance" style={{ fontFamily: "var(--font-manrope)" }}>
                  {currentQ.question}
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-2">{currentQ.category}</p>
              </div>
            </div>

            {currentQ.arInstruction && (
              <div className="mt-4 p-3 bg-accent/5 border border-accent/20 rounded-lg">
                <div className="flex items-start gap-2">
                  <Target className="h-4 w-4 text-accent mt-0.5" />
                  <p className="text-sm text-accent">{currentQ.arInstruction}</p>
                </div>
              </div>
            )}

            {currentQ.visualCue && (
              <div className="mt-2 p-2 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">{currentQ.visualCue}</p>
                </div>
              </div>
            )}
          </CardHeader>

          <CardContent>
            {/* Multiple Choice */}
            {currentQ.type === "multiple-choice" && currentQ.options && (
              <div className="space-y-3">
                {currentQ.options.map((option, index) => (
                  <Button
                    key={index}
                    variant={selectedAnswer === index ? "default" : "outline"}
                    className="w-full justify-start text-left h-auto p-4"
                    onClick={() => handleAnswerSelect(index)}
                    disabled={showResult}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-medium",
                          selectedAnswer === index ? "bg-primary-foreground text-primary" : "border-muted-foreground",
                        )}
                      >
                        {String.fromCharCode(65 + index)}
                      </div>
                      <span>{option}</span>
                    </div>
                  </Button>
                ))}
              </div>
            )}

            {/* AR Interaction */}
            {currentQ.type === "ar-interaction" && (
              <div className="text-center py-8">
                <div
                  className={cn(
                    "w-40 h-40 bg-gradient-to-br from-accent/20 to-accent/5 rounded-lg flex items-center justify-center mx-auto mb-4 border-2 border-dashed transition-all duration-500",
                    arInteractionActive ? "border-accent bg-accent/10 scale-105" : "border-muted-foreground/30",
                  )}
                >
                  {arInteractionActive ? (
                    <Sparkles className="h-16 w-16 text-accent animate-pulse" />
                  ) : (
                    <Target className="h-12 w-12 text-muted-foreground" />
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-4">AR interaction area</p>
                <div className="flex gap-2 justify-center flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleArInteraction("roots")}
                    className={cn(selectedAnswer === "roots" && "bg-primary text-primary-foreground")}
                  >
                    🌱 Roots
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleArInteraction("stomata")}
                    className={cn(selectedAnswer === "stomata" && "bg-primary text-primary-foreground")}
                  >
                    🔬 Stomata
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleArInteraction("water-pathway")}
                    className={cn(selectedAnswer === "water-pathway" && "bg-primary text-primary-foreground")}
                  >
                    💧 Water Path
                  </Button>
                </div>
              </div>
            )}

            {/* Gesture-Based */}
            {currentQ.type === "gesture-based" && (
              <div className="text-center py-8">
                <div
                  className={cn(
                    "w-40 h-40 bg-gradient-to-br from-chart-2/20 to-chart-2/5 rounded-lg flex items-center justify-center mx-auto mb-4 border-2 border-dashed transition-all duration-500",
                    gestureDetected ? "border-chart-2 bg-chart-2/10 scale-105" : "border-muted-foreground/30",
                  )}
                >
                  {gestureDetected ? (
                    <CheckCircle className="h-16 w-16 text-chart-2 animate-pulse" />
                  ) : (
                    <Hand className="h-12 w-12 text-muted-foreground" />
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-4">Gesture detection area</p>
                <Button
                  variant="outline"
                  onClick={() => handleGestureDetection("open-palm-up")}
                  className={cn(selectedAnswer === "open-palm-up" && "bg-primary text-primary-foreground")}
                >
                  🤲 Simulate Gesture
                </Button>
              </div>
            )}

            {/* Voice Response */}
            {currentQ.type === "voice-response" && (
              <div className="text-center py-8">
                <div
                  className={cn(
                    "w-40 h-40 bg-gradient-to-br from-chart-4/20 to-chart-4/5 rounded-lg flex items-center justify-center mx-auto mb-4 border-2 border-dashed transition-all duration-500",
                    voiceListening ? "border-chart-4 bg-chart-4/10 scale-105" : "border-muted-foreground/30",
                  )}
                >
                  {voiceListening ? (
                    <Volume2 className="h-16 w-16 text-chart-4 animate-pulse" />
                  ) : (
                    <Volume2 className="h-12 w-12 text-muted-foreground" />
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  {voiceListening ? "Listening..." : "Voice recognition ready"}
                </p>
                <Button
                  variant="outline"
                  onClick={handleVoiceResponse}
                  disabled={voiceListening}
                  className={cn(selectedAnswer === "chlorophyll" && "bg-primary text-primary-foreground")}
                >
                  🎤 {voiceListening ? "Listening..." : "Start Speaking"}
                </Button>
              </div>
            )}

            {/* Drag and Drop */}
            {currentQ.type === "drag-drop" && currentQ.options && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-2">
                  {currentQ.options.map((option, index) => (
                    <div
                      key={index}
                      className="p-3 bg-muted/30 rounded-lg border-2 border-dashed border-muted-foreground/30 cursor-move hover:bg-muted/50 transition-colors"
                    >
                      <span className="text-sm">{option}</span>
                    </div>
                  ))}
                </div>
                <div className="h-16 bg-accent/5 border-2 border-dashed border-accent/30 rounded-lg flex items-center justify-center">
                  <span className="text-sm text-muted-foreground">Drop items here in correct order</span>
                </div>
                <Button variant="outline" size="sm" onClick={() => setSelectedAnswer("2,0,1,3,4")} className="w-full">
                  Simulate Correct Order
                </Button>
              </div>
            )}

            {/* Hint System */}
            {currentQ.hints && !showResult && (
              <div className="mt-4 pt-4 border-t">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowHint(!showHint)
                    if (!showHint) setHintsUsed(hintsUsed + 1)
                  }}
                  className="text-accent hover:text-accent/80"
                >
                  <Lightbulb className="mr-2 h-4 w-4" />
                  {showHint ? "Hide Hint" : "Need a Hint?"}
                </Button>

                {showHint && (
                  <div className="mt-2 p-3 bg-accent/5 border border-accent/20 rounded-lg">
                    <p className="text-sm text-accent">{currentQ.hints[0]}</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Enhanced Result Card */}
        {showResult && (
          <Card
            className={cn(
              "mb-6 border-2",
              quizResults[quizResults.length - 1]?.isCorrect
                ? "border-chart-2/50 bg-chart-2/5"
                : "border-destructive/50 bg-destructive/5",
            )}
          >
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                {quizResults[quizResults.length - 1]?.isCorrect ? (
                  <CheckCircle className="h-6 w-6 text-chart-2 mt-0.5" />
                ) : (
                  <XCircle className="h-6 w-6 text-destructive mt-0.5" />
                )}
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">
                    {quizResults[quizResults.length - 1]?.isCorrect ? "Excellent!" : "Not quite right"}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">{currentQ.explanation}</p>
                  <div className="flex items-center gap-2">
                    {quizResults[quizResults.length - 1]?.isCorrect && (
                      <Badge variant="secondary" className="bg-chart-2/20 text-chart-2">
                        +{currentQ.points + (streak > 1 ? (streak - 1) * 2 : 0)} points
                      </Badge>
                    )}
                    {streak > 1 && quizResults[quizResults.length - 1]?.isCorrect && (
                      <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-700">
                        🔥 Streak Bonus!
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Button */}
        <div className="flex justify-center">
          {!showResult ? (
            <Button size="lg" onClick={handleSubmitAnswer} disabled={selectedAnswer === null} className="min-w-32">
              Submit Answer
            </Button>
          ) : (
            <Button size="lg" onClick={handleNextQuestion} className="min-w-32">
              {currentQuestion < totalQuestions - 1 ? (
                <>
                  Next Challenge
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              ) : (
                <>
                  View Results
                  <Trophy className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          )}
        </div>

        {/* Enhanced Hint */}
        {!showResult && selectedAnswer === null && (
          <div className="text-center mt-6">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Lightbulb className="h-4 w-4" />
              <span>Select an answer or try the {currentQ.type.replace("-", " ")} interaction</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
