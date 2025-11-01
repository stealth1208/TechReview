# Quickstart Guide: Cross-Platform Technical Assessment PWA

**Purpose**: Get the technical assessment PWA running locally for development and testing  
**Target Audience**: Developers setting up the project for the first time  
**Estimated Time**: 30-45 minutes

## Prerequisites

- **Node.js** 18+ with npm
- **PostgreSQL** 14+ running locally or via Docker
- **Redis** 6+ running locally or via Docker  
- **Git** for version control
- **Modern browser** with PWA support (Chrome, Firefox, Safari, Edge)

## Quick Setup Commands

```bash
# Clone and navigate to project
git clone <repository-url>
cd cross-platform-assessment-pwa

# Install dependencies for backend
cd backend
npm install

# Install dependencies for frontend
cd ../frontend
npm install

# Install shared dependencies
cd ../shared
npm install
```

## Environment Configuration

### Backend Environment

Create `backend/.env`:

```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/assessment_db"

# Redis (for session management)
REDIS_URL="redis://localhost:6379"

# OAuth Credentials
# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# GitHub OAuth
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# Microsoft OAuth
MICROSOFT_CLIENT_ID="your-microsoft-client-id"
MICROSOFT_CLIENT_SECRET="your-microsoft-client-secret"

# OAuth Callback URLs
OAUTH_CALLBACK_BASE_URL="http://localhost:3000"

# Session Secret (generate strong random string)
SESSION_SECRET="your-super-secret-session-key-here"

# JWT Secrets (generate strong random strings)
JWT_ACCESS_SECRET="your-super-secret-access-key-here"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-here"

# AI Service (for question generation)
OPENAI_API_KEY="your-openai-api-key"

# Environment
NODE_ENV="development"
PORT=3000

# CORS (for PWA and OAuth redirects)
CORS_ORIGIN="http://localhost:5173"
```

### Frontend Environment

Create `frontend/.env`:

```bash
# API Configuration
VITE_API_BASE_URL="http://localhost:3000/api"

# PWA Configuration
VITE_APP_NAME="TechAssess"
VITE_APP_SHORT_NAME="TechAssess"
VITE_APP_DESCRIPTION="Technical Assessment Progressive Web App"
```

## Database Setup

```bash
# Navigate to backend directory
cd backend

# Install Prisma CLI globally (if not already installed)
npm install -g prisma

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Seed initial data (categories, sample questions)
npm run seed
```

## Starting the Application

### Terminal 1: Start Backend Server

```bash
cd backend
npm run dev

# Server should start on http://localhost:3000
# API documentation available at http://localhost:3000/api-docs
```

### Terminal 2: Start Frontend PWA

```bash
cd frontend
npm run dev

# Vite development server starts on http://localhost:5173
# PWA capabilities available in production build
```

## Verification Steps

### 1. Backend Health Check

```bash
# Test API health endpoint
curl http://localhost:3000/api/health

# Expected response: {"status": "ok", "timestamp": "..."}
```

### 2. Database Connection

```bash
cd backend
npx prisma studio

# Opens Prisma Studio at http://localhost:5555
# Verify categories and sample questions are present
```

### 3. Frontend PWA Testing

1. **Guest Mode Testing**: Open http://localhost:5173
   - Should see assessment selection screen (no login required)
   - Select a category and start assessment
   - Answer questions and verify progress saves to localStorage
   - Refresh page - progress should persist
   
2. **OAuth Login Testing**: 
   - Click "Sign in with Google/GitHub/Microsoft" button
   - Complete OAuth flow in popup window
   - Verify guest assessment data migrates to account
   - Check assessment history is now cloud-synced
   
3. **PWA Testing**: Build and serve production version
   ```bash
   cd frontend
   npm run build
   npm run preview
   
   # Opens on http://localhost:4173
   # Test PWA installation prompt
   # Verify offline capabilities
   # Test guest mode works offline
   ```

### 4. Guest User and Authentication Flow

1. **Guest User Flow**:
   - Open app in browser (no login prompt)
   - Complete an assessment as guest
   - Data stored in localStorage
   - Check browser dev tools → Application → Local Storage
   - Verify `seniorreviews_guest_data` key exists
   
2. **OAuth Login and Migration**:
   - Click "Sign in" button
   - Choose OAuth provider (Google/GitHub/Microsoft)
   - Complete authentication in popup
   - Verify guest data automatically migrates to account
   - Check `seniorreviews_migration_complete` flag in localStorage
   
3. **Cross-Platform Sync Test**:
   - Login on desktop browser with OAuth
   - Open same URL on mobile browser or install PWA
   - Login with same OAuth account
   - Verify assessment history syncs across devices
   - Start assessment on one device, continue on another

## PWA Installation and Testing

### Desktop Installation

1. Open http://localhost:4173 in Chrome/Edge
2. Look for install icon in address bar
3. Click "Install TechAssess" 
4. App should open in standalone window
5. Test offline functionality by disconnecting network

### Mobile Installation

1. Open URL in mobile browser (Chrome/Safari)
2. Tap browser menu → "Add to Home Screen"
3. App icon should appear on home screen
4. Tap to open in app-like experience
5. Test guest mode - start assessment without login
6. Test assessment progress saves offline (localStorage/AsyncStorage)
7. Login via OAuth and verify guest data migrates

## Development Tasks

### Building for Production

```bash
# Build backend
cd backend
npm run build

# Build frontend PWA
cd frontend
npm run build

# Verify PWA manifest and service worker
npm run preview
# Check browser dev tools → Application → Manifest/Service Workers
```

### PWA Performance Testing

