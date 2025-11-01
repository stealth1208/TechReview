# Data Model: Cross-Platform Technical Assessment App

**Created**: 2025-10-14  
**Purpose**: Define entities, relationships, and data validation rules

## Core Entities

### User Account
**Purpose**: Represents an authenticated developer user (OAuth-based) with preferences

**Fields**:
- `id`: UUID primary key
- `email`: String, unique, required, validated email format
- `oauthProvider`: Enum ["GOOGLE", "GITHUB", "MICROSOFT"], required
- `oauthProviderId`: String, required, unique ID from OAuth provider
- `firstName`: String, optional, max 50 chars (from OAuth profile)
- `lastName`: String, optional, max 50 chars (from OAuth profile)
- `profilePicture`: String, optional, URL to avatar image (from OAuth profile)
- `preferences`: JSON object with UI preferences and notification settings
- `emailVerified`: Boolean, default true (OAuth providers verify email)
- `createdAt`: Timestamp, auto-generated
- `updatedAt`: Timestamp, auto-updated
- `lastLoginAt`: Timestamp, nullable

**Validation Rules**:
- Email must be valid format and unique across system
- OAuth provider and provider ID combination must be unique
- No password storage (OAuth-only authentication)
- Names must not contain special characters except hyphens and apostrophes

**Relationships**:
- One-to-many with Assessment (user can have multiple assessments)
- One-to-many with UserSession (for multi-device tracking)

**Note**: Guest users do NOT have User Account records. Their data exists only in browser localStorage until they authenticate via OAuth and migrate their data.

### Category
**Purpose**: Technology focus areas that determine question topics

**Fields**:
- `id`: UUID primary key
- `name`: String, required, unique (e.g., "React.js", "Node.js", "Frontend", "Backend")
- `description`: String, optional, category explanation
- `iconUrl`: String, optional, category icon image
- `difficulty`: Enum ["BEGINNER", "INTERMEDIATE", "ADVANCED"], default "INTERMEDIATE"
- `isActive`: Boolean, default true
- `questionCount`: Integer, cached count of available questions
- `createdAt`: Timestamp, auto-generated
- `updatedAt`: Timestamp, auto-updated

**Validation Rules**:
- Name must be unique and between 2-50 characters
- Description maximum 500 characters
- Only active categories shown to users

**Relationships**:
- One-to-many with Question (category contains multiple questions)
- One-to-many with Assessment (assessments belong to one category)

### Question
**Purpose**: Individual multiple-choice question with metadata

**Fields**:
- `id`: UUID primary key
- `categoryId`: UUID, foreign key to Category, required
- `questionText`: String, required, the actual question (max 1000 chars)
- `options`: JSON array of 4 answer choices, required
- `correctAnswerIndex`: Integer, required, index (0-3) of correct answer
- `explanation`: String, required, detailed explanation of answer (max 2000 chars)
- `sourceUrl`: String, optional, reference URL for explanation
- `difficulty`: Enum ["MIDDLE", "SENIOR"], required
- `isActive`: Boolean, default true
- `usageCount`: Integer, tracks how often question is used
- `createdAt`: Timestamp, auto-generated
- `updatedAt`: Timestamp, auto-updated
- `createdBy`: Enum ["AI_GENERATED", "MANUAL"], required

**Validation Rules**:
- Question text must be non-empty and under 1000 characters
- Options array must contain exactly 4 strings, each under 200 characters
- Correct answer index must be 0, 1, 2, or 3
- Explanation must be substantial (minimum 50 characters)

**Relationships**:
- Many-to-one with Category (belongs to one category)
- One-to-many with AssessmentAnswer (question can be answered multiple times)

### Assessment
**Purpose**: A complete test session with timing and scoring data

