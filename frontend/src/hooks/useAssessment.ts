import { useState, useEffect, useCallback } from 'react';
import { assessmentService, type Assessment, type AssessmentQuestion } from '../services/assessmentService';

export interface UseAssessmentOptions {
  assessmentId?: string;
  autoLoad?: boolean;
}

export interface UseAssessmentReturn {
  // State
  assessment: Assessment | null;
  currentQuestion: AssessmentQuestion | null;
  questions: AssessmentQuestion[];
  selectedAnswer: number | null;
  timeElapsed: number;
  questionsAnswered: number;

  // UI State
  loading: boolean;
  submitting: boolean;
  error: string | null;
  isCompleted: boolean;

  // Actions
  startAssessment: (categoryId: string) => Promise<void>;
  loadAssessment: (assessmentId: string) => Promise<void>;
  selectAnswer: (answerIndex: number) => void;
  submitAnswer: () => Promise<void>;
  submitAssessment: () => Promise<void>;

  // Timer
  timeRemaining: number;
  onTimeExpired: () => void;

  // Progress
  progressPercentage: number;
  answeredPercentage: number;

  // Reset
  reset: () => void;
}

export const useAssessment = (options: UseAssessmentOptions = {}): UseAssessmentReturn => {
  const { assessmentId, autoLoad = true } = options;

  // Assessment state
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<AssessmentQuestion | null>(null);
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);

  // UI state
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Define loadAssessment before it's used
  const loadAssessment = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await assessmentService.getAssessmentQuestions(id);
      const {
        assessment: assessmentData,
        questions: questionsData,
        currentQuestion: currentQuestionData
      } = response.data;

      setAssessment(assessmentData);
      setQuestions(questionsData);
      setCurrentQuestion(currentQuestionData);
      setTimeElapsed(assessmentData.timeElapsed);
      setQuestionsAnswered(assessmentData.currentQuestionIndex);

      // Clear selected answer for new/loaded question
      setSelectedAnswer(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load assessment';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-load assessment if assessmentId is provided
  useEffect(() => {
    if (assessmentId && autoLoad) {
      loadAssessment(assessmentId);
    }
  }, [assessmentId, autoLoad, loadAssessment]);

  const startAssessment = useCallback(async (categoryId: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await assessmentService.startAssessment(categoryId);
      const newAssessment = response.data;

      setAssessment(newAssessment);

      // Load the assessment questions
      await loadAssessment(newAssessment.id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start assessment';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadAssessment]);

  const selectAnswer = useCallback((answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  }, []);

  const submitAnswer = useCallback(async () => {
    if (!assessment || !currentQuestion || selectedAnswer === null) {
      throw new Error('Cannot submit answer: missing assessment, question, or answer');
    }

    try {
      setSubmitting(true);
      setError(null);

      // Calculate time spent on this question (simplified - in real app, track actual time)
      const timeSpent = 60; // Default 1 minute per question

      const response = await assessmentService.submitAnswer(
        assessment.id,
        currentQuestion.id,
        selectedAnswer,
        timeSpent
      );

      const { progress } = response.data;

      // Update progress
      setTimeElapsed(progress.timeElapsed);
      setQuestionsAnswered(progress.questionsAnswered);

      // Update assessment state
      setAssessment(prev => prev ? {
        ...prev,
        currentQuestionIndex: progress.currentQuestionIndex,
        timeElapsed: progress.timeElapsed
      } : null);

      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit answer';
      setError(errorMessage);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, [assessment, currentQuestion, selectedAnswer]);

  const submitAssessment = useCallback(async () => {
    if (!assessment) {
      throw new Error('Cannot submit assessment: no active assessment');
    }

    try {
      setSubmitting(true);
      setError(null);

      const response = await assessmentService.submitAssessment(assessment.id);

      // Update assessment to completed status
      setAssessment(prev => prev ? {
        ...prev,
        status: 'COMPLETED' as const,
        completedAt: new Date().toISOString(),
        score: response.data.finalScore,
        correctAnswers: response.data.correctAnswers
      } : null);

      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit assessment';
      setError(errorMessage);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, [assessment]);

  const onTimeExpired = useCallback(() => {
    if (assessment && assessment.status === 'IN_PROGRESS') {
      submitAssessment().catch(console.error);
    }
  }, [assessment, submitAssessment]);

  const reset = useCallback(() => {
    setAssessment(null);
    setCurrentQuestion(null);
    setQuestions([]);
    setSelectedAnswer(null);
    setTimeElapsed(0);
    setQuestionsAnswered(0);
    setLoading(false);
    setSubmitting(false);
    setError(null);
  }, []);

  // Computed values
  const timeRemaining = assessment ? Math.max(0, assessment.timeLimit - timeElapsed) : 0;
  const isCompleted = assessment?.status === 'COMPLETED';
  const progressPercentage = assessment ? ((assessment.currentQuestionIndex + 1) / assessment.totalQuestions) * 100 : 0;
  const answeredPercentage = assessment ? (questionsAnswered / assessment.totalQuestions) * 100 : 0;

  return {
    // State
    assessment,
    currentQuestion,
    questions,
    selectedAnswer,
    timeElapsed,
    questionsAnswered,

    // UI State
    loading,
    submitting,
    error,
    isCompleted,

    // Actions
    startAssessment,
    loadAssessment,
    selectAnswer,
    submitAnswer,
    submitAssessment,

    // Timer
    timeRemaining,
    onTimeExpired,

    // Progress
    progressPercentage,
    answeredPercentage,

    // Reset
    reset,
  };
};