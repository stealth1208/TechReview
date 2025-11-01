# Implementation Plan: Cross-Platform Technical Assessment App

**Branch**: `001-build-an-cross` | **Date**: 2025-10-31 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-build-an-cross/spec.md`

**Note**: This plan reflects the updated specification supporting guest users and OAuth-only authentication.

## Summary

Build a cross-platform Progressive Web App (PWA) that allows developers to test their knowledge without mandatory login. Guest users can immediately take 20-question timed assessments (20 minutes) with AI-generated questions across multiple technology categories (React.js, Node.js, Frontend, Backend). Optional OAuth authentication (Google, GitHub, Microsoft) enables data synchronization across devices via PWA, with automatic migration of guest session data to authenticated accounts. Local storage provides session persistence for guests; cloud storage provides permanent history for authenticated users. Redux Toolkit manages frontend state for predictable data flow.

## Technical Context

**Language/Version**: 
- Backend: JavaScript/TypeScript with Node.js 18+
- Frontend: JavaScript/TypeScript with React 18+

**Primary Dependencies**:
- Backend: Express.js, Prisma ORM, Passport.js (OAuth), OpenAI SDK
- Frontend: React.js, React Router, Vite, Redux Toolkit, Workbox (PWA)
- State Management: Redux Toolkit (RTK) with RTK Query for API calls
- Authentication: OAuth 2.0 providers (Google, GitHub, Microsoft)
- Storage: SQLite/PostgreSQL for backend, localStorage/IndexedDB for client-side

**Storage**:
- Backend Database: PostgreSQL (production) / SQLite (development)
- Guest Data: Browser localStorage (web PWA)
- Authenticated Data: Cloud database with cross-device sync
- Assessment Cache: IndexedDB for offline capability
- Redux State: In-memory state tree with Redux DevTools persistence

**Testing**:
- Backend: Jest + Supertest for API testing
- Frontend: Jest + React Testing Library + Redux Toolkit testing utilities
- E2E: Playwright for web
- OAuth: Mock OAuth providers for testing

**Target Platform**:
- Web: Modern browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- PWA: Installable web app with offline support on desktop and mobile browsers

**Project Type**: Web PWA (monorepo structure)

**Performance Goals**:
- API response time: <200ms p95
- Assessment load time: <2 seconds
- OAuth login: <30 seconds complete flow
- Guest data migration: <5 seconds
- Support 100+ concurrent users

**Constraints**:
- Guest mode must work without backend dependencies (offline-first)
- OAuth-only authentication (no email/password)
- 20-minute assessment timer with client-side enforcement
- Local storage size limits (~5-10MB per domain)
- Must gracefully handle OAuth provider outages
- Redux state must be serializable (no functions, promises in store)

**Scale/Scope**:
- Initial: 100 concurrent users, 1000 registered users
- Question pool: 500+ AI-generated questions across 5+ categories
- Assessment history: Unlimited for authenticated users
- PWA: Works on desktop and mobile browsers with offline support

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Phase 0 Check (Pre-Research)**: ✅ All principles validated
**Phase 1 Check (Post-Design)**: ✅ All principles validated with design complete

### I. Clean Code Quality (NON-NEGOTIABLE)
- ✅ **PASS**: TypeScript enforces type safety across monorepo (shared/ types)
- ✅ **PASS**: ESLint + Prettier configured for all packages
- ✅ **PASS**: Modular architecture with clear separation of concerns (backend/src/{auth,assessment,questions}, frontend/src/{components,pages,services})
- ✅ **PASS**: Express.js middleware pattern promotes clean API design
- ✅ **PASS**: Passport.js OAuth strategies follow standard patterns
- ✅ **PASS**: Guest/authenticated dual-mode complexity justified in research.md (core requirement for frictionless UX)
- ✅ **PASS**: Data model documented with clear entity relationships (data-model.md)
- ✅ **PASS**: API contracts defined with OpenAPI specification (contracts/api.yaml)

### II. Performance Optimization
- ✅ **PASS**: localStorage/AsyncStorage for instant guest user experience (no backend latency)
- ✅ **PASS**: API response time target <200ms p95 (documented in Technical Context)
- ✅ **PASS**: React code-splitting and lazy loading for faster loads (<2s load time)
- ✅ **PASS**: Prisma ORM with query optimization and connection pooling
- ✅ **PASS**: PWA caching strategy for offline performance (Workbox runtime caching)
- ✅ **PASS**: OAuth flow optimized (<30s complete flow including popup)
- ✅ **PASS**: Guest data migration optimized (<5s for typical assessment history)
- ✅ **PASS**: IndexedDB for large data sets (assessment cache, question pool)

### III. Cross-Platform Compatibility
- ✅ **PASS**: PWA works on all modern browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- ✅ **PASS**: PWA installable on desktop and mobile browsers
- ✅ **PASS**: Node.js backend is platform-agnostic (Docker deployment)
- ✅ **PASS**: OAuth providers work across all platforms (Google, GitHub, Microsoft)
- ✅ **PASS**: SQLite (dev) / PostgreSQL (prod) for database portability
- ✅ **PASS**: Shared TypeScript types ensure consistency (shared/types/)
- ✅ **PASS**: localStorage for guest data works across all browsers
- ✅ **PASS**: REST API consistent with Redux RTK Query integration (contracts/api.yaml)

### IV. Responsive Design
- ✅ **PASS**: Mobile-first PWA responsive design (frontend/)
- ✅ **PASS**: Touch and keyboard navigation support
- ✅ **PASS**: Accessibility compliance planned (WCAG 2.1 AA, Phase 7)
- ✅ **PASS**: Assessment UI adapts to all screen sizes (320px to 4K)
- ✅ **PASS**: OAuth login works on mobile and desktop browsers
- ✅ **PASS**: Guest mode UX optimized for mobile-first usage
- ✅ **PASS**: Redux state updates trigger efficient UI re-renders

### Quality Standards
- ✅ **PASS**: Automated linting (ESLint, TypeScript) configured in monorepo
- ✅ **PASS**: Security scanning via npm audit + OAuth token management
- ✅ **PASS**: Performance benchmarks defined (<200ms response, <2s load, <30s OAuth)
- ✅ **PASS**: Test coverage targets (80%+ unit, critical paths E2E)
- ✅ **PASS**: API documentation (Swagger/OpenAPI at contracts/api.yaml)
- ⚠️ **TODO**: Accessibility validation (WCAG 2.1 AA) - deferred to Phase 7

### Post-Design Validation
- ✅ **Data Model**: OAuth-based User Account entity, Guest User Data localStorage schema documented
- ✅ **API Contracts**: Complete OpenAPI spec with 25+ endpoints (guest, auth, assessment, sync)
- ✅ **Architecture**: Monorepo structure with backend/, frontend/, mobile/, shared/ documented
- ✅ **Complexity**: All architectural complexities justified (dual-mode, OAuth-only, guest migration, monorepo)
- ✅ **Research**: 10+ technical decisions documented with rationale and alternatives
- ✅ **Quickstart**: Developer onboarding guide with OAuth setup and guest testing steps

**GATE RESULT**: ✅ **APPROVED FOR PHASE 2 (TASKS BREAKDOWN)**
- ✅ **PASS**: OAuth providers handle security auditing

### Constitutional Compliance: ✅ **APPROVED**
All core principles met. Complexity justified by fundamental requirement for guest/authenticated dual-mode and cross-platform support.

## Project Structure

### Documentation (this feature)

```
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```
backend/                          # Node.js/Express API server
├── src/
│   ├── auth/                     # OAuth authentication (Google, GitHub, Microsoft)
│   │   ├── controller.ts         # OAuth login, token exchange, session mgmt
│   │   ├── passport-config.ts    # Passport.js strategy configuration
│   │   └── middleware.ts         # Auth middleware, token validation
│   ├── assessment/               # Assessment management
│   │   ├── controller.ts         # Start, submit, resume assessments
│   │   ├── service.ts            # Business logic, scoring
│   │   └── timer.ts              # 20-minute timer enforcement
│   ├── questions/                # Question management
│   │   ├── controller.ts         # CRUD operations
│   │   ├── service.ts            # AI generation via OpenAI
│   │   └── ai-generator.ts       # OpenAI integration
│   ├── categories/               # Technology categories
│   │   ├── controller.ts         # Category management
│   │   └── service.ts            # Category logic
│   ├── users/                    # User management
│   │   ├── controller.ts         # Profile, preferences
│   │   └── migration.ts          # Guest-to-authenticated data migration
│   ├── sync/                     # Cross-device synchronization
│   │   ├── controller.ts         # Sync endpoint
│   │   └── service.ts            # Conflict resolution
│   ├── models/                   # Prisma ORM models
│   │   └── schema.prisma         # Database schema
│   └── server.ts                 # Express app setup
├── prisma/
│   ├── migrations/               # Database migrations
│   └── seed.ts                   # Sample data seeding
└── tests/
    ├── integration/              # API integration tests
    ├── unit/                     # Unit tests
    └── oauth-mocks/              # OAuth provider mocks

frontend/                         # React PWA web application
├── src/
│   ├── store/                    # Redux Toolkit store
│   │   ├── index.ts              # Configure store with RTK
│   │   ├── slices/               # Redux slices
│   │   │   ├── authSlice.ts      # Authentication state
│   │   │   ├── assessmentSlice.ts # Assessment state
│   │   │   ├── timerSlice.ts     # Timer state
│   │   │   └── uiSlice.ts        # UI state (loading, modals)
│   │   └── api/                  # RTK Query API definitions
│   │       ├── baseApi.ts        # Base API configuration
│   │       ├── categoriesApi.ts  # Categories endpoints
│   │       ├── questionsApi.ts   # Questions endpoints
│   │       ├── assessmentsApi.ts # Assessments endpoints
│   │       └── authApi.ts        # OAuth endpoints
│   ├── components/
│   │   ├── assessment/           # Assessment UI components
│   │   │   ├── AssessmentStart.tsx
│   │   │   ├── AssessmentQuestion.tsx
│   │   │   ├── AssessmentTimer.tsx
│   │   │   ├── AssessmentProgress.tsx
│   │   │   └── AssessmentResults.tsx
│   │   ├── auth/                 # OAuth login components
│   │   │   ├── OAuthLogin.tsx
│   │   │   └── GuestPrompt.tsx
│   │   ├── dashboard/            # Dashboard components
│   │   │   ├── Dashboard.tsx
│   │   │   ├── AssessmentHistory.tsx
│   │   │   └── ProgressCharts.tsx
│   │   └── common/               # Shared components
│   │       ├── Layout.tsx
│   │       ├── Navigation.tsx
│   │       └── CategoryCard.tsx
│   ├── pages/                    # Page components
│   │   ├── HomePage.tsx
│   │   ├── AssessmentPage.tsx
│   │   ├── ResultsPage.tsx
│   │   └── HistoryPage.tsx
│   ├── hooks/                    # React hooks
│   │   ├── useAppDispatch.ts     # Typed Redux dispatch hook
│   │   ├── useAppSelector.ts     # Typed Redux selector hook
│   │   └── useLocalStorage.ts    # Local storage hook
│   ├── utils/                    # Utility functions
│   │   ├── timer.ts              # Timer utilities
│   │   ├── scoring.ts            # Score calculation
│   │   └── localStorage.ts       # Guest data storage helpers
│   └── App.tsx                   # Root component with Redux Provider
├── public/
│   ├── manifest.json             # PWA manifest
│   └── service-worker.js         # Service worker for offline support
└── tests/
    ├── components/               # Component tests
    ├── store/                    # Redux store and slice tests
    ├── integration/              # E2E tests (Playwright)
    └── __mocks__/               # Test mocks

shared/                           # Shared types and utilities
├── types/                        # TypeScript interfaces
│   ├── user.ts
│   ├── assessment.ts
│   ├── question.ts
│   ├── oauth.ts
│   └── redux.ts                  # Redux state types
└── constants/                    # Shared constants
    ├── categories.ts
    └── config.ts
```

