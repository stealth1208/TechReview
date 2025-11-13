# Tasks: Cross-Platform Technical Assessment App

**Input**: Design documents from `/specs/001-build-an-cross/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/api.yaml
**Generated**: 2025-10-31 (Regenerated for OAuth-only + Guest User support)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions
Based on plan.md monorepo structure:
- **Backend**: `backend/src/`
- **Frontend**: `frontend/src/` (PWA with Redux Toolkit)
- **Shared**: `shared/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic monorepo structure

- [ ] T001 Create monorepo root with backend/, frontend/, shared/ directories
- [ ] T002 [P] Initialize backend/ with Node.js 18+, TypeScript, Express.js, and create backend/package.json with dependencies: express, prisma, passport, passport-google-oauth20, passport-github2, passport-microsoft, openai, express-session, cors, helmet, dotenv
- [ ] T003 [P] Initialize frontend/ with React 18+, TypeScript, Vite, Redux Toolkit, and create frontend/package.json with dependencies: react, react-router-dom, @reduxjs/toolkit, react-redux, vite, workbox-precaching, workbox-routing
- [ ] T004 [P] Initialize shared/ with TypeScript and create shared/package.json with TypeScript as dev dependency
- [ ] T005 [P] Configure ESLint and Prettier for all packages in root .eslintrc.json and .prettierrc
- [ ] T006 [P] Configure TypeScript for all packages: backend/tsconfig.json, frontend/tsconfig.json, shared/tsconfig.json
- [ ] T007 [P] Create root package.json with workspace configuration for npm workspaces
- [ ] T008 Create .gitignore for monorepo (node_modules, .env, dist, build, coverage)
- [ ] T009 [P] Create backend/.env.example with OAuth credentials placeholders (GOOGLE_CLIENT_ID, GITHUB_CLIENT_ID, MICROSOFT_CLIENT_ID, DATABASE_URL, SESSION_SECRET, JWT_ACCESS_SECRET)
- [ ] T010 [P] Create frontend/.env.example with VITE_API_BASE_URL placeholder
- [ ] T011 [P] Create README.md files for backend/, frontend/ with setup instructions
---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T013 Setup Prisma ORM in backend/prisma/schema.prisma with datasource (PostgreSQL/SQLite) and generator client
- [ ] T012 Setup Prisma ORM in backend/prisma/schema.prisma with datasource (PostgreSQL/SQLite) and generator client
- [ ] T013 Create shared TypeScript types in shared/types/user.ts (User interface with id, email, oauthProvider, oauthProviderId, firstName, lastName, profilePicture, createdAt, lastLoginAt)
- [ ] T014 [P] Create shared TypeScript types in shared/types/category.ts (Category interface with id, name, description, iconUrl, difficulty, isActive, questionCount)
- [ ] T015 [P] Create shared TypeScript types in shared/types/question.ts (Question interface with id, categoryId, questionText, options, correctAnswerIndex, explanation, sourceUrl, difficulty)
- [ ] T016 [P] Create shared TypeScript types in shared/types/assessment.ts (Assessment interface with id, categoryId, status, startedAt, completedAt, timeLimit, timeElapsed, score, totalQuestions)
- [ ] T019 Define User Account model in backend/prisma/schema.prisma (id, email, oauthProvider, oauthProviderId, firstName, lastName, profilePicture, emailVerified, createdAt, updatedAt, lastLoginAt)
- [ ] T020 Define Category model in backend/prisma/schema.prisma (id, name, description, iconUrl, difficulty, isActive, questionCount, createdAt, updatedAt)
- [ ] T021 Define Question model in backend/prisma/schema.prisma (id, categoryId, questionText, options, correctAnswerIndex, explanation, sourceUrl, difficulty, isActive, usageCount, createdAt, updatedAt, createdBy)
- [ ] T022 Define Assessment model in backend/prisma/schema.prisma (id, userId, categoryId, status, startedAt, completedAt, timeLimit, timeElapsed, score, totalQuestions, createdAt)
- [ ] T023 Define AssessmentAnswer model in backend/prisma/schema.prisma (id, assessmentId, questionId, selectedAnswerIndex, isCorrect, timeSpent, createdAt)
- [ ] T024 Define UserSession model in backend/prisma/schema.prisma (id, userId, sessionToken, deviceId, deviceType, browserInfo, expiresAt, createdAt)
- [ ] T025 Run Prisma migration: npx prisma migrate dev --name init in backend/ to create database schema
- [ ] T026 Generate Prisma client: npx prisma generate in backend/
- [ ] T027 Configure Passport.js in backend/src/auth/passport-config.ts with Google, GitHub, Microsoft OAuth strategies (passport.use for each provider)
- [ ] T028 Create Express server setup in backend/src/server.ts with middleware: express.json(), cors(), helmet(), express-session, passport.initialize(), passport.session()
- [ ] T029 Create authentication middleware in backend/src/auth/middleware.ts for JWT validation (requireAuth function to verify Bearer token)
- [ ] T030 Create error handling middleware in backend/src/middleware/error-handler.ts (centralized error responses with status codes and messages)
- [ ] T031 [P] Create logging utility in backend/src/utils/logger.ts (Winston or console-based logger with timestamps)
- [ ] T032 [P] Create API response helpers in backend/src/utils/response.ts (success(), error(), validationError() functions)
- [X] T033 [P] Configure Redux store in frontend/src/store/index.ts with configureStore from RTK, middleware, and Redux DevTools
- [X] T034 [P] Create typed Redux hooks in frontend/src/hooks/useAppDispatch.ts and frontend/src/hooks/useAppSelector.ts for type-safe dispatch and selectors
- [ ] T032 [P] Create API response helpers in backend/src/utils/response.ts (success(), error(), validationError() functions)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Take Technical Assessment as Guest (Priority: P1) 🎯 MVP

