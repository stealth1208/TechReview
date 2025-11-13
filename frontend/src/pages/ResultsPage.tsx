import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/useAppSelector';
import QuestionReview from '../components/assessment/QuestionReview';
import '../styles/ResultsPage.css';

const ResultsPage: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();

  const { questions, answers, score, status } = useAppSelector(
    (state) => state.assessment
  );

  // If no assessment data, redirect to home
  if (status !== 'submitted' || questions.length === 0) {
    return (
      <div className="results-page empty">
        <h2>No Results Available</h2>
        <p>Please complete an assessment first.</p>
        <button onClick={() => navigate('/')} className="btn-primary">
          Go to Home
        </button>
      </div>
    );
  }

  const totalQuestions = questions.length;
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const incorrectCount = totalQuestions - correctCount;
  const percentage = score || 0;

  const getScoreMessage = (percentage: number) => {
    if (percentage >= 90) return 'Outstanding! 🎉';
    if (percentage >= 75) return 'Great job! 👏';
    if (percentage >= 60) return 'Good effort! 👍';
    return 'Keep practicing! 💪';
  };

  return (
    <div className="results-page">
      <div className="results-container">
        <div className="results-header">
          <h1>Assessment Complete!</h1>
          <div className="score-card">
            <div className="score-circle">
              <svg viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="8"
                  strokeDasharray={`${(percentage / 100) * 251.2} 251.2`}
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <div className="score-text">
                <span className="score-number">{percentage}%</span>
                <span className="score-label">Score</span>
              </div>
            </div>
            <h2 className="score-message">{getScoreMessage(percentage)}</h2>
          </div>
        </div>

        <div className="results-summary">
          <div className="summary-card correct">
            <div className="summary-icon">✓</div>
            <div className="summary-content">
              <span className="summary-number">{correctCount}</span>
              <span className="summary-label">Correct</span>
            </div>
          </div>
          <div className="summary-card incorrect">
            <div className="summary-icon">✗</div>
            <div className="summary-content">
              <span className="summary-number">{incorrectCount}</span>
              <span className="summary-label">Incorrect</span>
            </div>
          </div>
          <div className="summary-card total">
            <div className="summary-icon">#</div>
            <div className="summary-content">
              <span className="summary-number">{totalQuestions}</span>
              <span className="summary-label">Total</span>
            </div>
          </div>
        </div>

        <div className="results-actions">
          <button onClick={() => navigate('/')} className="btn-secondary">
            Back to Home
          </button>
          <button onClick={() => navigate(`/assessment/${categoryId}`)} className="btn-primary">
            Retake Assessment
          </button>
        </div>

        <div className="review-section">
          <h2>Review Your Answers</h2>
          <p className="review-description">
            Go through each question to understand your mistakes and learn from the explanations.
          </p>

          <div className="questions-review-list">
            {questions.map((question, index) => {
              const answer = answers.find((a) => a.questionId === question.id);
              if (!answer) return null;

              return (
                <QuestionReview
                  key={question.id}
                  question={question}
                  answer={answer}
                  questionNumber={index + 1}
                />
              );
            })}
          </div>
        </div>

        <div className="guest-prompt">
          <h3>Want to save your progress?</h3>
          <p>Sign in to track your assessment history and see your improvement over time!</p>
          <button onClick={() => navigate('/login')} className="btn-primary">
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultsPage;