```bash
# Install Lighthouse CLI
npm install -g lighthouse

# Test PWA performance
lighthouse http://localhost:4173 --view

# Should score 90+ for PWA category
# Check Performance, Accessibility, Best Practices, SEO scores
```

### Offline Capability Testing (Guest Mode)

1. Start assessment in browser as guest (no login)
2. Answer a few questions
3. Turn off network/WiFi
4. Continue answering questions
5. Refresh page - progress should be preserved in localStorage
6. Complete assessment offline
7. Turn network back on
8. Login via OAuth - guest data should sync to account
9. Verify assessment history available across devices

### Service Worker Development

```bash
cd frontend

# View service worker logs
# Open browser dev tools → Application → Service Workers
# Check Console for SW registration and caching messages

# Update service worker
# Modify src/sw.js or vite.config.ts PWA options
# Run npm run build to regenerate
```

## Common Development Tasks

### Adding New Assessment Categories

```bash
cd backend
npx prisma studio

# Navigate to Category table
# Add new category with name, description, difficulty
# Questions will be generated automatically via AI service
```

### Viewing API Documentation

- Open http://localhost:3000/api-docs for interactive Swagger documentation
- Test endpoints directly from the documentation interface

### Database Migrations

```bash
cd backend

# Create new migration after schema changes
npx prisma migrate dev --name description-of-changes

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Running Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# End-to-end tests with Playwright
cd frontend
npm run test:e2e
```

### PWA Configuration

Edit `frontend/vite.config.ts` to modify PWA settings:

```typescript
import { VitePWA } from 'vite-plugin-pwa'

// PWA configuration in plugins array
VitePWA({
  registerType: 'autoUpdate',
  workbox: {
    globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
    runtimeCaching: [
      // Configure API caching strategies
    ]
  },
  manifest: {
    // Update app manifest details
  }
})
```

## Troubleshooting

### Backend Issues

**Port 3000 already in use:**
```bash
# Kill process using port 3000
npx kill-port 3000

# Or change PORT in backend/.env
```

**Database connection failed:**
```bash
# Verify PostgreSQL is running
pg_isready -h localhost -p 5432

# Check DATABASE_URL format in .env
```

**Redis connection failed:**
```bash
# Verify Redis is running
redis-cli ping

# Should respond with "PONG"
```

### Frontend/PWA Issues

**Vite dev server not starting:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

**Service Worker not updating:**
```bash
# Clear browser cache and storage
# Or use incognito/private browsing mode
# Check browser dev tools → Application → Storage → Clear site data
```

**PWA not installing:**
- Ensure HTTPS in production (required for PWA)
- Check manifest.json is valid
- Verify service worker is registered
- Test in supported browser (Chrome, Edge, Firefox, Safari)

**Offline sync not working:**
- Check IndexedDB in browser dev tools
- Verify service worker background sync registration
- Test network connectivity toggle in dev tools

### Guest User and OAuth Issues

**Guest data not persisting:**
- Check localStorage in browser dev tools → Application → Local Storage
- Verify `seniorreviews_guest_data` key exists with assessment array
- Check console for storage quota errors (5-10MB limit)
- Test in supported browser (Chrome, Firefox, Safari, Edge)

**OAuth login not working:**
- Verify OAuth credentials in backend/.env (client IDs and secrets)
- Check OAuth provider console for redirect URI configuration
- Ensure redirect URI matches: `http://localhost:3000/auth/google/callback` (or github/microsoft)
- Test OAuth popup not blocked by browser popup blocker
- Check session cookies are enabled

**Guest data not migrating after OAuth login:**
- Check `seniorreviews_guest_data` exists in localStorage before login
- Verify migration endpoint: POST `/api/users/migrate-guest-data`
- Check network tab for migration API call after OAuth success
- Verify `seniorreviews_migration_complete` flag set after migration
- Check server logs for migration errors

**Cross-Platform Sync Issues:**
- Ensure same OAuth account on both devices
- Verify JWT tokens are valid (check cookies in dev tools)
- Check API_BASE_URL in frontend/.env
- Check network connectivity and API accessibility

## Development Workflow

### Making Changes

1. **Backend Changes**: Server auto-restarts on file changes
2. **Frontend Changes**: Vite hot reload updates immediately
3. **Database Schema Changes**: Run `npx prisma migrate dev`
4. **PWA Updates**: Rebuild for service worker changes
5. **Shared Types**: Update in `shared/` directory, restart both services

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/new-assessment-feature

# Make changes and commit
git add .
git commit -m "feat: add new assessment feature"

# Push and create pull request
git push origin feature/new-assessment-feature
```

### Testing Before Commit

```bash
# Run all tests
cd backend && npm test
cd ../frontend && npm test

# Build production version
cd ../frontend && npm run build

# Test PWA installation and offline capabilities
npm run preview
```

## Next Steps

1. **Read the Implementation Plan**: Review `/specs/001-build-an-cross/plan.md`
2. **Review API Contracts**: Check `/specs/001-build-an-cross/contracts/api.yaml`
3. **Understand Data Model**: Study `/specs/001-build-an-cross/data-model.md`
4. **PWA Best Practices**: Review service worker implementation and caching strategies
5. **Join Development**: Follow git workflow and constitutional principles

## Support

- **API Documentation**: http://localhost:3000/api-docs
- **Database Browser**: http://localhost:5555 (Prisma Studio)
- **Vite Documentation**: https://vitejs.dev/guide/
- **PWA Resources**: https://web.dev/progressive-web-apps/
- **React Documentation**: https://react.dev/

For questions or issues, refer to the project documentation or create an issue in the repository.