**Structure Decision**: Web PWA + API monorepo structure selected because:
1. Backend API serves frontend PWA client
2. Redux Toolkit provides predictable state management across the app
3. Shared TypeScript types ensure type safety across backend and frontend
4. Monorepo enables code sharing and consistent versioning
5. PWA provides mobile-like experience without native app complexity
6. RTK Query eliminates need for separate API client layer

## Complexity Tracking

| Complexity | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Dual guest/authenticated modes | Core requirement: guest users can take assessments without friction, optional OAuth for data persistence | Login-required: Violates spec requirement for frictionless guest experience |
| localStorage + cloud sync | Guest data must persist locally, authenticated data must sync across devices | Backend-only storage: Prevents offline guest experience and violates offline requirement |
| OAuth-only authentication | Spec explicitly requires OAuth (Google, GitHub, Microsoft) with no email/password | Email/password auth: Security burden, violates updated spec requirement |
| Guest data migration | Seamless transition from guest to authenticated without data loss | Manual export/import: Poor UX, users lose incentive to authenticate |
| Redux Toolkit state management | Centralized state for complex assessment flow, timer, auth, and offline sync | Component state only: Prop drilling, state duplication, hard to debug |
| Monorepo (PWA + backend) | Single codebase with shared types between frontend and backend | Separate repos: Code duplication, type inconsistency, harder to maintain |