**Goal**: Guest users can select a category, answer 20 AI-generated questions within 20 minutes, and receive immediate feedback with explanations—all without login. Progress saved to localStorage.

**Independent Test**: Open app as guest, select "React.js" category, complete 20-question assessment with timer, verify results display with score and explanations. Refresh browser mid-assessment to verify progress persists in localStorage.

### Implementation for User Story 1

**Backend - Categories (Public API)**

- [ ] T035 [P] [US1] Create Category controller in backend/src/categories/controller.ts with GET /categories endpoint (returns all active categories sorted by name)
- [ ] T036 [P] [US1] Create Category service in backend/src/categories/service.ts with getAllActiveCategories() function
- [ ] T037 [US1] Register Category routes in backend/src/server.ts: GET /api/categories (public, no auth)

**Backend - Guest Questions (Public API)**

- [X] T038 [P] [US1] Create Question service in backend/src/questions/service.ts with getRandomQuestions(categoryId: string, count: number) function to fetch 20 random questions
- [X] T039 [P] [US1] Create AI Question Generator in backend/src/questions/ai-generator.ts with generateQuestion(category: string, difficulty: string) using OpenAI SDK
- [X] T040 [US1] Create Question controller in backend/src/questions/controller.ts with GET /guest/questions endpoint (accepts categoryId query param, returns 20 questions without correctAnswerIndex)
- [X] T041 [US1] Register Question routes in backend/src/server.ts: GET /api/questions/guest (public, no auth)

**Backend - Database Seeding**

- [X] T042 [US1] Create seed script in backend/prisma/seed.ts to insert initial categories (React.js, Node.js, Frontend, Backend, TypeScript, JavaScript)
- [X] T043 [US1] Create seed script in backend/prisma/seed.ts to generate 50+ sample questions using AI generator (10+ per category with MIDDLE and SENIOR difficulty)
- [X] T044 [US1] Add "prisma": {"seed": "ts-node prisma/seed.ts"} to backend/package.json and run: npx prisma db seed

**Frontend - Redux Toolkit State Management**

- [X] T045 [P] [US1] Create authSlice in frontend/src/store/slices/authSlice.ts with state: user, isAuthenticated, loading, and actions: setUser, logout, setLoading
- [X] T046 [P] [US1] Create assessmentSlice in frontend/src/store/slices/assessmentSlice.ts with state: currentQuestion, answers, questions, status, score, and actions: setQuestions, answerQuestion, submitAssessment, resetAssessment
- [X] T047 [P] [US1] Create timerSlice in frontend/src/store/slices/timerSlice.ts with state: timeRemaining, isRunning, isPaused, and actions: startTimer, pauseTimer, tick, resetTimer
- [X] T048 [P] [US1] Create uiSlice in frontend/src/store/slices/uiSlice.ts with state: isLoading, errorMessage, successMessage, and actions: setLoading, setError, setSuccess, clearMessages

**Frontend - RTK Query API Integration**

- [X] T049 [P] [US1] Create base API in frontend/src/store/api/baseApi.ts using createApi from RTK Query with baseQuery pointing to backend
- [X] T050 [P] [US1] Create categoriesApi in frontend/src/store/api/categoriesApi.ts with endpoints: getCategories (query)
- [X] T051 [P] [US1] Create questionsApi in frontend/src/store/api/questionsApi.ts with endpoints: getGuestQuestions (query with categoryId param)

