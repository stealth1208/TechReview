import React, { useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { useGetGuestQuestionsQuery } from '../store/api/questionsApi';
import {
  setQuestions,
  submitAssessment,
  nextQuestion,
  previousQuestion,
} from '../store/slices/assessmentSlice';
import { startTimer, tick, resetTimer } from '../store/slices/timerSlice';
import { AssessmentQuestion } from '../components/assessment/AssessmentQuestion';
import { AssessmentTimer } from '../components/assessment/AssessmentTimer';
import { AssessmentProgress } from '../components/assessment/AssessmentProgress';
import '../styles/AssessmentPage.css';

const AssessmentPage: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { data, isLoading, error } = useGetGuestQuestionsQuery(categoryId || '');
  const { questions, currentQuestionIndex, answers, status } = useAppSelector(
    (state) => state.assessment
  );
  const { timeRemaining, isRunning } = useAppSelector((state) => state.timer);

  // Load questions and start timer
  useEffect(() => {
    if (data?.success && data.data.questions.length > 0) {
      dispatch(
        setQuestions({
          questions: data.data.questions,
          categoryId: data.data.categoryId,
        })
      );
      dispatch(startTimer(20 * 60)); // 20 minutes in seconds
    }
  }, [data, dispatch]);

  // Submit assessment
  const handleSubmit = useCallback(() => {
    if (questions.length === 0) return;

    // Calculate score
    const correctAnswers = answers.filter((answer: { questionId: string; selectedAnswerIndex: number }) => {
      const question = questions.find((q: { id: string; correctAnswerIndex?: number }) => q.id === answer.questionId);
      return question && answer.selectedAnswerIndex === question.correctAnswerIndex;
    });

    const score = Math.round((correctAnswers.length / questions.length) * 100);

    // Update answers with correctness
    const updatedAnswers = answers.map((answer: { questionId: string; selectedAnswerIndex: number }) => {
      const question = questions.find((q: { id: string; correctAnswerIndex?: number }) => q.id === answer.questionId);
      return {
        ...answer,
        isCorrect: question ? answer.selectedAnswerIndex === question.correctAnswerIndex : false,
      };
    });

    dispatch(
      submitAssessment({
        score,
        answers: updatedAnswers,
      })
    );

    dispatch(resetTimer());

    // Navigate to results page
    navigate(`/results/${categoryId}`);
  }, [questions, answers, dispatch, navigate, categoryId]);

  // Timer tick and auto-submit
  useEffect(() => {
    if (isRunning && timeRemaining > 0) {
      const interval = setInterval(() => {
        dispatch(tick());
      }, 1000);
      return () => clearInterval(interval);
    } else if (timeRemaining === 0 && status === 'in-progress') {
      // Time expired - auto submit
      handleSubmit();
    }
  }, [isRunning, timeRemaining, status, dispatch, handleSubmit]);

  // Navigate to next question
  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      dispatch(nextQuestion());
    }
  };

  // Navigate to previous question
  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      dispatch(previousQuestion());
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="assessment-page loading">
        <div className="loader"></div>
        <p>Loading questions...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="assessment-page error">
        <h2>Failed to load questions</h2>
        <p>Please try again later or select a different category.</p>
        <button onClick={() => navigate('/')} className="btn-primary">
          Back to Home
        </button>
      </div>
    );
  }

  // No questions
  if (!questions || questions.length === 0) {
    return (
      <div className="assessment-page empty">
        <h2>No questions available</h2>
        <p>This category doesn't have any questions yet.</p>
        <button onClick={() => navigate('/')} className="btn-primary">
          Back to Home
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers.find((a: { questionId: string }) => a.questionId === currentQuestion?.id);
  const allAnswered = answers.length === questions.length;

  return (
    <div className="assessment-page">
      <div className="assessment-container">
        <div className="assessment-header">
          <AssessmentProgress />
          <AssessmentTimer />
        </div>

        <AssessmentQuestion />

        <div className="assessment-navigation">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="btn-secondary"
          >
            ← Previous
          </button>

          {currentQuestionIndex < questions.length - 1 ? (
            <button
              onClick={handleNext}
              disabled={currentAnswer === undefined}
              className="btn-primary"
            >
              Next →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!allAnswered}
              className="btn-submit"
            >
              Submit Assessment
            </button>
          )}
        </div>

        {!allAnswered && currentQuestionIndex === questions.length - 1 && (
          <div className="incomplete-warning">
            <p>⚠️ Please answer all questions before submitting</p>
            <p>
              Answered: {answers.length} / {questions.length}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssessmentPage;
