import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Timer,
  Bookmark,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Code2,
  LogOut,
  Send,
  HelpCircle,
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

interface QuestionOption {
  id: string;
  text: string;
}

interface AssessmentQuestion {
  index: number;
  id: string;
  skillName: string;
  difficulty: string;
  questionText: string;
  options: QuestionOption[];
}

const DEFAULT_QUESTIONS: AssessmentQuestion[] = [
  // React.js (Questions 1 - 5)
  {
    index: 0,
    id: 'q1',
    skillName: 'React.js',
    difficulty: 'BEGINNER',
    questionText: 'Which React hook is specifically designed to perform side effects such as data fetching or DOM subscriptions?',
    options: [
      { id: 'A', text: 'useState' },
      { id: 'B', text: 'useEffect' },
      { id: 'C', text: 'useMemo' },
      { id: 'D', text: 'useCallback' },
    ],
  },
  {
    index: 1,
    id: 'q2',
    skillName: 'React.js',
    difficulty: 'INTERMEDIATE',
    questionText: 'What is the primary architectural purpose of the Virtual DOM diffing reconciliation algorithm?',
    options: [
      { id: 'A', text: 'Bypasses JavaScript execution entirely' },
      { id: 'B', text: 'Calculates the minimal number of real DOM mutations to update UI efficiently' },
      { id: 'C', text: 'Stores state directly on browser storage' },
      { id: 'D', text: 'Forces automatic multi-threaded web worker rendering' },
    ],
  },
  {
    index: 2,
    id: 'q3',
    skillName: 'React.js',
    difficulty: 'INTERMEDIATE',
    questionText: 'When using useCallback in a React component, what is its primary performance benefit?',
    options: [
      { id: 'A', text: 'Prevents unnecessary re-renders of child components that receive callbacks as props' },
      { id: 'B', text: 'Automatically memoizes heavy calculations' },
      { id: 'C', text: 'Runs code asynchronously on a background thread' },
      { id: 'D', text: 'Cancels pending HTTP requests' },
    ],
  },
  {
    index: 3,
    id: 'q4',
    skillName: 'React.js',
    difficulty: 'ADVANCED',
    questionText: 'In React 18, how does useTransition improve the user experience during expensive state updates?',
    options: [
      { id: 'A', text: 'It creates CSS keyframe animations automatically' },
      { id: 'B', text: 'It marks non-urgent updates as interruptible so urgent interactions remain responsive' },
      { id: 'C', text: 'It replaces useEffect for lifecycle management' },
      { id: 'D', text: 'It stores state in indexedDB' },
    ],
  },
  {
    index: 4,
    id: 'q5',
    skillName: 'React.js',
    difficulty: 'INTERMEDIATE',
    questionText: 'What is a key difference between controlled and uncontrolled form inputs in React?',
    options: [
      { id: 'A', text: 'Controlled components have their value handled by React component state via props' },
      { id: 'B', text: 'Controlled components cannot use event listeners' },
      { id: 'C', text: 'Uncontrolled inputs are deprecated in modern React' },
      { id: 'D', text: 'Uncontrolled inputs require Redux' },
    ],
  },

  // Node.js & Express (Questions 6 - 10)
  {
    index: 5,
    id: 'q6',
    skillName: 'Node.js & Express',
    difficulty: 'BEGINNER',
    questionText: 'Which phrase accurately describes Node.js architecture for I/O operations?',
    options: [
      { id: 'A', text: 'Multi-threaded synchronous blocking I/O' },
      { id: 'B', text: 'Single-threaded event-driven non-blocking I/O model' },
      { id: 'C', text: 'Kernel-only bytecode execution' },
      { id: 'D', text: 'Hardware-isolated pipeline engine' },
    ],
  },
  {
    index: 6,
    id: 'q7',
    skillName: 'Node.js & Express',
    difficulty: 'INTERMEDIATE',
    questionText: 'In an Express.js middleware function, what occurs if next() is not called and no response is returned?',
    options: [
      { id: 'A', text: 'The server reboots automatically' },
      { id: 'B', text: 'The client request will hang indefinitely until timeout' },
      { id: 'C', text: 'The route handler executes immediately' },
      { id: 'D', text: 'An HTTP 404 is sent automatically' },
    ],
  },
  {
    index: 7,
    id: 'q8',
    skillName: 'Node.js & Express',
    difficulty: 'INTERMEDIATE',
    questionText: 'What is the purpose of the libuv threadpool in Node.js?',
    options: [
      { id: 'A', text: 'Compiles V8 JavaScript to C++ binary' },
      { id: 'B', text: 'Handles asynchronous file system, DNS, and crypto operations off the main thread' },
      { id: 'C', text: 'Renders React components on server' },
      { id: 'D', text: 'Manages browser DOM events' },
    ],
  },
  {
    index: 8,
    id: 'q9',
    skillName: 'Node.js & Express',
    difficulty: 'ADVANCED',
    questionText: 'How should you properly structure error handling middleware in an Express.js application?',
    options: [
      { id: 'A', text: 'Use a function with 4 arguments: (err, req, res, next) placed at the end of routes' },
      { id: 'B', text: 'Wrap every express route in try-catch without next()' },
      { id: 'C', text: 'Use process.on("uncaughtException") to reply to clients' },
      { id: 'D', text: 'Place middleware before body-parser' },
    ],
  },
  {
    index: 9,
    id: 'q10',
    skillName: 'Node.js & Express',
    difficulty: 'INTERMEDIATE',
    questionText: 'Why are Streams preferred over fs.readFile when sending large files in Node.js?',
    options: [
      { id: 'A', text: 'Streams compress files into zip format' },
      { id: 'B', text: 'Streams process data chunk-by-chunk without loading the entire file into memory' },
      { id: 'C', text: 'Streams encrypt files automatically' },
      { id: 'D', text: 'Streams bypass network sockets' },
    ],
  },

  // PostgreSQL & SQL Optimization (Questions 11 - 15)
  {
    index: 10,
    id: 'q11',
    skillName: 'PostgreSQL & SQL Optimization',
    difficulty: 'INTERMEDIATE',
    questionText: 'What is the primary function of a B-Tree index in a relational PostgreSQL database?',
    options: [
      { id: 'A', text: 'Encrypts column data on disk' },
      { id: 'B', text: 'Accelerates lookups and range queries by reducing table disk block reads' },
      { id: 'C', text: 'Enforces JSON schema validation' },
      { id: 'D', text: 'Defragmentates database memory buffers' },
    ],
  },
  {
    index: 11,
    id: 'q12',
    skillName: 'PostgreSQL & SQL Optimization',
    difficulty: 'INTERMEDIATE',
    questionText: 'What command in PostgreSQL allows you to inspect the query execution plan and cost estimates?',
    options: [
      { id: 'A', text: 'ANALYZE TABLE' },
      { id: 'B', text: 'EXPLAIN ANALYZE <query>' },
      { id: 'C', text: 'SHOW EXECUTION' },
      { id: 'D', text: 'INSPECT QUERY' },
    ],
  },
  {
    index: 12,
    id: 'q13',
    skillName: 'PostgreSQL & SQL Optimization',
    difficulty: 'ADVANCED',
    questionText: 'In ACID transactions, what does the "I" (Isolation) guarantee against?',
    options: [
      { id: 'A', text: 'Data loss during power outage' },
      { id: 'B', text: 'Concurrent transactions interfering with each other and causing dirty reads' },
      { id: 'C', text: 'Syntax errors in SQL statements' },
      { id: 'D', text: 'Database disk overflow' },
    ],
  },
  {
    index: 13,
    id: 'q14',
    skillName: 'PostgreSQL & SQL Optimization',
    difficulty: 'INTERMEDIATE',
    questionText: 'What is the "N+1 Query Problem" in ORMs and how is it typically resolved?',
    options: [
      { id: 'A', text: 'Executing 1 query for parents and N queries for children; resolved using eager loading or JOINs' },
      { id: 'B', text: 'Having N+1 foreign keys; resolved by deleting indexes' },
      { id: 'C', text: 'Exceeding database connection pool limits; resolved by adding RAM' },
      { id: 'D', text: 'Infinite recursion in recursive CTEs; resolved with LIMIT' },
    ],
  },
  {
    index: 14,
    id: 'q15',
    skillName: 'PostgreSQL & SQL Optimization',
    difficulty: 'INTERMEDIATE',
    questionText: 'Which index type in PostgreSQL is specifically optimized for full-text search and array containment?',
    options: [
      { id: 'A', text: 'Hash Index' },
      { id: 'B', text: 'GIN (Generalized Inverted Index)' },
      { id: 'C', text: 'BRIN (Block Range Index)' },
      { id: 'D', text: 'Spatial R-Tree' },
    ],
  },

  // Docker & System Architecture (Questions 16 - 20)
  {
    index: 15,
    id: 'q16',
    skillName: 'Docker & Containerization',
    difficulty: 'BEGINNER',
    questionText: 'What is the fundamental difference between a Docker container and a Virtual Machine?',
    options: [
      { id: 'A', text: 'Containers package the hypervisor and guest OS kernel' },
      { id: 'B', text: 'Containers share the host OS kernel and isolate user space, making them lightweight' },
      { id: 'C', text: 'Virtual machines do not require physical hardware' },
      { id: 'D', text: 'Docker containers only run Python programs' },
    ],
  },
  {
    index: 16,
    id: 'q17',
    skillName: 'Docker & Containerization',
    difficulty: 'INTERMEDIATE',
    questionText: 'Why are multi-stage Docker builds widely used in production web application deployments?',
    options: [
      { id: 'A', text: 'They run containers in multiple cloud regions simultaneously' },
      { id: 'B', text: 'They separate build dependencies from final runtime image to minimize image size and security surface' },
      { id: 'C', text: 'They eliminate the need for container registries' },
      { id: 'D', text: 'They replace Kubernetes clusters' },
    ],
  },
  {
    index: 17,
    id: 'q18',
    skillName: 'Docker & Containerization',
    difficulty: 'INTERMEDIATE',
    questionText: 'What does the CMD instruction in a Dockerfile define?',
    options: [
      { id: 'A', text: 'The default command executed when the container starts' },
      { id: 'B', text: 'The build-time compile script' },
      { id: 'C', text: 'The host port forwarding rule' },
      { id: 'D', text: 'The root password for the container' },
    ],
  },
  {
    index: 18,
    id: 'q19',
    skillName: 'Cloud & Distributed Systems',
    difficulty: 'ADVANCED',
    questionText: 'According to the CAP Theorem, what three guarantees cannot all be simultaneously achieved in a partition-tolerant network?',
    options: [
      { id: 'A', text: 'Capacity, Availability, Performance' },
      { id: 'B', text: 'Consistency, Availability, Partition Tolerance' },
      { id: 'C', text: 'Concurrency, Atomicity, Persistence' },
      { id: 'D', text: 'Compliance, Auditability, Privacy' },
    ],
  },
  {
    index: 19,
    id: 'q20',
    skillName: 'Cloud & Distributed Systems',
    difficulty: 'INTERMEDIATE',
    questionText: 'What is the primary role of a Reverse Proxy (such as Nginx) in front of an application server cluster?',
    options: [
      { id: 'A', text: 'Translates JavaScript to Python bytecode' },
      { id: 'B', text: 'Handles SSL termination, load balancing, compression, and request routing' },
      { id: 'C', text: 'Compiles database queries into binaries' },
      { id: 'D', text: 'Replaces DNS resolution servers' },
    ],
  },
];