**Justification Summary**: All complexity directly maps to core functional requirements in specification. Guest mode without login is non-negotiable per spec update. OAuth-only removes email/password complexity while meeting security standards. Redux Toolkit provides predictable state management for complex assessment flow with timer, offline support, and cross-device sync.

---

## Phase 1 Completion Summary

**Status**: ✅ **PHASE 1 COMPLETE** - Design & Contracts finalized, ready for Phase 2 (Tasks)

### Deliverables Completed

1. **Technical Context** ✅
   - Languages: JavaScript/TypeScript (Node 18+, React 18+)
   - Dependencies: Express.js, Prisma ORM, Passport.js (OAuth), OpenAI SDK, Redux Toolkit, RTK Query, Vite, Workbox PWA
   - Storage: PostgreSQL/SQLite (backend), localStorage (guest), IndexedDB (cache), Redux store (in-memory)
   - Testing: Jest, React Testing Library, Redux testing utilities, Playwright
   - Performance: <200ms API, <2s load, <30s OAuth, <5s migration

2. **Constitution Check** ✅
   - Phase 0 (Pre-Research): All principles validated
   - Phase 1 (Post-Design): All principles re-validated
   - Clean Code: TypeScript, ESLint, modular architecture, shared types, Redux immutable updates
   - Performance: localStorage for instant guest UX, PWA caching, RTK Query caching, query optimization
   - Cross-Platform: PWA (all browsers desktop/mobile), Node.js backend
   - Responsive: Mobile-first PWA design, touch/keyboard support, adaptive UI

