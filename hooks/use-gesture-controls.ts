import { useRef, useEffect, useCallback, useState } from 'react'

interface GestureState {
  scale: number
  rotation: number
  position: { x: number; y: number }
  isGesturing: boolean
}

interface GestureEvents {
  onPinch?: (scale: number) => void
  onRotate?: (rotation: number) => void
  onPan?: (deltaX: number, deltaY: number) => void
  onTap?: (x: number, y: number) => void
  onDoubleTap?: (x: number, y: number) => void
}

export function useGestureControls(events: GestureEvents = {}) {
  const elementRef = useRef<HTMLElement>(null)
  const [gestureState, setGestureState] = useState<GestureState>({
    scale: 1,
    rotation: 0,
    position: { x: 0, y: 0 },
    isGesturing: false
  })

  const touchStartRef = useRef<{ [key: number]: Touch }>({})
  const lastTapRef = useRef<number>(0)
  const initialDistanceRef = useRef<number>(0)
  const initialAngleRef = useRef<number>(0)
  const lastPanRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })

  // Helper functions
  const getDistance = useCallback((touch1: Touch, touch2: Touch) => {
    const dx = touch1.clientX - touch2.clientX
    const dy = touch1.clientY - touch2.clientY
    return Math.sqrt(dx * dx + dy * dy)
  }, [])

  const getAngle = useCallback((touch1: Touch, touch2: Touch) => {
    const dx = touch1.clientX - touch2.clientX
    const dy = touch1.clientY - touch2.clientY
    return Math.atan2(dy, dx)
  }, [])

  const getCenter = useCallback((touch1: Touch, touch2: Touch) => {
    return {
      x: (touch1.clientX + touch2.clientX) / 2,
      y: (touch1.clientY + touch2.clientY) / 2
    }
  }, [])

  // Touch event handlers
  const handleTouchStart = useCallback((e: TouchEvent) => {
    e.preventDefault()
    
    const touches = Array.from(e.touches)
    touchStartRef.current = {}
    
    touches.forEach((touch, index) => {
      touchStartRef.current[touch.identifier] = touch
    })

    if (touches.length === 2) {
      // Start pinch/rotate gesture
      initialDistanceRef.current = getDistance(touches[0], touches[1])
      initialAngleRef.current = getAngle(touches[0], touches[1])
      setGestureState(prev => ({ ...prev, isGesturing: true }))
    } else if (touches.length === 1) {
      // Start pan gesture
      lastPanRef.current = { x: touches[0].clientX, y: touches[0].clientY }
    }
  }, [getDistance, getAngle])

  const handleTouchMove = useCallback((e: TouchEvent) => {
    e.preventDefault()
    
    const touches = Array.from(e.touches)

    if (touches.length === 2) {
      // Handle pinch and rotate
      const currentDistance = getDistance(touches[0], touches[1])
      const currentAngle = getAngle(touches[0], touches[1])

      if (initialDistanceRef.current > 0) {
        const scale = currentDistance / initialDistanceRef.current
        const rotation = (currentAngle - initialAngleRef.current) * (180 / Math.PI)

        setGestureState(prev => ({
          ...prev,
          scale: Math.max(0.5, Math.min(3, scale)),
          rotation: rotation % 360
        }))

        events.onPinch?.(scale)
        events.onRotate?.(rotation)
      }
    } else if (touches.length === 1 && !gestureState.isGesturing) {
      // Handle pan
      const deltaX = touches[0].clientX - lastPanRef.current.x
      const deltaY = touches[0].clientY - lastPanRef.current.y

      setGestureState(prev => ({
        ...prev,
        position: {
          x: prev.position.x + deltaX,
          y: prev.position.y + deltaY
        }
      }))

      events.onPan?.(deltaX, deltaY)
      lastPanRef.current = { x: touches[0].clientX, y: touches[0].clientY }
    }
  }, [getDistance, getAngle, gestureState.isGesturing, events])

  const handleTouchEnd = useCallback((e: TouchEvent) => {
    e.preventDefault()
    
    const touches = Array.from(e.touches)

    if (touches.length === 0) {
      // All fingers lifted
      const now = Date.now()
      const timeSinceLastTap = now - lastTapRef.current

      if (timeSinceLastTap < 300) {
        // Double tap
        const touch = Array.from(e.changedTouches)[0]
        events.onDoubleTap?.(touch.clientX, touch.clientY)
      } else if (!gestureState.isGesturing) {
        // Single tap
        const touch = Array.from(e.changedTouches)[0]
        events.onTap?.(touch.clientX, touch.clientY)
        lastTapRef.current = now
      }

      setGestureState(prev => ({ ...prev, isGesturing: false }))
      initialDistanceRef.current = 0
      initialAngleRef.current = 0
    }
  }, [gestureState.isGesturing, events])

  // Mouse events for desktop support
  const handleMouseDown = useCallback((e: MouseEvent) => {
    lastPanRef.current = { x: e.clientX, y: e.clientY }
  }, [])

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (e.buttons === 1) { // Left mouse button pressed
      const deltaX = e.clientX - lastPanRef.current.x
      const deltaY = e.clientY - lastPanRef.current.y

      setGestureState(prev => ({
        ...prev,
        position: {
          x: prev.position.x + deltaX,
          y: prev.position.y + deltaY
        }
      }))

      events.onPan?.(deltaX, deltaY)
      lastPanRef.current = { x: e.clientX, y: e.clientY }
    }
  }, [events])

  const handleMouseClick = useCallback((e: MouseEvent) => {
    events.onTap?.(e.clientX, e.clientY)
  }, [events])

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault()
    const scale = e.deltaY > 0 ? 0.9 : 1.1
    setGestureState(prev => ({
      ...prev,
      scale: Math.max(0.5, Math.min(3, prev.scale * scale))
    }))
    events.onPinch?.(gestureState.scale * scale)
  }, [events, gestureState.scale])

  // Setup event listeners
  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    // Touch events
    element.addEventListener('touchstart', handleTouchStart, { passive: false })
    element.addEventListener('touchmove', handleTouchMove, { passive: false })
    element.addEventListener('touchend', handleTouchEnd, { passive: false })

    // Mouse events
    element.addEventListener('mousedown', handleMouseDown)
    element.addEventListener('mousemove', handleMouseMove)
    element.addEventListener('click', handleMouseClick)
    element.addEventListener('wheel', handleWheel, { passive: false })

    return () => {
      element.removeEventListener('touchstart', handleTouchStart)
      element.removeEventListener('touchmove', handleTouchMove)
      element.removeEventListener('touchend', handleTouchEnd)
      element.removeEventListener('mousedown', handleMouseDown)
      element.removeEventListener('mousemove', handleMouseMove)
      element.removeEventListener('click', handleMouseClick)
      element.removeEventListener('wheel', handleWheel)
    }
  }, [handleTouchStart, handleTouchMove, handleTouchEnd, handleMouseDown, handleMouseMove, handleMouseClick, handleWheel])

  // Reset gesture state
  const resetGestures = useCallback(() => {
    setGestureState({
      scale: 1,
      rotation: 0,
      position: { x: 0, y: 0 },
      isGesturing: false
    })
  }, [])

  return {
    elementRef,
    gestureState,
    resetGestures
  }
}