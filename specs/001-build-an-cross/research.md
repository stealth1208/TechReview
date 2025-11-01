# Research: Cross-Platform Technical Assessment App

**Created**: 2025-10-14  
**Purpose**: Resolve technical unknowns and establish best practices for implementation

## Progressive Web App (PWA) Architecture

**Decision**: React.js with Vite and Workbox for PWA service worker generation  
**Rationale**: 
- Single codebase serves both web and mobile users with native-like experience
- Service workers provide offline functionality for assessment resumption
- Push notifications for assessment reminders and results
- App-like installation on mobile devices without app store distribution
- Excellent performance with pre-caching and background sync

**Alternatives considered**: 
- Native mobile apps: Requires separate development teams and maintenance overhead
- React Native: User requested React.js specifically for web platform
- Ionic with React: Additional framework layer adds complexity

**Implementation approach**:
- Vite PWA plugin with Workbox for automatic service worker generation
- Manifest.json for app installation and branding
- Background sync for offline assessment progress
- Cache-first strategy for static assets, network-first for dynamic data

## AI Question Generation Service

**Decision**: OpenAI GPT-4 API for question generation with structured prompts  
**Rationale**: 
- Proven capability for generating technical questions with explanations
- Structured JSON response format ensures consistent question format
- Cost-effective for moderate usage (estimated $10-50/month for 10k users)
- Reliable uptime and rate limiting suitable for production use

**Alternatives considered**: 
- Google Gemini API: Less specialized for technical content
- Claude API: Good quality but higher latency for bulk generation
- Open-source models (Llama 2): Requires infrastructure investment and lower quality

**Implementation approach**:
- Batch generation of questions with category-specific prompts
- Caching generated questions in database for performance
- Fallback to pre-generated question pool if API unavailable
- Quality validation via subject matter expert review

## State Management and Cross-Platform Synchronization

**Decision**: React Context API with React Query for server state management  
**Rationale**:
- Context API provides simple global state for authentication and user preferences
- React Query handles server state caching, synchronization, and offline scenarios
- Built-in retry logic and background refetching
- Automatic cache invalidation and optimistic updates

**Alternatives considered**:
- Redux Toolkit: Overkill for this application's state complexity
- Zustand: Good but React Query already handles most state needs
- SWR: Similar to React Query but less feature-rich

**Implementation approach**:
- JWT tokens for stateless authentication across sessions
- React Query for assessment data, questions, and user history
- Local storage persistence for offline capabilities
- Background sync when connection restored

## Frontend Build System and Performance

**Decision**: Vite with TypeScript and modern bundling strategies  
**Rationale**:
- Extremely fast development server with Hot Module Replacement
- Optimized production builds with tree shaking and code splitting
- Built-in TypeScript support without additional configuration
- Excellent PWA plugin ecosystem with Workbox integration

**Alternatives considered**:
- Create React App: Slower builds and less flexibility
- Webpack: More complex configuration and slower development
- Parcel: Good but less ecosystem support for PWA features

**Implementation approach**:
- Route-based code splitting for optimal loading performance
- Dynamic imports for non-critical components
- CSS modules for scoped styling and better caching
- Bundle analysis and optimization monitoring

## Database Design for Assessment Data

**Decision**: PostgreSQL with Prisma ORM for type-safe database operations  
**Rationale**:
- PostgreSQL provides robust ACID compliance for assessment integrity
- Prisma generates TypeScript types for compile-time safety
- Built-in migration system for schema changes
- Excellent performance for read-heavy assessment workloads

**Alternatives considered**:
- MongoDB: Less structure for assessment data relationships
- SQLite: Limited scalability for concurrent users
- Firebase Firestore: Vendor lock-in and complex pricing model

**Schema design principles**:
- Normalized tables for questions, assessments, and user data
- Indexed fields for fast category and history queries
- Audit trail for assessment sessions and answers
- Soft deletes for data retention compliance

## Offline Capability Implementation

**Decision**: Service Worker with IndexedDB for local persistence  
**Rationale**:
- Service workers provide robust offline functionality for PWAs
- IndexedDB offers structured storage for assessment progress
- Background sync queues operations for when connectivity returns
- Cache API for static resources and previously loaded questions

