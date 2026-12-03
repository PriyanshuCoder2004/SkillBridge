import { prisma } from '../config/prisma.js';
import { ProficiencyLevel, AssessmentStatus, QuestionStatus } from '@prisma/client';

export async function syncAllAssessments() {
  console.log('[Assessment Sync] Connecting to database...');

  let college = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      college = await prisma.college.findFirst();
      if (college) break;
    } catch (err: any) {
      console.log(`[Assessment Sync] Wakeup retry ${attempt}/5: ${err.message}`);
      if (attempt === 5) throw err;
      await new Promise((r) => setTimeout(r, 4000));
    }
  }

  if (!college) {
    throw new Error('Default college not found.');
  }

  // 1. Categories
  const categoriesMap: Record<string, string> = {};
  const categoriesList = [
    'Frontend Engineering',
    'Backend Engineering',
    'Database & Storage',
    'Cloud, DevOps & Systems',
    'CS Core & Algorithms',
    'AI & Data Engineering'
  ];

  for (const name of categoriesList) {
    const cat = await prisma.skillCategory.upsert({
      where: { name },
      update: {},
      create: { name }
    });
    categoriesMap[name] = cat.id;
  }

  // 2. Skills
  const skillsList = [
    { name: 'Data Structures & Algorithms', category: 'CS Core & Algorithms' },
    { name: 'Operating Systems', category: 'CS Core & Algorithms' },
    { name: 'DBMS & Indexing', category: 'Database & Storage' },
    { name: 'Computer Networks', category: 'CS Core & Algorithms' },
    { name: 'Docker & Containerization', category: 'Cloud, DevOps & Systems' },
    { name: 'Linux System Administration', category: 'Cloud, DevOps & Systems' },
    { name: 'CI/CD Pipelines', category: 'Cloud, DevOps & Systems' },
    { name: 'Cloud & Distributed Systems', category: 'Cloud, DevOps & Systems' },
    { name: 'Python for Data', category: 'AI & Data Engineering' },
    { name: 'Machine Learning Models', category: 'AI & Data Engineering' },
    { name: 'Model Evaluation Metrics', category: 'AI & Data Engineering' },
    { name: 'Neural Network Basics', category: 'AI & Data Engineering' },
    { name: 'React.js', category: 'Frontend Engineering' },
    { name: 'Node.js & Express', category: 'Backend Engineering' },
    { name: 'PostgreSQL & SQL Optimization', category: 'Database & Storage' },
    { name: 'Redis Caching', category: 'Database & Storage' },
    { name: 'RESTful APIs', category: 'Backend Engineering' },
    { name: 'Distributed Systems Architecture', category: 'CS Core & Algorithms' },
  ];

  const skillsMap: Record<string, string> = {};
  for (const s of skillsList) {
    const skillRecord = await prisma.skill.upsert({
      where: { name: s.name },
      update: {},
      create: {
        name: s.name,
        categoryId: categoriesMap[s.category] || categoriesMap['CS Core & Algorithms'],
        description: `Formative evaluation for ${s.name}`,
      }
    });
    skillsMap[s.name] = skillRecord.id;
  }

  // 3. Career Roles
  const rolesList = [
    { title: 'Junior Full-Stack Software Engineer', description: 'Full stack development role' },
    { title: 'Software Engineer (Generalist)', description: 'Generalist software engineering role' },
    { title: 'Cloud & DevOps Associate', description: 'Cloud infrastructure and CI/CD role' },
    { title: 'AI & Data Infrastructure Engineer', description: 'AI, ML, and data pipeline role' },
    { title: 'Backend Platform Developer', description: 'Backend and high-scale APIs role' },
    { title: 'Frontend UI Engineer', description: 'Frontend web application role' },
  ];

  const rolesMap: Record<string, string> = {};
  for (const r of rolesList) {
    const roleRecord = await prisma.careerRole.upsert({
      where: { title: r.title },
      update: {},
      create: {
        title: r.title,
        description: r.description,
      }
    });
    rolesMap[r.title] = roleRecord.id;
  }

  // 4. Assessments Definition
  const assessmentsToSeed = [
    {
      id: 'asmt-cs-core',
      title: 'CS Core, Operating Systems & Algorithms Diagnostic',
      durationMinutes: 30,
      totalQuestions: 15,
      careerRoleId: rolesMap['Software Engineer (Generalist)'],
    },
    {
      id: 'asmt-fullstack-core',
      title: 'Core Full-Stack Competency Diagnostic',
      durationMinutes: 45,
      totalQuestions: 20,
      careerRoleId: rolesMap['Junior Full-Stack Software Engineer'],
    },
    {
      id: 'asmt-cloud-role',
      title: 'Cloud & DevOps Platform Benchmark Diagnostic',
      durationMinutes: 45,
      totalQuestions: 15,
      careerRoleId: rolesMap['Cloud & DevOps Associate'],
    },
    {
      id: 'asmt-cloud-devops',
      title: 'Cloud Architecture, Docker & DevOps Modular Diagnostic',
      durationMinutes: 30,
      totalQuestions: 15,
      careerRoleId: rolesMap['Cloud & DevOps Associate'],
    },
    {
      id: 'asmt-ai-role',
      title: 'AI & Machine Learning Platform Benchmark Diagnostic',
      durationMinutes: 45,
      totalQuestions: 15,
      careerRoleId: rolesMap['AI & Data Infrastructure Engineer'],
    },
    {
      id: 'asmt-ai-ml',
      title: 'AI, Machine Learning & Python Foundations Modular Diagnostic',
      durationMinutes: 30,
      totalQuestions: 15,
      careerRoleId: rolesMap['AI & Data Infrastructure Engineer'],
    },
    {
      id: 'asmt-backend-role',
      title: 'Backend Platform Developer Benchmark Diagnostic',
      durationMinutes: 45,
      totalQuestions: 15,
      careerRoleId: rolesMap['Backend Platform Developer'],
    },
    {
      id: 'asmt-node-backend',
      title: 'Node.js, Express & Database Systems Modular Diagnostic',
      durationMinutes: 30,
      totalQuestions: 15,
      careerRoleId: rolesMap['Backend Platform Developer'],
    },
    {
      id: 'asmt-react-frontend',
      title: 'React.js & Modern Frontend Architecture Diagnostic',
      durationMinutes: 25,
      totalQuestions: 15,
      careerRoleId: rolesMap['Frontend UI Engineer'],
    },
  ];

  for (const asmt of assessmentsToSeed) {
    await prisma.assessment.upsert({
      where: { id: asmt.id },
      update: {
        title: asmt.title,
        durationMinutes: asmt.durationMinutes,
        totalQuestions: asmt.totalQuestions,
        careerRoleId: asmt.careerRoleId,
        status: AssessmentStatus.PUBLISHED,
      },
      create: {
        id: asmt.id,
        collegeId: college.id,
        title: asmt.title,
        durationMinutes: asmt.durationMinutes,
        totalQuestions: asmt.totalQuestions,
        careerRoleId: asmt.careerRoleId,
        status: AssessmentStatus.PUBLISHED,
      }
    });
  }
  console.log('[Assessment Sync] All 9 assessments seeded/upserted with catalog IDs.');

  // 5. Seed Questions for CS Core
  const csCoreQuestions = [
    {
      id: 'cs1',
      skill: 'Data Structures & Algorithms',
      difficulty: ProficiencyLevel.BEGINNER,
      questionText: 'What is the average time complexity of searching for an element in a balanced Binary Search Tree (AVL or Red-Black Tree)?',
      options: [
        { id: 'A', text: 'O(1)' },
        { id: 'B', text: 'O(log n)' },
        { id: 'C', text: 'O(n)' },
        { id: 'D', text: 'O(n log n)' },
      ],
      correctOptionId: 'B',
      explanation: 'Balanced BSTs halve the search space at each level, ensuring O(log n) height and search complexity.',
    },
    {
      id: 'cs2',
      skill: 'Operating Systems',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'In modern operating systems, what is the primary purpose of virtual memory and demand paging?',
      options: [
        { id: 'A', text: 'Increases CPU clock frequency dynamically' },
        { id: 'B', text: 'Isolates process address spaces and allows programs larger than physical RAM to execute safely' },
        { id: 'C', text: 'Replaces hard drive storage with network cache' },
        { id: 'D', text: 'Enables kernel compilation at runtime' },
      ],
      correctOptionId: 'B',
      explanation: 'Virtual memory isolates process memory spaces and uses page tables to swap pages from secondary storage.',
    },
    {
      id: 'cs3',
      skill: 'Operating Systems',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'Which condition occurs when two or more concurrent processes are unable to proceed because each is waiting for a resource held by another?',
      options: [
        { id: 'A', text: 'Race condition' },
        { id: 'B', text: 'Deadlock' },
        { id: 'C', text: 'Segmentation fault' },
        { id: 'D', text: 'Buffer overrun' },
      ],
      correctOptionId: 'B',
      explanation: 'Deadlock satisfies the Coffman conditions: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.',
    },
    {
      id: 'cs4',
      skill: 'DBMS & Indexing',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'In relational database normalization, what does Third Normal Form (3NF) strictly eliminate?',
      options: [
        { id: 'A', text: 'Duplicate column names' },
        { id: 'B', text: 'Transitive functional dependencies between non-primary key attributes' },
        { id: 'C', text: 'Foreign key constraints' },
        { id: 'D', text: 'Composite primary keys' },
      ],
      correctOptionId: 'B',
      explanation: '3NF requires 2NF plus ensuring no non-key attribute is transitively dependent on the primary key (X -> Y and Y -> Z).',
    },
    {
      id: 'cs5',
      skill: 'Computer Networks',
      difficulty: ProficiencyLevel.BEGINNER,
      questionText: 'In the TCP protocol, what is the exact packet sequence exchanged to establish a reliable connection?',
      options: [
        { id: 'A', text: 'PING, PONG, ACK' },
        { id: 'B', text: 'SYN, SYN-ACK, ACK' },
        { id: 'C', text: 'FIN, ACK, FIN-ACK' },
        { id: 'D', text: 'REQ, RES, EST' },
      ],
      correctOptionId: 'B',
      explanation: 'The TCP three-way handshake synchronizes sequence numbers: Client sends SYN, Server sends SYN-ACK, Client sends ACK.',
    },
    {
      id: 'cs6',
      skill: 'Data Structures & Algorithms',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'Which algorithm is optimal for finding the shortest path between two vertices in an unweighted graph?',
      options: [
        { id: 'A', text: 'Depth-First Search (DFS)' },
        { id: 'B', text: 'Breadth-First Search (BFS)' },
        { id: 'C', text: 'Prim algorithm' },
        { id: 'D', text: 'Bellman-Ford algorithm' },
      ],
      correctOptionId: 'B',
      explanation: 'BFS traverses level by level, guaranteeing the first time a target vertex is reached is along the shortest path in unweighted graphs.',
    },
    {
      id: 'cs7',
      skill: 'DBMS & Indexing',
      difficulty: ProficiencyLevel.ADVANCED,
      questionText: 'What does the "A" (Atomicity) in DBMS ACID transactions guarantee?',
      options: [
        { id: 'A', text: 'Transactions execute asynchronously' },
        { id: 'B', text: 'All operations in a transaction succeed completely, or all are rolled back with zero partial state' },
        { id: 'C', text: 'Data is written to atomic memory units' },
        { id: 'D', text: 'Queries bypass table locking' },
      ],
      correctOptionId: 'B',
      explanation: 'Atomicity ensures all-or-nothing execution; if any statement fails, the database is rolled back to its pre-transaction state.',
    },
    {
      id: 'cs8',
      skill: 'Data Structures & Algorithms',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What data structure combination is traditionally used to implement an LRU (Least Recently Used) cache with O(1) get and put operations?',
      options: [
        { id: 'A', text: 'Array and Binary Heap' },
        { id: 'B', text: 'Hash Map and Doubly Linked List' },
        { id: 'C', text: 'Trie and Stack' },
        { id: 'D', text: 'Queue and Red-Black Tree' },
      ],
      correctOptionId: 'B',
      explanation: 'Hash Map provides O(1) key lookups, while Doubly Linked List enables O(1) node removal and insertion to track access recency.',
    },
    {
      id: 'cs9',
      skill: 'Operating Systems',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What critical operation occurs during a CPU context switch between two user-space processes?',
      options: [
        { id: 'A', text: 'Entire RAM is flushed to disk' },
        { id: 'B', text: 'Registers, Program Counter, and Stack Pointer are saved to PCB and restored for the target process' },
        { id: 'C', text: 'Network connection is disconnected' },
        { id: 'D', text: 'File systems are re-indexed' },
      ],
      correctOptionId: 'B',
      explanation: 'Context switching preserves the running process state in its Process Control Block (PCB) and loads the newly scheduled process state.',
    },
    {
      id: 'cs10',
      skill: 'Computer Networks',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'In the OSI 7-layer reference model, at which layer do TCP and UDP operate?',
      options: [
        { id: 'A', text: 'Network Layer (Layer 3)' },
        { id: 'B', text: 'Transport Layer (Layer 4)' },
        { id: 'C', text: 'Session Layer (Layer 5)' },
        { id: 'D', text: 'Data Link Layer (Layer 2)' },
      ],
      correctOptionId: 'B',
      explanation: 'Layer 4 (Transport Layer) provides host-to-host communication services including port multiplexing, segmentation, and reliability.',
    },
    {
      id: 'cs11',
      skill: 'DBMS & Indexing',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'In SQL queries, what is the fundamental difference between the WHERE clause and the HAVING clause?',
      options: [
        { id: 'A', text: 'WHERE filters rows before aggregation; HAVING filters grouped rows after aggregation' },
        { id: 'B', text: 'WHERE is only used for integers; HAVING for strings' },
        { id: 'C', text: 'HAVING is deprecated in SQL:2016' },
        { id: 'D', text: 'They are identical and interchangeable' },
      ],
      correctOptionId: 'A',
      explanation: 'WHERE filters individual records prior to GROUP BY. HAVING evaluates conditions on aggregated summary values (COUNT, SUM, AVG).',
    },
    {
      id: 'cs12',
      skill: 'Operating Systems',
      difficulty: ProficiencyLevel.ADVANCED,
      questionText: 'What is "thrashing" in an operating system memory manager?',
      options: [
        { id: 'A', text: 'A hard drive mechanical failure' },
        { id: 'B', text: 'A state where the system spends more time servicing page faults and swapping than executing code' },
        { id: 'C', text: 'A multi-threaded locking race' },
        { id: 'D', text: 'Network bandwidth congestion' },
      ],
      correctOptionId: 'B',
      explanation: 'Thrashing occurs when active processes exceed available RAM, causing continuous page fault handling and disk swap I/O collapse.',
    },
    {
      id: 'cs13',
      skill: 'Data Structures & Algorithms',
      difficulty: ProficiencyLevel.ADVANCED,
      questionText: 'How can you detect a cycle in a directed graph in linear time O(V + E)?',
      options: [
        { id: 'A', text: 'Binary search on node IDs' },
        { id: 'B', text: 'DFS with recursion call-stack tracking (detecting back edges) or Kahn algorithm' },
        { id: 'C', text: 'Sorting edge weights with Kruskal' },
        { id: 'D', text: 'Computing the convex hull' },
      ],
      correctOptionId: 'B',
      explanation: 'Cycle in directed graphs corresponds to a back edge during DFS traversal or incomplete vertex resolution in Kahn topological sort.',
    },
    {
      id: 'cs14',
      skill: 'Computer Networks',
      difficulty: ProficiencyLevel.BEGINNER,
      questionText: 'What is the primary role of the Domain Name System (DNS)?',
      options: [
        { id: 'A', text: 'Encrypting browser web sockets' },
        { id: 'B', text: 'Translating human-readable domain names (e.g. google.com) into numerical IP addresses' },
        { id: 'C', text: 'Caching video streaming files' },
        { id: 'D', text: 'Allocating router MAC addresses' },
      ],
      correctOptionId: 'B',
      explanation: 'DNS maps hostname strings to IP addresses (A/AAAA records) using hierarchical distributed resolution.',
    },
    {
      id: 'cs15',
      skill: 'Data Structures & Algorithms',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What is the worst-case time complexity of QuickSort when a naive pivot strategy is chosen on a sorted array?',
      options: [
        { id: 'A', text: 'O(log n)' },
        { id: 'B', text: 'O(n)' },
        { id: 'C', text: 'O(n log n)' },
        { id: 'D', text: 'O(n²)' },
      ],
      correctOptionId: 'D',
      explanation: 'Picking extreme elements as pivots produces skewed partitions of size (n-1) and 0, resulting in O(n²) recursive call depth.',
    },
  ];

  for (const q of csCoreQuestions) {
    const skillId = skillsMap[q.skill] || skillsMap['Data Structures & Algorithms'];
    await prisma.questionBank.upsert({
      where: { id: q.id },
      update: {
        assessmentId: 'asmt-cs-core',
        skillId,
        difficulty: q.difficulty,
        questionText: q.questionText,
        options: q.options,
        correctOptionId: q.correctOptionId,
        explanation: q.explanation,
        status: QuestionStatus.APPROVED,
      },
      create: {
        id: q.id,
        assessmentId: 'asmt-cs-core',
        skillId,
        difficulty: q.difficulty,
        questionText: q.questionText,
        options: q.options,
        correctOptionId: q.correctOptionId,
        explanation: q.explanation,
        status: QuestionStatus.APPROVED,
      }
    });
  }
  console.log('[Assessment Sync] 15 CS Core questions synced.');

  // 6. Seed Questions for Cloud DevOps
  const cloudDevopsQuestions = [
    {
      id: 'cl1',
      skill: 'Docker & Containerization',
      difficulty: ProficiencyLevel.BEGINNER,
      questionText: 'What is the primary architectural difference between a Docker container and a traditional Virtual Machine?',
      options: [
        { id: 'A', text: 'Containers bundle their own hypervisor and independent OS kernel' },
        { id: 'B', text: 'Containers share the host operating system kernel and isolate user-space processes' },
        { id: 'C', text: 'Virtual machines run without CPU hardware virtualization' },
        { id: 'D', text: 'Docker containers only support compiled C++ applications' },
      ],
      correctOptionId: 'B',
      explanation: 'Containers share the host kernel via Linux cgroups and namespaces, whereas VMs run a complete guest OS on a hypervisor.',
    },
    {
      id: 'cl2',
      skill: 'Docker & Containerization',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'Why are multi-stage Docker builds recommended for production deployments?',
      options: [
        { id: 'A', text: 'They compile code on multiple remote machines in parallel' },
        { id: 'B', text: 'They discard build-time compilers and dev dependencies to produce lean, secure runtime images' },
        { id: 'C', text: 'They replace Kubernetes clusters entirely' },
        { id: 'D', text: 'They eliminate Dockerfile layer caching' },
      ],
      correctOptionId: 'B',
      explanation: 'Multi-stage builds leave compilers and dev dependencies in the build stage, copying only static binaries or production bundles into the minimal release image.',
    },
    {
      id: 'cl3',
      skill: 'Cloud & Distributed Systems',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'In Kubernetes architecture, what is the smallest deployable compute unit that can be created and managed?',
      options: [
        { id: 'A', text: 'Cluster Node' },
        { id: 'B', text: 'Pod' },
        { id: 'C', text: 'Deployment Replica' },
        { id: 'D', text: 'Ingress Controller' },
      ],
      correctOptionId: 'B',
      explanation: 'A Pod wraps one or more tightly-coupled containers that share networking namespace and storage volumes.',
    },
    {
      id: 'cl4',
      skill: 'Linux System Administration',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'Which Linux command displays active listening network sockets, associated process IDs, and port numbers?',
      options: [
        { id: 'A', text: 'ss -tulpn (or netstat -tulpn)' },
        { id: 'B', text: 'cat /etc/resolv.conf' },
        { id: 'C', text: 'chmod 755 /var/log' },
        { id: 'D', text: 'traceroute 127.0.0.1' },
      ],
      correctOptionId: 'A',
      explanation: 'ss -tulpn displays TCP (-t), UDP (-u), listening (-l), process ID (-p), and numeric ports (-n).',
    },
    {
      id: 'cl5',
      skill: 'CI/CD Pipelines',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What is the key distinction between Continuous Delivery and Continuous Deployment?',
      options: [
        { id: 'A', text: 'Continuous Delivery requires no automated testing' },
        { id: 'B', text: 'Continuous Deployment automatically releases every validated build to production without manual gatekeeping' },
        { id: 'C', text: 'Continuous Delivery only works on cloud servers' },
        { id: 'D', text: 'They are identical concepts' },
      ],
      correctOptionId: 'B',
      explanation: 'Continuous Delivery prepares releases automatically for human approval; Continuous Deployment deploys every green build to production automatically.',
    },
    {
      id: 'cl6',
      skill: 'Cloud & Distributed Systems',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What does "Infrastructure as Code" (IaC) tools like Terraform provide for engineering teams?',
      options: [
        { id: 'A', text: 'Translates Python scripts to Docker images' },
        { id: 'B', text: 'Allows automated, version-controlled, and repeatable provisioning of cloud infrastructure' },
        { id: 'C', text: 'Replaces database SQL queries' },
        { id: 'D', text: 'Monitors client browser frame rates' },
      ],
      correctOptionId: 'B',
      explanation: 'IaC declares declarative infrastructure configs in version control, eliminating manual configuration drift.',
    },
    {
      id: 'cl7',
      skill: 'Cloud & Distributed Systems',
      difficulty: ProficiencyLevel.ADVANCED,
      questionText: 'In high-availability web systems, what is the primary benefit of Blue-Green deployment strategy?',
      options: [
        { id: 'A', text: 'Reduces database storage by half' },
        { id: 'B', text: 'Provides zero-downtime releases and rapid rollback capability by switching traffic between two identical production environments' },
        { id: 'C', text: 'Allows running containers without port binding' },
        { id: 'D', text: 'Eliminates SSL certificates' },
      ],
      correctOptionId: 'B',
      explanation: 'Blue-Green runs two identical environments; router flips traffic to the new Green version instantly, and rolls back to Blue with zero disruption if faults arise.',
    },
    {
      id: 'cl8',
      skill: 'Linux System Administration',
      difficulty: ProficiencyLevel.BEGINNER,
      questionText: 'What permissions are set on a file with the command `chmod 644 app.js`?',
      options: [
        { id: 'A', text: 'Full permissions (rwx) for everyone' },
        { id: 'B', text: 'Read/Write for Owner (6), Read-only for Group (4), Read-only for Others (4)' },
        { id: 'C', text: 'Execute only for Owner' },
        { id: 'D', text: 'Read/Write for Group only' },
      ],
      correctOptionId: 'B',
      explanation: '6 (rw- = 4+2) for user, 4 (r-- = 4) for group, 4 (r-- = 4) for other users.',
    },
    {
      id: 'cl9',
      skill: 'Cloud & Distributed Systems',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'Why is a Reverse Proxy (such as Nginx) commonly placed at the edge in front of backend microservices?',
      options: [
        { id: 'A', text: 'To compile frontend TypeScript into binaries' },
        { id: 'B', text: 'To perform SSL termination, rate limiting, load balancing, and reverse routing' },
        { id: 'C', text: 'To replace relational database indexes' },
        { id: 'D', text: 'To host DNS nameservers' },
      ],
      correctOptionId: 'B',
      explanation: 'Reverse proxies centralize TLS termination, HTTP caching, DDoS mitigation, and load-balancing before forwarding to upstream backend nodes.',
    },
    {
      id: 'cl10',
      skill: 'Docker & Containerization',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'In a Dockerfile, what is the critical difference between ENTRYPOINT and CMD?',
      options: [
        { id: 'A', text: 'ENTRYPOINT sets the default immutable command; CMD provides default arguments that can be overridden at runtime' },
        { id: 'B', text: 'ENTRYPOINT only works on Windows' },
        { id: 'C', text: 'CMD runs during docker build; ENTRYPOINT runs during docker push' },
        { id: 'D', text: 'There is no difference' },
      ],
      correctOptionId: 'A',
      explanation: 'ENTRYPOINT defines the executable binary; CMD provides default flags that CLI parameters override at `docker run`.',
    },
  ];

  for (const q of cloudDevopsQuestions) {
    const skillId = skillsMap[q.skill] || skillsMap['Docker & Containerization'];
    for (const targetAsmtId of ['asmt-cloud-devops', 'asmt-cloud-role']) {
      await prisma.questionBank.upsert({
        where: { id: `${q.id}-${targetAsmtId}` },
        update: {
          assessmentId: targetAsmtId,
          skillId,
          difficulty: q.difficulty,
          questionText: q.questionText,
          options: q.options,
          correctOptionId: q.correctOptionId,
          explanation: q.explanation,
          status: QuestionStatus.APPROVED,
        },
        create: {
          id: `${q.id}-${targetAsmtId}`,
          assessmentId: targetAsmtId,
          skillId,
          difficulty: q.difficulty,
          questionText: q.questionText,
          options: q.options,
          correctOptionId: q.correctOptionId,
          explanation: q.explanation,
          status: QuestionStatus.APPROVED,
        }
      });
    }
  }
  console.log('[Assessment Sync] Cloud & DevOps questions synced.');

  // 7. Seed Questions for FullStack Core & React & Node
  const fullstackQuestions = [
    {
      id: 'q1',
      skill: 'React.js',
      difficulty: ProficiencyLevel.BEGINNER,
      questionText: 'Which React hook is specifically designed to perform side effects such as data fetching or DOM subscriptions?',
      options: [
        { id: 'A', text: 'useState' },
        { id: 'B', text: 'useEffect' },
        { id: 'C', text: 'useMemo' },
        { id: 'D', text: 'useCallback' },
      ],
      correctOptionId: 'B',
      explanation: 'useEffect manages side effects like data fetching and subscriptions after component rendering.',
    },
    {
      id: 'q2',
      skill: 'React.js',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What is the primary architectural purpose of the Virtual DOM diffing reconciliation algorithm?',
      options: [
        { id: 'A', text: 'Bypasses JavaScript execution entirely' },
        { id: 'B', text: 'Calculates the minimal number of real DOM mutations to update UI efficiently' },
        { id: 'C', text: 'Stores state directly on browser storage' },
        { id: 'D', text: 'Forces automatic multi-threaded web worker rendering' },
      ],
      correctOptionId: 'B',
      explanation: 'Virtual DOM compares in-memory tree snapshots and applies minimal batch mutations to the browser DOM.',
    },
    {
      id: 'q3',
      skill: 'React.js',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'When using useCallback in a React component, what is its primary performance benefit?',
      options: [
        { id: 'A', text: 'Prevents unnecessary re-renders of child components that receive callbacks as props' },
        { id: 'B', text: 'Automatically memoizes heavy calculations' },
        { id: 'C', text: 'Runs code asynchronously on a background thread' },
        { id: 'D', text: 'Cancels pending HTTP requests' },
      ],
      correctOptionId: 'A',
      explanation: 'useCallback returns a memoized callback reference that only changes when its dependencies change, preventing child re-renders.',
    },
    {
      id: 'q4',
      skill: 'React.js',
      difficulty: ProficiencyLevel.ADVANCED,
      questionText: 'In React 18, how does useTransition improve the user experience during expensive state updates?',
      options: [
        { id: 'A', text: 'It creates CSS keyframe animations automatically' },
        { id: 'B', text: 'It marks non-urgent updates as interruptible so urgent interactions remain responsive' },
        { id: 'C', text: 'It replaces useEffect for lifecycle management' },
        { id: 'D', text: 'It stores state in indexedDB' },
      ],
      correctOptionId: 'B',
      explanation: 'useTransition marks state updates as transitions, keeping input clicks and typing responsive while re-renders prepare.',
    },
    {
      id: 'q5',
      skill: 'React.js',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What is a key difference between controlled and uncontrolled form inputs in React?',
      options: [
        { id: 'A', text: 'Controlled components have their value handled by React component state via props' },
        { id: 'B', text: 'Controlled components cannot use event listeners' },
        { id: 'C', text: 'Uncontrolled inputs are deprecated in modern React' },
        { id: 'D', text: 'Uncontrolled inputs require Redux' },
      ],
      correctOptionId: 'A',
      explanation: 'In controlled components, the input value is bound to React state via value and onChange handlers.',
    },
    {
      id: 'q6',
      skill: 'Node.js & Express',
      difficulty: ProficiencyLevel.BEGINNER,
      questionText: 'Which phrase accurately describes Node.js architecture for I/O operations?',
      options: [
        { id: 'A', text: 'Multi-threaded synchronous blocking I/O' },
        { id: 'B', text: 'Single-threaded event-driven non-blocking I/O model' },
        { id: 'C', text: 'Kernel-only bytecode execution' },
        { id: 'D', text: 'Hardware-isolated pipeline engine' },
      ],
      correctOptionId: 'B',
      explanation: 'Node.js uses an event loop on a single main thread to delegate non-blocking I/O operations to libuv.',
    },
    {
      id: 'q7',
      skill: 'Node.js & Express',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'In an Express.js middleware function, what occurs if next() is not called and no response is returned?',
      options: [
        { id: 'A', text: 'The server reboots automatically' },
        { id: 'B', text: 'The client request will hang indefinitely until timeout' },
        { id: 'C', text: 'The route handler executes immediately' },
        { id: 'D', text: 'An HTTP 404 is sent automatically' },
      ],
      correctOptionId: 'B',
      explanation: 'If middleware neither ends the HTTP request-response cycle nor calls next(), the request remains stalled until timeout.',
    },
    {
      id: 'q8',
      skill: 'Node.js & Express',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What is the purpose of the libuv threadpool in Node.js?',
      options: [
        { id: 'A', text: 'Compiles V8 JavaScript to C++ binary' },
        { id: 'B', text: 'Handles asynchronous file system, DNS, and crypto operations off the main thread' },
        { id: 'C', text: 'Renders React components on server' },
        { id: 'D', text: 'Manages browser DOM events' },
      ],
      correctOptionId: 'B',
      explanation: 'Libuv maintains a default pool of 4 worker threads for synchronous OS operations like fs, crypto, and zlib.',
    },
    {
      id: 'q9',
      skill: 'Node.js & Express',
      difficulty: ProficiencyLevel.ADVANCED,
      questionText: 'How should you properly structure error handling middleware in an Express.js application?',
      options: [
        { id: 'A', text: 'Use a function with 4 arguments: (err, req, res, next) placed at the end of routes' },
        { id: 'B', text: 'Wrap every express route in try-catch without next()' },
        { id: 'C', text: 'Use process.on("uncaughtException") to reply to clients' },
        { id: 'D', text: 'Place middleware before body-parser' },
      ],
      correctOptionId: 'A',
      explanation: 'Express recognizes error handling middleware specifically by arity 4: (err, req, res, next), mounted after all routes.',
    },
    {
      id: 'q10',
      skill: 'Node.js & Express',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'In Node.js Streams, why is .pipe() or stream.pipeline() preferred over buffering data entirely in memory?',
      options: [
        { id: 'A', text: 'Buffers are limited to 1MB' },
        { id: 'B', text: 'Streams provide automatic backpressure management and process data in chunks without RAM spikes' },
        { id: 'C', text: 'Streams automatically compress files' },
        { id: 'D', text: 'Streams convert JSON to XML' },
      ],
      correctOptionId: 'B',
      explanation: 'Streams handle backpressure automatically, ensuring slow consumers do not cause fast producers to overwhelm RAM.',
    },
    {
      id: 'q11',
      skill: 'PostgreSQL & SQL Optimization',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What is the primary function of a B-Tree index in a relational PostgreSQL database?',
      options: [
        { id: 'A', text: 'Encrypts column data on disk' },
        { id: 'B', text: 'Accelerates lookups and range queries by reducing table disk block reads' },
        { id: 'C', text: 'Enforces JSON schema validation' },
        { id: 'D', text: 'Defragmentates database memory buffers' },
      ],
      correctOptionId: 'B',
      explanation: 'B-Tree indexes maintain a sorted balanced tree that allows logarithmic O(log n) lookups and efficient range scans.',
    },
    {
      id: 'q12',
      skill: 'PostgreSQL & SQL Optimization',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What command in PostgreSQL allows you to inspect the query execution plan and cost estimates?',
      options: [
        { id: 'A', text: 'ANALYZE TABLE' },
        { id: 'B', text: 'EXPLAIN ANALYZE <query>' },
        { id: 'C', text: 'SHOW EXECUTION' },
        { id: 'D', text: 'INSPECT QUERY' },
      ],
      correctOptionId: 'B',
      explanation: 'EXPLAIN ANALYZE runs the SQL statement and prints actual node execution timings, sequential vs index scans, and row counts.',
    },
    {
      id: 'q13',
      skill: 'PostgreSQL & SQL Optimization',
      difficulty: ProficiencyLevel.ADVANCED,
      questionText: 'In ACID transactions, what does the "I" (Isolation) guarantee against?',
      options: [
        { id: 'A', text: 'Data loss during power outage' },
        { id: 'B', text: 'Concurrent transactions interfering with each other and causing dirty reads' },
        { id: 'C', text: 'Foreign key cascade failure' },
        { id: 'D', text: 'Disk fragmentation' },
      ],
      correctOptionId: 'B',
      explanation: 'Isolation controls transaction visibility to avoid phenomena like dirty reads, non-repeatable reads, and phantom reads.',
    },
    {
      id: 'q14',
      skill: 'PostgreSQL & SQL Optimization',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What is the "N+1 Query Problem" in ORMs and how is it typically resolved?',
      options: [
        { id: 'A', text: 'Executing 1 query for parents and N queries for children; resolved using eager loading or JOINs' },
        { id: 'B', text: 'Having N+1 foreign keys; resolved by deleting indexes' },
        { id: 'C', text: 'Opening N+1 database connection pools' },
        { id: 'D', text: 'Running queries N+1 times on error' },
      ],
      correctOptionId: 'A',
      explanation: 'The N+1 problem occurs when an ORM issues 1 query for parent records and separate queries for each child, fixed by JOIN or `include`.',
    },
    {
      id: 'q15',
      skill: 'PostgreSQL & SQL Optimization',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'Which index type in PostgreSQL is specifically optimized for full-text search and indexing array/JSONB column elements?',
      options: [
        { id: 'A', text: 'Hash Index' },
        { id: 'B', text: 'GIN (Generalized Inverted Index)' },
        { id: 'C', text: 'BRIN Index' },
        { id: 'D', text: 'Clustered Index' },
      ],
      correctOptionId: 'B',
      explanation: 'GIN indexes are inverted indexes designed for items containing multiple elements, such as arrays, full-text documents, and JSONB.',
    },
  ];

  for (const q of fullstackQuestions) {
    const skillId = skillsMap[q.skill] || skillsMap['React.js'];
    // Seed for fullstack, react, and node assessments
    for (const targetAsmtId of ['asmt-fullstack-core', 'asmt-react-frontend', 'asmt-node-backend']) {
      await prisma.questionBank.upsert({
        where: { id: `${q.id}-${targetAsmtId}` },
        update: {
          assessmentId: targetAsmtId,
          skillId,
          difficulty: q.difficulty,
          questionText: q.questionText,
          options: q.options,
          correctOptionId: q.correctOptionId,
          explanation: q.explanation,
          status: QuestionStatus.APPROVED,
        },
        create: {
          id: `${q.id}-${targetAsmtId}`,
          assessmentId: targetAsmtId,
          skillId,
          difficulty: q.difficulty,
          questionText: q.questionText,
          options: q.options,
          correctOptionId: q.correctOptionId,
          explanation: q.explanation,
          status: QuestionStatus.APPROVED,
        }
      });
    }
  }
  // 8. Seed Questions for AI & ML
  const aiMlQuestions = [
    {
      id: 'ai1',
      skill: 'Machine Learning Models',
      difficulty: ProficiencyLevel.BEGINNER,
      questionText: 'What is the fundamental difference between Supervised Learning and Unsupervised Learning?',
      options: [
        { id: 'A', text: 'Supervised learning requires GPU acceleration; unsupervised does not' },
        { id: 'B', text: 'Supervised learning trains models on labeled input-output pairs; unsupervised discovers hidden patterns in unlabeled data' },
        { id: 'C', text: 'Unsupervised learning only works on numerical data' },
        { id: 'D', text: 'Supervised learning cannot predict continuous numbers' },
      ],
      correctOptionId: 'B',
      explanation: 'Supervised learning learns a mapping from labeled input-output pairs; unsupervised algorithms find intrinsic data structures without labels.',
    },
    {
      id: 'ai2',
      skill: 'Model Evaluation Metrics',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'In binary classification evaluation, what is the mathematical formula for Precision?',
      options: [
        { id: 'A', text: 'True Positives / (True Positives + False Negatives)' },
        { id: 'B', text: 'True Positives / (True Positives + False Positives)' },
        { id: 'C', text: '(True Positives + True Negatives) / Total Samples' },
        { id: 'D', text: 'False Positives / (True Positives + True Negatives)' },
      ],
      correctOptionId: 'B',
      explanation: 'Precision measures out of all predicted positives, how many were truly positive: TP / (TP + FP).',
    },
    {
      id: 'ai3',
      skill: 'Machine Learning Models',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'What is "Overfitting" in machine learning and how does L2 Regularization (Ridge) counteract it?',
      options: [
        { id: 'A', text: 'Model fails on training data; L2 adds more training layers' },
        { id: 'B', text: 'Model memorizes noise and specific training examples; L2 penalizes large weights by adding squared weight penalties to loss' },
        { id: 'C', text: 'Model has too few parameters; L2 duplicates feature columns' },
        { id: 'D', text: 'Overfitting is caused by learning rate decay' },
      ],
      correctOptionId: 'B',
      explanation: 'L2 regularization adds lambda * sum(w_i^2) to the cost function, shrinking weights smoothly toward zero to reduce variance.',
    },
    {
      id: 'ai4',
      skill: 'Machine Learning Models',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'In Gradient Descent optimization, what is the role of the Learning Rate (alpha) hyperparameter?',
      options: [
        { id: 'A', text: 'Determines the number of training epochs' },
        { id: 'B', text: 'Controls the step size taken in the opposite direction of the gradient to reach minimum loss' },
        { id: 'C', text: 'Normalizes dataset columns between 0 and 1' },
        { id: 'D', text: 'Sets the batch size for cross-validation' },
      ],
      correctOptionId: 'B',
      explanation: 'The learning rate scales the gradient step: too large causes divergence, too small causes slow convergence.',
    },
    {
      id: 'ai5',
      skill: 'Python for Data',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'In Python NumPy library, what does the concept of "Broadcasting" enable?',
      options: [
        { id: 'A', text: 'Transmitting arrays across TCP sockets' },
        { id: 'B', text: 'Performing arithmetic operations between arrays of differing but compatible shapes without copying memory' },
        { id: 'C', text: 'Formatting floating point output to string' },
        { id: 'D', text: 'Multithreaded CPU parallelization' },
      ],
      correctOptionId: 'B',
      explanation: 'NumPy broadcasting stretches compatible trailing dimensions without memory copies to execute vectorized arithmetic.',
    },
    {
      id: 'ai6',
      skill: 'Neural Network Basics',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'Why is the ReLU (Rectified Linear Unit) activation function widely preferred over Sigmoid in deep hidden layers?',
      options: [
        { id: 'A', text: 'ReLU bounds output strictly between -1 and 1' },
        { id: 'B', text: 'ReLU avoids the vanishing gradient problem for positive inputs and is computationally fast max(0, x)' },
        { id: 'C', text: 'ReLU is completely differentiable at zero' },
        { id: 'D', text: 'ReLU converts classification to regression' },
      ],
      correctOptionId: 'B',
      explanation: 'ReLU gradient is constant 1 for x > 0, preventing exponential decay of backpropagated gradients in deep architectures.',
    },
    {
      id: 'ai7',
      skill: 'Model Evaluation Metrics',
      difficulty: ProficiencyLevel.ADVANCED,
      questionText: 'What does the ROC-AUC (Receiver Operating Characteristic - Area Under Curve) metric evaluate?',
      options: [
        { id: 'A', text: 'Training loss convergence over epochs' },
        { id: 'B', text: 'The classification performance across all possible classification decision thresholds (True Positive Rate vs False Positive Rate)' },
        { id: 'C', text: 'The number of outliers in the dataset' },
        { id: 'D', text: 'GPU memory consumption during inference' },
      ],
      correctOptionId: 'B',
      explanation: 'ROC-AUC plots Sensitivity against (1 - Specificity) across decision thresholds, measuring overall ranking capability.',
    },
    {
      id: 'ai8',
      skill: 'Machine Learning Models',
      difficulty: ProficiencyLevel.INTERMEDIATE,
      questionText: 'Which popular ensemble technique builds multiple decision trees on bootstrap samples and aggregates their predictions by voting or averaging?',
      options: [
        { id: 'A', text: 'Support Vector Machine' },
        { id: 'B', text: 'Random Forest' },
        { id: 'C', text: 'Logistic Regression' },
        { id: 'D', text: 'K-Nearest Neighbors' },
      ],
      correctOptionId: 'B',
      explanation: 'Random Forest uses bootstrap aggregating (bagging) with random feature subsets to reduce variance over single decision trees.',
    },
  ];

  for (const q of aiMlQuestions) {
    const skillId = skillsMap[q.skill] || skillsMap['Machine Learning Models'];
    for (const targetAsmtId of ['asmt-ai-ml', 'asmt-ai-role', 'asmt-backend-role']) {
      await prisma.questionBank.upsert({
        where: { id: `${q.id}-${targetAsmtId}` },
        update: {
          assessmentId: targetAsmtId,
          skillId,
          difficulty: q.difficulty,
          questionText: q.questionText,
          options: q.options,
          correctOptionId: q.correctOptionId,
          explanation: q.explanation,
          status: QuestionStatus.APPROVED,
        },
        create: {
          id: `${q.id}-${targetAsmtId}`,
          assessmentId: targetAsmtId,
          skillId,
          difficulty: q.difficulty,
          questionText: q.questionText,
          options: q.options,
          correctOptionId: q.correctOptionId,
          explanation: q.explanation,
          status: QuestionStatus.APPROVED,
        }
      });
    }
  }
  console.log('[Assessment Sync] AI & ML questions synced.');

  console.log('[Assessment Sync] All assessments and question banks successfully synchronized!');
}

if (process.argv[1]?.includes('seed_all_assessments')) {
  syncAllAssessments()
    .then(() => {
      console.log('Finished successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Sync failed:', err);
      process.exit(1);
    });
}
