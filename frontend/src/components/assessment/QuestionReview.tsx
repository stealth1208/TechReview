import React from 'react';
import '../../styles/QuestionReview.css';

interface Answer {
  questionId: string;
  selectedAnswerIndex: number;
  isCorrect?: boolean;
  timeSpent?: number;
}

interface Question {
  id: string;
  questionText: string;
  options: string[];
  correctAnswerIndex?: number;
  explanation?: string;
  sourceUrl?: string;
  difficulty: string;
}

interface QuestionReviewProps {
  question: Question;
  answer: Answer;
  questionNumber: number;
}

const QuestionReview: React.FC<QuestionReviewProps> = ({
  question,
  answer,
  questionNumber,
}) => {
  const { questionText, options, correctAnswerIndex, explanation, sourceUrl } = question;
  const { selectedAnswerIndex, isCorrect } = answer;

  return (
    <div className={`question-review ${isCorrect ? 'correct' : 'incorrect'}`}>
      <div className="question-review-header">
        <h3 className="question-number">Question {questionNumber}</h3>
        <span className={`result-badge ${isCorrect ? 'correct' : 'incorrect'}`}>
          {isCorrect ? '✓ Correct' : '✗ Incorrect'}
        </span>
      </div>

      <div className="question-text">
        <p>{questionText}</p>
      </div>

      <div className="options-review">
        {options.map((option, index) => {
          const isUserAnswer = index === selectedAnswerIndex;
          const isCorrectAnswer = index === correctAnswerIndex;

          let className = 'option-review';
          if (isCorrectAnswer) {
            className += ' correct-answer';
          }
          if (isUserAnswer && !isCorrect) {
            className += ' incorrect-answer';
          }
          if (isUserAnswer) {
            className += ' user-selected';
          }

          return (
            <div key={index} className={className}>
              <span className="option-label">
                {String.fromCharCode(65 + index)}.
              </span>
              <span className="option-text">{option}</span>
              {isCorrectAnswer && (
                <span className="answer-indicator correct-indicator">
                  ✓ Correct Answer
                </span>
              )}
              {isUserAnswer && !isCorrect && (
                <span className="answer-indicator incorrect-indicator">
                  Your Answer
                </span>
              )}
            </div>
          );
        })}
      </div>

      {explanation && (
        <div className="explanation">
          <h4>Explanation:</h4>
          <p>{explanation}</p>
          {sourceUrl && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="source-link"
            >
              Learn more →
            </a>
          )}
        </div>
      )}
    </div>
  );
};

export default QuestionReview;
