import type { FC } from 'react';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { answerQuestion } from '../../store/slices/assessmentSlice';

export const AssessmentQuestion: FC = () => {
  const dispatch = useAppDispatch();
  
  // Read current question from Redux
  const { questions, currentQuestionIndex, answers } = useAppSelector(
    (state) => state.assessment
  );

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers.find(a => a.questionId === currentQuestion?.id);
  const selectedAnswer = currentAnswer?.selectedAnswerIndex;

  if (!currentQuestion) {
    return (
      <div className="question-container">
        <p>Loading question...</p>
      </div>
    );
  }

  const handleAnswerSelect = (answerIndex: number) => {
    dispatch(answerQuestion({ 
      questionId: currentQuestion.id,
      selectedAnswerIndex: answerIndex 
    }));
  };

  const getDifficultyColor = (difficulty: string): string => {
    switch (difficulty.toLowerCase()) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
      case 'middle':
        return 'bg-blue-100 text-blue-800';
      case 'advanced':
      case 'senior':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent, index: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleAnswerSelect(index);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
      {/* Question Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <span className="text-sm font-medium text-gray-500">
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
          {currentQuestion.difficulty && (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(currentQuestion.difficulty)}`}>
              {currentQuestion.difficulty}
            </span>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
        <div
          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Text */}
      <div className="mb-6">
        <h2 className="text-xl font-medium text-gray-900 leading-relaxed">
          {currentQuestion.questionText}
        </h2>
      </div>

      {/* Answer Options */}
      <div className="space-y-3 mb-6">
        {currentQuestion.options.map((option, index) => (
          <div
            key={index}
            className={`relative rounded-lg border-2 p-4 cursor-pointer transition-all duration-200 ${
              selectedAnswer === index
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
            }`}
            onClick={() => handleAnswerSelect(index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            tabIndex={0}
            role="radio"
            aria-checked={selectedAnswer === index}
          >
            <div className="flex items-start">
              <div className="flex-shrink-0 mr-3 mt-1">
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedAnswer === index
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
                <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-sm font-medium ${
                  selectedAnswer === index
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
        Select an answer to continue to the next question
      </div>
    </div>
  );
};
