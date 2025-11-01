import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface Question {
  id: string;
  categoryId: string;
  questionText: string;
  options: string[];
  correctAnswerIndex?: number; // Only available after submission for guests
  explanation?: string;
  sourceUrl?: string;
  difficulty: string;
}

interface Answer {
  questionId: string;
  selectedAnswerIndex: number;
  isCorrect?: boolean;
  timeSpent?: number;
}

interface AssessmentState {
  questions: Question[];
  currentQuestionIndex: number;
  answers: Answer[];
  status: 'idle' | 'in-progress' | 'completed' | 'submitted';
  score: number | null;
  categoryId: string | null;
  startedAt: string | null;
}

const initialState: AssessmentState = {
  questions: [],
  currentQuestionIndex: 0,
  answers: [],
  status: 'idle',
  score: null,
  categoryId: null,
  startedAt: null,
};

const assessmentSlice = createSlice({
  name: 'assessment',
  initialState,
  reducers: {
    setQuestions: (state, action: PayloadAction<{ questions: Question[]; categoryId: string }>) => {
      state.questions = action.payload.questions;
      state.categoryId = action.payload.categoryId;
      state.currentQuestionIndex = 0;
      state.answers = [];
      state.status = 'in-progress';
      state.startedAt = new Date().toISOString();
      state.score = null;
    },
    answerQuestion: (state, action: PayloadAction<Answer>) => {
      const existingAnswerIndex = state.answers.findIndex(
        (a) => a.questionId === action.payload.questionId
      );
      if (existingAnswerIndex >= 0) {
        state.answers[existingAnswerIndex] = action.payload;
      } else {
        state.answers.push(action.payload);
      }
    },
    nextQuestion: (state) => {
      if (state.currentQuestionIndex < state.questions.length - 1) {
        state.currentQuestionIndex += 1;
      }
    },
    previousQuestion: (state) => {
      if (state.currentQuestionIndex > 0) {
        state.currentQuestionIndex -= 1;
      }
    },
    submitAssessment: (state, action: PayloadAction<{ score: number; answers: Answer[] }>) => {
      state.status = 'submitted';
      state.score = action.payload.score;
      state.answers = action.payload.answers; // Update with correct answers
    },
    resetAssessment: (state) => {
      state.questions = [];
      state.currentQuestionIndex = 0;
      state.answers = [];
      state.status = 'idle';
      state.score = null;
      state.categoryId = null;
      state.startedAt = null;
    },
  },
});

export const {
  setQuestions,
  answerQuestion,
  nextQuestion,
  previousQuestion,
  submitAssessment,
  resetAssessment,
} = assessmentSlice.actions;

export default assessmentSlice.reducer;