3. **Research (Phase 0)** ✅
   - 10+ technical decisions documented in research.md
   - OAuth strategy: Passport.js with Google/GitHub/Microsoft providers
   - Guest storage: localStorage (web 5-10MB), AsyncStorage (mobile)
   - Migration strategy: Client-side serialization + server-side merge on OAuth login
   - Security: OAuth tokens in httpOnly cookies, CSRF protection, rate limiting

4. **Data Model** ✅
   - User Account entity: OAuth-based (oauthProvider, oauthProviderId, removed passwordHash)
   - Guest User Data: localStorage schema with GuestData TypeScript interface
   - 9-step migration process: Serialize guest data → OAuth login → POST /users/migrate-guest-data → merge + deduplicate
   - Entities: User Account, Category, Question, Assessment, AssessmentAnswer, UserSession, SyncQueue

5. **Project Structure** ✅
   - Monorepo layout: backend/, frontend/, shared/
   - Backend: src/{auth,assessment,questions,categories,users,sync,models,middleware,server.ts}
   - Frontend: src/{store/{slices,api},components/{assessment,auth,dashboard,common},pages,hooks,utils,App.tsx}
   - Shared: types/ (user.ts, assessment.ts, question.ts, oauth.ts, redux.ts), constants/

6. **API Contracts** ✅
   - OpenAPI 3.0 specification: contracts/api.yaml
   - 30+ endpoints across 5 categories:
     - OAuth Authentication (6 endpoints): /auth/google, /auth/github, /auth/microsoft + callbacks, /auth/logout, /auth/session
     - Guest Assessments (1 endpoint): GET /guest/questions (public, no auth)
     - User Management (1 endpoint): POST /users/migrate-guest-data (OAuth-required)
     - Authenticated Assessments (6 endpoints): CRUD for cloud-synced assessment history
     - Categories (1 endpoint): GET /categories (public, guest-accessible)
   - Schema components: AuthResponse, User (with oauthProvider fields), Category, Assessment, Question
   - Security: BearerAuth (JWT) for authenticated endpoints, public endpoints for guest users