const CS_CORE_QUESTIONS: AssessmentQuestion[] = [
  {
    index: 0,
    id: 'cs1',
    skillName: 'Data Structures & Algorithms',
    difficulty: 'BEGINNER',
    questionText: 'What is the average time complexity of searching for an element in a balanced Binary Search Tree (AVL or Red-Black Tree)?',
    options: [
      { id: 'A', text: 'O(1)' },
      { id: 'B', text: 'O(log n)' },
      { id: 'C', text: 'O(n)' },
      { id: 'D', text: 'O(n log n)' },
    ],
  },
  {
    index: 1,
    id: 'cs2',
    skillName: 'Operating Systems',
    difficulty: 'INTERMEDIATE',
    questionText: 'In modern operating systems, what is the primary purpose of virtual memory and demand paging?',
    options: [
      { id: 'A', text: 'Increases CPU clock frequency dynamically' },
      { id: 'B', text: 'Isolates process address spaces and allows programs larger than physical RAM to execute safely' },
      { id: 'C', text: 'Replaces hard drive storage with network cache' },
      { id: 'D', text: 'Enables kernel compilation at runtime' },
    ],
  },
  {
    index: 2,
    id: 'cs3',
    skillName: 'Operating Systems',
    difficulty: 'INTERMEDIATE',
    questionText: 'Which condition occurs when two or more concurrent processes are unable to proceed because each is waiting for a resource held by another?',
    options: [
      { id: 'A', text: 'Race condition' },
      { id: 'B', text: 'Deadlock' },
      { id: 'C', text: 'Segmentation fault' },
      { id: 'D', text: 'Buffer overrun' },
    ],
  },
  {
    index: 3,
    id: 'cs4',
    skillName: 'DBMS & Indexing',
    difficulty: 'INTERMEDIATE',
    questionText: 'In relational database normalization, what does Third Normal Form (3NF) strictly eliminate?',
    options: [
      { id: 'A', text: 'Duplicate column names' },
      { id: 'B', text: 'Transitive functional dependencies between non-primary key attributes' },
      { id: 'C', text: 'Foreign key constraints' },
      { id: 'D', text: 'Composite primary keys' },
    ],
  },
  {
    index: 4,
    id: 'cs5',
    skillName: 'Computer Networks',
    difficulty: 'BEGINNER',
    questionText: 'In the TCP protocol, what is the exact packet sequence exchanged to establish a reliable connection?',
    options: [
      { id: 'A', text: 'PING, PONG, ACK' },
      { id: 'B', text: 'SYN, SYN-ACK, ACK' },
      { id: 'C', text: 'FIN, ACK, FIN-ACK' },
      { id: 'D', text: 'REQ, RES, EST' },
    ],
  },
  {
    index: 5,
    id: 'cs6',
    skillName: 'Data Structures & Algorithms',
    difficulty: 'INTERMEDIATE',
    questionText: 'Which algorithm is optimal for finding the shortest path between two vertices in an unweighted graph?',
    options: [
      { id: 'A', text: 'Depth-First Search (DFS)' },
      { id: 'B', text: 'Breadth-First Search (BFS)' },
      { id: 'C', text: 'Prim algorithm' },
      { id: 'D', text: 'Bellman-Ford algorithm' },
    ],
  },
  {
    index: 6,
    id: 'cs7',
    skillName: 'DBMS & Indexing',
    difficulty: 'ADVANCED',
    questionText: 'What does the "A" (Atomicity) in DBMS ACID transactions guarantee?',
    options: [
      { id: 'A', text: 'Transactions execute asynchronously' },
      { id: 'B', text: 'All operations in a transaction succeed completely, or all are rolled back with zero partial state' },
      { id: 'C', text: 'Data is written to atomic memory units' },
      { id: 'D', text: 'Queries bypass table locking' },
    ],
  },
  {
    index: 7,
    id: 'cs8',
    skillName: 'Data Structures & Algorithms',
    difficulty: 'INTERMEDIATE',
    questionText: 'What data structure combination is traditionally used to implement an LRU (Least Recently Used) cache with O(1) get and put operations?',
    options: [
      { id: 'A', text: 'Array and Binary Heap' },
      { id: 'B', text: 'Hash Map and Doubly Linked List' },
      { id: 'C', text: 'Trie and Stack' },
      { id: 'D', text: 'Queue and Red-Black Tree' },
    ],
  },
  {
    index: 8,
    id: 'cs9',
    skillName: 'Operating Systems',
    difficulty: 'INTERMEDIATE',
    questionText: 'What critical operation occurs during a CPU context switch between two user-space processes?',
    options: [
      { id: 'A', text: 'Entire RAM is flushed to disk' },
      { id: 'B', text: 'Registers, Program Counter, and Stack Pointer are saved to PCB and restored for the target process' },
      { id: 'C', text: 'Network connection is disconnected' },
      { id: 'D', text: 'File systems are re-indexed' },
    ],
  },
  {
    index: 9,
    id: 'cs10',
    skillName: 'Computer Networks',
    difficulty: 'INTERMEDIATE',
    questionText: 'In the OSI 7-layer reference model, at which layer do TCP and UDP operate?',
    options: [
      { id: 'A', text: 'Network Layer (Layer 3)' },
      { id: 'B', text: 'Transport Layer (Layer 4)' },
      { id: 'C', text: 'Session Layer (Layer 5)' },
      { id: 'D', text: 'Data Link Layer (Layer 2)' },
    ],
  },
  {
    index: 10,
    id: 'cs11',
    skillName: 'DBMS & Indexing',
    difficulty: 'INTERMEDIATE',
    questionText: 'In SQL queries, what is the fundamental difference between the WHERE clause and the HAVING clause?',
    options: [
      { id: 'A', text: 'WHERE filters rows before aggregation; HAVING filters grouped rows after aggregation' },
      { id: 'B', text: 'WHERE is only used for integers; HAVING for strings' },
      { id: 'C', text: 'HAVING is deprecated in SQL:2016' },
      { id: 'D', text: 'They are identical and interchangeable' },
    ],
  },
  {
    index: 11,
    id: 'cs12',
    skillName: 'Operating Systems',
    difficulty: 'ADVANCED',
    questionText: 'What is "thrashing" in an operating system memory manager?',
    options: [
      { id: 'A', text: 'A hard drive mechanical failure' },
      { id: 'B', text: 'A state where the system spends more time servicing page faults and swapping than executing code' },
      { id: 'C', text: 'A multi-threaded locking race' },
      { id: 'D', text: 'Network bandwidth congestion' },
    ],
  },
  {
    index: 12,
    id: 'cs13',
    skillName: 'Data Structures & Algorithms',
    difficulty: 'ADVANCED',
    questionText: 'How can you detect a cycle in a directed graph in linear time O(V + E)?',
    options: [
      { id: 'A', text: 'Binary search on node IDs' },
      { id: 'B', text: 'DFS with recursion call-stack tracking (detecting back edges) or Kahn algorithm' },
      { id: 'C', text: 'Sorting edge weights with Kruskal' },
      { id: 'D', text: 'Computing the convex hull' },
    ],
  },
  {
    index: 13,
    id: 'cs14',
    skillName: 'Computer Networks',
    difficulty: 'BEGINNER',
    questionText: 'What is the primary role of the Domain Name System (DNS)?',
    options: [
      { id: 'A', text: 'Encrypting browser web sockets' },
      { id: 'B', text: 'Translating human-readable domain names (e.g. google.com) into numerical IP addresses' },
      { id: 'C', text: 'Caching video streaming files' },
      { id: 'D', text: 'Allocating router MAC addresses' },
    ],
  },
  {
    index: 14,
    id: 'cs15',
    skillName: 'Data Structures & Algorithms',
    difficulty: 'INTERMEDIATE',
    questionText: 'What is the worst-case time complexity of QuickSort when a naive pivot strategy is chosen on a sorted array?',
    options: [
      { id: 'A', text: 'O(log n)' },
      { id: 'B', text: 'O(n)' },
      { id: 'C', text: 'O(n log n)' },
      { id: 'D', text: 'O(n²)' },
    ],
  },
];