**Fields**:
- `id`: UUID primary key
- `userId`: UUID, foreign key to User, required
- `categoryId`: UUID, foreign key to Category, required
- `status`: Enum ["IN_PROGRESS", "COMPLETED", "ABANDONED"], required
- `startedAt`: Timestamp, required, when assessment began
- `completedAt`: Timestamp, nullable, when assessment finished
- `timeLimit`: Integer, required, time limit in seconds (default 1200 for 20 minutes)
- `timeElapsed`: Integer, seconds spent on assessment
- `score`: Integer, nullable, percentage score (0-100)
- `totalQuestions`: Integer, required, number of questions (default 20)
- `correctAnswers`: Integer, nullable, count of correct answers
- `currentQuestionIndex`: Integer, default 0, for resuming assessments
- `questionsOrder`: JSON array, ordered list of question IDs
- `deviceInfo`: JSON object, optional, device/browser info for analytics
- `syncStatus`: Enum ["SYNCED", "PENDING_SYNC", "CONFLICT"], for PWA offline support
- `createdAt`: Timestamp, auto-generated
- `updatedAt`: Timestamp, auto-updated

**Validation Rules**:
- Time limit must be positive integer between 300-3600 seconds
- Score must be between 0-100 when set
- Current question index must be between 0 and total questions
- Questions order array must contain exactly totalQuestions question IDs

