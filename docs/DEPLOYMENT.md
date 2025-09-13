# Deployment Guide - AR Textbook App

This guide covers deploying the AR Textbook application to production environments.

## Prerequisites

- **Supabase Account** (production project)
- **Vercel Account** (recommended) or other hosting platform
- **Domain name** (optional but recommended)
- **AI Service API Keys** (OpenAI, Google Cloud, etc.)

## Production Setup

### 1. Supabase Production Project

1. **Create Production Project**
   ```bash
   # Visit https://supabase.com and create a new project
   # Choose a region close to your users
   # Use a strong database password
   ```

2. **Run Database Migrations**
   - Go to SQL Editor in Supabase Dashboard
   - Run `supabase/migrations/001_initial_schema.sql`
   - Run `supabase/migrations/002_rls_policies.sql`

3. **Configure Storage Buckets**
   ```sql
   -- In Supabase SQL Editor
   INSERT INTO storage.buckets (id, name, public) VALUES 
   ('textbook-scans', 'textbook-scans', false),
   ('ar-models', 'ar-models', true),
   ('audio-narrations', 'audio-narrations', true),
   ('user-avatars', 'user-avatars', true);
   ```

4. **Set Up Authentication**
   - Go to Authentication > Settings
   - Configure allowed redirect URLs
   - Set up email templates (optional)
   - Configure OAuth providers (optional)

### 2. Environment Variables

Create production environment variables:

```env
# Supabase (Production)
NEXT_PUBLIC_SUPABASE_URL="https://your-prod-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-production-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-production-service-role-key"

# Application
NEXT_PUBLIC_APP_URL="https://your-domain.com"

# AI Services
OPENAI_API_KEY="your-production-openai-key"
GOOGLE_CLOUD_KEY="your-production-google-key"
ELEVENLABS_API_KEY="your-production-elevenlabs-key"

# Admin Account
ADMIN_EMAIL="admin@yourdomain.com"
ADMIN_PASSWORD="secure-production-password"

# Analytics (Optional)
ANALYTICS_API_KEY="your-analytics-key"

# Email (Optional)
SMTP_HOST="smtp.yourdomain.com"
SMTP_PORT="587"
SMTP_USER="noreply@yourdomain.com"
SMTP_PASS="your-email-password"
```

## Deployment Options

### Option 1: Vercel (Recommended)

Vercel provides seamless Next.js deployment with automatic scaling and CDN.

#### Setup Steps

1. **Connect Repository**
   ```bash
   # Push your code to GitHub/GitLab/Bitbucket
   git add .
   git commit -m "Production ready"
   git push origin main
   ```