const CLOUD_DEVOPS_QUESTIONS: AssessmentQuestion[] = [
  {
    index: 0,
    id: 'cl1',
    skillName: 'Docker & Containerization',
    difficulty: 'BEGINNER',
    questionText: 'What is the primary architectural difference between a Docker container and a traditional Virtual Machine?',
    options: [
      { id: 'A', text: 'Containers bundle their own hypervisor and independent OS kernel' },
      { id: 'B', text: 'Containers share the host operating system kernel and isolate user-space processes' },
      { id: 'C', text: 'Virtual machines run without CPU hardware virtualization' },
      { id: 'D', text: 'Docker containers only support compiled C++ applications' },
    ],
  },
  {
    index: 1,
    id: 'cl2',
    skillName: 'Docker & Containerization',
    difficulty: 'INTERMEDIATE',
    questionText: 'Why are multi-stage Docker builds recommended for production deployments?',
    options: [
      { id: 'A', text: 'They compile code on multiple remote machines in parallel' },
      { id: 'B', text: 'They discard build-time compilers and dev dependencies to produce lean, secure runtime images' },
      { id: 'C', text: 'They replace Kubernetes clusters entirely' },
      { id: 'D', text: 'They eliminate Dockerfile layer caching' },
    ],
  },
  {
    index: 2,
    id: 'cl3',
    skillName: 'Cloud & Distributed Systems',
    difficulty: 'INTERMEDIATE',
    questionText: 'In Kubernetes architecture, what is the smallest deployable compute unit that can be created and managed?',
    options: [
      { id: 'A', text: 'Cluster Node' },
      { id: 'B', text: 'Pod' },
      { id: 'C', text: 'Deployment Replica' },
      { id: 'D', text: 'Ingress Controller' },
    ],
  },
  {
    index: 3,
    id: 'cl4',
    skillName: 'Linux System Administration',
    difficulty: 'INTERMEDIATE',
    questionText: 'Which Linux command displays active listening network sockets, associated process IDs, and port numbers?',
    options: [
      { id: 'A', text: 'ss -tulpn (or netstat -tulpn)' },
      { id: 'B', text: 'cat /etc/resolv.conf' },
      { id: 'C', text: 'chmod 755 /var/log' },
      { id: 'D', text: 'traceroute 127.0.0.1' },
    ],
  },
  {
    index: 4,
    id: 'cl5',
    skillName: 'CI/CD Pipelines',
    difficulty: 'INTERMEDIATE',
    questionText: 'What is the key distinction between Continuous Delivery and Continuous Deployment?',
    options: [
      { id: 'A', text: 'Continuous Delivery requires no automated testing' },
      { id: 'B', text: 'Continuous Deployment automatically releases every validated build to production without manual gatekeeping' },
      { id: 'C', text: 'Continuous Delivery only works on cloud servers' },
      { id: 'D', text: 'They are identical concepts' },
    ],
  },
  {
    index: 5,
    id: 'cl6',
    skillName: 'Cloud & Distributed Systems',
    difficulty: 'INTERMEDIATE',
    questionText: 'What does "Infrastructure as Code" (IaC) tools like Terraform provide for engineering teams?',
    options: [
      { id: 'A', text: 'Translates Python scripts to Docker images' },
      { id: 'B', text: 'Allows automated, version-controlled, and repeatable provisioning of cloud infrastructure' },
      { id: 'C', text: 'Replaces database SQL queries' },
      { id: 'D', text: 'Monitors client browser frame rates' },
    ],
  },
  {
    index: 6,
    id: 'cl7',
    skillName: 'Cloud & Distributed Systems',
    difficulty: 'ADVANCED',
    questionText: 'In high-availability web systems, what is the primary benefit of Blue-Green deployment strategy?',
    options: [
      { id: 'A', text: 'Reduces database storage by half' },
      { id: 'B', text: 'Provides zero-downtime releases and rapid rollback capability by switching traffic between two identical production environments' },
      { id: 'C', text: 'Allows running containers without port binding' },
      { id: 'D', text: 'Eliminates SSL certificates' },
    ],
  },
  {
    index: 7,
    id: 'cl8',
    skillName: 'Linux System Administration',
    difficulty: 'BEGINNER',
    questionText: 'What permissions are set on a file with the command `chmod 644 app.js`?',
    options: [
      { id: 'A', text: 'Full permissions (rwx) for everyone' },
      { id: 'B', text: 'Read/Write for Owner (6), Read-only for Group (4), Read-only for Others (4)' },
      { id: 'C', text: 'Execute only for Owner' },
      { id: 'D', text: 'Read/Write for Group only' },
    ],
  },
  {
    index: 8,
    id: 'cl9',
    skillName: 'Cloud & Distributed Systems',
    difficulty: 'INTERMEDIATE',
    questionText: 'Why is a Reverse Proxy (such as Nginx) commonly placed at the edge in front of backend microservices?',
    options: [
      { id: 'A', text: 'To compile frontend TypeScript into binaries' },
      { id: 'B', text: 'To perform SSL termination, rate limiting, load balancing, and reverse routing' },
      { id: 'C', text: 'To replace relational database indexes' },
      { id: 'D', text: 'To host DNS nameservers' },
    ],
  },
  {
    index: 9,
    id: 'cl10',
    skillName: 'Docker & Containerization',
    difficulty: 'INTERMEDIATE',
    questionText: 'In a Dockerfile, what is the critical difference between ENTRYPOINT and CMD?',
    options: [
      { id: 'A', text: 'ENTRYPOINT sets the default immutable command; CMD provides default arguments that can be overridden at runtime' },
      { id: 'B', text: 'ENTRYPOINT only works on Windows' },
      { id: 'C', text: 'CMD runs during docker build; ENTRYPOINT runs during docker push' },
      { id: 'D', text: 'There is no difference' },
    ],
  },
  {
    index: 10,
    id: 'cl11',
    skillName: 'Cloud & Distributed Systems',
    difficulty: 'ADVANCED',
    questionText: 'What is the role of a Kubernetes Service object with type `ClusterIP`?',
    options: [
      { id: 'A', text: 'Exposes the pod directly to the public internet' },
      { id: 'B', text: 'Provides a stable internal virtual IP address and DNS name to load-balance traffic among ephemeral pods' },
      { id: 'C', text: 'Assigns physical hardware MAC addresses' },
      { id: 'D', text: 'Persists disk storage when pods restart' },
    ],
  },
  {
    index: 11,
    id: 'cl12',
    skillName: 'CI/CD Pipelines',
    difficulty: 'INTERMEDIATE',
    questionText: 'Why is it critical practice to store API secrets in a Secrets Manager rather than hardcoding in Dockerfiles?',
    options: [
      { id: 'A', text: 'Docker will fail to compile if secrets exist' },
      { id: 'B', text: 'Dockerfile layers are cached and inspectable via `docker history`, which leaks plain-text credentials' },
      { id: 'C', text: 'Secrets managers compress Docker image sizes' },
      { id: 'D', text: 'Cloud firewalls block port 443' },
    ],
  },
  {
    index: 12,
    id: 'cl13',
    skillName: 'Cloud & Distributed Systems',
    difficulty: 'INTERMEDIATE',
    questionText: 'In AWS or cloud platforms, how does an Auto Scaling Group (ASG) operate?',
    options: [
      { id: 'A', text: 'Increases CPU clock frequency of existing instances' },
      { id: 'B', text: 'Automatically launches or terminates VM instances based on target CPU utilization or incoming traffic alarms' },
      { id: 'C', text: 'Rewrites application code for multi-threading' },
      { id: 'D', text: 'Compresses database log files' },
    ],
  },
  {
    index: 13,
    id: 'cl14',
    skillName: 'Cloud & Distributed Systems',
    difficulty: 'INTERMEDIATE',
    questionText: 'In cloud observability and DevOps, what is Prometheus primarily used for?',
    options: [
      { id: 'A', text: 'Git version control branching' },
      { id: 'B', text: 'Time-series metric collection, scraping HTTP endpoints, and triggering threshold alerts' },
      { id: 'C', text: 'Frontend UI layout design' },
      { id: 'D', text: 'Automating database table backups' },
    ],
  },
  {
    index: 14,
    id: 'cl15',
    skillName: 'Docker & Containerization',
    difficulty: 'INTERMEDIATE',
    questionText: 'What is the purpose of Docker volumes compared to container writable layers?',
    options: [
      { id: 'A', text: 'Volumes persist data independently of container lifecycles and provide high I/O performance' },
      { id: 'B', text: 'Volumes encrypt files with AES-256' },
      { id: 'C', text: 'Volumes are deleted when container stops' },
      { id: 'D', text: 'Volumes only store Docker images' },
    ],
  },
];

