const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Assessment time limit in minutes
const ASSESSMENT_TIME_LIMIT = 20;
const QUESTIONS_PER_ASSESSMENT = 20;

/**
 * Start a new assessment for a user
 */
async function startAssessment(userId, categoryId) {
  try {
    // Validate category exists
    const category = await prisma.category.findUnique({
      where: { id: categoryId }
    });

    if (!category) {
      throw new Error('Category not found');
    }

    // Check if user has an in-progress assessment for this category
    const existingAssessment = await prisma.assessment.findFirst({
      where: {
        userId: userId,
        categoryId: categoryId,
        status: 'IN_PROGRESS'
      }
    });

    if (existingAssessment) {
      throw new Error('Assessment already in progress for this category');
    }

    // Get random questions for this category
    const availableQuestions = await prisma.question.findMany({
      where: { categoryId: categoryId },
      select: { id: true }
    });

    if (availableQuestions.length < QUESTIONS_PER_ASSESSMENT) {
      throw new Error(`Not enough questions available. Need ${QUESTIONS_PER_ASSESSMENT}, found ${availableQuestions.length}`);
    }

    // Randomly select questions
    const shuffled = availableQuestions.sort(() => 0.5 - Math.random());
    const selectedQuestions = shuffled.slice(0, QUESTIONS_PER_ASSESSMENT);

    // Calculate end time
    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + ASSESSMENT_TIME_LIMIT * 60 * 1000);

    // Create assessment
    const assessment = await prisma.assessment.create({
      data: {
        userId: userId,
        categoryId: categoryId,
        startedAt: startTime,
        expiresAt: endTime,
        status: 'IN_PROGRESS',
        questionIds: selectedQuestions.map(q => q.id),
        currentQuestionIndex: 0,
        score: 0
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true
          }
        }
      }
    });

    return {
      assessmentId: assessment.id,
      category: assessment.category,
      startedAt: assessment.startedAt,
      expiresAt: assessment.expiresAt,
      timeLimit: ASSESSMENT_TIME_LIMIT,
      totalQuestions: QUESTIONS_PER_ASSESSMENT,
      currentQuestion: 1
    };

  } catch (error) {
    console.error('Error starting assessment:', error);
    throw error;
  }
}

/**
 * Get assessment questions with current progress
 */
async function getAssessmentQuestions(assessmentId, userId) {
  try {
    const assessment = await prisma.assessment.findFirst({
      where: {
        id: assessmentId,
        userId: userId
      },
      include: {
        category: {
          select: { name: true }
        }
      }
    });

    if (!assessment) {
      throw new Error('Assessment not found');
    }

    if (assessment.status === 'COMPLETED') {
      throw new Error('Assessment already completed');
    }

    if (assessment.status === 'EXPIRED') {
      throw new Error('Assessment has expired');
    }

    // Check if assessment has expired
    if (new Date() > assessment.expiresAt) {
      await prisma.assessment.update({
        where: { id: assessmentId },
        data: { status: 'EXPIRED' }
      });
      throw new Error('Assessment has expired');
    }

    // Get questions in order
    const questions = await prisma.question.findMany({
      where: {
        id: { in: assessment.questionIds }
      },
      select: {
        id: true,
        question: true,
        options: true,
        difficulty: true,
        tags: true
      }
    });

    // Sort questions by the order in questionIds array
    const orderedQuestions = assessment.questionIds.map(questionId =>
      questions.find(q => q.id === questionId)
    ).filter(Boolean);

    // Get existing answers
    const answers = await prisma.assessmentAnswer.findMany({
      where: { assessmentId: assessmentId },
      select: {
        questionId: true,
        selectedAnswer: true,
        answeredAt: true
      }
    });

    const answerMap = {};
    answers.forEach(answer => {
      answerMap[answer.questionId] = {
        selectedAnswer: answer.selectedAnswer,
        answeredAt: answer.answeredAt
      };
    });

    // Add answer status to questions
    const questionsWithAnswers = orderedQuestions.map((question, index) => ({
      ...question,
      questionNumber: index + 1,
      isAnswered: !!answerMap[question.id],
      selectedAnswer: answerMap[question.id]?.selectedAnswer,
      answeredAt: answerMap[question.id]?.answeredAt
    }));

    return {
      assessment: {
        id: assessment.id,
        categoryName: assessment.category.name,
        startedAt: assessment.startedAt,
        expiresAt: assessment.expiresAt,
        currentQuestionIndex: assessment.currentQuestionIndex,
        status: assessment.status
      },
      questions: questionsWithAnswers,
      progress: {
        answered: answers.length,
        total: QUESTIONS_PER_ASSESSMENT,
        timeRemaining: Math.max(0, Math.floor((assessment.expiresAt - new Date()) / 1000))
      }
    };

  } catch (error) {
    console.error('Error getting assessment questions:', error);
    throw error;
  }
}

