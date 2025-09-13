// API utilities for backend integration
import type { 
  ScanResult, 
  QuizData, 
  AudioNarration,
  AuthRequest,
  AuthResponse,
  ScanRequest,
  ScanResponse,
  QuizSubmissionRequest,
  QuizSubmissionResponse,
  ProgressUpdateRequest,
  AnalyticsEventRequest
} from '@/types/api'

// Re-export types from the main types file
export type { ScanResult, QuizData, AudioNarration } from '@/types/api'

// Enhanced API functions with real backend integration
export const api = {
  // Authentication
  async signIn(email: string, password: string) {
    const response = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    return response.json()
  },

  async signUp(email: string, password: string, userData: Record<string, unknown> = {}) {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, ...userData }),
    })
    return response.json()
  },

  async signOut() {
    const response = await fetch('/api/auth/user', {
      method: 'POST',
    })
    return response.json()
  },

  async getCurrentUser() {
    const response = await fetch('/api/auth/user')
    return response.json()
  },

  // Textbook scanning
  async scanTextbook(imageFile: File, textbookId?: string, pageNumber?: number): Promise<ScanResult> {
    const formData = new FormData()
    formData.append('image', imageFile)
    if (textbookId) formData.append('textbookId', textbookId)
    if (pageNumber) formData.append('pageNumber', pageNumber.toString())

    const response = await fetch('/api/scans', {
      method: 'POST',
      body: formData,
    })

    const result = await response.json()
    
    if (!response.ok) {
      throw new Error(result.error || 'Scan failed')
    }

    return {
      originalText: result.scan.extracted_text || '',
      storyNarrative: [],
      keyTerms: [],
      id: result.scan.id,
    }
  },

  // Process scan to generate AR content
  async processScan(scanId: string) {
    const response = await fetch(`/api/scans/${scanId}/process`, {
      method: 'POST',
    })
    return response.json()
  },

  // Get scan details with AR content
  async getScanResult(scanId: string): Promise<ScanResult> {
    const response = await fetch(`/api/scans/${scanId}`)
    const result = await response.json()
    
    if (!response.ok) {
      throw new Error(result.error || 'Failed to get scan result')
    }

    const scan = result.scan
    const arContent = scan.ar_content?.[0]
    
    return {
      originalText: scan.extracted_text || '',
      storyNarrative: arContent?.story_narrative || [],
      keyTerms: arContent?.key_terms || [],
      arModelUrl: arContent?.ar_model_url,
      audioUrl: arContent?.audio_narration_url,
      quizData: arContent?.quizzes?.[0] ? {
        questions: arContent.quizzes[0].questions
      } : undefined,
      id: scan.id,
      title: arContent?.title,
      description: arContent?.description,
    }
  },

  // Get user's scans
  async getUserScans(page = 1, limit = 10, filters: Record<string, unknown> = {}) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters,
    })
    
    const response = await fetch(`/api/scans?${params}`)
    return response.json()
  },

  // Generate audio narration
  async generateAudio(text: string): Promise<AudioNarration> {
    // This would call your AI audio generation API
    // For now, return mock data
    const segments = text.split('.').filter(s => s.trim()).map((segment, index) => ({
      text: segment.trim(),
      audioUrl: `/audio/segment-${index}.mp3`,
      startTime: index * 3,
      endTime: (index + 1) * 3
    }))

    return {
      segments,
      totalDuration: segments.length * 3
    }
  },

  // Get 3D model for topic
  async get3DModel(topic: string): Promise<string> {
    const models = {
      photosynthesis: "/models/plant.glb",
      "solar system": "/models/planets.glb",
      anatomy: "/models/human-body.glb"
    }
    
    return models[topic as keyof typeof models] || "/models/default.glb"
  },

  // Textbooks
  async getTextbooks(filters: Record<string, unknown> = {}) {
    const params = new URLSearchParams(filters)
    const response = await fetch(`/api/textbooks?${params}`)
    return response.json()
  },

  async getTextbook(id: string) {
    const response = await fetch(`/api/textbooks/${id}`)
    return response.json()
  },

  // Quizzes
  async getQuizzes(arContentId?: string) {
    const params = arContentId ? `?arContentId=${arContentId}` : ''
    const response = await fetch(`/api/quizzes${params}`)
    return response.json()
  },

  async submitQuiz(quizId: string, answers: Record<string, unknown>[], timeTaken: number) {
    const response = await fetch(`/api/quizzes/${quizId}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers, time_taken: timeTaken }),
    })
    return response.json()
  },

  // Progress tracking
  async getUserProgress(filters: Record<string, unknown> = {}) {
    const params = new URLSearchParams(filters)
    const response = await fetch(`/api/progress?${params}`)
    return response.json()
  },

  async updateProgress(progressData: ProgressUpdateRequest) {
    const response = await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(progressData),
    })
    return response.json()
  },

  // Analytics
  async trackEvent(eventType: string, eventData: Record<string, unknown>, sessionId?: string) {
    const response = await fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType, eventData, sessionId }),
    })
    return response.json()
  },

  // Generate mock content for demo purposes
  async generateMockContent(): Promise<ScanResult> {
    return {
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
      ],
      title: "Interactive Photosynthesis Story",
      description: "Discover how plants convert sunlight into energy through an interactive AR experience.",
    }
  },

  // Convenience methods for common events
  async trackScanEvent(scanId: string, action: string, data: Record<string, unknown> = {}) {
    return this.trackEvent('scan_interaction', {
      scanId,
      action,
      ...data,
    })
  },

  async trackAREvent(arContentId: string, action: string, data: Record<string, unknown> = {}) {
    return this.trackEvent('ar_interaction', {
      arContentId,
      action,
      ...data,
    })
  },

  async trackQuizEvent(quizId: string, action: string, data: Record<string, unknown> = {}) {
    return this.trackEvent('quiz_interaction', {
      quizId,
      action,
      ...data,
    })
  },
}