const AI_ML_QUESTIONS: AssessmentQuestion[] = [
  {
    index: 0,
    id: 'ai1',
    skillName: 'Machine Learning Models',
    difficulty: 'BEGINNER',
    questionText: 'What is the fundamental difference between Supervised Learning and Unsupervised Learning?',
    options: [
      { id: 'A', text: 'Supervised learning requires GPU acceleration; unsupervised does not' },
      { id: 'B', text: 'Supervised learning trains models on labeled input-output pairs; unsupervised discovers hidden patterns in unlabeled data' },
      { id: 'C', text: 'Unsupervised learning only works on numerical data' },
      { id: 'D', text: 'Supervised learning cannot predict continuous numbers' },
    ],
  },
  {
    index: 1,
    id: 'ai2',
    skillName: 'Model Evaluation Metrics',
    difficulty: 'INTERMEDIATE',
    questionText: 'In binary classification evaluation, what is the mathematical formula for Precision?',
    options: [
      { id: 'A', text: 'True Positives / (True Positives + False Negatives)' },
      { id: 'B', text: 'True Positives / (True Positives + False Positives)' },
      { id: 'C', text: '(True Positives + True Negatives) / Total Samples' },
      { id: 'D', text: 'False Positives / (True Positives + True Negatives)' },
    ],
  },
  {
    index: 2,
    id: 'ai3',
    skillName: 'Machine Learning Models',
    difficulty: 'INTERMEDIATE',
    questionText: 'What is "Overfitting" in machine learning and how does L2 Regularization (Ridge) counteract it?',
    options: [
      { id: 'A', text: 'Model fails on training data; L2 adds more training layers' },
      { id: 'B', text: 'Model memorizes noise and specific training examples; L2 penalizes large weights by adding squared weight penalties to loss' },
      { id: 'C', text: 'Model has too few parameters; L2 duplicates feature columns' },
      { id: 'D', text: 'Overfitting is caused by learning rate decay' },
    ],
  },
  {
    index: 3,
    id: 'ai4',
    skillName: 'Machine Learning Models',
    difficulty: 'INTERMEDIATE',
    questionText: 'In Gradient Descent optimization, what is the role of the Learning Rate (alpha) hyperparameter?',
    options: [
      { id: 'A', text: 'Determines the number of training epochs' },
      { id: 'B', text: 'Controls the step size taken in the opposite direction of the gradient to reach minimum loss' },
      { id: 'C', text: 'Normalizes dataset columns between 0 and 1' },
      { id: 'D', text: 'Sets the batch size for cross-validation' },
    ],
  },
  {
    index: 4,
    id: 'ai5',
    skillName: 'Python for Data',
    difficulty: 'INTERMEDIATE',
    questionText: 'In Python NumPy library, what does the concept of "Broadcasting" enable?',
    options: [
      { id: 'A', text: 'Transmitting arrays across TCP sockets' },
      { id: 'B', text: 'Performing arithmetic operations between arrays of differing but compatible shapes without copying memory' },
      { id: 'C', text: 'Formatting floating point output to string' },
      { id: 'D', text: 'Multithreaded CPU parallelization' },
    ],
  },
  {
    index: 5,
    id: 'ai6',
    skillName: 'Python for Data',
    difficulty: 'BEGINNER',
    questionText: 'In Pandas DataFrames, what is the distinction between `.loc[]` and `.iloc[]` indexing?',
    options: [
      { id: 'A', text: '.loc is label-based (column/index names); .iloc is integer position-based (0 to n-1)' },
      { id: 'B', text: '.loc is deprecated in modern Pandas' },
      { id: 'C', text: '.iloc only accesses single rows' },
      { id: 'D', text: '.loc can only filter boolean series' },
    ],
  },
  {
    index: 6,
    id: 'ai7',
    skillName: 'Neural Network Basics',
    difficulty: 'INTERMEDIATE',
    questionText: 'Why is the ReLU (Rectified Linear Unit) activation function widely preferred over Sigmoid in deep hidden layers?',
    options: [
      { id: 'A', text: 'ReLU bounds output strictly between -1 and 1' },
      { id: 'B', text: 'ReLU avoids the vanishing gradient problem for positive inputs and is computationally fast max(0, x)' },
      { id: 'C', text: 'ReLU is completely differentiable at zero' },
      { id: 'D', text: 'ReLU converts classification to regression' },
    ],
  },
  {
    index: 7,
    id: 'ai8',
    skillName: 'Model Evaluation Metrics',
    difficulty: 'ADVANCED',
    questionText: 'What does the ROC-AUC (Receiver Operating Characteristic - Area Under Curve) metric evaluate?',
    options: [
      { id: 'A', text: 'Training loss convergence over epochs' },
      { id: 'B', text: 'The classification performance across all possible classification decision thresholds (True Positive Rate vs False Positive Rate)' },
      { id: 'C', text: 'The number of outliers in the dataset' },
      { id: 'D', text: 'GPU memory consumption during inference' },
    ],
  },
  {
    index: 8,
    id: 'ai9',
    skillName: 'Machine Learning Models',
    difficulty: 'INTERMEDIATE',
    questionText: 'Which unsupervised clustering algorithm partitions N data points into K clusters by iteratively updating centroids?',
    options: [
      { id: 'A', text: 'Linear Regression' },
      { id: 'B', text: 'K-Means Clustering' },
      { id: 'C', text: 'Naive Bayes' },
      { id: 'D', text: 'Decision Tree Classifier' },
    ],
  },
  {
    index: 9,
    id: 'ai10',
    skillName: 'Machine Learning Models',
    difficulty: 'INTERMEDIATE',
    questionText: 'In machine learning theory, what fundamental relationship is described by the "Bias-Variance Tradeoff"?',
    options: [
      { id: 'A', text: 'High bias causes underfitting (too simple); high variance causes overfitting (overly sensitive to training noise)' },
      { id: 'B', text: 'Bias represents dataset size; variance represents training time' },
      { id: 'C', text: 'Higher variance always yields higher test accuracy' },
      { id: 'D', text: 'Zero bias and zero variance can be achieved with small datasets' },
    ],
  },
  {
    index: 10,
    id: 'ai11',
    skillName: 'Python for Data',
    difficulty: 'INTERMEDIATE',
    questionText: 'What is the primary memory advantage of using Python Generators (with `yield`) over regular list returns for big data processing?',
    options: [
      { id: 'A', text: 'Generators encrypt data automatically' },
      { id: 'B', text: 'Generators produce values lazily on-demand one by one instead of loading the entire dataset into RAM' },
      { id: 'C', text: 'Generators bypass the Python GIL' },
      { id: 'D', text: 'Generators convert data to C++ pointers' },
    ],
  },
  {
    index: 11,
    id: 'ai12',
    skillName: 'Machine Learning Models',
    difficulty: 'INTERMEDIATE',
    questionText: 'Which popular ensemble technique builds multiple decision trees on bootstrap samples and aggregates their predictions by voting or averaging?',
    options: [
      { id: 'A', text: 'Support Vector Machine' },
      { id: 'B', text: 'Random Forest' },
      { id: 'C', text: 'Logistic Regression' },
      { id: 'D', text: 'K-Nearest Neighbors' },
    ],
  },
  {
    index: 12,
    id: 'ai13',
    skillName: 'Neural Network Basics',
    difficulty: 'ADVANCED',
    questionText: 'Which loss function is mathematically standard for training multi-class classification neural networks with Softmax output?',
    options: [
      { id: 'A', text: 'Mean Squared Error (MSE)' },
      { id: 'B', text: 'Categorical Cross-Entropy Loss' },
      { id: 'C', text: 'Hinge Loss' },
      { id: 'D', text: 'Mean Absolute Percentage Error' },
    ],
  },
  {
    index: 13,
    id: 'ai14',
    skillName: 'Python for Data',
    difficulty: 'INTERMEDIATE',
    questionText: 'In Pandas, which method is used to impute or fill missing `NaN` values across a DataFrame?',
    options: [
      { id: 'A', text: 'df.dropna()' },
      { id: 'B', text: 'df.fillna(value)' },
      { id: 'C', text: 'df.replace_null()' },
      { id: 'D', text: 'df.clear_nan()' },
    ],
  },
  {
    index: 14,
    id: 'ai15',
    skillName: 'Model Evaluation Metrics',
    difficulty: 'INTERMEDIATE',
    questionText: 'In class-imbalanced datasets (e.g. fraud detection where 99% are negative), why is standard Accuracy a deceptive metric?',
    options: [
      { id: 'A', text: 'A trivial model that always predicts negative achieves 99% accuracy while catching zero positive fraud cases' },
      { id: 'B', text: 'Accuracy calculation cannot handle floats' },
      { id: 'C', text: 'Accuracy is only valid for regression problems' },
      { id: 'D', text: 'Accuracy requires balanced GPU memory' },
    ],
  },
];

