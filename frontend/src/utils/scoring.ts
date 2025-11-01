/**
 * Scoring utilities for assessments
 */

export interface ScoringResult {
  score: number;
  percentage: number;
  correctCount: number;
  incorrectCount: number;
  totalQuestions: number;
  passed: boolean; // 70% or higher
}

/**
 * Calculate assessment score
 * @param answers - Array of user answers with correctness flag
 * @returns Scoring result with percentage and counts
 */
export function calculateScore(
  answers: Array<{ isCorrect: boolean }>
): ScoringResult {
  const totalQuestions = answers.length;
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const incorrectCount = totalQuestions - correctCount;
  const percentage = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
  const passed = percentage >= 70;

  return {
    score: correctCount,
    percentage: Math.round(percentage * 100) / 100, // Round to 2 decimal places
    correctCount,
    incorrectCount,
    totalQuestions,
    passed,
  };
}

/**
 * Get score category based on percentage
 */
export function getScoreCategory(percentage: number): {
  category: string;
  color: string;
  message: string;
} {
  if (percentage >= 90) {
    return {
      category: 'Excellent',
      color: '#10b981', // green
      message: 'Outstanding performance! You have excellent knowledge in this area.',
    };
  } else if (percentage >= 80) {
    return {
      category: 'Very Good',
      color: '#3b82f6', // blue
      message: 'Great job! You have strong knowledge in this area.',
    };
  } else if (percentage >= 70) {
    return {
      category: 'Good',
      color: '#8b5cf6', // purple
      message: 'Good work! You have solid knowledge in this area.',
    };
  } else if (percentage >= 60) {
    return {
      category: 'Fair',
      color: '#f59e0b', // amber
      message: 'Not bad! Consider reviewing some topics to strengthen your knowledge.',
    };
  } else {
    return {
      category: 'Needs Improvement',
      color: '#ef4444', // red
      message: 'Keep learning! Review the material and try again to improve your score.',
    };
  }
}

/**
 * Format time elapsed in minutes and seconds
 */
export function formatTimeElapsed(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

/**
 * Format time remaining with warning levels
 */
export function getTimeRemainingStatus(seconds: number): {
  formatted: string;
  warning: 'none' | 'low' | 'critical';
} {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  const formatted = `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;

  let warning: 'none' | 'low' | 'critical' = 'none';
  if (seconds <= 120) {
    warning = 'critical'; // 2 minutes or less
  } else if (seconds <= 300) {
    warning = 'low'; // 5 minutes or less
  }

  return { formatted, warning };
}
