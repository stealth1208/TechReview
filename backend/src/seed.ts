import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const sampleCategories = [
  {
    name: 'React.js',
    description: 'Component-based JavaScript library for building user interfaces',
    difficulty: 'INTERMEDIATE' as const,
    iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg'
  },
  {
    name: 'Node.js',
    description: 'JavaScript runtime built on Chrome\'s V8 JavaScript engine',
    difficulty: 'INTERMEDIATE' as const,
    iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg'
  },
  {
    name: 'Frontend',
    description: 'HTML, CSS, JavaScript, and modern frontend development practices',
    difficulty: 'BEGINNER' as const,
    iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg'
  },
  {
    name: 'Backend',
    description: 'Server-side development, APIs, databases, and system architecture',
    difficulty: 'ADVANCED' as const,
    iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg'
  }
];

const sampleQuestions = {
  'React.js': [
    {
      questionText: 'What is the primary purpose of React hooks?',
      options: [
        'To replace class components entirely',
        'To allow functional components to use state and lifecycle features',
        'To improve performance of React applications',
        'To handle routing in React applications'
      ],
      correctAnswerIndex: 1,
      explanation: 'React hooks allow functional components to use state and other React features that were previously only available in class components. They provide a more direct API to React concepts and enable better code reuse.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://reactjs.org/docs/hooks-intro.html'
    },
    {
      questionText: 'Which hook would you use to perform side effects in a functional component?',
      options: [
        'useState',
        'useContext',
        'useEffect',
        'useReducer'
      ],
      correctAnswerIndex: 2,
      explanation: 'useEffect is the hook used for performing side effects in functional components. It serves the same purpose as componentDidMount, componentDidUpdate, and componentWillUnmount combined in class components.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://reactjs.org/docs/hooks-effect.html'
    },
    {
      questionText: 'What is the purpose of React.memo()?',
      options: [
        'To memoize expensive calculations',
        'To prevent unnecessary re-renders of functional components',
        'To store component state between renders',
        'To create higher-order components'
      ],
      correctAnswerIndex: 1,
      explanation: 'React.memo() is a higher-order component that memoizes the rendered output of a functional component. It only re-renders if its props have changed, helping to optimize performance by preventing unnecessary re-renders.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://reactjs.org/docs/react-api.html#reactmemo'
    },
    {
      questionText: 'In React, what is the difference between controlled and uncontrolled components?',
      options: [
        'Controlled components use state, uncontrolled use refs',
        'Controlled components are class-based, uncontrolled are functional',
        'Controlled components handle their own state, uncontrolled rely on parent',
        'There is no difference, they are the same concept'
      ],
      correctAnswerIndex: 0,
      explanation: 'Controlled components use React state to manage form data, where the component\'s state is the "single source of truth". Uncontrolled components store their data in the DOM itself and use refs to access the current value.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://reactjs.org/docs/forms.html#controlled-components'
    },
    {
      questionText: 'What is the Virtual DOM in React?',
      options: [
        'A copy of the browser\'s DOM stored in memory',
        'A JavaScript representation of the real DOM kept in memory',
        'A faster version of the browser DOM',
        'A tool for debugging React applications'
      ],
      correctAnswerIndex: 1,
      explanation: 'The Virtual DOM is a JavaScript representation of the real DOM kept in memory. React uses it to calculate the most efficient way to update the browser\'s DOM by comparing the new virtual DOM tree with the previous one.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://reactjs.org/docs/faq-internals.html'
    }
  ],
  'Node.js': [
    {
      questionText: 'What is the event loop in Node.js?',
      options: [
        'A loop that handles HTTP requests',
        'A mechanism that handles asynchronous operations',
        'A function that processes database queries',
        'A tool for debugging Node.js applications'
      ],
      correctAnswerIndex: 1,
      explanation: 'The event loop is a mechanism that allows Node.js to perform non-blocking I/O operations by offloading operations to the system kernel whenever possible, even though JavaScript is single-threaded.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/'
    },
    {
      questionText: 'Which module is used to create HTTP servers in Node.js?',
      options: [
        'fs',
        'http',
        'url',
        'path'
      ],
      correctAnswerIndex: 1,
      explanation: 'The http module in Node.js is used to create HTTP servers and clients. It provides functionality to create web servers that can handle HTTP requests and responses.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://nodejs.org/api/http.html'
    },
    {
      questionText: 'What is the purpose of package.json in a Node.js project?',
      options: [
        'To store application configuration',
        'To define project metadata and dependencies',
        'To contain the main application code',
        'To configure the Node.js runtime'
      ],
      correctAnswerIndex: 1,
      explanation: 'package.json is a file that contains metadata about the project including name, version, description, dependencies, scripts, and other configuration information needed for the Node.js package manager (npm).',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://docs.npmjs.com/files/package.json'
    },
    {
      questionText: 'What is middleware in Express.js?',
      options: [
        'Functions that execute between request and response',
        'Database connection handlers',
        'Error handling mechanisms',
        'Route definition helpers'
      ],
      correctAnswerIndex: 0,
      explanation: 'Middleware functions in Express.js are functions that execute during the request-response cycle. They have access to the request object, response object, and the next middleware function in the application\'s request-response cycle.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://expressjs.com/en/guide/using-middleware.html'
    },
    {
      questionText: 'Which method is used to read files asynchronously in Node.js?',
      options: [
        'fs.readFileSync()',
        'fs.readFile()',
        'fs.readAsync()',
        'fs.openFile()'
      ],
      correctAnswerIndex: 1,
      explanation: 'fs.readFile() is the asynchronous method to read files in Node.js. It takes a callback function that is called when the file reading operation is complete, allowing other operations to continue while the file is being read.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://nodejs.org/api/fs.html#fs_fs_readfile_path_options_callback'
    }
  ],
  'Frontend': [
    {
      questionText: 'What does CSS specificity determine?',
      options: [
        'How fast CSS loads',
        'Which CSS rule gets applied when multiple rules target the same element',
        'How many CSS files can be loaded',
        'The order in which CSS files are processed'
      ],
      correctAnswerIndex: 1,
      explanation: 'CSS specificity determines which CSS rule gets applied when multiple rules target the same element. It\'s calculated based on the types of selectors used: inline styles, IDs, classes, and elements have different specificity weights.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Specificity'
    },
    {
      questionText: 'What is the purpose of semantic HTML?',
      options: [
        'To make HTML load faster',
        'To provide meaning and structure to web content',
        'To reduce the file size of HTML documents',
        'To make HTML compatible with older browsers'
      ],
      correctAnswerIndex: 1,
      explanation: 'Semantic HTML uses HTML elements according to their intended meaning, providing structure and meaning to web content. This helps with accessibility, SEO, and code maintainability by clearly defining the purpose of different parts of the document.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Glossary/Semantics#semantics_in_html'
    },
    {
      questionText: 'Which JavaScript method is used to add an event listener to an element?',
      options: [
        'element.onClick()',
        'element.addEventListener()',
        'element.attachEvent()',
        'element.bindEvent()'
      ],
      correctAnswerIndex: 1,
      explanation: 'The addEventListener() method is the standard way to add event listeners to DOM elements in JavaScript. It allows multiple listeners for the same event and provides more control over event handling.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'
    },
    {
      questionText: 'What is the box model in CSS?',
      options: [
        'A way to create responsive layouts',
        'The rectangular space around an element including content, padding, border, and margin',
        'A method for organizing CSS files',
        'A technique for creating animations'
      ],
      correctAnswerIndex: 1,
      explanation: 'The CSS box model describes the rectangular boxes generated for elements in the document tree. It consists of content, padding, border, and margin areas, which determine how much space an element takes up on the page.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Box_Model/Introduction_to_the_CSS_box_model'
    },
    {
      questionText: 'What is the difference between var, let, and const in JavaScript?',
      options: [
        'They are all the same, just different syntax',
        'var is function-scoped, let and const are block-scoped',
        'var is for numbers, let for strings, const for objects',
        'There is no difference in modern JavaScript'
      ],
      correctAnswerIndex: 1,
      explanation: 'var is function-scoped and can be redeclared, let is block-scoped and can be reassigned but not redeclared, and const is block-scoped and cannot be reassigned or redeclared. let and const also have temporal dead zones.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let'
    }
  ],
  'Backend': [
    {
      questionText: 'What is the difference between SQL and NoSQL databases?',
      options: [
        'SQL is faster than NoSQL',
        'SQL uses structured schema, NoSQL is more flexible',
        'NoSQL is newer than SQL',
        'SQL is only for web applications'
      ],
      correctAnswerIndex: 1,
      explanation: 'SQL databases use a structured schema with predefined tables and relationships, while NoSQL databases are more flexible and can store data in various formats like documents, key-value pairs, or graphs without a fixed schema.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://www.mongodb.com/nosql-explained/nosql-vs-sql'
    },
    {
      questionText: 'What is an API (Application Programming Interface)?',
      options: [
        'A type of database',
        'A set of protocols and tools for building software applications',
        'A web server configuration',
        'A programming language'
      ],
      correctAnswerIndex: 1,
      explanation: 'An API is a set of protocols, routines, and tools for building software applications. It specifies how software components should interact and enables different applications to communicate with each other.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Glossary/API'
    },
    {
      questionText: 'What is the purpose of HTTP status codes?',
      options: [
        'To encrypt HTTP traffic',
        'To indicate the result of HTTP requests',
        'To compress HTTP responses',
        'To route HTTP requests'
      ],
      correctAnswerIndex: 1,
      explanation: 'HTTP status codes are three-digit numbers returned by servers to indicate the result of HTTP requests. They inform clients whether requests were successful, encountered errors, or require additional action.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status'
    },
    {
      questionText: 'What is the difference between authentication and authorization?',
      options: [
        'They are the same thing',
        'Authentication verifies identity, authorization determines permissions',
        'Authorization verifies identity, authentication determines permissions',
        'Authentication is for APIs, authorization is for websites'
      ],
      correctAnswerIndex: 1,
      explanation: 'Authentication is the process of verifying who a user is (identity verification), while authorization is the process of determining what authenticated users are allowed to do (permission verification).',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://auth0.com/docs/get-started/identity-fundamentals/authentication-and-authorization'
    },
    {
      questionText: 'What is a RESTful API?',
      options: [
        'An API that uses XML for data exchange',
        'An API that follows REST architectural principles',
        'An API that only works with databases',
        'An API that requires authentication'
      ],
      correctAnswerIndex: 1,
      explanation: 'A RESTful API is an API that follows REST (Representational State Transfer) architectural principles, including stateless communication, uniform interface, and the use of standard HTTP methods (GET, POST, PUT, DELETE).',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://restfulapi.net/'
    }
  ]
};

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');

    // Create categories
    console.log('📁 Creating categories...');
    const createdCategories: { [key: string]: string } = {};

    for (const categoryData of sampleCategories) {
      const category = await prisma.category.upsert({
        where: { name: categoryData.name },
        update: categoryData,
        create: categoryData
      });
      createdCategories[categoryData.name] = category.id;
      console.log(`  ✅ Created category: ${categoryData.name}`);
    }

    // Create questions for each category
    console.log('❓ Creating questions...');
    let totalQuestions = 0;

    for (const [categoryName, questions] of Object.entries(sampleQuestions)) {
      const categoryId = createdCategories[categoryName];

      for (const questionData of questions) {
        await prisma.question.upsert({
          where: {
            // Create a unique identifier based on question text and category
            id: `seed-${categoryName.toLowerCase().replace('.', '')}-${questions.indexOf(questionData)}`
          },
          update: {
            ...questionData,
            categoryId,
            options: JSON.stringify(questionData.options),
            createdBy: 'MANUAL'
          },
          create: {
            id: `seed-${categoryName.toLowerCase().replace('.', '')}-${questions.indexOf(questionData)}`,
            ...questionData,
            categoryId,
            options: JSON.stringify(questionData.options),
            createdBy: 'MANUAL'
          }
        });
        totalQuestions++;
      }

      // Update category question count
      await prisma.category.update({
        where: { id: categoryId },
        data: {
          questionCount: questions.length
        }
      });

      console.log(`  ✅ Created ${questions.length} questions for ${categoryName}`);
    }

    console.log(`🎉 Database seeding completed!`);
    console.log(`📊 Summary:`);
    console.log(`   - Categories: ${sampleCategories.length}`);
    console.log(`   - Questions: ${totalQuestions}`);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seeder if this file is executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('✅ Seeding completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seeding failed:', error);
      process.exit(1);
    });
}

export { seedDatabase };