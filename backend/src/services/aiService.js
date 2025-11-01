const OpenAI = require('openai');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'your-openai-api-key-here'
});

// Question generation prompts by category
const QUESTION_PROMPTS = {
  'React.js': {
    system: 'You are an expert React.js developer creating technical assessment questions.',
    template: `Generate a technical React.js question with the following specifications:
- Difficulty: {difficulty} (beginner/intermediate/advanced)
- Topic focus: {topic}
- Question should test practical knowledge
- Include 4 multiple choice options (A, B, C, D)
- Provide detailed explanation for the correct answer
- Question should be realistic and commonly encountered in development

Return ONLY valid JSON in this exact format:
{
  "question": "Question text here",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctAnswer": 0,
  "explanation": "Detailed explanation of why this answer is correct",
  "difficulty": "{difficulty}",
  "tags": ["react", "specific-topic"]
}`
  },
  'Node.js': {
    system: 'You are an expert Node.js developer creating technical assessment questions.',
    template: `Generate a technical Node.js question with the following specifications:
- Difficulty: {difficulty} (beginner/intermediate/advanced)
- Topic focus: {topic}
- Question should test practical knowledge
- Include 4 multiple choice options (A, B, C, D)
- Provide detailed explanation for the correct answer
- Question should be realistic and commonly encountered in development

Return ONLY valid JSON in this exact format:
{
  "question": "Question text here",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctAnswer": 0,
  "explanation": "Detailed explanation of why this answer is correct",
  "difficulty": "{difficulty}",
  "tags": ["nodejs", "specific-topic"]
}`
  },
  'Frontend': {
    system: 'You are an expert frontend developer creating technical assessment questions.',
    template: `Generate a technical frontend development question with the following specifications:
- Difficulty: {difficulty} (beginner/intermediate/advanced)
- Topic focus: {topic}
- Question should test practical knowledge (HTML, CSS, JavaScript, accessibility, performance)
- Include 4 multiple choice options (A, B, C, D)
- Provide detailed explanation for the correct answer
- Question should be realistic and commonly encountered in development

Return ONLY valid JSON in this exact format:
{
  "question": "Question text here",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctAnswer": 0,
  "explanation": "Detailed explanation of why this answer is correct",
  "difficulty": "{difficulty}",
  "tags": ["frontend", "specific-topic"]
}`
  },
  'Backend': {
    system: 'You are an expert backend developer creating technical assessment questions.',
    template: `Generate a technical backend development question with the following specifications:
- Difficulty: {difficulty} (beginner/intermediate/advanced)
- Topic focus: {topic}
- Question should test practical knowledge (APIs, databases, security, architecture)
- Include 4 multiple choice options (A, B, C, D)
- Provide detailed explanation for the correct answer
- Question should be realistic and commonly encountered in development

Return ONLY valid JSON in this exact format:
{
  "question": "Question text here",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctAnswer": 0,
  "explanation": "Detailed explanation of why this answer is correct",
  "difficulty": "{difficulty}",
  "tags": ["backend", "specific-topic"]
}`
  }
};

// Topic pools for each category
const TOPIC_POOLS = {
  'React.js': [
    'hooks', 'state management', 'component lifecycle', 'props and state',
    'context API', 'performance optimization', 'testing', 'routing',
    'form handling', 'error boundaries', 'memoization', 'custom hooks'
  ],
  'Node.js': [
    'express.js', 'middleware', 'async/await', 'streams', 'file system',
    'HTTP modules', 'authentication', 'database integration', 'error handling',
    'security', 'performance', 'testing', 'clustering', 'event loop'
  ],
  'Frontend': [
    'CSS flexbox', 'CSS grid', 'responsive design', 'accessibility',
    'performance optimization', 'browser APIs', 'DOM manipulation',
    'event handling', 'local storage', 'web components', 'progressive enhancement'
  ],
  'Backend': [
    'REST APIs', 'authentication', 'database design', 'caching',
    'microservices', 'security', 'logging', 'monitoring',
    'scalability', 'load balancing', 'data validation', 'error handling'
  ]
};

// Difficulty distributions
const DIFFICULTY_DISTRIBUTION = {
  beginner: 0.4,
  intermediate: 0.4,
  advanced: 0.2
};

/**
 * Generate a single question using OpenAI
 */
async function generateSingleQuestion(categoryName, difficulty = null, topic = null) {
  try {
    // Select random difficulty if not specified
    if (!difficulty) {
      const rand = Math.random();
      if (rand < DIFFICULTY_DISTRIBUTION.beginner) {
        difficulty = 'beginner';
      } else if (rand < DIFFICULTY_DISTRIBUTION.beginner + DIFFICULTY_DISTRIBUTION.intermediate) {
        difficulty = 'intermediate';
      } else {
        difficulty = 'advanced';
      }
    }

    // Select random topic if not specified
    if (!topic) {
      const topics = TOPIC_POOLS[categoryName] || [];
      topic = topics[Math.floor(Math.random() * topics.length)] || 'general';
    }

    const prompt = QUESTION_PROMPTS[categoryName];
    if (!prompt) {
      throw new Error(`No prompt template found for category: ${categoryName}`);
    }

    // Fill template with variables
    const userPrompt = prompt.template
      .replace(/{difficulty}/g, difficulty)
      .replace(/{topic}/g, topic);

    console.log(`Generating ${difficulty} ${categoryName} question about ${topic}...`);

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: prompt.system },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    const responseContent = completion.choices[0].message.content.trim();

    // Parse JSON response
    let questionData;
    try {
      questionData = JSON.parse(responseContent);
    } catch (parseError) {
      console.error('Failed to parse OpenAI response as JSON:', responseContent);
      throw new Error('Invalid JSON response from OpenAI');
    }

    // Validate question structure
    const validation = validateQuestionData(questionData);
    if (!validation.isValid) {
      throw new Error(`Invalid question structure: ${validation.errors.join(', ')}`);
    }

    return {
      ...questionData,
      category: categoryName,
      generatedAt: new Date().toISOString(),
      source: 'ai-generated'
    };

  } catch (error) {
    console.error('Error generating question:', error);
    throw error;
  }
}