**Frontend - Guest Storage Service**

- [X] T052 [P] [US1] Create localStorage utility in frontend/src/utils/localStorage.ts with GuestData TypeScript interface (sessionId, assessments array, inProgress object, createdAt)
- [X] T053 [P] [US1] Implement saveGuestAssessment(), getGuestData(), clearGuestData(), updateInProgressAssessment() functions in frontend/src/utils/localStorage.ts
- [X] T054 [US1] Create localStorage validation in frontend/src/utils/localStorage.ts to enforce 5-10MB quota and max 10 assessments (FIFO eviction)
- [X] T055 [US1] Create useLocalStorage hook in frontend/src/hooks/useLocalStorage.ts with generic type parameter for localStorage persistence

**Frontend - Assessment UI Components**

- [X] T056 [P] [US1] Create HomePage component in frontend/src/pages/HomePage.tsx using useAppSelector to read categories from Redux store and useGetCategoriesQuery from RTK Query
- [X] T057 [P] [US1] Create CategoryCard component in frontend/src/components/common/CategoryCard.tsx with name, description, icon, difficulty, and "Start Assessment" button
- [X] T058 [US1] Create AssessmentStart component in frontend/src/components/assessment/AssessmentStart.tsx with category selection and timer info (20 mins, 20 questions)
- [X] T059 [US1] Create AssessmentQuestion component in frontend/src/components/assessment/AssessmentQuestion.tsx using useAppSelector to read current question from Redux, dispatch answerQuestion action on selection
- [X] T060 [US1] Create AssessmentTimer component in frontend/src/components/assessment/AssessmentTimer.tsx reading timeRemaining from timerSlice, dispatching tick every second
- [X] T061 [US1] Create AssessmentProgress component in frontend/src/components/assessment/AssessmentProgress.tsx reading answers count from assessmentSlice
- [X] T062 [US1] Create AssessmentResults component in frontend/src/components/assessment/AssessmentResults.tsx reading score and answers from assessmentSlice
- [X] T063 [US1] Create QuestionReview component in frontend/src/components/assessment/QuestionReview.tsx showing question, user's answer, correct answer, and explanation with source URL

**Frontend - Assessment Page**

- [X] T064 [US1] Create AssessmentPage in frontend/src/pages/AssessmentPage.tsx orchestrating assessment flow using Redux actions: dispatch setQuestions from RTK Query, dispatch startTimer, handle timer expiry
- [X] T065 [US1] Implement assessment state management in AssessmentPage: use useGetGuestQuestionsQuery to load questions, dispatch answerQuestion on each answer, auto-submit when timer expires
- [X] T066 [US1] Implement score calculation in frontend/src/utils/scoring.ts: calculate percentage, track correct/incorrect answers
- [ ] T067 [US1] Add localStorage persistence middleware in Redux store config: save assessment state to localStorage after each action, restore on page load

**Frontend - Results Page**

- [X] T068 [US1] Create ResultsPage in frontend/src/pages/ResultsPage.tsx using useAppSelector to read score and answers from assessmentSlice, displaying score, review button, and optional "Login to Save" prompt
- [X] T069 [US1] Implement question review navigation in ResultsPage: browse all 20 questions with answers and explanations from Redux state

**Frontend - Routing and Layout**

- [X] T070 [US1] Setup React Router in frontend/src/App.tsx with Redux Provider wrapping routes: / (HomePage), /assessment/:categoryId (AssessmentPage), /results/:assessmentId (ResultsPage)
- [X] T071 [P] [US1] Create Layout component in frontend/src/components/common/Layout.tsx with header, navigation, and main content area
- [X] T072 [P] [US1] Create Navigation component in frontend/src/components/common/Navigation.tsx using useAppSelector to read auth state, conditional Login button for guests

**Frontend - PWA Basics**

- [X] T073 [US1] Create PWA manifest in frontend/public/manifest.json with app name "TechAssess", short_name, icons, theme_color, background_color, display: "standalone"
- [X] T074 [US1] Add manifest link in frontend/index.html: <link rel="manifest" href="/manifest.json">

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently. Guest users can take assessments on web PWA without login. Redux Toolkit manages all state with RTK Query handling API calls.

---

## Phase 4: User Story 2 - OAuth Login and Data Synchronization (Priority: P2)

**Goal**: Users can log in via OAuth (Google, GitHub, Microsoft) to automatically save and synchronize assessment history across web and mobile platforms. Guest data migrates seamlessly on first login.

