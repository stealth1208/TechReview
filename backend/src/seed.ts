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
    },
    {
      questionText: 'What are React Hooks?',
      options: [
        'Functions that let you use React features without classes',
        'Event handlers in React',
        'Component lifecycle methods',
        'CSS styling tools for React'
      ],
      correctAnswerIndex: 0,
      explanation: 'React Hooks are functions that let you use state and other React features in function components without writing classes. Common hooks include useState, useEffect, useContext, and useRef.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://reactjs.org/docs/hooks-intro.html'
    },
    {
      questionText: 'What is the Context API in React?',
      options: [
        'A way to pass data through the component tree without props drilling',
        'A state management library like Redux',
        'A routing solution for React apps',
        'A testing framework for React'
      ],
      correctAnswerIndex: 0,
      explanation: 'The Context API provides a way to pass data through the component tree without having to pass props down manually at every level. It\'s useful for sharing global data like themes, user information, or language preferences.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://reactjs.org/docs/context.html'
    },
    {
      questionText: 'What is prop drilling in React?',
      options: [
        'Passing props through multiple levels of components',
        'Validating prop types',
        'A performance optimization technique',
        'A way to drill into component structure'
      ],
      correctAnswerIndex: 0,
      explanation: 'Prop drilling refers to the process of passing props through multiple levels of components to reach a deeply nested child. This can make code harder to maintain, which is why solutions like Context API or state management libraries are often used.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://kentcdodds.com/blog/prop-drilling'
    },
    {
      questionText: 'What is the useCallback hook used for?',
      options: [
        'To memoize callback functions',
        'To make API calls',
        'To manage side effects',
        'To create custom hooks'
      ],
      correctAnswerIndex: 0,
      explanation: 'useCallback returns a memoized version of a callback function that only changes if one of its dependencies has changed. This is useful for optimizing child components that rely on reference equality to prevent unnecessary re-renders.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://reactjs.org/docs/hooks-reference.html#usecallback'
    },
    {
      questionText: 'What is the useMemo hook used for?',
      options: [
        'To memoize expensive computations',
        'To fetch data from APIs',
        'To manage form inputs',
        'To handle routing'
      ],
      correctAnswerIndex: 0,
      explanation: 'useMemo returns a memoized value that is only recalculated when dependencies change. It\'s useful for optimizing performance by avoiding expensive calculations on every render.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://reactjs.org/docs/hooks-reference.html#usememo'
    },
    {
      questionText: 'What is JSX in React?',
      options: [
        'A syntax extension that looks like HTML',
        'A JavaScript framework',
        'A CSS preprocessor',
        'A testing library'
      ],
      correctAnswerIndex: 0,
      explanation: 'JSX is a syntax extension for JavaScript that looks similar to HTML. It allows you to write markup inside JavaScript code, which is then transformed into React.createElement() calls by a compiler like Babel.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://reactjs.org/docs/introducing-jsx.html'
    },
    {
      questionText: 'What is React.Fragment used for?',
      options: [
        'To group multiple elements without adding extra DOM nodes',
        'To split components into smaller pieces',
        'To handle errors in components',
        'To create animations'
      ],
      correctAnswerIndex: 0,
      explanation: 'React.Fragment lets you group a list of children without adding extra nodes to the DOM. You can use <></> as shorthand syntax for <React.Fragment>, which is useful for returning multiple elements from a component.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://reactjs.org/docs/fragments.html'
    },
    {
      questionText: 'What are React keys used for?',
      options: [
        'To help React identify which items have changed in lists',
        'To encrypt sensitive data',
        'To validate form inputs',
        'To style components'
      ],
      correctAnswerIndex: 0,
      explanation: 'Keys help React identify which items in a list have changed, been added, or removed. They should be stable, unique identifiers for each element, helping React optimize rendering performance when lists change.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://reactjs.org/docs/lists-and-keys.html'
    },
    {
      questionText: 'What is the useReducer hook?',
      options: [
        'An alternative to useState for complex state logic',
        'A hook for reducing bundle size',
        'A hook for making API calls',
        'A hook for styling components'
      ],
      correctAnswerIndex: 0,
      explanation: 'useReducer is an alternative to useState that is better suited for complex state logic involving multiple sub-values or when the next state depends on the previous one. It accepts a reducer function and returns the current state paired with a dispatch method.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://reactjs.org/docs/hooks-reference.html#usereducer'
    },
    {
      questionText: 'What is React Strict Mode?',
      options: [
        'A tool for highlighting potential problems in an application',
        'A production optimization mode',
        'A security feature',
        'A testing framework'
      ],
      correctAnswerIndex: 0,
      explanation: 'StrictMode is a tool for highlighting potential problems in an application. It activates additional checks and warnings for its descendants in development mode, helping identify unsafe lifecycles, legacy API usage, and other issues.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://reactjs.org/docs/strict-mode.html'
    },
    {
      questionText: 'What are React portals?',
      options: [
        'A way to render children into a DOM node outside the parent hierarchy',
        'A routing solution for React applications',
        'A state management tool',
        'A testing utility'
      ],
      correctAnswerIndex: 0,
      explanation: 'Portals provide a first-class way to render children into a DOM node that exists outside the DOM hierarchy of the parent component. They\'re commonly used for modals, tooltips, and dropdown menus that need to break out of their container.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://reactjs.org/docs/portals.html'
    },
    {
      questionText: 'What is the useRef hook used for?',
      options: [
        'To persist values between renders without causing re-renders',
        'To fetch data from APIs',
        'To manage component state',
        'To handle routing'
      ],
      correctAnswerIndex: 0,
      explanation: 'useRef returns a mutable ref object whose .current property can persist values between renders without triggering re-renders. It\'s commonly used to access DOM elements directly or to store mutable values that don\'t trigger renders when changed.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://reactjs.org/docs/hooks-reference.html#useref'
    },
    {
      questionText: 'What is lifting state up in React?',
      options: [
        'Moving state to a common ancestor component',
        'Optimizing component performance',
        'Creating higher-order components',
        'Using global state management'
      ],
      correctAnswerIndex: 0,
      explanation: 'Lifting state up is the process of moving state to the closest common ancestor of components that need to share it. This allows sibling components to share and synchronize state through their parent.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://reactjs.org/docs/lifting-state-up.html'
    },
    {
      questionText: 'What is the purpose of the useLayoutEffect hook?',
      options: [
        'To perform DOM mutations synchronously after render',
        'To optimize layout calculations',
        'To handle CSS styling',
        'To manage responsive layouts'
      ],
      correctAnswerIndex: 0,
      explanation: 'useLayoutEffect is similar to useEffect but fires synchronously after all DOM mutations and before the browser paints. It\'s useful for reading layout from the DOM and synchronously re-rendering, though useEffect should be preferred when possible.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://reactjs.org/docs/hooks-reference.html#uselayouteffect'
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
    },
    {
      questionText: 'What is npm?',
      options: [
        'Node Package Manager',
        'New Programming Module',
        'Network Protocol Manager',
        'Node Process Monitor'
      ],
      correctAnswerIndex: 0,
      explanation: 'npm stands for Node Package Manager. It\'s the default package manager for Node.js that allows you to install, share, and manage dependencies in your Node.js projects.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://docs.npmjs.com/about-npm'
    },
    {
      questionText: 'What is the purpose of process.env in Node.js?',
      options: [
        'To access environment variables',
        'To manage processes',
        'To handle errors',
        'To create child processes'
      ],
      correctAnswerIndex: 0,
      explanation: 'process.env is an object in Node.js that contains the user environment variables. It\'s commonly used to store configuration values like database URLs, API keys, and other sensitive information.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://nodejs.org/api/process.html#process_process_env'
    },
    {
      questionText: 'What is a callback function in Node.js?',
      options: [
        'A function passed as an argument to be executed later',
        'A function that returns a value',
        'A function that loops through data',
        'A function that validates input'
      ],
      correctAnswerIndex: 0,
      explanation: 'A callback function is a function passed as an argument to another function that is invoked after an operation completes. This is fundamental to Node.js\'s asynchronous programming model.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://nodejs.org/en/knowledge/getting-started/control-flow/what-are-callbacks/'
    },
    {
      questionText: 'What is the purpose of the Buffer class in Node.js?',
      options: [
        'To handle binary data',
        'To buffer network requests',
        'To cache data',
        'To format strings'
      ],
      correctAnswerIndex: 0,
      explanation: 'The Buffer class in Node.js is used to handle binary data directly. It\'s particularly useful when working with TCP streams, file system operations, and other I/O operations that deal with binary data.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://nodejs.org/api/buffer.html'
    },
    {
      questionText: 'What is the difference between require() and import in Node.js?',
      options: [
        'require() is CommonJS, import is ES6 modules',
        'require() is for packages, import is for files',
        'require() is synchronous, import is asynchronous',
        'They are exactly the same'
      ],
      correctAnswerIndex: 0,
      explanation: 'require() is the CommonJS module system used traditionally in Node.js, while import is part of ES6 module syntax. Modern Node.js supports both, but they have different behaviors and syntax.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://nodejs.org/api/esm.html'
    },
    {
      questionText: 'What is a stream in Node.js?',
      options: [
        'Objects that let you read or write data continuously',
        'A database connection',
        'A network protocol',
        'A file format'
      ],
      correctAnswerIndex: 0,
      explanation: 'Streams are objects in Node.js that let you read data from a source or write data to a destination continuously. They are useful for handling large amounts of data efficiently without loading everything into memory.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://nodejs.org/api/stream.html'
    },
    {
      questionText: 'What is the purpose of the cluster module in Node.js?',
      options: [
        'To create child processes to handle load',
        'To manage database clusters',
        'To group related modules',
        'To organize code'
      ],
      correctAnswerIndex: 0,
      explanation: 'The cluster module allows you to create child processes that share the same server port, enabling Node.js applications to take advantage of multi-core systems and improve performance.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://nodejs.org/api/cluster.html'
    },
    {
      questionText: 'What is Promise in Node.js?',
      options: [
        'An object representing eventual completion of an async operation',
        'A guarantee of data validity',
        'A type of callback',
        'A synchronous operation'
      ],
      correctAnswerIndex: 0,
      explanation: 'A Promise is an object representing the eventual completion or failure of an asynchronous operation. It provides a cleaner alternative to callbacks for handling asynchronous code.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise'
    },
    {
      questionText: 'What is async/await in Node.js?',
      options: [
        'Syntactic sugar for working with Promises',
        'A new threading model',
        'A database query method',
        'A file operation function'
      ],
      correctAnswerIndex: 0,
      explanation: 'async/await is syntactic sugar built on top of Promises that makes asynchronous code look and behave more like synchronous code, making it easier to read and maintain.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function'
    },
    {
      questionText: 'What is the purpose of the path module in Node.js?',
      options: [
        'To work with file and directory paths',
        'To define routing paths',
        'To manage network paths',
        'To create URL paths'
      ],
      correctAnswerIndex: 0,
      explanation: 'The path module provides utilities for working with file and directory paths in a cross-platform way, handling differences between operating systems like Windows and Unix.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://nodejs.org/api/path.html'
    },
    {
      questionText: 'What is the EventEmitter class in Node.js?',
      options: [
        'A class for handling and emitting custom events',
        'A class for DOM events',
        'A class for network events',
        'A class for error handling'
      ],
      correctAnswerIndex: 0,
      explanation: 'EventEmitter is a class that facilitates communication between objects in Node.js. It\'s used to create, handle, and emit custom events, forming the core of Node.js\'s event-driven architecture.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://nodejs.org/api/events.html#events_class_eventemitter'
    },
    {
      questionText: 'What is the difference between setImmediate() and process.nextTick()?',
      options: [
        'process.nextTick() executes before I/O, setImmediate() after',
        'They are the same',
        'setImmediate() is faster',
        'process.nextTick() is deprecated'
      ],
      correctAnswerIndex: 0,
      explanation: 'process.nextTick() executes callbacks before the event loop continues, while setImmediate() executes callbacks in the next iteration of the event loop. process.nextTick() has higher priority.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/'
    },
    {
      questionText: 'What is REPL in Node.js?',
      options: [
        'Read-Eval-Print-Loop interactive shell',
        'Remote Execution Programming Language',
        'Reusable Expression Parser Library',
        'Runtime Error Parsing Logic'
      ],
      correctAnswerIndex: 0,
      explanation: 'REPL stands for Read-Eval-Print-Loop. It\'s an interactive shell that processes Node.js expressions, useful for testing and debugging code quickly.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://nodejs.org/api/repl.html'
    },
    {
      questionText: 'What is the purpose of the crypto module in Node.js?',
      options: [
        'To provide cryptographic functionality',
        'To handle cryptocurrency',
        'To encrypt files',
        'To manage passwords'
      ],
      correctAnswerIndex: 0,
      explanation: 'The crypto module provides cryptographic functionality including hashing, HMAC, cipher, decipher, sign, and verify functions. It\'s essential for security-related operations.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://nodejs.org/api/crypto.html'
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
      questionText: 'What is Flexbox in CSS used for?',
      options: [
        'Creating animations',
        'Building flexible and responsive layouts',
        'Styling text',
        'Managing colors'
      ],
      correctAnswerIndex: 1,
      explanation: 'Flexbox is a CSS layout module designed to make it easier to design flexible and responsive layout structures. It provides a more efficient way to distribute space and align items in a container.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Flexible_Box_Layout'
    },
    {
      questionText: 'What is the DOM (Document Object Model)?',
      options: [
        'A programming language',
        'A tree-like representation of a web page',
        'A web server',
        'A database'
      ],
      correctAnswerIndex: 1,
      explanation: 'The DOM is a programming interface for web documents. It represents the page as a tree-like structure where each node is an object representing a part of the document.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model'
    },
    {
      questionText: 'What does AJAX stand for?',
      options: [
        'Asynchronous JavaScript and XML',
        'Advanced Java and XML',
        'Automated JavaScript Execution',
        'Application JavaScript XML'
      ],
      correctAnswerIndex: 0,
      explanation: 'AJAX stands for Asynchronous JavaScript and XML. It\'s a technique for creating dynamic web pages by exchanging data with a server asynchronously without reloading the entire page.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/Guide/AJAX'
    },
    {
      questionText: 'What is the purpose of the viewport meta tag?',
      options: [
        'To set page title',
        'To control layout on mobile browsers',
        'To load external stylesheets',
        'To define character encoding'
      ],
      correctAnswerIndex: 1,
      explanation: 'The viewport meta tag controls the layout on mobile browsers. It tells the browser how to adjust the page\'s dimensions and scaling to suit the device.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag'
    },
    {
      questionText: 'What is event bubbling in JavaScript?',
      options: [
        'Creating multiple events at once',
        'Events propagating from child to parent elements',
        'Preventing events from firing',
        'Delaying event execution'
      ],
      correctAnswerIndex: 1,
      explanation: 'Event bubbling is when an event starts from the deepest element and then propagates up to its parents. This is the default behavior for most events in the DOM.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Events#event_bubbling_and_capture'
    },
    {
      questionText: 'What is localStorage in web browsers?',
      options: [
        'A server-side database',
        'A client-side storage mechanism',
        'A caching strategy',
        'A cookie alternative'
      ],
      correctAnswerIndex: 1,
      explanation: 'localStorage is a web storage API that allows you to store data in the browser with no expiration time. The data persists even after the browser is closed and reopened.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage'
    },
    {
      questionText: 'What is the purpose of CSS Grid?',
      options: [
        'To create animations',
        'To build two-dimensional layouts',
        'To style forms',
        'To manage responsive images'
      ],
      correctAnswerIndex: 1,
      explanation: 'CSS Grid is a two-dimensional layout system that allows you to create complex responsive layouts. Unlike Flexbox which is one-dimensional, Grid can handle both rows and columns simultaneously.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Grid_Layout'
    },
    {
      questionText: 'What are media queries in CSS?',
      options: [
        'Database queries',
        'Techniques for applying styles based on device characteristics',
        'JavaScript functions',
        'HTML attributes'
      ],
      correctAnswerIndex: 1,
      explanation: 'Media queries are a CSS technique used to apply styles based on device characteristics like screen width, height, orientation, and resolution. They are essential for creating responsive designs.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Media_Queries'
    },
    {
      questionText: 'What is the purpose of the async attribute in script tags?',
      options: [
        'To make scripts run faster',
        'To load and execute scripts asynchronously',
        'To compress script files',
        'To encrypt scripts'
      ],
      correctAnswerIndex: 1,
      explanation: 'The async attribute in script tags allows the script to be downloaded in parallel with HTML parsing and executed as soon as it\'s available, without blocking the page rendering.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script#attr-async'
    },
    {
      questionText: 'What is CORS (Cross-Origin Resource Sharing)?',
      options: [
        'A CSS framework',
        'A security mechanism that allows or restricts resources from different origins',
        'A JavaScript library',
        'A type of database'
      ],
      correctAnswerIndex: 1,
      explanation: 'CORS is a security feature implemented by browsers that controls how web pages from one domain can access resources from another domain. It helps prevent malicious access while allowing legitimate cross-origin requests.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS'
    },
    {
      questionText: 'What is the difference between == and === in JavaScript?',
      options: [
        'No difference',
        '== compares values, === compares values and types',
        '=== is faster',
        '== is for strings, === is for numbers'
      ],
      correctAnswerIndex: 1,
      explanation: '== performs type coercion before comparison, while === (strict equality) compares both value and type without coercion. It\'s generally recommended to use === for more predictable behavior.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality'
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
    },
    {
      questionText: 'What is responsive web design?',
      options: [
        'Designing websites that respond to user input',
        'Creating websites that adapt to different screen sizes',
        'Building fast-loading websites',
        'Developing interactive web applications'
      ],
      correctAnswerIndex: 1,
      explanation: 'Responsive web design is an approach to web design that makes web pages render well on a variety of devices and screen sizes. It uses flexible layouts, images, and CSS media queries.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Responsive_Design'
    },
    {
      questionText: 'What is the difference between margin and padding in CSS?',
      options: [
        'Margin is inside, padding is outside',
        'Margin is outside the border, padding is inside',
        'They are the same',
        'Margin is for text, padding is for images'
      ],
      correctAnswerIndex: 1,
      explanation: 'Margin is the space outside an element\'s border that separates it from other elements. Padding is the space inside an element\'s border between the border and the content.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Box_Model'
    },
    {
      questionText: 'What is the purpose of the z-index property in CSS?',
      options: [
        'To zoom elements',
        'To control stacking order of positioned elements',
        'To create animations',
        'To adjust element size'
      ],
      correctAnswerIndex: 1,
      explanation: 'The z-index property controls the vertical stacking order of overlapping elements. Higher z-index values appear on top of elements with lower values. It only works on positioned elements.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/z-index'
    },
    {
      questionText: 'What is the purpose of the <meta charset="UTF-8"> tag?',
      options: [
        'To set page title',
        'To specify character encoding for the HTML document',
        'To link stylesheets',
        'To enable JavaScript'
      ],
      correctAnswerIndex: 1,
      explanation: 'The charset meta tag specifies the character encoding for the HTML document. UTF-8 is the standard encoding that supports all international characters and symbols.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta'
    },
    {
      questionText: 'What is the difference between inline, block, and inline-block elements?',
      options: [
        'No difference, just styling',
        'Block takes full width, inline takes content width, inline-block is hybrid',
        'Inline is for text, block is for images',
        'They all behave the same'
      ],
      correctAnswerIndex: 1,
      explanation: 'Block elements take the full width available and start on a new line. Inline elements take only the width of their content and flow with text. Inline-block elements flow like inline but can have width and height set like block elements.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/display'
    },
    {
      questionText: 'What is a CSS selector?',
      options: [
        'A tool to select colors',
        'A pattern used to select HTML elements for styling',
        'A method to choose fonts',
        'A way to organize CSS files'
      ],
      correctAnswerIndex: 1,
      explanation: 'A CSS selector is a pattern used to select and target HTML elements for styling. Selectors can target elements by type, class, ID, attributes, and more.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Selectors'
    },
    {
      questionText: 'What is the purpose of the defer attribute in script tags?',
      options: [
        'To delay script execution',
        'To download scripts in parallel and execute after HTML parsing',
        'To compress scripts',
        'To cache scripts'
      ],
      correctAnswerIndex: 1,
      explanation: 'The defer attribute tells the browser to download the script in parallel with HTML parsing but execute it only after parsing is complete. Scripts with defer execute in order.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script#attr-defer'
    },
    {
      questionText: 'What is CSS preprocessor?',
      options: [
        'A tool that converts extended CSS syntax into regular CSS',
        'A browser plugin',
        'A JavaScript library',
        'A CSS validator'
      ],
      correctAnswerIndex: 0,
      explanation: 'A CSS preprocessor is a scripting language that extends CSS and compiles it into regular CSS. Popular preprocessors include Sass, LESS, and Stylus, which add features like variables, nesting, and mixins.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Glossary/CSS_preprocessor'
    },
    {
      questionText: 'What is the purpose of aria attributes in HTML?',
      options: [
        'To add animations',
        'To improve accessibility for assistive technologies',
        'To style elements',
        'To validate forms'
      ],
      correctAnswerIndex: 1,
      explanation: 'ARIA (Accessible Rich Internet Applications) attributes provide additional semantic information to assistive technologies like screen readers, helping make web content more accessible to people with disabilities.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA'
    },
    {
      questionText: 'What is the difference between display:none and visibility:hidden?',
      options: [
        'No difference',
        'display:none removes from layout, visibility:hidden keeps space',
        'visibility:hidden is faster',
        'display:none is for mobile'
      ],
      correctAnswerIndex: 1,
      explanation: 'display:none removes the element completely from the document flow, so it takes up no space. visibility:hidden hides the element but keeps its space in the layout.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/display'
    },
    {
      questionText: 'What is a CSS pseudo-class?',
      options: [
        'A class that doesn\'t exist',
        'A keyword that specifies element state',
        'A JavaScript class',
        'A way to fake CSS'
      ],
      correctAnswerIndex: 1,
      explanation: 'A pseudo-class is a keyword added to a selector that specifies a special state of the selected element(s). Examples include :hover, :focus, :first-child, and :nth-child.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Pseudo-classes'
    },
    {
      questionText: 'What is the purpose of the viewport in responsive design?',
      options: [
        'To view ports on a ship',
        'The visible area of a web page on a device',
        'A CSS property',
        'A JavaScript object'
      ],
      correctAnswerIndex: 1,
      explanation: 'The viewport is the user\'s visible area of a web page. It varies with device size. The viewport meta tag helps control layout on mobile browsers by setting the viewport width and initial scale.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag'
    },
    {
      questionText: 'What is CSS Grid?',
      options: [
        'A way to create grids with tables',
        'A two-dimensional layout system',
        'A JavaScript framework',
        'A design pattern'
      ],
      correctAnswerIndex: 1,
      explanation: 'CSS Grid is a powerful two-dimensional layout system that allows you to create complex responsive layouts. It can handle both rows and columns simultaneously, unlike Flexbox which is one-dimensional.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Grid_Layout'
    },
    {
      questionText: 'What is the purpose of the <canvas> element?',
      options: [
        'To display images',
        'To draw graphics via JavaScript',
        'To create forms',
        'To embed videos'
      ],
      correctAnswerIndex: 1,
      explanation: 'The <canvas> element provides a drawing surface for JavaScript to create graphics dynamically. It\'s used for games, data visualization, image manipulation, and real-time video processing.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/canvas'
    },
    {
      questionText: 'What is the fetch API in JavaScript?',
      options: [
        'A method to retrieve dog data',
        'A modern way to make HTTP requests',
        'A database query tool',
        'A file system API'
      ],
      correctAnswerIndex: 1,
      explanation: 'The Fetch API provides a modern, promise-based interface for making HTTP requests. It\'s a cleaner alternative to XMLHttpRequest and is widely supported in modern browsers.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API'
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
    },
    {
      questionText: 'What is database indexing?',
      options: [
        'Organizing database files',
        'Creating data structures to improve query performance',
        'Backing up databases',
        'Deleting old records'
      ],
      correctAnswerIndex: 1,
      explanation: 'Database indexing creates data structures that improve the speed of data retrieval operations. Indexes work like a book\'s index, allowing the database to find data without scanning every row.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://en.wikipedia.org/wiki/Database_index'
    },
    {
      questionText: 'What is JWT (JSON Web Token)?',
      options: [
        'A JavaScript testing tool',
        'A token-based authentication standard',
        'A JSON validator',
        'A web framework'
      ],
      correctAnswerIndex: 1,
      explanation: 'JWT is an open standard for securely transmitting information between parties as a JSON object. It\'s commonly used for authentication and information exchange, containing encoded user data and a signature.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://jwt.io/introduction'
    },
    {
      questionText: 'What is CORS and why is it important?',
      options: [
        'A CSS framework',
        'Cross-Origin Resource Sharing for security',
        'A JavaScript library',
        'A database protocol'
      ],
      correctAnswerIndex: 1,
      explanation: 'CORS is a security mechanism that allows or restricts resources on a web page to be requested from another domain. It helps prevent malicious scripts from accessing sensitive data while allowing legitimate cross-origin requests.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS'
    },
    {
      questionText: 'What is the difference between PUT and PATCH HTTP methods?',
      options: [
        'No difference',
        'PUT replaces entire resource, PATCH updates partially',
        'PUT is for creating, PATCH is for updating',
        'PATCH is faster than PUT'
      ],
      correctAnswerIndex: 1,
      explanation: 'PUT is used to replace an entire resource with a new version, while PATCH is used to apply partial modifications to a resource. PATCH is more efficient when updating only specific fields.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods'
    },
    {
      questionText: 'What is database normalization?',
      options: [
        'Making databases run faster',
        'Organizing data to reduce redundancy',
        'Creating backups',
        'Encrypting data'
      ],
      correctAnswerIndex: 1,
      explanation: 'Database normalization is the process of organizing data to reduce redundancy and improve data integrity. It involves dividing large tables into smaller ones and defining relationships between them.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://en.wikipedia.org/wiki/Database_normalization'
    },
    {
      questionText: 'What is an ORM (Object-Relational Mapping)?',
      options: [
        'A database type',
        'A technique to convert between incompatible type systems',
        'A security protocol',
        'A caching strategy'
      ],
      correctAnswerIndex: 1,
      explanation: 'ORM is a programming technique for converting data between incompatible type systems in object-oriented programming languages. It allows developers to work with databases using objects instead of SQL queries.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://en.wikipedia.org/wiki/Object%E2%80%93relational_mapping'
    },
    {
      questionText: 'What is caching in backend development?',
      options: [
        'Storing frequently accessed data for faster retrieval',
        'Deleting old data',
        'Compressing data',
        'Encrypting data'
      ],
      correctAnswerIndex: 0,
      explanation: 'Caching is the technique of storing frequently accessed data in a fast-access storage layer (like Redis or memory) to reduce database load and improve application performance.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://aws.amazon.com/caching/'
    },
    {
      questionText: 'What is rate limiting in APIs?',
      options: [
        'Limiting API speed',
        'Controlling the number of requests a client can make',
        'Measuring API performance',
        'Compressing API responses'
      ],
      correctAnswerIndex: 1,
      explanation: 'Rate limiting is a strategy for controlling the number of requests a client can make to an API within a specified time period. It helps prevent abuse, ensures fair usage, and protects server resources.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://www.cloudflare.com/learning/bots/what-is-rate-limiting/'
    },
    {
      questionText: 'What is middleware in backend development?',
      options: [
        'Software that connects different applications',
        'Code that executes between request and response',
        'A type of database',
        'A testing framework'
      ],
      correctAnswerIndex: 1,
      explanation: 'Middleware is software that executes between receiving a request and sending a response. It can perform tasks like logging, authentication, parsing request bodies, and error handling.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://expressjs.com/en/guide/using-middleware.html'
    },
    {
      questionText: 'What is a microservices architecture?',
      options: [
        'Very small code files',
        'An architectural pattern with loosely coupled services',
        'A minimalist design approach',
        'A type of database'
      ],
      correctAnswerIndex: 1,
      explanation: 'Microservices architecture is a design pattern where an application is structured as a collection of loosely coupled, independently deployable services. Each service focuses on a specific business capability.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://microservices.io/'
    },
    {
      questionText: 'What is database transaction?',
      options: [
        'A financial operation',
        'A unit of work that must be completed entirely or not at all',
        'A data transfer',
        'A backup operation'
      ],
      correctAnswerIndex: 1,
      explanation: 'A database transaction is a sequence of operations performed as a single logical unit of work. It follows ACID properties (Atomicity, Consistency, Isolation, Durability) to ensure data integrity.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://en.wikipedia.org/wiki/Database_transaction'
    },
    {
      questionText: 'What is API versioning?',
      options: [
        'Tracking API changes',
        'Managing different versions of an API simultaneously',
        'Updating API documentation',
        'Testing API performance'
      ],
      correctAnswerIndex: 1,
      explanation: 'API versioning is the practice of managing changes to an API by creating and maintaining multiple versions simultaneously. This allows backward compatibility while introducing new features or changes.',
      difficulty: 'MIDDLE' as const,
      sourceUrl: 'https://restfulapi.net/versioning/'
    },
    {
      questionText: 'What is server-side rendering (SSR)?',
      options: [
        'Rendering graphics on the server',
        'Generating HTML on the server before sending to client',
        'Compressing server responses',
        'Server optimization technique'
      ],
      correctAnswerIndex: 1,
      explanation: 'Server-side rendering is the process of rendering web pages on the server and sending fully rendered HTML to the client. This improves initial page load time and SEO compared to client-side rendering.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://web.dev/rendering-on-the-web/'
    },
    {
      questionText: 'What is load balancing?',
      options: [
        'Balancing server weight',
        'Distributing network traffic across multiple servers',
        'Managing server memory',
        'Optimizing database queries'
      ],
      correctAnswerIndex: 1,
      explanation: 'Load balancing is the process of distributing network traffic across multiple servers to ensure no single server becomes overwhelmed. This improves application reliability, scalability, and performance.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://www.nginx.com/resources/glossary/load-balancing/'
    },
    {
      questionText: 'What is dependency injection?',
      options: [
        'Installing npm packages',
        'A design pattern for providing dependencies to a class',
        'A security vulnerability',
        'A database technique'
      ],
      correctAnswerIndex: 1,
      explanation: 'Dependency injection is a design pattern where dependencies are provided to a class rather than the class creating them. This promotes loose coupling, easier testing, and better code maintainability.',
      difficulty: 'SENIOR' as const,
      sourceUrl: 'https://en.wikipedia.org/wiki/Dependency_injection'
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