**Implementation approach**:
- Cache assessment questions when user selects category
- Store user answers locally with automatic sync
- Queue API calls for background processing
- Conflict resolution for simultaneous multi-device usage

## Guest User Support and Local Storage

**Decision**: localStorage (web) + AsyncStorage (mobile) for guest user data with automatic OAuth migration  
**Rationale**:
- Removes friction by allowing immediate assessment access without login
- localStorage provides 5-10MB storage sufficient for assessment history
- Synchronous API simplifies React state management
- AsyncStorage is React Native equivalent with similar API
- Easy serialization/deserialization for migration to authenticated accounts

**Alternatives considered**:
- IndexedDB: More complex API, overkill for simple key-value storage
- SessionStorage: Lost on browser close, doesn't persist across tabs
- Cookies: 4KB limit too small for assessment data
- Require login: Higher friction, reduces user acquisition

**Implementation approach**:
```typescript
interface GuestData {
  sessionId: string;  // UUID for session tracking
  assessments: Assessment[];
  inProgress: Assessment | null;
  createdAt: number;
  lastActivity: number;
}

const STORAGE_KEY = 'seniorreviews_guest_data';
const MIGRATION_KEY = 'seniorreviews_migration_complete';
```

**Migration strategy**:
1. User completes OAuth login
2. Client detects first login (no migration flag)
3. Client serializes localStorage guest data
4. POST /api/users/migrate with guest data payload
5. Server creates/merges assessments, deduplicates by timestamp
6. Server returns success, client sets migration flag
7. Client clears guest data, switches to authenticated mode

## OAuth Authentication (Google, GitHub, Microsoft)

**Decision**: Passport.js with OAuth 2.0 strategies, no email/password authentication  
**Rationale**:
- OAuth-only reduces security surface area (no password storage/hashing)
- Passport.js is industry-standard Node.js authentication library (23k+ stars)
- Pre-built strategies for Google, GitHub, Microsoft
- Handles token refresh, session management automatically
- Users trust major OAuth providers for security
- Seamless cross-device authentication

**Alternatives considered**:
- NextAuth.js: Tightly coupled with Next.js (we use Vite)
- Email/password authentication: Security burden, password reset complexity
- OAuth2orize: Lower-level, requires more manual implementation
- Firebase Auth: Vendor lock-in, additional costs

**Implementation approach**:
```javascript
// passport-config.ts
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { Strategy as MicrosoftStrategy } from 'passport-microsoft';

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: '/auth/google/callback'
}, verifyCallback));

// Similar configuration for GitHub and Microsoft
```

**Security measures**:
- OAuth state parameter prevents CSRF attacks
- HTTPS enforcement for OAuth redirect URIs
- Secure httpOnly cookies for OAuth session tokens
- Token refresh handled automatically by Passport
- Rate limiting on OAuth callback endpoints
- PKCE (Proof Key for Code Exchange) for mobile OAuth flows

## Security and Session Management

**Decision**: OAuth tokens with httpOnly cookies and JWT for API authentication  
**Rationale**:
- OAuth providers handle primary authentication security
- httpOnly cookies prevent XSS token theft
- JWT for stateless API authentication across services
- Refresh token rotation prevents long-term token compromise

**Security measures**:
- OAuth token storage in secure httpOnly cookies
- JWT token expiration (15 minutes access, 7 days refresh)
- HTTPS enforcement and HSTS headers
- Content Security Policy (CSP) for XSS prevention
- Rate limiting on authentication endpoints
- CORS configuration restricting to frontend domains

## Responsive Design and Mobile Optimization

**Decision**: CSS Grid and Flexbox with mobile-first responsive design  
**Rationale**:
- Modern CSS layout systems provide flexible, performance-optimized layouts
- Mobile-first approach ensures optimal experience on constrained devices
- Touch-friendly interactions with proper sizing and spacing
- Reduced need for JavaScript-based layout calculations

**Implementation approach**:
- Breakpoint-based responsive design (mobile, tablet, desktop)
- Touch gestures for question navigation on mobile
- Optimized typography and contrast for readability
- Keyboard navigation support for accessibility compliance