/**
 * Generate multiple questions for a category
 */
async function generateQuestions(categoryName, count = 5, options = {}) {
  const { difficulties = null, topics = null } = options;
  const questions = [];
  const errors = [];

  console.log(`Generating ${count} questions for ${categoryName}...`);

  for (let i = 0; i < count; i++) {
    try {
      const difficulty = difficulties ? difficulties[i % difficulties.length] : null;
      const topic = topics ? topics[i % topics.length] : null;

      const question = await generateSingleQuestion(categoryName, difficulty, topic);
      questions.push(question);

      // Add delay to avoid rate limiting
      if (i < count - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } catch (error) {
      console.error(`Failed to generate question ${i + 1}:`, error.message);
      errors.push({
        index: i + 1,
        error: error.message
      });
    }
  }

  return {
    questions,
    errors,
    successCount: questions.length,
    errorCount: errors.length
  };
}

/**
 * Validate question data structure
 */
function validateQuestionData(questionData) {
  const errors = [];

  if (!questionData.question || typeof questionData.question !== 'string') {
    errors.push('Missing or invalid question text');
  }

  if (!Array.isArray(questionData.options) || questionData.options.length !== 4) {
    errors.push('Options must be an array of exactly 4 strings');
  }

  if (typeof questionData.correctAnswer !== 'number' ||
    questionData.correctAnswer < 0 ||
    questionData.correctAnswer > 3) {
    errors.push('correctAnswer must be a number between 0 and 3');
  }

  if (!questionData.explanation || typeof questionData.explanation !== 'string') {
    errors.push('Missing or invalid explanation');
  }

  if (!questionData.difficulty || !['beginner', 'intermediate', 'advanced'].includes(questionData.difficulty)) {
    errors.push('Difficulty must be beginner, intermediate, or advanced');
  }

  if (!Array.isArray(questionData.tags) || questionData.tags.length === 0) {
    errors.push('Tags must be a non-empty array');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Generate fallback question when AI generation fails
 */
function generateFallbackQuestion(categoryName, difficulty = 'intermediate') {
  const fallbackQuestions = {
    'React.js': {
      question: 'What is the primary purpose of React hooks?',
      options: [
        'To replace class components entirely',
        'To allow state and lifecycle features in functional components',
        'To improve performance of React applications',
        'To handle routing in React applications'
      ],
      correctAnswer: 1,
      explanation: 'React hooks allow functional components to use state and other React features that were previously only available in class components.',
      difficulty: 'intermediate',
      tags: ['react', 'hooks']
    },
    'Node.js': {
      question: 'Which of the following is the correct way to handle asynchronous operations in Node.js?',
      options: [
        'Using synchronous blocking operations',
        'Using callbacks, Promises, or async/await',
        'Using only setTimeout functions',
        'Using global variables'
      ],
      correctAnswer: 1,
      explanation: 'Node.js handles asynchronous operations using callbacks, Promises, or async/await patterns to maintain non-blocking behavior.',
      difficulty: 'intermediate',
      tags: ['nodejs', 'async']
    },
    'Frontend': {
      question: 'What is the purpose of the CSS box-sizing property?',
      options: [
        'To set the size of text content',
        'To control how the total width and height of elements are calculated',
        'To create responsive layouts',
        'To add borders to elements'
      ],
      correctAnswer: 1,
      explanation: 'The box-sizing property determines whether padding and borders are included in the total width and height calculation of an element.',
      difficulty: 'intermediate',
      tags: ['css', 'box-model']
    },
    'Backend': {
      question: 'What is the main advantage of using database indexing?',
      options: [
        'To increase storage capacity',
        'To improve query performance',
        'To reduce database security risks',
        'To enable automatic backups'
      ],
      correctAnswer: 1,
      explanation: 'Database indexing creates data structures that improve the speed of data retrieval operations on database tables.',
      difficulty: 'intermediate',
      tags: ['database', 'performance']
    }
  };

  const fallback = fallbackQuestions[categoryName];
  if (!fallback) {
    throw new Error(`No fallback question available for category: ${categoryName}`);
  }

  return {
    ...fallback,
    category: categoryName,
    generatedAt: new Date().toISOString(),
    source: 'fallback'
  };
}

/**
 * Test OpenAI connection
 */
async function testConnection() {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'user', content: 'Respond with "OK" if you can receive this message.' }
      ],
      max_tokens: 10
    });

    return {
      success: true,
      response: completion.choices[0].message.content.trim()
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = {
  generateSingleQuestion,
  generateQuestions,
  validateQuestionData,
  generateFallbackQuestion,
  testConnection,
  TOPIC_POOLS,
  DIFFICULTY_DISTRIBUTION
};