/**
 * Submit answer for a question
 */
async function submitAnswer(assessmentId, userId, questionId, selectedAnswer) {
  try {
    const assessment = await prisma.assessment.findFirst({
      where: {
        id: assessmentId,
        userId: userId
      }
    });

    if (!assessment) {
      throw new Error('Assessment not found');
    }

    if (assessment.status !== 'IN_PROGRESS') {
      throw new Error('Assessment is not in progress');
    }

    // Check if assessment has expired
    if (new Date() > assessment.expiresAt) {
      await prisma.assessment.update({
        where: { id: assessmentId },
        data: { status: 'EXPIRED' }
      });
      throw new Error('Assessment has expired');
    }

    // Validate question belongs to this assessment
    if (!assessment.questionIds.includes(questionId)) {
      throw new Error('Question not part of this assessment');
    }

    // Validate answer choice
    if (typeof selectedAnswer !== 'number' || selectedAnswer < 0 || selectedAnswer > 3) {
      throw new Error('Invalid answer choice. Must be 0, 1, 2, or 3');
    }

    // Get the question to check correct answer
    const question = await prisma.question.findUnique({
      where: { id: questionId },
      select: { correctAnswer: true }
    });

    if (!question) {
      throw new Error('Question not found');
    }

    const isCorrect = selectedAnswer === question.correctAnswer;

    // Check if answer already exists
    const existingAnswer = await prisma.assessmentAnswer.findFirst({
      where: {
        assessmentId: assessmentId,
        questionId: questionId
      }
    });

    if (existingAnswer) {
      // Update existing answer
      const updatedAnswer = await prisma.assessmentAnswer.update({
        where: { id: existingAnswer.id },
        data: {
          selectedAnswer: selectedAnswer,
          isCorrect: isCorrect,
          answeredAt: new Date()
        }
      });

      return {
        answerId: updatedAnswer.id,
        isCorrect: isCorrect,
        previousAnswer: existingAnswer.selectedAnswer
      };
    } else {
      // Create new answer
      const answer = await prisma.assessmentAnswer.create({
        data: {
          assessmentId: assessmentId,
          questionId: questionId,
          selectedAnswer: selectedAnswer,
          isCorrect: isCorrect,
          answeredAt: new Date()
        }
      });

      return {
        answerId: answer.id,
        isCorrect: isCorrect,
        previousAnswer: null
      };
    }

  } catch (error) {
    console.error('Error submitting answer:', error);
    throw error;
  }
}

/**
 * Submit/Complete assessment
 */