7. **Quickstart Guide** ✅
   - Developer onboarding: quickstart.md
   - Prerequisites: Node 18+, PostgreSQL 14+, Redis 6+
   - Environment setup: OAuth credentials (Google/GitHub/Microsoft client IDs/secrets)
   - Database migrations: Prisma commands
   - Guest mode testing: localStorage verification, assessment flow
   - OAuth testing: Login flow, guest data migration verification
   - PWA testing: Installation, offline capability, service worker
   - Troubleshooting: OAuth issues, guest data persistence, cross-platform sync

8. **Complexity Tracking** ✅
   - 6 complexities justified with "Why Needed" and "Simpler Alternative Rejected Because"
   - Dual modes, localStorage+cloud, OAuth-only, guest migration, Redux Toolkit, monorepo
   - All complexity maps to core functional requirements

### Key Design Decisions

1. **OAuth-Only Authentication**: No email/password to reduce security burden and meet spec requirements
2. **Guest-First Architecture**: Users can immediately take assessments without signup (localStorage-based)
3. **Automatic Migration**: Guest data seamlessly transfers to OAuth account on first login
4. **Monorepo Structure**: Shared TypeScript types across backend and frontend
5. **Public Question API**: GET /guest/questions serves questions to unauthenticated users
6. **Client-Side Guest Storage**: Assessment progress saved to localStorage (5-10MB quota)
7. **OAuth Providers**: Google, GitHub, Microsoft (extensible to LinkedIn, Twitter)
8. **PWA-First**: Installable web app with offline capability using Workbox service worker
9. **Redux Toolkit State**: Centralized state management with RTK Query for API calls and caching

### Architecture Highlights

- **Frontend**: React 18 + Redux Toolkit + RTK Query + Vite + TypeScript + Workbox PWA
- **Backend**: Node.js 18 + Express + Prisma + Passport.js OAuth
- **Database**: PostgreSQL (prod) / SQLite (dev)
- **Authentication**: OAuth 2.0 (Passport.js strategies)
- **State Management**: Redux Toolkit with RTK Query for API integration
- **Guest Storage**: localStorage (web PWA)
- **Testing**: Jest, React Testing Library, Redux testing utilities, Playwright

### Next Steps

**Phase 2 (Tasks)**: Use `/speckit.tasks` command to generate tasks.md
- Break down implementation into executable tasks
- Assign complexity estimates
- Define acceptance criteria
- Order tasks by dependency
- Group into milestones

**Note**: This plan document (`plan.md`) ends at Phase 1. Task breakdown is handled by separate `/speckit.tasks` command per speckit.plan.prompt.md workflow.
