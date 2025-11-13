import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { assessmentService, type AssessmentQuestion } from '../../services/assessmentService';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { submitAssessment as submitAssessmentAction } from '../../store/slices/assessmentSlice';
import { AssessmentTimer } from './AssessmentTimer';
import { AssessmentQuestion as QuestionComponent } from './AssessmentQuestion';
import { AssessmentProgress } from './AssessmentProgress';
import { AssessmentResults } from './AssessmentResults';

interface Assessment {
  id: string;
  userId: string;
  categoryId: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  startedAt: string;
  completedAt: string | null;
  timeLimit: number;
  timeElapsed: number;
  score: number | null;
  totalQuestions: number;
  correctAnswers: number | null;
  currentQuestionIndex: number;
  questionsOrder: string[];
}

export const Assessment: React.FC = () => {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Assessment state
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<AssessmentQuestion | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);

  // UI state
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>('');
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<any>(null);

  useEffect(() => {
    if (!assessmentId) {
      navigate('/assessment/start');
      return;
    }

    if (!user) {
      navigate('/login');
      return;
    }

    loadAssessment();
  }, [assessmentId, user, navigate]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (showResults || submitting || !currentQuestion) return;

      // Handle answer selection (A, B, C, D or 1, 2, 3, 4)
      if (['A', 'B', 'C', 'D'].includes(event.key.toUpperCase())) {
        const answerIndex = event.key.toUpperCase().charCodeAt(0) - 65; // A=0, B=1, C=2, D=3
        if (answerIndex >= 0 && answerIndex < currentQuestion.options.length) {
          setSelectedAnswer(answerIndex);
        }
      } else if (['1', '2', '3', '4'].includes(event.key)) {
        const answerIndex = parseInt(event.key) - 1; // 1=0, 2=1, 3=2, 4=3
        if (answerIndex >= 0 && answerIndex < currentQuestion.options.length) {
          setSelectedAnswer(answerIndex);
        }
      }

      // Handle answer submission (Enter)
      if (event.key === 'Enter' && selectedAnswer !== null) {
        handleSubmitAnswer();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [selectedAnswer, currentQuestion, showResults, submitting]);

  const loadAssessment = async () => {
    if (!assessmentId) return;

    try {
      setLoading(true);
      setError('');

      const response = await assessmentService.getAssessmentQuestions(assessmentId);
      const { assessment: assessmentData, questions: questionsData, currentQuestion: currentQuestionData } = response.data;

      setAssessment(assessmentData);
      setQuestions(questionsData);
      setCurrentQuestion(currentQuestionData);
      setTimeElapsed(assessmentData.timeElapsed);
      setQuestionsAnswered(assessmentData.currentQuestionIndex);

      // Clear selected answer for new question
      setSelectedAnswer(null);

      // Check if assessment is completed
      if (assessmentData.status === 'COMPLETED') {
        await loadResults();
      }
    } catch (err: any) {
      console.error('Failed to load assessment:', err);
      setError(err.response?.data?.message || 'Failed to load assessment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const dispatch = useAppDispatch();

  const loadResults = async () => {
    if (!assessmentId) return;

    try {
      const response = await assessmentService.getAssessmentResults(assessmentId);
      setResults(response.data);
      // Populate Redux assessment state with final score and answers so Results view reads correct flags
      try {
        const serverResults = response.data as any;
        const scoreFromServer = serverResults.assessment?.score ?? serverResults.scoreBreakdown?.score ?? null;
        const transformedAnswers = (serverResults.answers || []).map((a: any) => ({
          questionId: a.question?.id || a.questionId || a.question?.questionId,
          selectedAnswerIndex: a.selectedAnswer ?? a.userAnswerIndex ?? a.selectedAnswerIndex ?? null,
          isCorrect: a.isCorrect ?? false
        }));

        if (scoreFromServer !== null) {
          dispatch(submitAssessmentAction({ score: scoreFromServer, answers: transformedAnswers }));
        } else {
          // still dispatch answers if available
          dispatch(submitAssessmentAction({ score: 0, answers: transformedAnswers }));
        }
      } catch (err) {
        console.warn('Failed to sync server results into Redux store:', err);
      }
      setShowResults(true);
    } catch (err: any) {
      console.error('Failed to load results:', err);
      setError(err.response?.data?.message || 'Failed to load results.');
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleSubmitAnswer = async () => {
    if (!assessmentId || !currentQuestion || selectedAnswer === null || submitting) return;

    try {
      setSubmitting(true);
      setError('');

      const timeSpent = Math.floor((Date.now() - new Date().getTime()) / 1000); // This should track actual time spent on question

      const response = await assessmentService.submitAnswer(
        assessmentId,
        currentQuestion.id,
        selectedAnswer,
        timeSpent
      );

      const { progress } = response.data;

      // Update progress
      setTimeElapsed(progress.timeElapsed);
      setQuestionsAnswered(progress.questionsAnswered);

      // Check if this was the last question
      if (progress.currentQuestionIndex >= progress.totalQuestions - 1) {
        // Auto-submit assessment
        await handleSubmitAssessment();
      } else {
        // Load next question
        await loadAssessment();
      }
    } catch (err: any) {
      console.error('Failed to submit answer:', err);
      setError(err.response?.data?.message || 'Failed to submit answer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitAssessment = async () => {
    if (!assessmentId) return;

    try {
      setSubmitting(true);
      setError('');

      await assessmentService.submitAssessment(assessmentId);
      await loadResults();
    } catch (err: any) {
      console.error('Failed to submit assessment:', err);
      setError(err.response?.data?.message || 'Failed to submit assessment.');
      setSubmitting(false);
    }
  };

  const handleTimeExpired = () => {
    if (!showResults && assessment?.status === 'IN_PROGRESS') {
      handleSubmitAssessment();
    }
  };

  const handleTimeUpdate = (elapsed: number, remaining: number) => {
    setTimeElapsed(elapsed);
  };

  const handleRetakeAssessment = () => {
    if (assessment?.categoryId) {
      navigate('/assessment/start');
    }
  };

  const handleViewHistory = () => {
    navigate('/dashboard/assessments');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (error && !assessment) {
    return (
      <div className="max-w-md mx-auto mt-20 p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
              <div className="mt-4">
                <button
                  onClick={() => navigate('/assessment/start')}
                  className="text-sm bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                >
                  Start New Assessment
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showResults && results) {
    return (
      <div className="container mx-auto px-4 py-8">
        <AssessmentResults
          results={results}
          onRetakeAssessment={handleRetakeAssessment}
          onViewHistory={handleViewHistory}
        />
      </div>
    );
  }

  if (!assessment || !currentQuestion) {
    return (
      <div className="max-w-md mx-auto mt-20 p-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">Assessment not found or no questions available.</p>
        </div>
      </div>
    );
  }

  const timeRemaining = Math.max(0, assessment.timeLimit - timeElapsed);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Technical Assessment</h1>
          <p className="text-gray-600">Answer all questions to the best of your ability</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Question Area */}
          <div className="lg:col-span-3">
            <QuestionComponent
              question={currentQuestion}
              selectedAnswer={selectedAnswer}
              onAnswerSelect={handleAnswerSelect}
              onAnswerSubmit={handleSubmitAnswer}
              disabled={submitting}
              showSubmitButton={true}
            />
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Timer */}
            <AssessmentTimer
              timeLimit={assessment.timeLimit}
              timeElapsed={timeElapsed}
              onTimeExpired={handleTimeExpired}
              onTimeUpdate={handleTimeUpdate}
              isPaused={submitting}
            />

            {/* Progress */}
            <AssessmentProgress
              currentQuestionIndex={assessment.currentQuestionIndex}
              totalQuestions={assessment.totalQuestions}
              questionsAnswered={questionsAnswered}
              timeElapsed={timeElapsed}
              timeRemaining={timeRemaining}
              canNavigate={false} // Disable navigation during assessment
            />
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="mt-8 flex justify-between">
          <button
            onClick={() => {
              if (confirm('Are you sure you want to exit this assessment? Your progress will be lost.')) {
                navigate('/dashboard');
              }
            }}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            Exit Assessment
          </button>

          <div className="text-sm text-gray-500">
            Question {currentQuestion.currentIndex + 1} of {currentQuestion.totalQuestions}
          </div>
        </div>
      </div>
    </div>
  );
};