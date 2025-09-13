# AR Textbook App - Complete Backend Implementation

A comprehensive educational AR application with Next.js frontend and Supabase backend, featuring OCR, AI content generation, and interactive AR experiences.

## 🚀 Features

### Frontend Features
- **AR Viewer**: Interactive 3D/SVG-based AR experiences with gesture controls
- **Camera Scanning**: Real-time textbook page scanning with OCR
- **Audio Narration**: AI-generated audio content with playback controls
- **Interactive Quizzes**: Multiple choice and AR interaction quizzes
- **Progress Tracking**: User learning progress and analytics
- **Responsive Design**: Mobile-first design with dark/light themes

### Backend Features
- **Authentication**: Supabase Auth with role-based access control (Student, Teacher, Admin)
- **File Management**: Secure file upload and storage with Supabase Storage
- **AI Integration**: OCR, content generation, and audio synthesis
- **Real-time Database**: PostgreSQL with Row Level Security
- **API Routes**: Comprehensive REST API for all features
- **Analytics**: Event tracking and user behavior analytics

## 🛠 Technology Stack

### Frontend
- **Next.js 14.2.16** - React framework with App Router
- **TypeScript** - Type safety and better development experience
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Accessible component library
- **Three.js/React Three Fiber** - 3D graphics (with CSS fallback)
- **Howler.js** - Advanced audio playback

### Backend
- **Supabase** - Backend-as-a-Service (Database, Auth, Storage, Real-time)
- **PostgreSQL** - Primary database with advanced features
- **Row Level Security** - Database-level security policies
- **Supabase Storage** - File storage with CDN

### AI Services
- **Tesseract.js** - Client-side OCR (with Google Vision API fallback)
- **OpenAI GPT-4** - Educational content generation
- **ElevenLabs** - High-quality text-to-speech (optional)
- **Google Cloud TTS** - Text-to-speech fallback

## 📋 Prerequisites

- **Node.js 18+**
- **PNPM** (package manager)
- **Supabase Account** (free tier available)
- **OpenAI API Key** (optional for AI features)
- **Google Cloud Account** (optional for enhanced OCR/TTS)

## 🔧 Installation & Setup

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd ar-textbook-app
pnpm install
```

### 2. Supabase Setup

#### Option A: Use Supabase Cloud (Recommended)

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your keys
3. Copy `.env.example` to `.env.local` and update:

```bash
cp .env.example .env.local
```

```env
# Update these with your Supabase project details
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

#### Option B: Local Supabase (Development)

```bash
# Install Supabase CLI
npm install -g supabase

# Initialize and start local Supabase
supabase init
supabase start

# The local URLs will be shown in the terminal
```

### 3. Database Setup

```bash
# Apply database migrations
supabase db reset

# Or if using cloud Supabase, run the SQL files manually:
# 1. Run supabase/migrations/001_initial_schema.sql
# 2. Run supabase/migrations/002_rls_policies.sql
```

### 4. Seed Database (Optional)

```bash
# Add sample data
pnpm run db:seed
```

This creates sample accounts:
- **Admin**: admin@localhost / admin123
- **Teacher**: teacher@example.com / teacher123  
- **Student**: student@example.com / student123

### 5. Configure AI Services (Optional)

Add to your `.env.local`:

```env
# OpenAI for content generation
OPENAI_API_KEY="your-openai-key"

# Google Cloud for enhanced OCR and TTS
GOOGLE_CLOUD_KEY="your-google-cloud-key"

# ElevenLabs for premium TTS
ELEVENLABS_API_KEY="your-elevenlabs-key"
```

### 6. Start Development Server

