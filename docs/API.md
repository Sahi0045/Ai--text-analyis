# AR Textbook App - API Documentation

## Overview

This API provides comprehensive backend functionality for the AR Textbook application, including authentication, file management, AI processing, and analytics.

**Base URL**: `https://your-domain.com/api`
**Authentication**: Supabase Auth (JWT tokens)

## Authentication

All protected endpoints require a valid JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

### Auth Endpoints

#### Sign In
```http
POST /api/auth/signin
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    // ... user data
  },
  "profile": {
    "full_name": "John Doe",
    "role": "student",
    // ... profile data
  },
  "session": {
    "access_token": "jwt_token",
    // ... session data
  },
  "message": "Sign in successful"
}
```

#### Sign Up
```http
POST /api/auth/signup
Content-Type: application/json

{
  "email": "newuser@example.com",
  "password": "password123",
  "fullName": "New User",
  "role": "student",
  "gradeLevel": "5th Grade",
  "school": "Example School"
}
```

#### Sign Out
```http
POST /api/auth/signout
Authorization: Bearer <jwt_token>
```

#### Get Current User
```http
GET /api/auth/user
Authorization: Bearer <jwt_token>
```

## Textbook Management

### List Textbooks
```http
GET /api/textbooks?page=1&limit=10&subject=Science&gradeLevel=5th%20Grade&search=photosynthesis
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `subject` (optional): Filter by subject
- `gradeLevel` (optional): Filter by grade level
- `search` (optional): Search in title, author, publisher

**Response:**
```json
{
  "textbooks": [
    {
      "id": "uuid",
      "title": "Elementary Science: Plants and Animals",
      "subject": "Science",
      "grade_level": "3rd Grade",
      "isbn": "978-0123456789",
      "cover_image_url": "https://...",
      "description": "Explore the fascinating world...",
      "publisher": "Educational Publishers Inc.",
      "author": "Dr. Sarah Green",
      "total_pages": 120,
      "created_at": "2024-01-01T00:00:00Z",
      "users": {
        "full_name": "Jane Smith"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

### Create Textbook
```http
POST /api/textbooks
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "title": "New Textbook",
  "subject": "Science",
  "grade_level": "4th Grade",
  "isbn": "978-1234567890",
  "description": "An amazing textbook",
  "publisher": "Publisher Name",
  "author": "Author Name",
  "total_pages": 150
}
```

**Permissions**: Teacher or Admin only

### Get Textbook Details
```http
GET /api/textbooks/{id}
```

### Update Textbook
```http
PUT /api/textbooks/{id}
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "title": "Updated Title",
  "description": "Updated description"
}
```

**Permissions**: Textbook creator or Admin only

### Delete Textbook
```http
DELETE /api/textbooks/{id}
Authorization: Bearer <jwt_token>
```

**Permissions**: Admin only

## Scanning & Processing

### Upload Scan
```http
POST /api/scans
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data

FormData:
- image: File (required)
- textbookId: string (optional)
- pageNumber: number (optional)
```

**Response:**
```json
{
  "scan": {
    "id": "uuid",
    "user_id": "uuid",
    "textbook_id": "uuid",
    "original_image_url": "https://...",
    "processing_status": "pending",
    "created_at": "2024-01-01T00:00:00Z"
  },
  "message": "Image uploaded successfully. Processing will begin shortly."
}
```

### List User Scans
```http
GET /api/scans?page=1&limit=10&status=completed&textbookId=uuid
Authorization: Bearer <jwt_token>
```

**Query Parameters:**
- `page`, `limit`: Pagination
- `status`: Filter by processing status (pending, processing, completed, failed)
- `textbookId`: Filter by textbook

### Get Scan Details
```http
GET /api/scans/{id}
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "scan": {
    "id": "uuid",
    "user_id": "uuid",
    "textbook_id": "uuid",
    "original_image_url": "https://...",
    "extracted_text": "Photosynthesis is the process...",
    "processing_status": "completed",
    "textbooks": {
      "title": "Biology Textbook",
      "subject": "Science"
    },
    "ar_content": [
      {
        "id": "uuid",
        "title": "Photosynthesis: Nature's Solar Panels",
        "description": "Discover how plants convert...",
        "story_narrative": [...],
        "key_terms": [...],
        "ar_model_url": "https://...",
        "audio_narration_url": "https://...",
        "quizzes": [...]
      }
    ]
  }
}
```

### Process Scan
```http
POST /api/scans/{id}/process
Authorization: Bearer <jwt_token>
```

This endpoint triggers AI processing of the scan, including:
1. OCR text extraction
2. Educational content generation
3. Audio narration creation
4. Quiz generation

### Update Scan
```http
PUT /api/scans/{id}
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "textbook_id": "uuid",
  "page_number": 25
}
```

### Delete Scan
```http
DELETE /api/scans/{id}
Authorization: Bearer <jwt_token>
```

## Quiz Management

### List Quizzes
```http
GET /api/quizzes?arContentId=uuid&isActive=true
```

### Create Quiz
```http
POST /api/quizzes
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "ar_content_id": "uuid",
  "title": "Photosynthesis Quiz",
  "description": "Test your knowledge...",
  "questions": [
    {
      "id": "q1",
      "question": "What do plants need for photosynthesis?",
      "type": "multiple-choice",
      "options": ["Water only", "Sunlight only", "Water, sunlight, and CO2", "Soil only"],
      "correctAnswer": "Water, sunlight, and CO2",
      "explanation": "Plants need all three components..."
    }
  ],
  "passing_score": 70,
  "time_limit": 5
}
```

**Permissions**: Teacher or Admin only

### Get Quiz
```http
GET /api/quizzes/{id}
```

### Submit Quiz
```http
POST /api/quizzes/{id}/submit
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "answers": [
    {
      "questionId": "q1",
      "answer": "Water, sunlight, and CO2"
    }
  ],
  "time_taken": 120
}
```

**Response:**
```json
{
  "session": {
    "id": "uuid",
    "score": 85,
    "correct_answers": 4,
    "total_questions": 5
  },
  "results": {
    "score": 85,
    "correctAnswers": 4,
    "totalQuestions": 5,
    "passed": true,
    "passingScore": 70,
    "timeTaken": 120
  },
  "message": "Congratulations! You passed the quiz!"
}
```

## Progress Tracking

### Get User Progress
```http
GET /api/progress?textbookId=uuid&arContentId=uuid
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "progress": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "textbook_id": "uuid",
      "ar_content_id": "uuid",
      "progress_percentage": 75,
      "time_spent": 450,
      "interactions_count": 12,
      "last_accessed": "2024-01-01T00:00:00Z",
      "textbooks": {...},
      "ar_content": {...}
    }
  ],
  "summary": {
    "totalInteractions": 45,
    "totalTimeSpent": 1800,
    "averageProgress": 68,
    "activeContent": 5
  }
}
```

### Update Progress
```http
POST /api/progress
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "textbook_id": "uuid",
  "ar_content_id": "uuid",
  "progress_percentage": 80,
  "time_increment": 60,
  "interactions_increment": 3
}
```

## Analytics

### Track Event
```http
POST /api/analytics
Content-Type: application/json

{
  "eventType": "scan_interaction",
  "eventData": {
    "scanId": "uuid",
    "action": "scan_uploaded",
    "metadata": {...}
  },
  "sessionId": "session_uuid"
}
```

**Common Event Types:**
- `scan_interaction`: Scan-related events
- `ar_interaction`: AR viewer interactions
- `quiz_interaction`: Quiz-related events
- `page_view`: Page navigation
- `error`: Error tracking

### Get Analytics (Admin Only)
```http
GET /api/analytics?eventType=scan_interaction&startDate=2024-01-01&endDate=2024-01-31&limit=100
Authorization: Bearer <jwt_token>
```

## Admin Endpoints

### Dashboard Statistics
```http
GET /api/admin/dashboard
Authorization: Bearer <jwt_token>
```

**Permissions**: Admin only

**Response:**
```json
{
  "stats": {
    "totalUsers": 150,
    "totalTextbooks": 25,
    "totalScans": 500,
    "totalQuizzes": 75,
    "totalSessions": 1200,
    "roleDistribution": {
      "student": 120,
      "teacher": 25,
      "admin": 5
    },
    "averageQuizScore": 78
  },
  "recentActivity": [...],
  "topTextbooks": [...],
  "recentScans": [...]
}
```

### User Management
```http
GET /api/admin/users?page=1&limit=20&role=student&search=john
PUT /api/admin/users
Authorization: Bearer <jwt_token>
```

**Permissions**: Admin only

## Error Responses

All endpoints return consistent error responses:

```json
{
  "error": "Error message describing what went wrong"
}
```

**Common HTTP Status Codes:**
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

## Rate Limiting

API endpoints are rate-limited to prevent abuse:
- Authentication endpoints: 5 requests per minute per IP
- File upload endpoints: 10 requests per minute per user
- General endpoints: 100 requests per minute per user

## File Upload Specifications

### Supported Image Formats
- JPEG, PNG, WebP
- Maximum size: 10MB
- Minimum dimensions: 400x400px
- Maximum dimensions: 4000x4000px

### File Storage
- Textbook scans: Private storage (user access only)
- AR models: Public storage (CDN delivery)
- Audio files: Public storage (CDN delivery)
- User avatars: Public storage (CDN delivery)

## Webhooks

The API supports webhooks for real-time notifications:

### Scan Processing Complete
```json
{
  "event": "scan.processing.completed",
  "data": {
    "scan_id": "uuid",
    "user_id": "uuid",
    "status": "completed",
    "ar_content_id": "uuid"
  },
  "timestamp": "2024-01-01T00:00:00Z"
}
```

### Quiz Submitted
```json
{
  "event": "quiz.submitted",
  "data": {
    "quiz_id": "uuid",
    "user_id": "uuid",
    "score": 85,
    "passed": true
  },
  "timestamp": "2024-01-01T00:00:00Z"
}
```

## SDK Examples

### JavaScript/TypeScript
```typescript
import { api } from './lib/api'

// Upload and process a scan
const file = new File([...], 'textbook-page.jpg')
const scanResult = await api.scanTextbook(file, textbookId, pageNumber)
console.log('Scan ID:', scanResult.id)

// Process the scan
await api.processScan(scanResult.id)

// Get the processed result
const processedScan = await api.getScanResult(scanResult.id)
console.log('Story:', processedScan.storyNarrative)
```

### React Hooks
```typescript
import { useState, useEffect } from 'react'
import { api } from './lib/api'

function useUserProgress(textbookId: string) {
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getUserProgress({ textbookId })
      .then(setProgress)
      .finally(() => setLoading(false))
  }, [textbookId])

  return { progress, loading }
}
```

For more examples and detailed implementation guides, see the main README.md file.