**State Transitions**:
- `IN_PROGRESS` → `COMPLETED` (user finishes or time expires)
- `IN_PROGRESS` → `ABANDONED` (user doesn't return within 24 hours)
- No transitions from `COMPLETED` or `ABANDONED`

**Relationships**:
- Many-to-one with User (belongs to one user)
- Many-to-one with Category (belongs to one category)
- One-to-many with AssessmentAnswer (contains multiple answers)

### AssessmentAnswer
**Purpose**: User's answer to a specific question in an assessment

**Fields**:
- `id`: UUID primary key
- `assessmentId`: UUID, foreign key to Assessment, required
- `questionId`: UUID, foreign key to Question, required
- `userAnswerIndex`: Integer, nullable, index (0-3) of user's selected answer
- `isCorrect`: Boolean, nullable, calculated when answer is submitted
- `timeSpent`: Integer, seconds spent on this question
- `answeredAt`: Timestamp, nullable, when answer was submitted
- `syncStatus`: Enum ["SYNCED", "PENDING_SYNC"], for PWA offline support
- `createdAt`: Timestamp, auto-generated

**Validation Rules**:
- User answer index must be 0, 1, 2, or 3 when provided
- Time spent must be positive integer
- Composite unique constraint on (assessmentId, questionId)

**Relationships**:
- Many-to-one with Assessment (belongs to one assessment)
- Many-to-one with Question (references one question)

### Guest User Data (localStorage/AsyncStorage)
**Purpose**: Temporary storage for unauthenticated users' assessment data

**Storage Format** (JSON in localStorage):
```typescript
interface GuestData {
  sessionId: string;        // UUID for guest session tracking
  assessments: {
    id: string;             // UUID for assessment
    categoryId: string;     // Category UUID
    categoryName: string;   // Human-readable category name
    status: "IN_PROGRESS" | "COMPLETED";
    startedAt: number;      // Unix timestamp
    completedAt: number | null;
    timeLimit: number;      // Seconds (default 1200)
    timeElapsed: number;    // Seconds spent
    score: number | null;   // Percentage (0-100)
    totalQuestions: number; // Default 20
    correctAnswers: number | null;
    currentQuestionIndex: number;
    questionsOrder: string[]; // Array of question IDs
    answers: {
      questionId: string;
      userAnswerIndex: number | null;
      isCorrect: boolean | null;
      timeSpent: number;
      answeredAt: number | null;
    }[];
  }[];
  inProgress: string | null; // ID of current in-progress assessment
  createdAt: number;          // Unix timestamp
  lastActivity: number;       // Unix timestamp
}
```

**Storage Keys**:
- `seniorreviews_guest_data`: Main guest data object
- `seniorreviews_migration_complete`: Flag indicating guest data was migrated to authenticated account

**Validation Rules**:
- Maximum 10 completed assessments stored locally (FIFO eviction)
- Maximum 1 in-progress assessment at a time
- Data automatically cleared after successful OAuth login and migration
- Data persists across browser sessions but not across devices

**Migration Process**:
1. User authenticates via OAuth (first time)
2. Client serializes entire GuestData object
3. POST to `/api/users/migrate` with GuestData payload
4. Server creates Assessment and AssessmentAnswer records
5. Server deduplicates based on timestamps and question IDs
6. Client receives success response
7. Client sets `migration_complete` flag
8. Client clears guest data from localStorage
9. Client switches to authenticated mode

### UserSession
**Purpose**: Track active OAuth sessions across devices for synchronization

**Fields**:
- `id`: UUID primary key
- `userId`: UUID, foreign key to User, required
- `deviceId`: String, required, unique device identifier
- `refreshToken`: String, required, JWT refresh token
- `deviceType`: Enum ["DESKTOP", "MOBILE", "TABLET"], required
- `browserInfo`: String, optional, browser/PWA information
- `ipAddress`: String, optional, for security monitoring
- `userAgent`: String, optional, browser/device information
- `isActive`: Boolean, default true
- `lastActivityAt`: Timestamp, required, last API call timestamp
- `expiresAt`: Timestamp, required, session expiration time
- `createdAt`: Timestamp, auto-generated

**Validation Rules**:
- Device ID must be unique per user
- Refresh token must be valid JWT format
- Expires at must be future timestamp
- Max 5 active sessions per user

**Relationships**:
- Many-to-one with User (user can have multiple sessions)

### SyncQueue
**Purpose**: Track offline operations for background synchronization

**Fields**:
- `id`: UUID primary key
- `userId`: UUID, foreign key to User, required
- `operation`: Enum ["CREATE_ASSESSMENT", "SUBMIT_ANSWER", "UPDATE_PROGRESS"], required
- `entityType`: String, required (e.g., "Assessment", "AssessmentAnswer")
- `entityId`: UUID, required, ID of the entity being synced
- `data`: JSON object, required, operation payload
- `status`: Enum ["PENDING", "PROCESSING", "COMPLETED", "FAILED"], required
- `retryCount`: Integer, default 0, number of retry attempts
- `lastAttemptAt`: Timestamp, nullable, last sync attempt time
- `errorMessage`: String, nullable, last error if sync failed
- `createdAt`: Timestamp, auto-generated

**Validation Rules**:
- Retry count must be non-negative and under 5
- Data must be valid JSON object
- Entity ID must exist in corresponding entity table

**Relationships**:
- Many-to-one with User (belongs to one user)

## Data Relationships Summary

```
User (1) ←→ (N) Assessment
User (1) ←→ (N) UserSession  
User (1) ←→ (N) SyncQueue
Category (1) ←→ (N) Question
Category (1) ←→ (N) Assessment
Assessment (1) ←→ (N) AssessmentAnswer
Question (1) ←→ (N) AssessmentAnswer
```

## Indexes for Performance

**Primary Indexes**:
- `User.email` (unique)
- `Category.name` (unique)
- `Assessment.userId, Assessment.createdAt` (composite)
- `Assessment.status, Assessment.updatedAt` (composite)
- `Question.categoryId, Question.isActive` (composite)
- `AssessmentAnswer.assessmentId` (foreign key)
- `UserSession.userId, UserSession.isActive` (composite)
- `SyncQueue.userId, SyncQueue.status` (composite)

## PWA-Specific Considerations

**Offline Data Strategy**:
- Questions cached locally when assessment starts
- Assessment progress stored in IndexedDB with periodic sync
- Conflict resolution for answers submitted on multiple devices
- Background sync for pending operations when connectivity restored

**Cache Invalidation**:
- Question cache expires after 24 hours
- User session data refreshed on app activation
- Assessment history refetched daily
- Real-time sync for active assessments

## Data Retention and Cleanup

**Retention Policies**:
- Completed assessments: Retain indefinitely for progress tracking
- Abandoned assessments: Delete after 30 days
- Inactive user sessions: Delete after 7 days
- Sync queue entries: Delete after successful completion or 30 days
- User accounts: Soft delete with 90-day recovery period

**Cleanup Jobs**:
- Daily: Remove expired sessions and old sync queue entries
- Weekly: Mark abandoned assessments and clean up old cache entries
- Monthly: Archive old assessment data for analytics