**Independent Test**: Take assessments as guest, click "Login", authenticate with Google/GitHub/Microsoft, verify guest data appears in cloud-synced history. Login on mobile device with same OAuth account and verify all data is accessible.

### Implementation for User Story 2

**Backend - OAuth Authentication**

- [ ] T079 [P] [US2] Implement Google OAuth strategy in backend/src/auth/passport-config.ts (passport-google-oauth20 with CLIENT_ID, CLIENT_SECRET, callbackURL)
- [ ] T080 [P] [US2] Implement GitHub OAuth strategy in backend/src/auth/passport-config.ts (passport-github2 with CLIENT_ID, CLIENT_SECRET, callbackURL)
- [ ] T081 [P] [US2] Implement Microsoft OAuth strategy in backend/src/auth/passport-config.ts (passport-microsoft with CLIENT_ID, CLIENT_SECRET, callbackURL)
- [ ] T082 [US2] Create User service in backend/src/users/service.ts with findOrCreateOAuthUser(provider: string, providerId: string, profile: any) function
- [ ] T083 [US2] Implement serializeUser and deserializeUser in backend/src/auth/passport-config.ts for session management
- [ ] T084 [US2] Create JWT token generation in backend/src/auth/jwt.ts with generateAccessToken(userId: string), generateRefreshToken(userId: string) functions
- [ ] T085 [US2] Create Auth controller in backend/src/auth/controller.ts with GET /auth/google, GET /auth/google/callback, GET /auth/github, GET /auth/github/callback, GET /auth/microsoft, GET /auth/microsoft/callback endpoints
- [ ] T086 [US2] Add POST /auth/logout endpoint in backend/src/auth/controller.ts to invalidate session and clear cookies
- [ ] T087 [US2] Add GET /auth/session endpoint in backend/src/auth/controller.ts to return current user info (requires JWT auth)
- [ ] T088 [US2] Register Auth routes in backend/src/server.ts with OAuth redirect flows and callback handlers

**Backend - Guest Data Migration**

- [ ] T089 [US2] Create Migration service in backend/src/users/migration.ts with migrateGuestData(userId: string, guestData: GuestData) function
- [ ] T090 [US2] Implement deduplication logic in migration service: check existing assessments by categoryId + timestamp, skip duplicates
- [ ] T091 [US2] Implement assessment creation in migration service: convert guest assessments to authenticated Assessment records with AssessmentAnswer records
- [ ] T092 [US2] Create User controller in backend/src/users/controller.ts with POST /users/migrate-guest-data endpoint (requires JWT auth, accepts guestData JSON)
- [ ] T093 [US2] Register User routes in backend/src/server.ts: POST /api/users/migrate-guest-data (authenticated)

**Backend - Authenticated Assessment Management**

- [ ] T094 [P] [US2] Create Assessment service in backend/src/assessment/service.ts with createAssessment(userId, categoryId), getAssessmentById(id), getUserAssessments(userId, filters)
- [ ] T095 [P] [US2] Add submitAssessment(assessmentId, answers) function in backend/src/assessment/service.ts to calculate score and save answers
- [ ] T096 [US2] Create Assessment controller in backend/src/assessment/controller.ts with POST /assessments (start assessment), GET /assessments (list user assessments), GET /assessments/:id (get assessment details)
- [ ] T097 [US2] Add POST /assessments/:id/submit endpoint in backend/src/assessment/controller.ts to submit answers and calculate score
- [ ] T098 [US2] Register Assessment routes in backend/src/server.ts: all authenticated (require JWT)

**Frontend - Redux Auth State & RTK Query**

- [ ] T099 [P] [US2] Update authSlice in frontend/src/store/slices/authSlice.ts with async thunks: loginSuccess, logout, fetchCurrentUser
- [X] T100 [P] [US2] Create authApi in frontend/src/store/api/authApi.ts using RTK Query with endpoints: getCurrentUser (query), logout (mutation), migrateGuestData (mutation)
- [X] T101 [P] [US2] Create assessmentsApi in frontend/src/store/api/assessmentsApi.ts with endpoints: createAssessment (mutation), submitAssessment (mutation), getUserAssessments (query)

**Frontend - OAuth Authentication UI**

- [ ] T102 [US2] Create auth utility in frontend/src/utils/auth.ts with loginWithGoogle(), loginWithGithub(), loginWithMicrosoft() functions (redirect to backend OAuth endpoints)
- [ ] T103 [US2] Implement OAuth callback handling in frontend/src/pages/OAuthCallbackPage.tsx: extract JWT token from URL, dispatch loginSuccess, redirect to dashboard
- [ ] T104 [US2] Create OAuthLogin component in frontend/src/components/auth/OAuthLogin.tsx with "Sign in with Google", "Sign in with GitHub", "Sign in with Microsoft" buttons

