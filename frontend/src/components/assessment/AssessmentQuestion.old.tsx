import React, { useState, useEffect } from 'react';

interface AssessmentQuestionProps {
  question: {
    id: string;
    question: string;
    options: string[];
    difficulty: string;
    tags: string[];
    currentIndex: number;
    totalQuestions: number;
  };
  selectedAnswer: number | null;
  onAnswerSelect: (answerIndex: number) => void;
  onAnswerSubmit: () => void;
  timeSpent?: number;
  disabled?: boolean;
  showSubmitButton?: boolean;
  className?: string;
}

export const AssessmentQuestion: React.FC<AssessmentQuestionProps> = ({
  question,
  selectedAnswer,
  onAnswerSelect,
  onAnswerSubmit,
  timeSpent = 0,
  disabled = false,
  showSubmitButton = true,
  className = '',
}) => {
  const [localTimeSpent, setLocalTimeSpent] = useState(timeSpent);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    if (disabled) return;

    const interval = setInterval(() => {
      setLocalTimeSpent(Math.floor((Date.now() - startTime) / 1000) + timeSpent);
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, timeSpent, disabled]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: string): string => {
    switch (difficulty.toLowerCase()) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-blue-100 text-blue-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      case 'middle':
        return 'bg-yellow-100 text-yellow-800';
      case 'senior':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleOptionClick = (index: number) => {
    if (disabled) return;
    onAnswerSelect(index);
  };

  const handleKeyPress = (event: React.KeyboardEvent, index: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleOptionClick(index);
    }
  };

  const handleSubmit = () => {
    if (selectedAnswer !== null && !disabled) {
      onAnswerSubmit();
    }
  };

  const handleSubmitKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-md border border-gray-200 ${className}`}>
      <div className="p-6">
        {/* Question Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <span className="text-sm font-medium text-gray-500">
              Question {question.currentIndex + 1} of {question.totalQuestions}
            </span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
              {question.difficulty}
            </span>
          </div>
          <div className="text-sm text-gray-500">
            Time: {formatTime(localTimeSpent)}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((question.currentIndex + 1) / question.totalQuestions) * 100}%` }}
          />
        </div>

        {/* Question Text */}
        <div className="mb-6">
          <h2 className="text-xl font-medium text-gray-900 leading-relaxed">
            {question.question}
          </h2>
        </div>

        {/* Tags */}
        {question.tags && question.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {question.tags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Answer Options */}
        <div className="space-y-3 mb-6">
          {question.options.map((option, index) => (
            <div
              key={index}
              className={`relative rounded-lg border-2 p-4 cursor-pointer transition-all duration-200 ${selectedAnswer === index
                  ? 'border-blue-500 bg-blue-50'
                  : disabled
                    ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                }`}
              onClick={() => handleOptionClick(index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              tabIndex={disabled ? -1 : 0}
              role="radio"
              aria-checked={selectedAnswer === index}
              aria-disabled={disabled}
            >
              <div className="flex items-start">
                <div className="flex-shrink-0 mr-3 mt-1">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedAnswer === index
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300 bg-white'
                      }`}
                  >
                    {selectedAnswer === index && (
                      <div className="w-2 h-2 rounded-full bg-white" />
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <span className="text-gray-900 leading-relaxed">
                    {option}
                  </span>
                </div>
                <div className="flex-shrink-0 ml-3">
                  <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-sm font-medium ${selectedAnswer === index
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                    }`}>
                    {String.fromCharCode(65 + index)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Keyboard Instructions */}
        <div className="text-xs text-gray-500 mb-4">
          Use keyboard shortcuts: A, B, C, D to select answers, Enter to submit
        </div>

        {/* Submit Button */}
        {showSubmitButton && (
          <div className="flex justify-end">
            <button
              onClick={handleSubmit}
              onKeyPress={handleSubmitKeyPress}
              disabled={selectedAnswer === null || disabled}
              className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${selectedAnswer !== null && !disabled
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
            >
              {disabled ? 'Submitting...' : 'Submit Answer'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};