2. **Deploy with Vercel**
   - Visit [vercel.com](https://vercel.com)
   - Import your repository
   - Configure environment variables
   - Deploy

3. **Configure Custom Domain**
   - Add your domain in Vercel dashboard
   - Update DNS records as instructed
   - SSL certificate is automatic

#### Vercel Configuration

Create `vercel.json`:
```json
{
  "env": {
    "NEXT_PUBLIC_SUPABASE_URL": "@supabase-url",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY": "@supabase-anon-key",
    "SUPABASE_SERVICE_ROLE_KEY": "@supabase-service-key"
  },
  "build": {
    "env": {
      "NEXT_PUBLIC_SUPABASE_URL": "@supabase-url",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY": "@supabase-anon-key"
    }
  },
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 30
    }
  }
}
```

### Option 2: Docker Deployment

For custom hosting or cloud platforms.

#### Dockerfile

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json pnpm-lock.yaml* ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Environment variables for build
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG NEXT_PUBLIC_APP_URL

ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL

RUN npm install -g pnpm && pnpm build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
```

#### Docker Compose

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
      - NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
      - SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - ADMIN_EMAIL=${ADMIN_EMAIL}
      - ADMIN_PASSWORD=${ADMIN_PASSWORD}
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/ssl
    depends_on:
      - app
    restart: unless-stopped
```

### Option 3: AWS/GCP/Azure

#### AWS Deployment with Amplify

```bash
# Install AWS Amplify CLI
npm install -g @aws-amplify/cli

# Initialize Amplify
amplify init

# Add hosting
amplify add hosting

# Deploy
amplify publish
```

#### Google Cloud Run

```bash
# Build and deploy
gcloud run deploy ar-textbook-app \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

## Post-Deployment Setup

### 1. Seed Production Database

```bash
# Set production environment variables
export NEXT_PUBLIC_SUPABASE_URL="your-prod-url"
export SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
export ADMIN_EMAIL="admin@yourdomain.com"
export ADMIN_PASSWORD="secure-password"

# Run seed script
npm run db:seed
```

### 2. Configure CDN (Optional)

For better performance, configure a CDN for static assets:

#### Cloudflare Setup
1. Add your domain to Cloudflare
2. Enable caching for static assets
3. Configure cache rules for `/public/*` and `/_next/static/*`

#### AWS CloudFront Setup
```bash
# Create CloudFront distribution
aws cloudfront create-distribution \
  --distribution-config file://cloudfront-config.json
```

### 3. Monitoring and Analytics

#### Error Tracking with Sentry

```bash
npm install @sentry/nextjs
```

```typescript
// sentry.client.config.ts
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

#### Performance Monitoring

Add to `next.config.mjs`:
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    instrumentationHook: true,
  },
  images: {
    domains: ['your-supabase-project.supabase.co'],
  },
}

export default nextConfig
```

### 4. Security Hardening

#### Content Security Policy

```typescript
// next.config.mjs
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: `
      default-src 'self';
      script-src 'self' 'unsafe-eval' 'unsafe-inline';
      style-src 'self' 'unsafe-inline';
      img-src 'self' data: https:;
      font-src 'self' data:;
      connect-src 'self' https://*.supabase.co;
    `.replace(/\s{2,}/g, ' ').trim()
  }
]

const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ]
  },
}
```

#### Rate Limiting

```typescript
// middleware.ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, "1 m"),
});

export async function middleware(request: NextRequest) {
  const ip = request.ip ?? "127.0.0.1";
  const { success } = await ratelimit.limit(ip);

  if (!success) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  return NextResponse.next();
}
```

## Production Checklist

### Before Deployment
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] Storage buckets created
- [ ] DNS records configured
- [ ] SSL certificate setup
- [ ] Error tracking configured
- [ ] Performance monitoring setup

### After Deployment
- [ ] Database seeded with initial data
- [ ] Admin account created
- [ ] Email delivery tested
- [ ] File uploads working
- [ ] AI services functioning
- [ ] Analytics tracking active
- [ ] Backup strategy implemented

### Security
- [ ] Rate limiting enabled
- [ ] CSP headers configured
- [ ] HTTPS enforced
- [ ] Environment variables secured
- [ ] Database access restricted
- [ ] File upload validation active

### Performance
- [ ] CDN configured
- [ ] Image optimization enabled
- [ ] Caching strategy implemented
- [ ] Database queries optimized
- [ ] Bundle size optimized

## Maintenance

### Regular Tasks

1. **Database Backups**
   - Supabase provides automatic backups
   - Consider additional backup strategy for critical data

2. **Log Monitoring**
   ```bash
   # Check application logs
   vercel logs your-deployment-url
   
   # Check Supabase logs
   # Use Supabase Dashboard > Logs
   ```

3. **Performance Monitoring**
   - Monitor Core Web Vitals
   - Check API response times
   - Monitor error rates

4. **Security Updates**
   ```bash
   # Update dependencies regularly
   npm audit
   npm update
   ```

### Scaling Considerations

#### Database Scaling
- Monitor connection pool usage
- Consider read replicas for heavy read workloads
- Implement connection pooling

#### Application Scaling
- Vercel automatically scales
- For custom hosting, implement horizontal scaling
- Consider Redis for session storage

#### Storage Scaling
- Supabase Storage scales automatically
- Monitor storage usage and costs
- Implement file cleanup policies

## Troubleshooting

### Common Issues

1. **Build Failures**
   ```bash
   # Check environment variables
   # Verify all dependencies are installed
   # Check for TypeScript errors
   ```

2. **Database Connection Issues**
   ```bash
   # Verify Supabase URLs and keys
   # Check network connectivity
   # Verify database is running
   ```

3. **File Upload Issues**
   ```bash
   # Check storage bucket permissions
   # Verify file size limits
   # Check CORS configuration
   ```

4. **Authentication Issues**
   ```bash
   # Verify auth configuration
   # Check redirect URLs
   # Verify JWT settings
   ```

For more troubleshooting tips, check the main documentation and GitHub issues.