**Frontend - Guest Data Migration**

- [ ] T105 [US2] Create migration thunk in authSlice: migrateGuestDataThunk reads localStorage, calls useMigrateGuestDataMutation from authApi, clears localStorage on success
- [ ] T106 [US2] Add migration check in OAuthCallbackPage: after loginSuccess, check if guest data exists in localStorage, dispatch migrateGuestDataThunk
- [ ] T107 [US2] Create GuestPrompt component in frontend/src/components/auth/GuestPrompt.tsx to encourage login after assessment completion with benefits: "Save your progress across devices"

**Frontend - Authenticated Assessment UI**

- [ ] T108 [US2] Update AssessmentPage to read isAuthenticated from Redux auth state, use useCreateAssessmentMutation and useSubmitAssessmentMutation from assessmentsApi when logged in
- [ ] T109 [US2] Update Navigation component to use useAppSelector to read user from Redux auth state, show profile info and logout button when authenticated (dispatches logout action)

**Frontend - Dashboard (Authenticated Users)**

- [ ] T110 [P] [US2] Create Dashboard page in frontend/src/pages/DashboardPage.tsx using useAppSelector to read user data, useGetUserAssessmentsQuery to display "Start New Assessment" and "Assessment History" sections
- [ ] T111 [US2] Add route /dashboard in frontend/src/App.tsx wrapped in ProtectedRoute (requires authentication, redirect to home if guest)

**Frontend - Redux Persist for Auth**

- [ ] T112 [US2] Install redux-persist: npm install redux-persist in frontend/
- [ ] T113 [US2] Configure redux-persist in frontend/src/store/index.ts to persist authSlice to localStorage (blacklist sensitive tokens)
- [ ] T114 [US2] Wrap App in PersistGate in frontend/src/main.tsx to rehydrate Redux state on page reload

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently. Users can take assessments as guests (US1) or authenticate with OAuth via PWA to save/sync data (US2). Redux Toolkit manages all state with RTK Query handling API calls.

---

## Phase 5: User Story 3 - Assessment History and Progress Tracking (Priority: P3)

**Goal**: Logged-in users view complete assessment history with scores, dates, categories, and performance trends. Guest users see session-based history with login prompts.

**Independent Test**: Login via OAuth, complete 3+ assessments in different categories, verify history shows all assessments sorted by date. Verify score trends and category-specific progress charts display correctly.

### Implementation for User Story 3

**Backend - Assessment History**

- [ ] T121 [P] [US3] Add filtering and pagination to getUserAssessments() in backend/src/assessment/service.ts (filter by categoryId, status, date range; paginate with limit/offset)
- [ ] T122 [P] [US3] Create statistics functions in backend/src/assessment/service.ts: getUserStats(userId) returning totalAssessments, averageScore, categoriesCompleted, bestCategory
- [ ] T123 [US3] Add GET /assessments/stats endpoint in backend/src/assessment/controller.ts (requires JWT auth, returns user statistics)
- [ ] T124 [US3] Add GET /assessments/:id/details endpoint in backend/src/assessment/controller.ts to return full assessment with all questions, user answers, correct answers, explanations

**Backend - Progress Trends**

- [ ] T125 [P] [US3] Create trends service in backend/src/assessment/trends.ts with getCategoryTrends(userId, categoryId) returning score history over time
- [ ] T126 [US3] Add GET /assessments/trends endpoint in backend/src/assessment/controller.ts with optional categoryId query param

**Frontend - Redux History State & RTK Query**

- [X] T127 [P] [US3] Add history endpoints to assessmentsApi in frontend/src/store/api/assessmentsApi.ts: getAssessmentStats (query), getAssessmentTrends (query with categoryId param), getAssessmentDetails (query with id param)
- [ ] T128 [P] [US3] Create historySlice in frontend/src/store/slices/historySlice.ts with state: selectedCategoryFilter, dateRange, sortOrder, and actions: setFilter, setSortOrder

**Frontend - Assessment History UI**

