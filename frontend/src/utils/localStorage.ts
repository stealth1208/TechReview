// Guest Data Storage Utility
// Manages localStorage for guest users with 5-10MB quota and max 10 assessments

export interface GuestAssessment {
  id: string;
  categoryId: string;
  categoryName: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
  timeElapsed: number;
  answers: {
    questionId: string;
    selectedAnswerIndex: number;
    isCorrect: boolean;
  }[];
}

export interface InProgressAssessment {
  categoryId: string;
  categoryName: string;
  startedAt: string;
  currentQuestionIndex: number;
  answers: {
    questionId: string;
    selectedAnswerIndex: number;
  }[];
  timeRemaining: number;
  questions: unknown[];
}

export interface GuestData {
  sessionId: string;
  assessments: GuestAssessment[];
  inProgress: InProgressAssessment | null;
  createdAt: string;
  lastUpdated: string;
}

const STORAGE_KEY = 'seniorreviews_guest_data';
const MAX_ASSESSMENTS = 10;
const MAX_STORAGE_SIZE = 5 * 1024 * 1024; // 5MB

/**
 * Initialize guest data structure
 */
function initGuestData(): GuestData {
  return {
    sessionId: generateSessionId(),
    assessments: [],
    inProgress: null,
    createdAt: new Date().toISOString(),
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * Generate a unique session ID
 */
function generateSessionId(): string {
  return `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Calculate size of data in bytes
 */
function getDataSize(data: unknown): number {
  return new Blob([JSON.stringify(data)]).size;
}

/**
 * Get guest data from localStorage
 */
export function getGuestData(): GuestData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      const newData = initGuestData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    }
    return JSON.parse(stored) as GuestData;
  } catch (error) {
    console.error('Error reading guest data:', error);
    return initGuestData();
  }
}

/**
 * Save guest assessment (completed)
 */
export function saveGuestAssessment(assessment: GuestAssessment): boolean {
  try {
    const guestData = getGuestData();

    // Add new assessment
    guestData.assessments.unshift(assessment);

    // Enforce max assessments (FIFO eviction)
    if (guestData.assessments.length > MAX_ASSESSMENTS) {
      guestData.assessments = guestData.assessments.slice(0, MAX_ASSESSMENTS);
    }

    // Clear in-progress assessment
    guestData.inProgress = null;
    guestData.lastUpdated = new Date().toISOString();

    // Check storage size
    const dataSize = getDataSize(guestData);
    if (dataSize > MAX_STORAGE_SIZE) {
      console.warn('Storage size exceeded, removing oldest assessment');
      guestData.assessments.pop();
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(guestData));
    return true;
  } catch (error) {
    console.error('Error saving guest assessment:', error);
    return false;
  }
}

/**
 * Update in-progress assessment
 */
export function updateInProgressAssessment(assessment: InProgressAssessment): boolean {
  try {
    const guestData = getGuestData();
    guestData.inProgress = assessment;
    guestData.lastUpdated = new Date().toISOString();

    localStorage.setItem(STORAGE_KEY, JSON.stringify(guestData));
    return true;
  } catch (error) {
    console.error('Error updating in-progress assessment:', error);
    return false;
  }
}

/**
 * Get in-progress assessment
 */
export function getInProgressAssessment(): InProgressAssessment | null {
  const guestData = getGuestData();
  return guestData.inProgress;
}

/**
 * Clear guest data
 */
export function clearGuestData(): boolean {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing guest data:', error);
    return false;
  }
}

/**
 * Get all completed assessments
 */
export function getCompletedAssessments(): GuestAssessment[] {
  const guestData = getGuestData();
  return guestData.assessments;
}

/**
 * Check if storage is near capacity
 */
export function isStorageNearCapacity(): boolean {
  const guestData = getGuestData();
  const dataSize = getDataSize(guestData);
  return dataSize > MAX_STORAGE_SIZE * 0.8; // 80% threshold
}

/**
 * Get storage usage info
 */
export function getStorageInfo() {
  const guestData = getGuestData();
  const dataSize = getDataSize(guestData);
  return {
    assessmentCount: guestData.assessments.length,
    maxAssessments: MAX_ASSESSMENTS,
    storageUsed: dataSize,
    maxStorage: MAX_STORAGE_SIZE,
    percentUsed: (dataSize / MAX_STORAGE_SIZE) * 100,
    hasInProgress: !!guestData.inProgress,
  };
}