```bash
pnpm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 📊 Database Schema

### Core Tables

- **users** - User profiles with roles (student/teacher/admin)
- **textbooks** - Textbook catalog with metadata
- **scans** - User-uploaded textbook page scans
- **ar_content** - Generated AR experiences and educational content
- **quizzes** - Interactive quizzes linked to AR content
- **quiz_sessions** - User quiz attempts and scores
- **user_progress** - Learning progress tracking
- **analytics_events** - User behavior and interaction events

### Storage Buckets

- **textbook-scans** - User-uploaded images (private)
- **ar-models** - 3D models and AR assets (public)
- **audio-narrations** - Generated audio files (public)
- **user-avatars** - Profile pictures (public)

## 🔗 API Documentation

### Authentication Endpoints

```typescript
POST /api/auth/signin      // User login
POST /api/auth/signup      // User registration  
POST /api/auth/signout     // User logout
GET  /api/auth/user        // Get current user
```

### Textbook Management

```typescript
GET    /api/textbooks      // List textbooks (with filters)
POST   /api/textbooks      // Create textbook (teachers/admins)
GET    /api/textbooks/[id] // Get textbook details
PUT    /api/textbooks/[id] // Update textbook
DELETE /api/textbooks/[id] // Delete textbook (admins)
```

### Scanning & Processing

```typescript
POST /api/scans                  // Upload scan image
GET  /api/scans                  // Get user's scans
GET  /api/scans/[id]            // Get scan details
PUT  /api/scans/[id]            // Update scan
DELETE /api/scans/[id]          // Delete scan
POST /api/scans/[id]/process    // Process scan with AI
```

### Quizzes

```typescript
GET  /api/quizzes               // List quizzes
POST /api/quizzes               // Create quiz (teachers/admins)
GET  /api/quizzes/[id]         // Get quiz details
POST /api/quizzes/[id]/submit  // Submit quiz answers
```

### Progress & Analytics

```typescript
GET  /api/progress    // Get user progress
POST /api/progress    // Update progress
POST /api/analytics   // Track events
GET  /api/analytics   // Get analytics (admins)
```

## 🎯 User Roles & Permissions

### Student
- Upload and scan textbook pages
- View AR content and take quizzes
- Track personal progress
- Basic analytics of own activity

### Teacher  
- All student permissions
- Create and manage textbooks
- Create and edit quizzes
- View student progress in their classes
- Manage AR content

### Admin
- All teacher permissions
- User management
- System analytics
- Content moderation
- Database management

## 🔒 Security Features

- **Row Level Security** - Database-level access control
- **API Middleware** - Route protection and role validation
- **File Upload Security** - Type validation and size limits
- **CORS Protection** - Cross-origin request security
- **Rate Limiting** - API abuse prevention
- **Input Validation** - SQL injection and XSS prevention

## 🚀 Deployment

### Vercel (Recommended)

1. Connect your repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on git push

### Environment Variables for Production

```env
# Supabase (Production)
NEXT_PUBLIC_SUPABASE_URL="https://your-prod-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-prod-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-prod-service-role-key"

# Application
NEXT_PUBLIC_APP_URL="https://your-domain.com"

# AI Services (Optional)
OPENAI_API_KEY="your-production-openai-key"
GOOGLE_CLOUD_KEY="your-production-google-key"
ELEVENLABS_API_KEY="your-production-elevenlabs-key"

# Admin Account
ADMIN_EMAIL="admin@yourdomain.com"
ADMIN_PASSWORD="secure-production-password"
```

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run with coverage
pnpm test:coverage

# Run e2e tests
pnpm test:e2e
```

## 📱 Mobile Support

- **Progressive Web App** - Installable on mobile devices
- **Camera Access** - Real-time textbook scanning
- **Touch Gestures** - Pinch, zoom, rotate interactions
- **Offline Mode** - Service worker for cached content
- **Responsive Design** - Mobile-first UI/UX

## 🔧 Development Scripts

```bash
pnpm dev              # Start development server
pnpm build            # Build for production
pnpm start            # Start production server
pnpm lint             # Run ESLint
pnpm db:seed          # Seed database with sample data
supabase:start        # Start local Supabase
supabase:stop         # Stop local Supabase
supabase:reset        # Reset local database
```

## 📖 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

- **Documentation**: Check this README and inline code comments
- **Issues**: Create GitHub issues for bugs or feature requests
- **Discussions**: Use GitHub Discussions for questions

## 🎉 Acknowledgments

- **Supabase** - For the excellent backend platform
- **Next.js Team** - For the amazing React framework
- **OpenAI** - For AI content generation capabilities
- **Three.js** - For 3D graphics capabilities
- **All Contributors** - Thank you for your contributions!