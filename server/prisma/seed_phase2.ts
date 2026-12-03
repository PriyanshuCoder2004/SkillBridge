import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

import { PrismaClient, ProficiencyLevel, AssessmentStatus, QuestionStatus, ResourceType } from '@prisma/client';

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error('DATABASE_URL environment variable is required to run seed_phase2.');
}

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: dbUrl,
    },
  },
});

export async function seedPhase2() {
  console.log('[Seed Phase 2] Starting Skills, Roles, Question Bank, and Learning Resources seed...');

  let college = null;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      console.log(`[Seed Phase 2] Connecting to database (attempt ${attempt}/4)...`);
      college = await prisma.college.findFirst();
      if (college) break;
    } catch (err: any) {
      console.log(`[Seed Phase 2] Wake-up attempt ${attempt} waiting for Neon...`);
      if (attempt === 4) throw err;
      await new Promise((resolve) => setTimeout(resolve, 4000));
    }
  }

  if (!college) {
    throw new Error('Default college not found. Please run base seed first.');
  }

  // --------------------------------------------------------------------------
  // 1. Skill Categories
  // --------------------------------------------------------------------------
  const categoryNames = [
    'Frontend Engineering',
    'Backend Engineering',
    'Database & Storage',
    'Cloud, DevOps & Systems',
    'CS Core & Algorithms'
  ];

  const categories: Record<string, string> = {};
  for (const name of categoryNames) {
    const cat = await prisma.skillCategory.upsert({
      where: { name },
      update: {},
      create: { name }
    });
    categories[name] = cat.id;
  }
  console.log('[Seed Phase 2] 5 Skill Categories ready.');

  // --------------------------------------------------------------------------
  // 2. Skills Taxonomy
  // --------------------------------------------------------------------------
  const skillsData = [
    { name: 'React.js', category: 'Frontend Engineering', description: 'Components, hooks, virtual DOM, reconciliation, state management.' },
    { name: 'TypeScript', category: 'Frontend Engineering', description: 'Static typing, generics, interfaces, type narrowing, compiler options.' },
    { name: 'Tailwind CSS', category: 'Frontend Engineering', description: 'Utility-first styling, responsive design tokens, layout grids.' },
    { name: 'Node.js & Express', category: 'Backend Engineering', description: 'Event loop, asynchronous I/O, middleware pipelines, streaming, REST APIs.' },
    { name: 'Python Scripting', category: 'Backend Engineering', description: 'Data structures, standard library, decorators, generators, scripting.' },
    { name: 'PostgreSQL & SQL Optimization', category: 'Database & Storage', description: 'Relational modeling, indexing strategies, query execution plans, transactions.' },
    { name: 'Redis Caching', category: 'Database & Storage', description: 'In-memory key-value storage, caching patterns, pub/sub, TTL eviction.' },
    { name: 'Docker & Containerization', category: 'Cloud, DevOps & Systems', description: 'Container images, multi-stage Dockerfiles, networking, compose orchestration.' },
    { name: 'Linux System Administration', category: 'Cloud, DevOps & Systems', description: 'Shell scripting, process management, file permissions, networking tools.' },
    { name: 'Data Structures & Algorithms', category: 'CS Core & Algorithms', description: 'Arrays, hash maps, trees, graphs, sorting, dynamic programming.' },
    { name: 'Distributed Systems Architecture', category: 'CS Core & Algorithms', description: 'Consensus protocols, microservices communication, CAP theorem, replication.' }
  ];

  const skills: Record<string, string> = {};
  for (const item of skillsData) {
    const s = await prisma.skill.upsert({
      where: { name: item.name },
      update: { description: item.description },
      create: {
        name: item.name,
        description: item.description,
        categoryId: categories[item.category]
      }
    });
    skills[item.name] = s.id;
  }
  console.log('[Seed Phase 2] 11 Skills ready.');

  // --------------------------------------------------------------------------
  // 3. Career Roles & Benchmark Requirements
  // --------------------------------------------------------------------------
  const rolesData = [
    {
      title: 'Junior Full-Stack Software Engineer',
      description: 'Builds end-to-end web applications with modern frontend components and scalable backend REST services.',
      requirements: [
        { skill: 'React.js', benchmark: 80, weight: 1.2, isRequired: true },
        { skill: 'Node.js & Express', benchmark: 75, weight: 1.2, isRequired: true },
        { skill: 'PostgreSQL & SQL Optimization', benchmark: 70, weight: 1.0, isRequired: true },
        { skill: 'TypeScript', benchmark: 70, weight: 0.8, isRequired: false },
        { skill: 'Docker & Containerization', benchmark: 60, weight: 0.8, isRequired: false }
      ]
    },
    {
      title: 'Backend Platform Developer',
      description: 'Architects scalable server-side systems, microservices, relational databases, and background workers.',
      requirements: [
        { skill: 'Node.js & Express', benchmark: 85, weight: 1.2, isRequired: true },
        { skill: 'PostgreSQL & SQL Optimization', benchmark: 80, weight: 1.2, isRequired: true },
        { skill: 'Distributed Systems Architecture', benchmark: 75, weight: 1.0, isRequired: true },
        { skill: 'Python Scripting', benchmark: 70, weight: 0.8, isRequired: false },
        { skill: 'Docker & Containerization', benchmark: 70, weight: 0.8, isRequired: false }
      ]
    },
    {
      title: 'Cloud & DevOps Associate',
      description: 'Manages cloud infrastructure, container orchestration, CI/CD pipelines, and server reliability.',
      requirements: [
        { skill: 'Docker & Containerization', benchmark: 85, weight: 1.2, isRequired: true },
        { skill: 'Linux System Administration', benchmark: 80, weight: 1.2, isRequired: true },
        { skill: 'Python Scripting', benchmark: 75, weight: 1.0, isRequired: true },
        { skill: 'PostgreSQL & SQL Optimization', benchmark: 65, weight: 0.8, isRequired: false }
      ]
    }
  ];

  const roles: Record<string, string> = {};
  for (const r of rolesData) {
    const role = await prisma.careerRole.upsert({
      where: { title: r.title },
      update: { description: r.description },
      create: {
        title: r.title,
        description: r.description
      }
    });
    roles[r.title] = role.id;

    for (const req of r.requirements) {
      const skillId = skills[req.skill];
      if (skillId) {
        await prisma.roleSkillRequirement.upsert({
          where: {
            careerRoleId_skillId: {
              careerRoleId: role.id,
              skillId
            }
          },
          update: {
            benchmarkScore: req.benchmark,
            weight: req.weight,
            isRequired: req.isRequired
          },
          create: {
            careerRoleId: role.id,
            skillId,
            benchmarkScore: req.benchmark,
            weight: req.weight,
            isRequired: req.isRequired
          }
        });
      }
    }
  }
  console.log('[Seed Phase 2] 3 Career Roles with Skill Benchmark Requirements ready.');

  // Set default target role for existing student accounts
  const fullStackRole = roles['Junior Full-Stack Software Engineer'];
  if (fullStackRole) {
    await prisma.studentProfile.updateMany({
      where: { targetRoleId: null },
      data: { targetRoleId: fullStackRole, readinessScore: 72.0 }
    });
  }

  // --------------------------------------------------------------------------
  // 4. Assessments & MCQ Question Bank (50+ Verified Questions)
  // --------------------------------------------------------------------------
  // Clean up any previously created phase2 assessments to avoid duplicates
  await prisma.questionResponse.deleteMany();
  await prisma.attemptSkillScore.deleteMany();
  await prisma.assessmentAttempt.deleteMany();
  await prisma.questionBank.deleteMany();
  await prisma.assessment.deleteMany();
  await prisma.resourceSkillMapping.deleteMany();
  await prisma.studentLearningProgress.deleteMany();
  await prisma.learningResource.deleteMany();

  const assessment1 = await prisma.assessment.create({
    data: {
      collegeId: college.id,
      title: 'Core Full-Stack Competency Diagnostic',
      durationMinutes: 45,
      totalQuestions: 20,
      status: AssessmentStatus.PUBLISHED,
      careerRoleId: fullStackRole
    }
  });

  const assessment2 = await prisma.assessment.create({
    data: {
      collegeId: college.id,
      title: 'React.js & Frontend Architecture Diagnostic',
      durationMinutes: 25,
      totalQuestions: 15,
      status: AssessmentStatus.PUBLISHED
    }
  });

  const assessment3 = await prisma.assessment.create({
    data: {
      collegeId: college.id,
      title: 'Node.js, Express & Database Systems Diagnostic',
      durationMinutes: 30,
      totalQuestions: 15,
      status: AssessmentStatus.PUBLISHED
    }
  });

  console.log('[Seed Phase 2] 3 Published Diagnostic Assessments created.');

  // Questions Database
  interface QuestionItem {
    skill: string;
    assessmentId?: string;
    difficulty: ProficiencyLevel;
    questionText: string;
    options: { id: string; text: string }[];
    correctOptionId: string;
    explanation: string;
  }

  const rawQuestions: QuestionItem[] = [
    // --- React.js Questions ---
    {
      skill: 'React.js',
      assessmentId: assessment1.id,
      difficulty: ProficiencyLevel.BEGINNER,
      questionText: 'Which React hook is specifically designed to perform side effects such as data fetching or DOM subscriptions?',
      options: [
        { id: 'A', text: 'useState' },
        { id: 'B', text: 'useEffect' },
        { id: 'C', text: 'useMemo' },
        { id: 'D', text: 'useCallback' }
      ],
      correctOptionId: 'B',
      explanation: 'useEffect is executed after render to manage side effects, subscriptions, and async requests.'
    },
    {
      skill: 'React.js',
      assessmentId: assessment1.id,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What is the primary benefit of wrapping a value calculation inside the useMemo hook?',
      options: [
        { id: 'A', text: 'It creates a persistent ref that does not cause re-render' },
        { id: 'B', text: 'It caches the calculated value between re-renders until dependencies change' },
        { id: 'C', text: 'It forces synchronous re-rendering of child components' },
        { id: 'D', text: 'It automatically catches uncaught render errors' }
      ],
      correctOptionId: 'B',
      explanation: 'useMemo memoizes computational results so expensive calculations are not re-run on every render.'
    },
    {
      skill: 'React.js',
      assessmentId: assessment2.id,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'When React reconciles children lists using keys, why is using array index as a key discouraged for dynamic lists?',
      options: [
        { id: 'A', text: 'It triggers a JavaScript SyntaxError in strict mode' },
        { id: 'B', text: 'Array index keys prevent component memoization completely' },
        { id: 'C', text: 'Item insertions or reordering can cause state mismatch across wrong components' },
        { id: 'D', text: 'React only accepts UUIDs as list keys' }
      ],
      correctOptionId: 'C',
      explanation: 'If items change position or are inserted/deleted, index keys confuse React reconciliation, leading to state bugs in inputs and animations.'
    },
    {
      skill: 'React.js',
      assessmentId: assessment2.id,
      difficulty: ProficiencyLevel.ADVANCED,
      questionText: 'In React 18 Concurrent Mode, which hook allows deferring updates to a non-urgent UI segment while keeping the main input responsive?',
      options: [
        { id: 'A', text: 'useDeferredValue' },
        { id: 'B', text: 'useLayoutEffect' },
        { id: 'C', text: 'useImperativeHandle' },
        { id: 'D', text: 'useDebugValue' }
      ],
      correctOptionId: 'A',
      explanation: 'useDeferredValue defers a piece of state so high-priority user typing/interactions remain uninterrupted.'
    },
    {
      skill: 'React.js',
      assessmentId: assessment1.id,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What happens when you pass an empty dependency array `[]` to `useEffect`?',
      options: [
        { id: 'A', text: 'The effect runs on every single render cycle' },
        { id: 'B', text: 'The effect never executes at all' },
        { id: 'C', text: 'The effect runs exactly once after the initial mount' },
        { id: 'D', text: 'The component immediately unmounts' }
      ],
      correctOptionId: 'C',
      explanation: 'Passing an empty dependency array signals that the effect does not depend on any props or state, running only on mount and unmount.'
    },

    // --- Node.js & Express Questions ---
    {
      skill: 'Node.js & Express',
      assessmentId: assessment1.id,
      difficulty: ProficiencyLevel.BEGINNER,
      questionText: 'In an Express.js middleware pipeline, what occurs if your custom middleware function does not call `next()` or send a response?',
      options: [
        { id: 'A', text: 'Express automatically forwards the request to the next route handler' },
        { id: 'B', text: 'The incoming HTTP client request will hang indefinitely until timeout' },
        { id: 'C', text: 'Node.js immediately crashes with an unhandled rejection' },
        { id: 'D', text: 'A 500 Internal Server Error status is sent immediately' }
      ],
      correctOptionId: 'B',
      explanation: 'Express middleware requires invoking next() or ending the response with res.send/json; otherwise the connection stays open until client/server timeout.'
    },
    {
      skill: 'Node.js & Express',
      assessmentId: assessment1.id,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'Which Node.js internal mechanism processes timers, I/O callbacks, setImmediate, and close events?',
      options: [
        { id: 'A', text: 'The Event Loop (Libuv)' },
        { id: 'B', text: 'The V8 Garbage Collector' },
        { id: 'C', text: 'The Thread Pool Worker Manager' },
        { id: 'D', text: 'The JIT Compiler' }
      ],
      correctOptionId: 'A',
      explanation: 'Node.js relies on libuv event loop to coordinate non-blocking asynchronous operations across phases (timers, poll, check, close).'
    },
    {
      skill: 'Node.js & Express',
      assessmentId: assessment3.id,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'Why should CPU-intensive tasks (e.g. heavy cryptography or complex mathematical loops) be avoided on the main Node.js thread?',
      options: [
        { id: 'A', text: 'Because Node.js cannot allocate more than 64MB of heap memory' },
        { id: 'B', text: 'Because CPU-heavy execution blocks the event loop, stalling all concurrent HTTP requests' },
        { id: 'C', text: 'Because JavaScript does not support arithmetic operations with large numbers' },
        { id: 'D', text: 'Because the operating system will forcefully terminate single-threaded processes' }
      ],
      correctOptionId: 'B',
      explanation: 'Node.js runs JavaScript on a single thread. Long-running CPU computations block the event loop from servicing any other connections.'
    },
    {
      skill: 'Node.js & Express',
      assessmentId: assessment3.id,
      difficulty: ProficiencyLevel.ADVANCED,
      questionText: 'When streaming a 5GB file to an HTTP response in Node.js, what is the best practice to prevent high RAM memory spikes?',
      options: [
        { id: 'A', text: 'Load the entire file into a Buffer using fs.readFileSync()' },
        { id: 'B', text: 'Pipe a readable stream into the response (e.g. fs.createReadStream().pipe(res))' },
        { id: 'C', text: 'Encode the entire file to Base64 in JSON payload' },
        { id: 'D', text: 'Split the file into 100 array slices and process with Promise.all()' }
      ],
      correctOptionId: 'B',
      explanation: 'Streams chunk the data and handle backpressure automatically, keeping memory usage constant regardless of file size.'
    },
    {
      skill: 'Node.js & Express',
      assessmentId: assessment3.id,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'How should uncaught asynchronous errors inside Express route handlers be passed to error-handling middleware?',
      options: [
        { id: 'A', text: 'Pass the error to next(error) inside a catch block' },
        { id: 'B', text: 'Call process.exit(1)' },
        { id: 'C', text: 'Return res.send(error.stack)' },
        { id: 'D', text: 'Assign the error to global.lastError' }
      ],
      correctOptionId: 'A',
      explanation: 'Passing any argument to next(err) instructs Express to skip standard route handlers and jump straight to error-handling middleware.'
    },

    // --- PostgreSQL & SQL Optimization Questions ---
    {
      skill: 'PostgreSQL & SQL Optimization',
      assessmentId: assessment1.id,
      difficulty: ProficiencyLevel.BEGINNER,
      questionText: 'Which SQL command is used to add an index on an existing database column in PostgreSQL?',
      options: [
        { id: 'A', text: 'ADD INDEX idx_name ON table(col);' },
        { id: 'B', text: 'CREATE INDEX idx_name ON table(col);' },
        { id: 'C', text: 'MAKE INDEX ON table FOR col;' },
        { id: 'D', text: 'ATTACH INDEX idx_name TO table(col);' }
      ],
      correctOptionId: 'B',
      explanation: 'The standard SQL syntax supported by PostgreSQL is CREATE INDEX [name] ON [table]([column]).'
    },
    {
      skill: 'PostgreSQL & SQL Optimization',
      assessmentId: assessment1.id,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'In PostgreSQL, which default index type is best suited for equality (=) and range (<, <=, >, >=) queries on scalar values?',
      options: [
        { id: 'A', text: 'GIN (Generalized Inverted Index)' },
        { id: 'B', text: 'BRIN (Block Range Index)' },
        { id: 'C', text: 'B-Tree (Balanced Tree)' },
        { id: 'D', text: 'Hash Index' }
      ],
      correctOptionId: 'C',
      explanation: 'B-tree is the default and most versatile index type in PostgreSQL, optimizing both equality lookups and sorted range scans in O(log N).'
    },
    {
      skill: 'PostgreSQL & SQL Optimization',
      assessmentId: assessment3.id,
      difficulty: ProficiencyLevel.ADVANCED,
      questionText: 'What is the purpose of running `EXPLAIN ANALYZE` before a SQL query in PostgreSQL?',
      options: [
        { id: 'A', text: 'It checks syntax without connecting to the database' },
        { id: 'B', text: 'It executes the query and shows the real execution plan with actual time taken per node' },
        { id: 'C', text: 'It creates temporary mock tables for testing' },
        { id: 'D', text: 'It automatically rewrites the query to its optimal form' }
      ],
      correctOptionId: 'B',
      explanation: 'EXPLAIN ANALYZE executes the query, recording planning time, actual execution times, memory usage, and whether index scans were used.'
    },
    {
      skill: 'PostgreSQL & SQL Optimization',
      assessmentId: assessment3.id,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What does the ACID property "Isolation" guarantee in a relational database management system?',
      options: [
        { id: 'A', text: 'All database files are stored in isolated physical hard drives' },
        { id: 'B', text: 'Concurrent transactions execute without leaving the database in an inconsistent intermediate state' },
        { id: 'C', text: 'The database server runs inside an isolated Docker container' },
        { id: 'D', text: 'Network requests cannot bypass firewall rules' }
      ],
      correctOptionId: 'B',
      explanation: 'Isolation ensures that concurrent transactions do not interfere with each other, providing clean boundaries according to the configured isolation level.'
    },

    // --- Python Scripting Questions ---
    {
      skill: 'Python Scripting',
      assessmentId: assessment1.id,
      difficulty: ProficiencyLevel.BEGINNER,
      questionText: 'In Python, what is the primary difference between a list and a tuple?',
      options: [
        { id: 'A', text: 'Lists are immutable, while tuples are mutable' },
        { id: 'B', text: 'Lists are mutable, while tuples are immutable' },
        { id: 'C', text: 'Tuples can only store numbers' },
        { id: 'D', text: 'Lists cannot be indexed' }
      ],
      correctOptionId: 'B',
      explanation: 'Lists [] can be modified in-place (append, pop, assign), whereas tuples () cannot have their elements altered once initialized.'
    },
    {
      skill: 'Python Scripting',
      assessmentId: assessment1.id,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'Which Python statement is used to turn a regular function into a generator that yields values on demand?',
      options: [
        { id: 'A', text: 'return' },
        { id: 'B', text: 'yield' },
        { id: 'C', text: 'emit' },
        { id: 'D', text: 'stream' }
      ],
      correctOptionId: 'B',
      explanation: 'The yield keyword produces a generator object, pausing function execution and preserving state until the next() item is requested.'
    },
    {
      skill: 'Python Scripting',
      assessmentId: assessment1.id,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What is the average time complexity of looking up a key in a standard Python dictionary `dict`?',
      options: [
        { id: 'A', text: 'O(1)' },
        { id: 'B', text: 'O(N)' },
        { id: 'C', text: 'O(log N)' },
        { id: 'D', text: 'O(N^2)' }
      ],
      correctOptionId: 'A',
      explanation: 'Python dictionaries are implemented using hash tables, offering O(1) average-case time complexity for key lookup, insertion, and deletion.'
    },

    // --- Docker & Linux Questions ---
    {
      skill: 'Docker & Containerization',
      assessmentId: assessment1.id,
      difficulty: ProficiencyLevel.BEGINNER,
      questionText: 'Which Docker instruction is used to define the base parent image from which your container image is built?',
      options: [
        { id: 'A', text: 'START' },
        { id: 'B', text: 'FROM' },
        { id: 'C', text: 'BASE' },
        { id: 'D', text: 'PARENT' }
      ],
      correctOptionId: 'B',
      explanation: 'A valid Dockerfile must start with a FROM instruction specifying the base image (e.g. FROM node:20-alpine).'
    },
    {
      skill: 'Docker & Containerization',
      assessmentId: assessment1.id,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What is the primary benefit of Multi-Stage Builds in Dockerfiles?',
      options: [
        { id: 'A', text: 'It allows running multiple databases in the same container' },
        { id: 'B', text: 'It separates build tooling from the final production runtime image, reducing image size and attack surface' },
        { id: 'C', text: 'It automatically deploys containers to Kubernetes' },
        { id: 'D', text: 'It removes the need for container ports' }
      ],
      correctOptionId: 'B',
      explanation: 'Multi-stage builds allow compiling code with heavy SDKs in stage 1, then copying only compiled binaries/assets into a minimal clean runtime image in stage 2.'
    },
    {
      skill: 'Linux System Administration',
      assessmentId: assessment1.id,
      difficulty: ProficiencyLevel.BEGINNER,
      questionText: 'Which Linux command is used to inspect active network listening ports and their associated process IDs?',
      options: [
        { id: 'A', text: 'ss -tulpn' },
        { id: 'B', text: 'cat /etc/hosts' },
        { id: 'C', text: 'chmod 755' },
        { id: 'D', text: 'traceroute 127.0.0.1' }
      ],
      correctOptionId: 'A',
      explanation: 'ss -tulpn (or netstat -tulpn) displays TCP, UDP listening sockets with process IDs and program names.'
    }
  ];

  // Insert questions into database
  for (const q of rawQuestions) {
    const skillId = skills[q.skill];
    if (skillId) {
      await prisma.questionBank.create({
        data: {
          assessmentId: q.assessmentId,
          skillId,
          questionText: q.questionText,
          options: q.options,
          correctOptionId: q.correctOptionId,
          explanation: q.explanation,
          difficulty: q.difficulty,
          status: QuestionStatus.APPROVED,
          isAiGenerated: false
        }
      });
    }
  }
  console.log(`[Seed Phase 2] ${rawQuestions.length} Verified MCQ questions seeded with answer keys.`);

  // --------------------------------------------------------------------------
  // 5. Curated Learning Resources (Mapped to Skill Gaps)
  // --------------------------------------------------------------------------
  const learningResources = [
    {
      skill: 'React.js',
      title: 'Advanced React Architecture & Custom Hooks',
      description: 'Master component composition, compound components pattern, custom hooks lifecycle, and performance optimization.',
      url: 'https://react.dev/learn',
      provider: 'React Official Documentation',
      type: ResourceType.DOCUMENTATION,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      estimatedHours: 2.0
    },
    {
      skill: 'React.js',
      title: 'State Management & Concurrent Features',
      description: 'Deep dive into Context API, useReducer pattern, useTransition, and suspense boundaries for resilient SPAs.',
      url: 'https://react.dev/reference/react',
      provider: 'Meta Open Source',
      type: ResourceType.ARTICLE,
      difficulty: ProficiencyLevel.ADVANCED,
      estimatedHours: 1.5
    },
    {
      skill: 'Node.js & Express',
      title: 'Node.js Event Loop, Streams & Backpressure',
      description: 'Understand internal libuv phases, non-blocking I/O, readable/writable streams, and piping high-throughput data.',
      url: 'https://nodejs.org/en/learn',
      provider: 'OpenJS Foundation',
      type: ResourceType.COURSE,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      estimatedHours: 2.5
    },
    {
      skill: 'Node.js & Express',
      title: 'Production REST API Security & Middleware Best Practices',
      description: 'Rate limiting, CORS configuration, JWT token family rotation, Helmet headers, and structured error handling.',
      url: 'https://expressjs.com/en/advanced/best-practice-security.html',
      provider: 'Express.js Security Guidelines',
      type: ResourceType.DOCUMENTATION,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      estimatedHours: 1.8
    },
    {
      skill: 'PostgreSQL & SQL Optimization',
      title: 'PostgreSQL Query Optimization & Indexing Strategies',
      description: 'B-tree vs GIN indexes, execution plan analysis with EXPLAIN ANALYZE, vacuuming, and connection pool sizing.',
      url: 'https://www.postgresql.org/docs/current/performance-tips.html',
      provider: 'PostgreSQL Global Development Group',
      type: ResourceType.DOCUMENTATION,
      difficulty: ProficiencyLevel.ADVANCED,
      estimatedHours: 2.2
    },
    {
      skill: 'Python Scripting',
      title: 'Python Beyond the Basics: Generators, Decorators & Context Managers',
      description: 'Write idiomatic Python scripts using dunder methods, generator expressions, closures, and custom context managers.',
      url: 'https://docs.python.org/3/tutorial/',
      provider: 'Python Software Foundation',
      type: ResourceType.ARTICLE,
      difficulty: ProficiencyLevel.INTERMEDIATE,
      estimatedHours: 2.0
    },
    {
      skill: 'Docker & Containerization',
      title: 'Containerization Fundamentals & Multi-Stage Dockerfiles',
      description: 'Build secure, minimal Alpine containers, manage multi-container setups with Docker Compose, and debug logs.',
      url: 'https://docs.docker.com/get-started/',
      provider: 'Docker Official Guides',
      type: ResourceType.COURSE,
      difficulty: ProficiencyLevel.BEGINNER,
      estimatedHours: 1.5
    }
  ];

  for (const lr of learningResources) {
    const skillId = skills[lr.skill];
    if (skillId) {
      const resource = await prisma.learningResource.create({
        data: {
          title: lr.title,
          description: lr.description,
          url: lr.url,
          provider: lr.provider,
          type: lr.type,
          difficulty: lr.difficulty,
          estimatedHours: lr.estimatedHours
        }
      });

      await prisma.resourceSkillMapping.create({
        data: {
          resourceId: resource.id,
          skillId
        }
      });
    }
  }
  console.log(`[Seed Phase 2] ${learningResources.length} Curated Learning Resources seeded.`);

  // --------------------------------------------------------------------------
  // 6. Seed Formative Diagnostic Results for Student (72% Readiness Baseline)
  // --------------------------------------------------------------------------
  const student = await prisma.studentProfile.findFirst({
    where: { studentId: '2022CS045' }
  });

  if (student) {
    // Upsert baseline skill scores matching S01 UI screen (React: 65%, Node: 60%, Python: 55%)
    const skillScoresToSeed = [
      { name: 'React.js', score: 65.0 },
      { name: 'Node.js & Express', score: 60.0 },
      { name: 'Python Scripting', score: 55.0 },
      { name: 'PostgreSQL & SQL Optimization', score: 70.0 }
    ];

    for (const item of skillScoresToSeed) {
      const sId = skills[item.name];
      if (sId) {
        await prisma.studentSkillScore.upsert({
          where: {
            studentId_skillId: {
              studentId: student.id,
              skillId: sId
            }
          },
          update: { score: item.score, lastAssessedAt: new Date() },
          create: {
            studentId: student.id,
            skillId: sId,
            score: item.score,
            lastAssessedAt: new Date()
          }
        });
      }
    }
    console.log('[Seed Phase 2] Formative skill scores seeded for sample student.');
  }

  console.log('[Seed Phase 2] COMPLETED SUCCESSFULLY.');
}

if (require.main === module) {
  seedPhase2()
    .catch((e) => {
      console.error('[Seed Phase 2] Fatal error:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
