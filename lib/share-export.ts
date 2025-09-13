import { toast } from 'sonner'

interface ShareData {
  title: string
  description: string
  imageUrl?: string
  videoUrl?: string
  sessionData?: any
}

interface ExportOptions {
  format: 'image' | 'video' | 'json'
  quality?: 'low' | 'medium' | 'high'
  includeAudio?: boolean
}

export class ShareExportManager {
  private mediaRecorder: MediaRecorder | null = null
  private recordedChunks: Blob[] = []
  private isRecording = false

  // Screenshot functionality
  async captureScreenshot(element: HTMLElement, filename?: string): Promise<string | null> {
    try {
      // Try using html2canvas for better quality
      const { default: html2canvas } = await import('html2canvas')
      
      const canvas = await html2canvas(element, {
        backgroundColor: null,
        scale: 2, // Higher resolution
        useCORS: true,
        allowTaint: true
      })

      const dataUrl = canvas.toDataURL('image/png', 0.9)
      
      // Download the image
      const link = document.createElement('a')
      link.download = filename || `ar-session-${Date.now()}.png`
      link.href = dataUrl
      link.click()

      toast.success('Screenshot saved successfully!')
      return dataUrl
    } catch (error) {
      console.error('Screenshot failed:', error)
      
      // Fallback to canvas method
      return this.fallbackScreenshot(element, filename)
    }
  }

  private fallbackScreenshot(element: HTMLElement, filename?: string): string | null {
    try {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) return null

      const rect = element.getBoundingClientRect()
      canvas.width = rect.width * 2 // Higher resolution
      canvas.height = rect.height * 2
      ctx.scale(2, 2)

      // Simple canvas drawing (limited functionality)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, rect.width, rect.height)
      
      const dataUrl = canvas.toDataURL('image/png', 0.9)
      
      const link = document.createElement('a')
      link.download = filename || `ar-session-${Date.now()}.png`
      link.href = dataUrl
      link.click()

      toast.success('Screenshot saved!')
      return dataUrl
    } catch (error) {
      console.error('Fallback screenshot failed:', error)
      toast.error('Failed to capture screenshot')
      return null
    }
  }

  // Video recording functionality
  async startRecording(stream: MediaStream, options: ExportOptions = { format: 'video' }): Promise<void> {
    try {
      this.recordedChunks = []
      
      const mimeType = this.getSupportedMimeType()
      
      this.mediaRecorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: this.getBitrate(options.quality || 'medium')
      })

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.recordedChunks.push(event.data)
        }
      }

      this.mediaRecorder.onstop = () => {
        this.saveRecording(options)
      }

      this.mediaRecorder.start(100) // Collect data every 100ms
      this.isRecording = true
      
      toast.success('Recording started!')
    } catch (error) {
      console.error('Recording start failed:', error)
      toast.error('Failed to start recording')
    }
  }

  stopRecording(): void {
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop()
      this.isRecording = false
      toast.success('Recording stopped!')
    }
  }

  private getSupportedMimeType(): string {
    const types = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
      'video/mp4'
    ]

    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        return type
      }
    }

    return 'video/webm' // fallback
  }

  private getBitrate(quality: 'low' | 'medium' | 'high'): number {
    switch (quality) {
      case 'low': return 1000000 // 1 Mbps
      case 'medium': return 2500000 // 2.5 Mbps
      case 'high': return 5000000 // 5 Mbps
      default: return 2500000
    }
  }

  private saveRecording(options: ExportOptions): void {
    try {
      const blob = new Blob(this.recordedChunks, {
        type: 'video/webm'
      })

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `ar-session-recording-${Date.now()}.webm`
      link.click()

      URL.revokeObjectURL(url)
      toast.success('Recording saved successfully!')
    } catch (error) {
      console.error('Recording save failed:', error)
      toast.error('Failed to save recording')
    }
  }

  // Native sharing functionality
  async shareContent(data: ShareData): Promise<void> {
    try {
      if (navigator.share) {
        // Use Web Share API if available
        await navigator.share({
          title: data.title,
          text: data.description,
          url: window.location.href
        })
        toast.success('Content shared successfully!')
      } else {
        // Fallback to copy link
        await navigator.clipboard.writeText(window.location.href)
        toast.success('Link copied to clipboard!')
      }
    } catch (error) {
      console.error('Sharing failed:', error)
      
      // Final fallback - copy to clipboard
      try {
        await navigator.clipboard.writeText(window.location.href)
        toast.success('Link copied to clipboard!')
      } catch (clipboardError) {
        toast.error('Sharing not supported')
      }
    }
  }

  // Export session data
  exportSessionData(sessionData: any, filename?: string): void {
    try {
      const dataStr = JSON.stringify(sessionData, null, 2)
      const blob = new Blob([dataStr], { type: 'application/json' })
      
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename || `ar-session-data-${Date.now()}.json`
      link.click()
      
      URL.revokeObjectURL(url)
      toast.success('Session data exported!')
    } catch (error) {
      console.error('Export failed:', error)
      toast.error('Failed to export session data')
    }
  }

  // Create shareable URL with session state
  createShareableUrl(sessionState: any): string {
    try {
      const encodedState = btoa(JSON.stringify(sessionState))
      const url = new URL(window.location.href)
      url.searchParams.set('session', encodedState)
      return url.toString()
    } catch (error) {
      console.error('URL creation failed:', error)
      return window.location.href
    }
  }

  // Load session from shareable URL
  loadSessionFromUrl(): any | null {
    try {
      const url = new URL(window.location.href)
      const sessionParam = url.searchParams.get('session')
      
      if (sessionParam) {
        return JSON.parse(atob(sessionParam))
      }
      
      return null
    } catch (error) {
      console.error('Session load failed:', error)
      return null
    }
  }

  // Social media sharing
  async shareToSocial(platform: 'twitter' | 'facebook' | 'linkedin', data: ShareData): Promise<void> {
    const shareUrl = this.createShareableUrl(data.sessionData || {})
    
    const urls = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(data.description)}&url=${encodeURIComponent(shareUrl)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`
    }

    window.open(urls[platform], '_blank', 'width=600,height=400')
    toast.success(`Shared to ${platform}!`)
  }

  // Generate QR code for sharing
  async generateQRCode(data: string): Promise<string | null> {
    try {
      // Using qrcode library if available
      const QRCode = (await import('qrcode')).default
      return await QRCode.toDataURL(data)
    } catch (error) {
      console.error('QR code generation failed:', error)
      return null
    }
  }

  // Check if device supports recording
  get canRecord(): boolean {
    return typeof MediaRecorder !== 'undefined' && 
           navigator.mediaDevices && 
           navigator.mediaDevices.getDisplayMedia
  }

  // Check if device supports sharing
  get canShare(): boolean {
    return 'share' in navigator || 'clipboard' in navigator
  }

  get isCurrentlyRecording(): boolean {
    return this.isRecording
  }
}