- [ ] T129 [P] [US3] Create AssessmentHistory component in frontend/src/components/dashboard/AssessmentHistory.tsx using useGetUserAssessmentsQuery from RTK Query, reading filters from historySlice
- [ ] T130 [P] [US3] Create ProgressCharts component in frontend/src/components/dashboard/ProgressCharts.tsx using useGetAssessmentTrendsQuery, display line chart with recharts or chart.js
- [ ] T131 [US3] Create CategoryProgress component in frontend/src/components/dashboard/CategoryProgress.tsx using useGetAssessmentStatsQuery, showing performance breakdown by category
- [ ] T132 [US3] Update DashboardPage to integrate AssessmentHistory, ProgressCharts, and CategoryProgress components with Redux state management

**Frontend - Assessment Detail View**

- [ ] T133 [US3] Create AssessmentDetailPage in frontend/src/pages/AssessmentDetailPage.tsx using useGetAssessmentDetailsQuery from RTK Query to display full assessment review
- [ ] T134 [US3] Add route /assessments/:id in frontend/src/App.tsx wrapped in ProtectedRoute (authenticated only)
- [ ] T135 [US3] Add "View Details" button in AssessmentHistory component linking to AssessmentDetailPage

**Frontend - Guest Session History**

- [ ] T136 [US3] Create GuestHistory component in frontend/src/components/assessment/GuestHistory.tsx reading from localStorage and displaying session assessments
- [ ] T137 [US3] Show GuestHistory on HomePage or ResultsPage for guest users (check isAuthenticated from Redux auth state) with prominent "Login to Save Permanently" call-to-action
- [ ] T138 [US3] Add warning message in GuestHistory: "Your results are stored locally and will be lost if you clear browser data"

**Checkpoint**: All user stories should now be independently functional. Users can take assessments as guests (US1), authenticate via OAuth and sync data (US2), and view complete history with trends (US3). Redux Toolkit manages all state with RTK Query handling API calls.

---

## Phase 6: PWA Configuration (Cross-Cutting)

**Purpose**: Configure Progressive Web App capabilities for offline support and installability

- [ ] T143 [P] Configure Vite PWA plugin in frontend/vite.config.ts with workbox strategies for runtime caching
- [ ] T144 [P] Create service worker in frontend/src/sw.ts with precaching for app shell, runtime caching for API responses (categories, questions), and offline fallback page
- [ ] T145 Add offline indicator in frontend UI to show when app is offline and using cached data
- [ ] T146 [P] Configure PWA manifest icons (generate 192x192, 512x512 PNG icons)
- [ ] T147 Test PWA installation on Chrome/Edge desktop and mobile browsers
- [ ] T148 Test offline functionality: complete assessment offline, verify data saves to localStorage, verify sync when back online

---

## Phase 7: AI Question Generation Enhancement (Cross-Cutting)

**Purpose**: Enhance AI question generation quality and reliability

- [ ] T149 [P] Enhance AI prompt in backend/src/questions/ai-generator.ts with structured output format (JSON schema for question, options, correct answer, explanation, source URL)
- [ ] T150 [P] Add validation in ai-generator.ts to verify AI-generated questions meet quality standards (4 options, clear correct answer, substantial explanation)
- [ ] T151 Add retry logic in ai-generator.ts for failed AI generations (3 retries with exponential backoff)
- [ ] T152 [P] Create admin script in backend/scripts/generate-questions.ts to batch-generate questions for all categories
- [ ] T153 Add question review endpoint POST /admin/questions/:id/review for manual approval (requires admin role - optional for MVP)

---

## Phase 8: Testing & Quality (Cross-Cutting)

**Purpose**: Comprehensive testing across backend, frontend, and mobile

**Note**: Tests are listed here but are OPTIONAL for MVP delivery. Implement based on project requirements.

- [ ] T154 [P] Setup Jest for backend testing in backend/jest.config.js
- [ ] T155 [P] Setup Jest + React Testing Library for frontend in frontend/jest.config.js
- [ ] T156 [P] Setup Detox for mobile E2E testing in mobile/.detoxrc.json
- [ ] T157 [P] Create backend unit tests in backend/tests/unit/ for services: Category, Question, Assessment, User, Migration
- [ ] T158 [P] Create backend integration tests in backend/tests/integration/ for OAuth flow, guest questions API, authenticated assessment API, migration endpoint
- [ ] T159 [P] Create frontend component tests in frontend/tests/components/ for AssessmentQuestion, AssessmentTimer, AssessmentResults, OAuthLogin
- [ ] T160 [P] Create frontend integration tests with Playwright in frontend/tests/e2e/: guest assessment flow, OAuth login flow, guest data migration
- [ ] T161 [P] Create mobile E2E tests with Detox in mobile/e2e/: guest assessment, OAuth login, data sync
- [ ] T162 Add npm test scripts to all package.json files
- [ ] T163 Run full test suite and fix failing tests

