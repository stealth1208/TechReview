import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../hooks/useAppSelector';
import { calculateScore, getScoreCategory } from '../../utils/scoring';
import '../../styles/AssessmentResults.css';
/* @ts-nocheck */

type ServerResultsShape = {
  statistics?: { scorePercentage?: number; correctAnswers?: number; totalQuestions?: number };
  scoreBreakdown?: { score?: number; correctAnswers?: number; totalQuestions?: number };
  data?: {
    statistics?: { scorePercentage?: number; correctAnswers?: number; totalQuestions?: number };
    finalScore?: number;
    correctAnswers?: number;
    totalQuestions?: number;
  };
  questions?: unknown[];
};

interface AssessmentResultsProps {
  results?: ServerResultsShape | null; // server-provided results object (optional)
  onReviewQuestions?: () => void;
  onRetakeAssessment?: () => void;
}

export const AssessmentResults: FC<AssessmentResultsProps> = ({
  results,
  onReviewQuestions,
  onRetakeAssessment,
}) => {
  const navigate = useNavigate();
  const { score, questions, answers, categoryId } = useAppSelector(
    (state) => state.assessment
  );
  // If server results were passed in via props, prefer those values
  // Prefer server-provided results when available. Use ts-ignore to avoid strict typing conflicts with multiple result shapes.
  // @ts-expect-error
  const serverResults = results && typeof results === 'object' && 'data' in (results as object)
    ? (results as any).data
    : results;
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  // Prefer server-side results when available (accurate correctness flags)
  let scoringResult;
  if (serverResults) {
    // serverResults may contain statistics and questions
    // @ts-expect-error
    const stats = serverResults.statistics || serverResults.scoreBreakdown || serverResults.data?.statistics;
    // @ts-expect-error
    const percent = stats?.scorePercentage ?? serverResults.data?.finalScore ?? score ?? 0;
    // @ts-expect-error
    const correctCount = stats?.correctAnswers ?? serverResults.data?.correctAnswers ?? Math.round((percent / 100) * (questions?.length || serverResults.questions?.length || 0));
    scoringResult = {
      percentage: percent,
      correctCount,
      passed: percent >= 70
    };
  } else {
    // Calculate score from local answers (fallback)
    const answersWithCorrectness = answers.map(answer => ({
      isCorrect: answer.isCorrect || false
    }));

    scoringResult = score !== null
      ? { percentage: score, correctCount: Math.round((score / 100) * questions.length), passed: score >= 70 }
      : calculateScore(answersWithCorrectness);
  }

  const scoreCategoryData = getScoreCategory(scoringResult.percentage);

  const getCategoryColorClass = (categoryName: string): string => {
    switch (categoryName) {
      case 'Excellent':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'Very Good':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'Good':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'Fair':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      default:
        return 'text-red-600 bg-red-50 border-red-200';
    }
  };

  const handleReviewQuestions = () => {
    if (onReviewQuestions) {
      onReviewQuestions();
    }
  };

  const handleRetake = () => {
    if (onRetakeAssessment) {
      onRetakeAssessment();
    } else {
      navigate(`/assessment/${categoryId}`);
    }
  };

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <div className="assessment-results">
      <div className="results-header">
        <div className="completion-badge">
          {scoringResult.passed ? '🎉' : '📊'}
        </div>
        <h1 className="results-title">Assessment Complete!</h1>
        <p className="results-subtitle">
          {scoringResult.passed
            ? 'Congratulations! You passed the assessment.'
            : 'Keep practicing to improve your score.'}
        </p>
      </div>

      <div className="score-container">
        <div className="score-circle">
          <svg className="score-ring" viewBox="0 0 120 120">
            <circle
              className="score-ring-bg"
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="12"
            />
            <circle
              className="score-ring-fill"
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke={scoringResult.passed ? '#10b981' : '#ef4444'}
              strokeWidth="12"
              strokeDasharray={`${(scoringResult.percentage / 100) * 339.292} 339.292`}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
          </svg>
          <div className="score-value">
            <span className="score-number">{Math.round(scoringResult.percentage)}</span>
            <span className="score-percent">%</span>
          </div>
        </div>

        <div className={`score-category ${getCategoryColorClass(scoreCategoryData.category)}`}>
          {scoreCategoryData.category}
        </div>
      </div>

      <div className="results-stats">
        <div className="stat-item">
          <div className="stat-icon correct">✓</div>
          <div className="stat-content">
            <div className="stat-label">Correct Answers</div>
            <div className="stat-value">{scoringResult.correctCount} / {questions.length}</div>
          </div>
        </div>
        <div className="stat-item">
          <div className="stat-icon incorrect">✗</div>
          <div className="stat-content">
            <div className="stat-label">Incorrect Answers</div>
            <div className="stat-value">{questions.length - scoringResult.correctCount} / {questions.length}</div>
          </div>
        </div>
      </div>

      {!isAuthenticated && (
        <div className="login-prompt">
          <div className="prompt-icon">💾</div>
          <div className="prompt-content">
            <h3>Save Your Progress</h3>
            <p>Log in to save your assessment history and track your progress over time.</p>
            <button
              className="prompt-button"
              onClick={() => navigate('/auth')}
            >
              Sign In to Save Results
            </button>
          </div>
        </div>
      )}

      <div className="results-actions">
        <button
          className="action-button primary"
          onClick={handleReviewQuestions}
        >
          📝 Review Questions & Explanations
        </button>
        <button
          className="action-button secondary"
          onClick={handleRetake}
        >
          🔄 Retake Assessment
        </button>
        <button
          className="action-button tertiary"
          onClick={handleGoHome}
        >
          🏠 Back to Home
        </button>
      </div>
    </div>
  );
};
