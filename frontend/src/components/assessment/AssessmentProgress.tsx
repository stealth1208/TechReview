import type { FC } from 'react';
import { useAppSelector } from '../../hooks/useAppSelector';
import '../../styles/AssessmentProgress.css';

export const AssessmentProgress: FC = () => {
  const { questions, currentQuestionIndex, answers } = useAppSelector(
    (state) => state.assessment
  );

  const totalQuestions = questions.length;
  const answeredCount = answers.length;
  const progressPercentage = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;

  return (
    <div className="assessment-progress">
      <div className="progress-header">
        <div className="progress-title">Progress</div>
        <div className="progress-stats">
          <span className="current-question">{currentQuestionIndex + 1}</span>
          <span className="separator">/</span>
          <span className="total-questions">{totalQuestions}</span>
        </div>
      </div>
      
      <div className="progress-bar-container">
        <div 
          className="progress-bar-fill"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>
      
      <div className="progress-details">
        <div className="detail-item">
          <span className="detail-label">Answered:</span>
          <span className="detail-value">{answeredCount} / {totalQuestions}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Remaining:</span>
          <span className="detail-value">{totalQuestions - answeredCount}</span>
        </div>
      </div>

      {/* Question Navigator Dots */}
      <div className="question-navigator">
        {questions.map((_, index) => {
          const isAnswered = answers.some(a => a.questionId === questions[index]?.id);
          const isCurrent = index === currentQuestionIndex;
          
          return (
            <div
              key={index}
              className={`nav-dot ${isCurrent ? 'current' : ''} ${isAnswered ? 'answered' : ''}`}
              title={`Question ${index + 1}${isAnswered ? ' (Answered)' : ''}`}
            />
          );
        })}
      </div>
    </div>
  );
};