---

## Phase 9: Deployment Preparation (Cross-Cutting)

**Purpose**: Configure production deployments and infrastructure

- [ ] T164 [P] Create Dockerfile for backend with Node.js 18 base image, Prisma setup, and Express server
- [ ] T165 [P] Create production build scripts in frontend/package.json: npm run build (Vite production build)
- [ ] T166 [P] Create production build scripts in mobile/package.json: eas build for iOS and Android (Expo Application Services)
- [ ] T167 Create docker-compose.yml for local development with PostgreSQL and Redis containers
- [ ] T168 [P] Configure environment variables for production in backend/.env.production.example
- [ ] T169 [P] Setup CORS for production domains in backend/src/server.ts
- [ ] T170 Configure OAuth callback URLs for production domains in OAuth provider consoles (Google Cloud, GitHub Apps, Microsoft Azure)
- [ ] T171 [P] Setup CDN configuration for frontend static assets
- [ ] T172 Run production builds locally to verify: npm run build in all packages
- [ ] T173 Document deployment steps in DEPLOYMENT.md

---

## Phase 10: Polish & Final Integration (Cross-Cutting)

**Purpose**: Final improvements, documentation, and validation

- [ ] T174 [P] Add loading states to all async operations (API calls, OAuth redirects)
- [ ] T175 [P] Add error boundaries in frontend/mobile to handle unexpected errors gracefully
- [ ] T176 [P] Implement toast notifications for user feedback (success, error, info messages)
- [ ] T177 [P] Add form validation with clear error messages for all inputs
- [ ] T178 [P] Add accessibility attributes (ARIA labels, roles, alt text) to all components
- [ ] T179 [P] Optimize bundle sizes: code-splitting, lazy loading, tree-shaking
- [ ] T180 [P] Add performance monitoring (measure API response times, component render times)
- [ ] T181 Security audit: run npm audit, fix vulnerabilities, review OAuth configuration
- [ ] T182 [P] Add rate limiting to backend API endpoints (prevent abuse)
- [ ] T183 [P] Create user documentation in docs/USER_GUIDE.md
- [ ] T184 [P] Create developer documentation in docs/DEVELOPER_GUIDE.md
- [ ] T185 Validate against quickstart.md: run through all setup and testing steps
- [ ] T186 Run full manual testing of all user stories on web and mobile
- [ ] T187 Fix critical bugs discovered during testing
- [ ] T188 Code cleanup and refactoring (remove console.logs, unused imports, dead code)
- [ ] T189 Final commit and tag release: git tag v1.0.0

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phases 3-5)**: All depend on Foundational phase completion
  - User Story 1 (P1): Can start after Foundational (Phase 2) - No dependencies on other stories ✅ MVP
  - User Story 2 (P2): Can start after Foundational (Phase 2) - Integrates with US1 but independently testable
  - User Story 3 (P3): Can start after Foundational (Phase 2) - Requires US2 (authenticated users) but independently testable
- **Cross-Cutting (Phases 6-10)**: Can start after relevant user stories complete

### User Story Dependencies

- **User Story 1 (P1)**: Independent after Foundational - delivers guest assessment capability
- **User Story 2 (P2)**: Independent after Foundational - delivers OAuth login and sync (integrates with US1 guest data)
- **User Story 3 (P3)**: Requires US2 for authenticated users, but history logic is independent

### Within Each User Story

- Backend models and services before controllers and routes
- Shared types before implementation code
- Frontend services (API, localStorage) before UI components
- UI components before page integration
- Core assessment flow before enhancements

### Parallel Opportunities

- All Setup tasks (T002-T012) marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel within phase constraints:
  - Shared types (T014-T018) can all run in parallel
  - Prisma models (T019-T024) can run sequentially or in parallel (different model blocks)
  - Configuration tasks (T027-T032) can run in parallel after Prisma setup
- Once Foundational completes:
  - US1 backend tasks, US1 frontend tasks, US1 mobile tasks can run in parallel (different developers)
  - After US1 completion, US2 and US3 can start in parallel
- Cross-cutting phases (6-10) tasks marked [P] can run in parallel within phase

---

## Parallel Execution Examples

### Phase 1 Setup (All in parallel)
```bash
Developer A: T002 (backend init) + T010 (backend .env)
Developer B: T003 (frontend init) + T011 (frontend .env)
Developer C: T004 (mobile init)
Developer D: T005 (shared init) + T006 (ESLint) + T007 (TypeScript)
```