async function submitAssessment(assessmentId, userId) {
  try {
    const assessment = await prisma.assessment.findFirst({
      where: {
        id: assessmentId,
        userId: userId
      }
    });

    if (!assessment) {
      throw new Error('Assessment not found');
    }

    if (assessment.status === 'COMPLETED') {
      throw new Error('Assessment already completed');
    }

    if (assessment.status === 'EXPIRED') {
      throw new Error('Assessment has expired');
    }

    // Get all answers for this assessment
    const answers = await prisma.assessmentAnswer.findMany({
      where: { assessmentId: assessmentId }
    });

    // Calculate score
    const correctAnswers = answers.filter(answer => answer.isCorrect).length;
    const totalQuestions = assessment.questionIds.length;
    const score = Math.round((correctAnswers / totalQuestions) * 100);

    // Update assessment
    const completedAssessment = await prisma.assessment.update({
      where: { id: assessmentId },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        score: score
      },
      include: {
        category: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    return {
      assessmentId: completedAssessment.id,
      categoryName: completedAssessment.category.name,
      score: score,
      correctAnswers: correctAnswers,
      totalQuestions: totalQuestions,
      startedAt: completedAssessment.startedAt,
      completedAt: completedAssessment.completedAt,
      timeSpent: Math.round((completedAssessment.completedAt - completedAssessment.startedAt) / 1000 / 60) // minutes
    };

  } catch (error) {
    console.error('Error submitting assessment:', error);
    throw error;
  }
}

/**
 * Get assessment results with detailed breakdown
 */
async function getAssessmentResults(assessmentId, userId) {
  try {
    const assessment = await prisma.assessment.findFirst({
      where: {
        id: assessmentId,
        userId: userId,
        status: 'COMPLETED'
      },
      include: {
        category: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!assessment) {
      throw new Error('Completed assessment not found');
    }

    // Get all questions and answers
    const questions = await prisma.question.findMany({
      where: {
        id: { in: assessment.questionIds }
      },
      select: {
        id: true,
        question: true,
        options: true,
        correctAnswer: true,
        explanation: true,
        difficulty: true,
        tags: true
      }
    });

    const answers = await prisma.assessmentAnswer.findMany({
      where: { assessmentId: assessmentId },
      select: {
        questionId: true,
        selectedAnswer: true,
        isCorrect: true,
        answeredAt: true
      }
    });

    const answerMap = {};
    answers.forEach(answer => {
      answerMap[answer.questionId] = answer;
    });

    // Create detailed results
    const questionResults = assessment.questionIds.map((questionId, index) => {
      const question = questions.find(q => q.id === questionId);
      const answer = answerMap[questionId];

      return {
        questionNumber: index + 1,
        question: question.question,
        options: question.options,
        correctAnswer: question.correctAnswer,
        correctAnswerText: question.options[question.correctAnswer],
        selectedAnswer: answer?.selectedAnswer,
        selectedAnswerText: answer ? question.options[answer.selectedAnswer] : null,
        isCorrect: answer?.isCorrect || false,
        explanation: question.explanation,
        difficulty: question.difficulty,
        tags: question.tags
      };
    });

    // Calculate statistics
    const correctCount = questionResults.filter(q => q.isCorrect).length;
    const incorrectCount = questionResults.filter(q => !q.isCorrect && q.selectedAnswer !== undefined).length;
    const unansweredCount = questionResults.filter(q => q.selectedAnswer === undefined).length;

    return {
      assessment: {
        id: assessment.id,
        categoryName: assessment.category.name,
        score: assessment.score,
        startedAt: assessment.startedAt,
        completedAt: assessment.completedAt,
        timeSpent: Math.round((assessment.completedAt - assessment.startedAt) / 1000 / 60)
      },
      statistics: {
        totalQuestions: questionResults.length,
        correctAnswers: correctCount,
        incorrectAnswers: incorrectCount,
        unansweredQuestions: unansweredCount,
        scorePercentage: assessment.score
      },
      questions: questionResults
    };

  } catch (error) {
    console.error('Error getting assessment results:', error);
    throw error;
  }
}

/**
 * Get user's assessment history
 */
async function getUserAssessments(userId, limit = 10, offset = 0) {
  try {
    const assessments = await prisma.assessment.findMany({
      where: { userId: userId },
      include: {
        category: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { startedAt: 'desc' },
      take: limit,
      skip: offset
    });

    const total = await prisma.assessment.count({
      where: { userId: userId }
    });

    const formattedAssessments = assessments.map(assessment => ({
      id: assessment.id,
      categoryId: assessment.category.id,
      categoryName: assessment.category.name,
      status: assessment.status,
      score: assessment.score,
      startedAt: assessment.startedAt,
      completedAt: assessment.completedAt,
      expiresAt: assessment.expiresAt
    }));

    return {
      assessments: formattedAssessments,
      pagination: {
        total: total,
        limit: limit,
        offset: offset,
        hasMore: offset + limit < total
      }
    };

  } catch (error) {
    console.error('Error getting user assessments:', error);
    throw error;
  }
}

module.exports = {
  startAssessment,
  getAssessmentQuestions,
  submitAnswer,
  submitAssessment,
  getAssessmentResults,
  getUserAssessments,
  ASSESSMENT_TIME_LIMIT,
  QUESTIONS_PER_ASSESSMENT
};