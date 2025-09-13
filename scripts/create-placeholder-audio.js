#!/usr/bin/env node

/**
 * Creates placeholder audio files for development
 * These are silent MP3 files that prevent 404 errors
 */

const fs = require('fs')
const path = require('path')

// Short base64 encoded silent MP3 (1 second)
const SILENT_MP3_BASE64 = 'SUQzBAAAAAA='

const audioDir = path.join(__dirname, '..', 'public', 'audio')
const audioFiles = [
  'mock-segment-1.mp3',
  'mock-segment-2.mp3', 
  'mock-segment-3.mp3',
  'intro-photosynthesis.mp3',
  'sunlight-absorption.mp3',
  'chemical-conversion.mp3',
  'placeholder-audio.mp3'
]

// Create the audio files
audioFiles.forEach(filename => {
  const filePath = path.join(audioDir, filename)
  const buffer = Buffer.from(SILENT_MP3_BASE64, 'base64')
  
  fs.writeFileSync(filePath, buffer)
  console.log(`Created: ${filename}`)
})

console.log('✓ Placeholder audio files created successfully!')