function getTrackQuestions(trackId?: string): { title: string; durationMinutes: number; questions: AssessmentQuestion[] } {
  if (trackId?.includes('cs-core')) {
    return {
      title: 'CS Core, Operating Systems & Algorithms Diagnostic',
      durationMinutes: 30,
      questions: CS_CORE_QUESTIONS,
    };
  }
  if (trackId?.includes('cloud')) {
    return {
      title: trackId.includes('role')
        ? 'Cloud & DevOps Platform Benchmark Diagnostic'
        : 'Cloud Architecture, Docker & DevOps Diagnostic',
      durationMinutes: trackId.includes('role') ? 45 : 30,
      questions: CLOUD_DEVOPS_QUESTIONS,
    };
  }
  if (trackId?.includes('ai')) {
    return {
      title: trackId.includes('role')
        ? 'AI & Machine Learning Platform Benchmark Diagnostic'
        : 'AI, Machine Learning & Python Foundations Diagnostic',
      durationMinutes: trackId.includes('role') ? 45 : 30,
      questions: AI_ML_QUESTIONS,
    };
  }
  if (trackId?.includes('backend')) {
    return {
      title: trackId.includes('role')
        ? 'Backend Platform Developer Benchmark Diagnostic'
        : 'Node.js, Express & Database Systems Diagnostic',
      durationMinutes: trackId.includes('role') ? 45 : 30,
      questions: DEFAULT_QUESTIONS.slice(5, 20).map((q, idx) => ({ ...q, index: idx })),
    };
  }
  if (trackId?.includes('react-frontend')) {
    return {
      title: 'React.js & Modern Frontend Architecture Diagnostic',
      durationMinutes: 25,
      questions: DEFAULT_QUESTIONS.slice(0, 15).map((q, idx) => ({ ...q, index: idx })),
    };
  }
  // Default Comprehensive Full-Stack Role Assessment
  return {
    title: 'Core Full-Stack Competency Diagnostic',
    durationMinutes: 45,
    questions: DEFAULT_QUESTIONS,
  };
}