### Phase 2 Foundational (Parallel where possible)
```bash
Developer A: T014-T018 (all shared types in parallel)
Developer B: T019-T024 (Prisma models - can overlap)
Developer C: T027-T032 (config tasks after Prisma)
```

### Phase 3 User Story 1 (Team parallelization)
```bash
Team 1 (Backend): T033-T042 (Categories + Questions + Seed)
Team 2 (Frontend): T043-T070 (Storage + API + Components + PWA)
Team 3 (Mobile): T071-T078 (Mobile implementation)
All teams work in parallel after Foundational completion
```

### Phase 4 User Story 2
```bash
Team 1 (Backend): T079-T098 (OAuth + Migration + Auth Assessments)
Team 2 (Frontend): T099-T112 (OAuth UI + Migration + Dashboard)
Team 3 (Mobile): T113-T120 (Mobile OAuth)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T012)
2. Complete Phase 2: Foundational (T013-T032) - CRITICAL
3. Complete Phase 3: User Story 1 (T033-T078) - Guest assessments work end-to-end
4. **STOP and VALIDATE**: Test as guest on web and mobile
5. Deploy MVP: Guest users can take assessments without login ✅

**MVP Delivers**: Core value - developers immediately test their skills without friction

### Incremental Delivery

1. **Foundation** (Phases 1-2): Setup + Database + Shared types → T001-T034
2. **MVP** (Phase 3): Add User Story 1 → T035-T074 → Test guest assessment flow on PWA → Deploy
3. **Auth Layer** (Phase 4): Add User Story 2 → T075-T114 → Test OAuth + sync → Deploy
4. **History** (Phase 5): Add User Story 3 → T115-T138 → Test progress tracking → Deploy
5. **Enhancements** (Phases 6-10): PWA + AI + Testing + Deployment → T139-T163+ → Final deploy

Each phase adds value without breaking previous functionality.

### Parallel Team Strategy

With 3-4 developers after Foundational phase completes:

1. **Team completes Setup + Foundational together** (T001-T034)
2. **Parallel User Story Development**:
   - Developer A: User Story 1 Backend (T035-T044)
   - Developer B: User Story 1 Frontend Redux State (T045-T055)
   - Developer C: User Story 1 Frontend UI Components (T056-T074)
   - Developer D: Start User Story 2 Backend (T075-T088)
3. **Sequential Integration**: Complete US1 → Test → US2 → Test → US3 → Test

---

## Task Summary

**Total Tasks**: 163+ (reduced from 189 after removing React Native mobile)
- **Phase 1 (Setup)**: 11 tasks (T001-T011) - monorepo structure: backend/, frontend/, shared/
- **Phase 2 (Foundational)**: 23 tasks (T012-T034) - BLOCKING - includes Redux store setup
- **Phase 3 (US1 - Guest Assessments)**: 40 tasks (T035-T074) ✅ MVP - PWA with Redux Toolkit
- **Phase 4 (US2 - OAuth & Sync)**: 40 tasks (T075-T114) - OAuth + Redux persist
- **Phase 5 (US3 - History & Progress)**: 24 tasks (T115-T138) - History with RTK Query
- **Phase 6 (PWA)**: 6 tasks (T139-T144) - Workbox caching
- **Phase 7 (AI Enhancement)**: 5 tasks (T145-T149)
- **Phase 8 (Testing)**: 10 tasks (T150-T159) - Optional
- **Phase 9 (Deployment)**: 10 tasks (T160+)
- **Phase 10 (Polish)**: Remaining tasks

**Technology Changes**: 
- ❌ Removed React Native mobile app (React Native, Expo, AsyncStorage, React Navigation)
- ✅ Added Redux Toolkit state management (@reduxjs/toolkit, react-redux, RTK Query)
- ✅ PWA-only approach with responsive design for mobile browsers

**Parallel Opportunities**: 70+ tasks marked [P] can run in parallel
**Independent Test Criteria**: Each user story (US1, US2, US3) has clear test validation
**Suggested MVP Scope**: Phases 1-3 (T001-T074) = 74 tasks for guest assessment functionality on PWA

---

## Notes

- [P] tasks = different files/packages, can run in parallel
- [Story] label maps task to specific user story (US1, US2, US3) for traceability
- Each user story is independently completable and testable
- Commit after each task or logical group
- Stop at checkpoints to validate story works independently
- US1 is complete MVP - delivers core value without requiring OAuth
- US2 adds authentication - optional but enhances retention
- US3 adds history - builds on US2 for authenticated users
- OAuth-only design (no email/password) simplifies security
- Guest-first design removes signup friction for immediate value