export const S05AssessmentRunner: React.FC = () => {
  const navigate = useNavigate();
  const { id: assessmentId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const attemptId = searchParams.get('attemptId');
  const [activeAttemptId, setActiveAttemptId] = useState<string | null>(attemptId);
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [resolvedAssessmentId, setResolvedAssessmentId] = useState<string>(assessmentId || '');
  const [assessmentTitle, setAssessmentTitle] = useState('Diagnostic Assessment');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // User selections: map of questionId -> selectedOptionId
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  // Flagged questions set
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set());

  // Countdown timer in seconds
  const [timeLeft, setTimeLeft] = useState(45 * 60);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isSubmittingRef = useRef(false);
  const hasAutoSubmittedRef = useRef(false);

  // Initialize or fetch questions for attempt
  useEffect(() => {
    async function loadAttempt() {
      try {
        setLoading(true);
        if (assessmentId) {
          const res = await api.post<{
            attemptId: string;
            assessmentId?: string;
            title: string;
            durationMinutes: number;
            questions: AssessmentQuestion[];
          }>(`/assessments/${assessmentId}/start`);

          if (res.success && res.data && res.data.questions && res.data.questions.length > 0) {
            if (res.data.assessmentId) {
              setResolvedAssessmentId(res.data.assessmentId);
            }
            setAssessmentTitle(res.data.title);
            setDurationMinutes(res.data.durationMinutes);
            setTimeLeft(res.data.durationMinutes * 60);
            setQuestions(res.data.questions);
            if (res.data.attemptId) {
              setActiveAttemptId(res.data.attemptId);
            }
            return;
          }
        }

        // Fallback track-specific questions (CS Core, Cloud/DevOps, AI/ML, Full-Stack)
        const trackData = getTrackQuestions(assessmentId);
        setAssessmentTitle(trackData.title);
        setDurationMinutes(trackData.durationMinutes);
        setTimeLeft(trackData.durationMinutes * 60);
        setQuestions(trackData.questions);
      } catch (err) {
        console.warn('Backend unavailable, initializing track-specific questions', err);
        const trackData = getTrackQuestions(assessmentId);
        setAssessmentTitle(trackData.title);
        setDurationMinutes(trackData.durationMinutes);
        setTimeLeft(trackData.durationMinutes * 60);
        setQuestions(trackData.questions);
      } finally {
        setLoading(false);
      }
    }

    loadAttempt();
  }, [assessmentId]);

  // Timer Countdown Effect (runs once per second cleanly without interval recreation)
  useEffect(() => {
    if (loading) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [loading]);

  // Trigger auto-submit exactly once when countdown hits 0
  useEffect(() => {
    if (!loading && timeLeft === 0 && !hasAutoSubmittedRef.current) {
      hasAutoSubmittedRef.current = true;
      handleSubmitAssessment();
    }
  }, [loading, timeLeft]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQuestion = questions[currentIndex];

  const handleSelectOption = (optionId: string) => {
    if (!currentQuestion) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionId,
    }));
  };

  const toggleFlagCurrent = () => {
    if (!currentQuestion) return;
    setFlaggedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) {
        next.delete(currentQuestion.id);
      } else {
        next.add(currentQuestion.id);
      }
      return next;
    });
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleSubmitAssessment = async () => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setSubmitting(true);
    setError(null);

    try {
      let targetAttemptId = activeAttemptId || attemptId || searchParams.get('attemptId');

      // If still no valid targetAttemptId, attempt to start one before submitting
      if (!targetAttemptId && assessmentId) {
        try {
          const startRes = await api.post<{ attemptId: string }>(`/assessments/${assessmentId}/start`);
          if (startRes.success && startRes.data?.attemptId) {
            targetAttemptId = startRes.data.attemptId;
            setActiveAttemptId(targetAttemptId);
          }
        } catch (e) {
          console.warn('Could not auto-start attempt before submit', e);
        }
      }

      if (!targetAttemptId) {
        targetAttemptId = assessmentId ? `att-${assessmentId}` : 'demo-attempt';
      }

      const answersPayload = Object.entries(selectedAnswers).map(([qId, optId]) => ({
        questionId: qId,
        selectedOptionId: optId,
        timeSpentSeconds: 60,
      }));

      const res = await api.post<{
        evaluation: {
          attemptId: string;
          assessmentId?: string;
          assessmentTitle?: string;
          overallScorePercentage?: number;
          totalQuestions?: number;
          correctAnswers?: number;
          completedAt?: string;
          readinessSummary?: { updatedScore: number; milestoneBand: string };
        };
      }>(`/assessments/attempts/${targetAttemptId}/submit`, {
        answers: answersPayload,
      });

      if (!res.success || !res.data?.evaluation) {
        const errMsg = res.error?.message || 'Unable to submit assessment to the server. Please verify your session and try again.';
        setError(errMsg);
        setShowSubmitModal(true);
        return;
      }

      const evaluation = res.data.evaluation;
      const finalAttemptId = evaluation.attemptId || targetAttemptId;
      const finalAssessmentId = evaluation.assessmentId || resolvedAssessmentId || assessmentId || '';
      const finalTitle = evaluation.assessmentTitle || assessmentTitle;

      // Persist the authoritative submitted attempt immediately to localStorage so the
      // dashboard Card 2 & activity table show the exact test that was just completed
      const latestAttemptCache = {
        id: finalAttemptId,
        userId: user?.id || '',
        assessmentId: finalAssessmentId,
        assessmentTitle: finalTitle,
        totalScore: evaluation.overallScorePercentage ?? 0,
        totalQuestions: evaluation.totalQuestions ?? questions.length,
        correctAnswers: evaluation.correctAnswers ?? 0,
        status: 'SUBMITTED',
        completedAt: evaluation.completedAt || new Date().toISOString(),
        assessment: { id: finalAssessmentId, title: finalTitle },
      };
      try {
        localStorage.setItem('skillbridge_latest_attempt', JSON.stringify(latestAttemptCache));
      } catch {}

      // Sync updated readiness score from server response immediately
      if (evaluation.readinessSummary?.updatedScore != null) {
        const { saveStudentProfile } = await import('../../data/studentProfileData');
        saveStudentProfile(
          {
            readinessScore: evaluation.readinessSummary.updatedScore,
            readinessBand: (evaluation.readinessSummary.milestoneBand as any) || 'Intermediate Milestone',
          },
          false
        );
      } else {
        const rRes = await api.get<{ readiness: { overallScore: number; milestoneBand: string } }>('/student/readiness');
        if (rRes.success && rRes.data?.readiness) {
          const { saveStudentProfile } = await import('../../data/studentProfileData');
          saveStudentProfile(
            {
              readinessScore: rRes.data.readiness.overallScore,
              readinessBand: rRes.data.readiness.milestoneBand as any,
            },
            false
          );
        }
      }

      // Notify any mounted views to refresh immediately
      window.dispatchEvent(new Event('skillbridge_attempt_submitted'));
      window.dispatchEvent(new Event('skillbridge_student_profile_updated'));
      window.dispatchEvent(new Event('skillbridge_advisees_updated'));

      setShowSubmitModal(false);
      navigate(`/student/assessments/attempts/${finalAttemptId}/results`);
    } catch (err: any) {
      console.error('Submission failed', err);
      setError(err?.message || 'Unexpected error while submitting assessment. Please try again.');
      setShowSubmitModal(true);
    } finally {
      isSubmittingRef.current = false;
      setSubmitting(false);
    }
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const totalCount = questions.length;
  const unansweredCount = totalCount - answeredCount;

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-[#061426] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#1b304c] border-t-[#4d8eff] rounded-full animate-spin"></div>
          <span className="text-sm font-semibold text-[#8c909f]">Loading Question Bank & Instructions...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-[#061426] text-[#d6e3fe] flex flex-col pt-16">
      {/* Top Header Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#061426]/95 backdrop-blur-md border-b border-[#1b304c] h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-lg text-white">SkillBridge</span>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-[#04b4a2]/20 border border-[#4fdbc8]/40 text-[#4fdbc8] text-[10px] font-bold uppercase tracking-wider">
              Diagnostic Runner
            </span>
          </div>
          <span className="text-[#424754] hidden md:inline">|</span>
          <span className="text-xs text-[#c2c6d6] hidden md:inline truncate max-w-sm">
            {assessmentTitle}
          </span>
        </div>

        {/* Timer & Exit Button */}
        <div className="flex items-center gap-4">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono font-bold text-sm ${
              timeLeft < 300
                ? 'bg-red-950/40 border-red-500/50 text-red-400 animate-pulse'
                : 'bg-[#0e1c2f] border-[#1b304c] text-[#4fdbc8]'
            }`}
          >
            <Timer className="w-4 h-4" />
            <span>{formatTimer(timeLeft)}</span>
          </div>

          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to pause or exit? Your responses are saved.')) {
                navigate('/student/assessments');
              }
            }}
            className="flex items-center gap-1.5 text-xs text-[#8c909f] hover:text-red-400 px-3 py-1.5 rounded-lg bg-[#0e1c2f] border border-[#1b304c] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>
      </header>

      {/* Question Stepper Palette Strip (1-N) */}
      <div className="w-full bg-[#020e21] border-b border-[#1b304c] px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-1.5">
            {questions.map((q, idx) => {
              const isAnswered = selectedAnswers[q.id] !== undefined;
              const isCurrent = idx === currentIndex;
              const isFlagged = flaggedQuestions.has(q.id);

              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`min-w-[32px] h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center relative ${
                    isCurrent
                      ? 'bg-[#4d8eff] text-[#00285d] ring-2 ring-[#adc6ff] shadow-[0_0_12px_rgba(77,142,255,0.4)]'
                      : isAnswered
                      ? 'bg-[#4fdbc8]/20 border border-[#4fdbc8]/50 text-[#4fdbc8]'
                      : isFlagged
                      ? 'bg-amber-950/40 border border-amber-400 text-amber-300'
                      : 'bg-[#132033] hover:bg-[#1d2a3e] border border-[#1b304c] text-[#8c909f]'
                  }`}
                  title={`Question ${idx + 1}`}
                >
                  {isFlagged && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 absolute top-0.5 right-0.5"></span>
                  )}
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-3 text-xs text-[#8c909f] shrink-0">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-[#4fdbc8]/40 border border-[#4fdbc8]"></span>
              Answered ({answeredCount})
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-amber-400"></span>
              Flagged ({flaggedQuestions.size})
            </span>
          </div>
        </div>
      </div>

      {/* Main Assessment Body */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Question & Options */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {currentQuestion ? (
            <div className="bg-[#0e1c2f] rounded-xl p-6 border border-[#1b304c] shadow-xl relative overflow-hidden flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-[#4d8eff] uppercase tracking-wider">
                    Question {(currentIndex + 1).toString().padStart(2, '0')} of {questions.length}
                  </span>
                  <span className="text-[#424754]">•</span>
                  <span className="px-2 py-0.5 rounded bg-[#132033] text-[#c2c6d6]">
                    {currentQuestion.skillName}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#28354a] text-[#8c909f] uppercase text-[10px] font-semibold">
                    {currentQuestion.difficulty}
                  </span>
                </div>

                <button
                  onClick={toggleFlagCurrent}
                  className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                    flaggedQuestions.has(currentQuestion.id)
                      ? 'bg-amber-950/40 border-amber-400 text-amber-300'
                      : 'bg-[#132033] border-[#1b304c] text-[#8c909f] hover:text-white'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{flaggedQuestions.has(currentQuestion.id) ? 'Flagged' : 'Flag for Review'}</span>
                </button>
              </div>

              {/* Question Text */}
              <div className="py-1">
                <h2 className="font-display font-medium text-base sm:text-lg text-white leading-relaxed">
                  {currentQuestion.questionText}
                </h2>
              </div>

              {/* Multiple Choice Radio Cards */}
              <div className="flex flex-col gap-3 pt-2">
                {currentQuestion.options.map((opt, optIdx) => {
                  const letter = String.fromCharCode(65 + optIdx);
                  const isSelected = selectedAnswers[currentQuestion.id] === opt.id;

                  return (
                    <label
                      key={opt.id}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`relative flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-[#132033] border-[#4d8eff] shadow-[0_0_12px_rgba(77,142,255,0.2)] ring-1 ring-[#4d8eff]'
                          : 'bg-[#061426] hover:bg-[#132033]/60 border-[#1b304c]'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${currentQuestion.id}`}
                        value={opt.id}
                        checked={isSelected}
                        onChange={() => handleSelectOption(opt.id)}
                        className="sr-only"
                      />
                      <div
                        className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 transition-colors ${
                          isSelected
                            ? 'bg-[#4d8eff] text-[#00285d]'
                            : 'bg-[#1d2a3e] text-[#c2c6d6]'
                        }`}
                      >
                        {letter}
                      </div>
                      <span className="text-sm text-[#d6e3fe] leading-relaxed">
                        {opt.text}
                      </span>
                    </label>
                  );
                })}
              </div>

              {/* Navigation Controls */}
              <div className="flex items-center justify-between pt-4 border-t border-[#1b304c] mt-2">
                <button
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  className="px-4 py-2 rounded-lg bg-[#132033] hover:bg-[#1d2a3e] text-xs font-semibold text-white border border-[#1b304c] flex items-center gap-1.5 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Previous
                </button>

                <div className="flex items-center gap-2">
                  {currentIndex === questions.length - 1 ? (
                    <button
                      onClick={() => setShowSubmitModal(true)}
                      className="px-5 py-2 rounded-lg bg-[#4fdbc8] hover:bg-[#4fdbc8]/90 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_14px_rgba(79,219,200,0.35)] transition-all"
                    >
                      <Send className="w-3.5 h-3.5" /> Review & Submit
                    </button>
                  ) : (
                    <button
                      onClick={handleNext}
                      className="px-5 py-2 rounded-lg bg-[#4d8eff] hover:bg-[#4d8eff]/90 text-[#00285d] font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_14px_rgba(77,142,255,0.35)] transition-all"
                    >
                      Next Question <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-[#8c909f]">No question loaded.</div>
          )}
        </div>

        {/* Right Column (4 cols): Attempt Summary & Submit */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <div className="bg-[#0e1c2f] rounded-xl p-5 border border-[#1b304c] flex flex-col gap-4 shadow-sm">
            <h3 className="font-display font-semibold text-sm text-white">Attempt Progression</h3>
            <div className="flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded bg-[#132033]">
                <span className="text-[#8c909f]">Total Items:</span>
                <span className="font-bold text-white">{totalCount}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded bg-[#132033]">
                <span className="text-[#8c909f]">Answered:</span>
                <span className="font-bold text-[#4fdbc8]">{answeredCount}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded bg-[#132033]">
                <span className="text-[#8c909f]">Unanswered:</span>
                <span className="font-bold text-amber-300">{unansweredCount}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded bg-[#132033]">
                <span className="text-[#8c909f]">Flagged for Review:</span>
                <span className="font-bold text-white">{flaggedQuestions.size}</span>
              </div>
            </div>

            <button
              onClick={() => setShowSubmitModal(true)}
              className="w-full mt-2 py-2.5 rounded-lg bg-[#2c6fdb] hover:bg-[#4d8eff] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <Send className="w-3.5 h-3.5" /> Submit Assessment
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#0e1c2f] border border-[#1b304c] text-xs text-[#8c909f] leading-relaxed">
            <strong className="text-white block mb-1">Academic Integrity Policy:</strong>
            Submissions are logged with timing and telemetry. Once submitted, answers are finalized and evaluated by the deterministic scoring engine.
          </div>
        </div>
      </main>

      {/* Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-[#020e21]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0e1c2f] border border-[#1b304c] rounded-xl p-6 flex flex-col gap-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#4d8eff]/20 text-[#4d8eff] flex items-center justify-center">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-white">Finalize & Submit?</h3>
                <p className="text-xs text-[#8c909f]">Evaluation results will be generated immediately.</p>
              </div>
            </div>

            <div className="p-3 bg-[#132033] rounded-lg text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#8c909f]">Answered Questions:</span>
                <strong className="text-[#4fdbc8]">{answeredCount} of {totalCount}</strong>
              </div>
              {unansweredCount > 0 && (
                <div className="flex justify-between text-amber-300">
                  <span>Unanswered Items:</span>
                  <strong>{unansweredCount} remaining</strong>
                </div>
              )}
            </div>

            {error && (
              <p className="text-xs text-red-400 bg-red-950/40 p-2 rounded border border-red-500/30">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowSubmitModal(false)}
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-[#132033] hover:bg-[#1d2a3e] text-xs font-semibold text-white"
              >
                Back to Test
              </button>
              <button
                onClick={handleSubmitAssessment}
                disabled={submitting}
                className="px-5 py-2 rounded-lg bg-[#4fdbc8] hover:bg-[#4fdbc8]/90 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-50"
              >
                {submitting ? 'Scoring Answers...' : 'Confirm Submission'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default S05AssessmentRunner;
