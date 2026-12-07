import { useState, useEffect } from 'react';
import { getStoredStudentProfile } from './studentProfileData';
import { api, tokenStore } from '../api/client';

export interface AdviseeStudent {
  id: string;
  studentId: string;
  fullName: string;
  avatarInitials: string;
  department: string;
  academicYear: string;
  cgpa: number;
  targetRole: string;
  readinessScore: number;
  readinessBand: 'Advanced Milestone' | 'Intermediate Milestone' | 'Developing Milestone' | 'Introductory Milestone';
  lastAssessmentDate: string;
  assignedAdvisorId: string;
  isAssignedAdvisee: boolean;
  activeProjectTitle: string;
  topSkills: { name: string; score: number }[];
  mentoringNotesCount: number;
  pendingMilestonesCount: number;
}

export interface ProjectMilestone {
  id: string;
  studentId: string;
  studentName: string;
  courseCode: string;
  courseName: string;
  title: string;
  description: string;
  deliverables: {
    name: string;
    type: string;
    size: string;
    url?: string;
  }[];
  submittedDate: string;
  status: 'PENDING_REVIEW' | 'APPROVED' | 'CHANGES_REQUESTED';
  statusLabel: string;
  grade?: number; // 0 to 100
  feedbackRemarks?: string;
  reviewedDate?: string;
}

const ADVISEES_STORAGE_KEY = 'skillbridge_advisees_v4';
const MILESTONES_STORAGE_KEY = 'skillbridge_project_milestones';
const ADVISEES_EVENT_KEY = 'skillbridge_advisees_updated';
const MILESTONES_EVENT_KEY = 'skillbridge_milestones_updated';

export function getStoredAdvisees(): AdviseeStudent[] {
  const dynamicStudent = getStoredStudentProfile();

  const defaultList: AdviseeStudent[] = [
    {
      id: 'adv-01',
      studentId: dynamicStudent.studentId || '2022CS045',
      fullName: dynamicStudent.fullName || 'Shikhaa Nagar',
      avatarInitials: 'SN',
      department: dynamicStudent.department || 'Computer Science & Engineering',
      academicYear: dynamicStudent.academicYear || '3rd Year B.Tech',
      cgpa: dynamicStudent.cgpa || 7.8,
      targetRole: 'Junior Full-Stack Software Engineer (Intern to Associate)',
      readinessScore: 79.8,
      readinessBand: 'Intermediate Milestone',
      lastAssessmentDate: 'Oct 18, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Task Scheduling & Telemetry Orchestrator (CS-304 Capstone)',
      topSkills: [
        { name: 'PostgreSQL & SQL Schema', score: 88 },
        { name: 'Node.js Runtime & Streams', score: 76 },
        { name: 'React.js Component Architecture', score: 73 },
      ],
      mentoringNotesCount: 3,
      pendingMilestonesCount: 1,
    },
    {
      id: 'adv-02',
      studentId: '2022CS108',
      fullName: 'Priya Sharma',
      avatarInitials: 'PS',
      department: 'Computer Science & Engineering',
      academicYear: '4th Year B.Tech',
      cgpa: 8.2,
      targetRole: 'Backend Platform Developer Trainee',
      readinessScore: 84,
      readinessBand: 'Advanced Milestone',
      lastAssessmentDate: 'Oct 12, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'High-Throughput Distributed Token Bucket Rate Limiter',
      topSkills: [
        { name: 'Distributed Systems & Microservices', score: 86 },
        { name: 'Database Scalability & Sharding', score: 84 },
        { name: 'TypeScript & Node.js Core', score: 82 },
      ],
      mentoringNotesCount: 2,
      pendingMilestonesCount: 1,
    },
    {
      id: 'adv-03',
      studentId: '2022IT061',
      fullName: 'Rohan Verma',
      avatarInitials: 'RV',
      department: 'Information Technology',
      academicYear: '3rd Year B.Tech',
      cgpa: 7.4,
      targetRole: 'Front-End UI Engineer (React / TypeScript)',
      readinessScore: 74,
      readinessBand: 'Intermediate Milestone',
      lastAssessmentDate: 'Oct 08, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Real-Time Telemetry Event Ingestion & WebSockets Hub',
      topSkills: [
        { name: 'Node.js & Asynchronous Event Loop', score: 78 },
        { name: 'SQL Query Optimization', score: 75 },
        { name: 'Docker & CI/CD Pipelines', score: 70 },
      ],
      mentoringNotesCount: 1,
      pendingMilestonesCount: 0,
    },
    {
      id: 'adv-04',
      studentId: '2022CS119',
      fullName: 'Ananya Iyer',
      avatarInitials: 'AI',
      department: 'Computer Science & Engineering',
      academicYear: '3rd Year B.Tech',
      cgpa: 7.1,
      targetRole: 'Applied AI & Python Data Engineer Intern',
      readinessScore: 68,
      readinessBand: 'Intermediate Milestone',
      lastAssessmentDate: 'Oct 02, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Accessible UI Component Library & Design Tokens Engine',
      topSkills: [
        { name: 'Web Accessibility & WCAG 2.1', score: 80 },
        { name: 'React.js & State Architecture', score: 70 },
        { name: 'REST & GraphQL Client Ingestion', score: 68 },
      ],
      mentoringNotesCount: 2,
      pendingMilestonesCount: 0,
    },
    {
      id: 'adv-05',
      studentId: '2022AI034',
      fullName: 'Vikram Joshi',
      avatarInitials: 'VJ',
      department: 'Artificial Intelligence & Data Science',
      academicYear: '4th Year B.Tech',
      cgpa: 6.9,
      targetRole: 'DevOps & Cloud Infrastructure Trainee',
      readinessScore: 54,
      readinessBand: 'Developing Milestone',
      lastAssessmentDate: 'Sep 29, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Vector Embeddings & High-Dimensional Search Pipeline',
      topSkills: [
        { name: 'Python Data Engineering & PyTorch', score: 65 },
        { name: 'PostgreSQL & Vector Databases', score: 62 },
      ],
      mentoringNotesCount: 3,
      pendingMilestonesCount: 1,
    },
    {
      id: 'adv-06',
      studentId: '2022EC088',
      fullName: 'Kavita Rao',
      avatarInitials: 'KR',
      department: 'Electronics & Communication Engineering',
      academicYear: '4th Year B.Tech',
      cgpa: 8.5,
      targetRole: 'Embedded Systems & IoT Telemetry Engineer',
      readinessScore: 88,
      readinessBand: 'Advanced Milestone',
      lastAssessmentDate: 'Sep 25, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'IoT Edge Telemetry Logger & Embedded Diagnostics Suite',
      topSkills: [
        { name: 'Embedded C & System Programming', score: 88 },
        { name: 'Git & Linux Shell Environments', score: 86 },
      ],
      mentoringNotesCount: 1,
      pendingMilestonesCount: 0,
    },
    {
      id: 'adv-07',
      studentId: '2022CS042',
      fullName: 'Aarav Patel',
      avatarInitials: 'AP',
      department: 'Computer Science & Engineering',
      academicYear: '4th Year B.Tech',
      cgpa: 8.4,
      targetRole: 'Distributed Telemetry & Cloud Engineer',
      readinessScore: 86,
      readinessBand: 'Advanced Milestone',
      lastAssessmentDate: 'Oct 20, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Distributed Trace Ingestion Console (CS-304 Capstone)',
      topSkills: [
        { name: 'Distributed Systems & Microservices', score: 90 },
        { name: 'Node.js Runtime & Streams', score: 85 },
        { name: 'PostgreSQL & Docker', score: 84 },
      ],
      mentoringNotesCount: 3,
      pendingMilestonesCount: 1,
    },
    {
      id: 'adv-08',
      studentId: '2022IT029',
      fullName: 'Sneha Kulkarni',
      avatarInitials: 'SK',
      department: 'Information Technology',
      academicYear: '3rd Year B.Tech',
      cgpa: 7.7,
      targetRole: 'Cloud Platform Associate',
      readinessScore: 76,
      readinessBand: 'Intermediate Milestone',
      lastAssessmentDate: 'Oct 16, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Cloud Infrastructure Telemetry (Industry Partner: DataScale Systems)',
      topSkills: [
        { name: 'Cloud Architecture & AWS', score: 80 },
        { name: 'Node.js & Express', score: 78 },
        { name: 'PostgreSQL Schema', score: 76 },
      ],
      mentoringNotesCount: 2,
      pendingMilestonesCount: 0,
    },
    {
      id: 'adv-09',
      studentId: '2022CS077',
      fullName: 'Neha Gupta',
      avatarInitials: 'NG',
      department: 'Computer Science & Engineering',
      academicYear: '4th Year B.Tech',
      cgpa: 8.1,
      targetRole: 'Full-Stack React/Node Engineer',
      readinessScore: 82,
      readinessBand: 'Advanced Milestone',
      lastAssessmentDate: 'Oct 22, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Concurrency Thread Safety & Race Condition Validator',
      topSkills: [
        { name: 'React Architecture & State', score: 86 },
        { name: 'Concurrency & Multi-Threading', score: 82 },
        { name: 'TypeScript & Node.js', score: 80 },
      ],
      mentoringNotesCount: 2,
      pendingMilestonesCount: 0,
    },
    {
      id: 'adv-10',
      studentId: '2022ME015',
      fullName: 'Rahul Deshmukh',
      avatarInitials: 'RD',
      department: 'Mechanical & Mechatronics',
      academicYear: '3rd Year B.Tech',
      cgpa: 7.3,
      targetRole: 'Automation & Systems Trainee',
      readinessScore: 70,
      readinessBand: 'Intermediate Milestone',
      lastAssessmentDate: 'Oct 25, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'High-Performance Automation Topology (RoboTech Automation Hub)',
      topSkills: [
        { name: 'PLC Logic & Edge Controllers', score: 78 },
        { name: 'Docker & Microcontrollers', score: 72 },
        { name: 'Python Automation', score: 70 },
      ],
      mentoringNotesCount: 1,
      pendingMilestonesCount: 0,
    },
    {
      id: 'adv-11',
      studentId: '2022CS014',
      fullName: 'Aditya Nair',
      avatarInitials: 'AN',
      department: 'Computer Science & Engineering',
      academicYear: '4th Year B.Tech',
      cgpa: 8.3,
      targetRole: 'Junior Full-Stack Software Engineer',
      readinessScore: 85,
      readinessBand: 'Advanced Milestone',
      lastAssessmentDate: 'Oct 26, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Enterprise SQL Optimization & ACID Ingestion Engine',
      topSkills: [
        { name: 'PostgreSQL Relational Design', score: 88 },
        { name: 'Node.js & Express Microservices', score: 84 },
        { name: 'React.js Component Architecture', score: 82 },
      ],
      mentoringNotesCount: 2,
      pendingMilestonesCount: 1,
    },
    {
      id: 'adv-12',
      studentId: '2022CS089',
      fullName: 'Meera Krishnan',
      avatarInitials: 'MK',
      department: 'Computer Science & Engineering',
      academicYear: '4th Year B.Tech',
      cgpa: 8.0,
      targetRole: 'Backend Platform Developer Trainee',
      readinessScore: 81,
      readinessBand: 'Advanced Milestone',
      lastAssessmentDate: 'Oct 27, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Healthcare Schema & HIPAA Compliance Pipeline (Nexus AI)',
      topSkills: [
        { name: 'TypeScript Core & Async Queues', score: 84 },
        { name: 'PostgreSQL Sharding', score: 82 },
        { name: 'REST & GraphQL APIs', score: 80 },
      ],
      mentoringNotesCount: 2,
      pendingMilestonesCount: 0,
    },
    {
      id: 'adv-13',
      studentId: '2022IT044',
      fullName: 'Karan Malhotra',
      avatarInitials: 'KM',
      department: 'Information Technology',
      academicYear: '3rd Year B.Tech',
      cgpa: 7.5,
      targetRole: 'Cloud Platform Developer Trainee',
      readinessScore: 75,
      readinessBand: 'Intermediate Milestone',
      lastAssessmentDate: 'Oct 28, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'High-Frequency Quantitative Ingestion Feed (Apex FinTech)',
      topSkills: [
        { name: 'Linux Shell & C++ Basics', score: 79 },
        { name: 'PostgreSQL Analytics', score: 76 },
        { name: 'Docker & CI/CD Pipelines', score: 74 },
      ],
      mentoringNotesCount: 1,
      pendingMilestonesCount: 0,
    },
    {
      id: 'adv-14',
      studentId: '2022AI051',
      fullName: 'Divya Sen',
      avatarInitials: 'DS',
      department: 'Artificial Intelligence & Data Science',
      academicYear: '4th Year B.Tech',
      cgpa: 8.6,
      targetRole: 'Applied AI & Machine Learning Engineer',
      readinessScore: 87,
      readinessBand: 'Advanced Milestone',
      lastAssessmentDate: 'Oct 29, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Sensor Fusion & Kinematics Control Suite (RoboTech)',
      topSkills: [
        { name: 'Python PyTorch & Tensor Computing', score: 90 },
        { name: 'Sensor Fusion & Edge Compute', score: 86 },
        { name: 'Vector Database Indexing', score: 85 },
      ],
      mentoringNotesCount: 2,
      pendingMilestonesCount: 1,
    },
    {
      id: 'adv-15',
      studentId: '2022CS132',
      fullName: 'Arjun Singhania',
      avatarInitials: 'AS',
      department: 'Computer Science & Engineering',
      academicYear: '3rd Year B.Tech',
      cgpa: 7.6,
      targetRole: 'Front-End UI Engineer (React / TypeScript)',
      readinessScore: 77,
      readinessBand: 'Intermediate Milestone',
      lastAssessmentDate: 'Oct 29, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Clinical Telemetry Real-Time Dashboard (Nexus Health)',
      topSkills: [
        { name: 'React.js & State Management', score: 82 },
        { name: 'TypeScript & Component Systems', score: 78 },
        { name: 'Tailwind CSS & WCAG Standards', score: 76 },
      ],
      mentoringNotesCount: 1,
      pendingMilestonesCount: 0,
    },
    {
      id: 'adv-16',
      studentId: '2022IT018',
      fullName: 'Pooja Hegde',
      avatarInitials: 'PH',
      department: 'Information Technology',
      academicYear: '3rd Year B.Tech',
      cgpa: 7.2,
      targetRole: 'Systems Quality & Automation Engineer',
      readinessScore: 71,
      readinessBand: 'Intermediate Milestone',
      lastAssessmentDate: 'Oct 30, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Predictive Diagnostic Ingestion Pipeline (Cortex Labs)',
      topSkills: [
        { name: 'Python Async IO & FastAPI', score: 76 },
        { name: 'PostgreSQL Relational Storage', score: 72 },
        { name: 'Continuous Integration Test Suites', score: 70 },
      ],
      mentoringNotesCount: 2,
      pendingMilestonesCount: 0,
    },
    {
      id: 'adv-17',
      studentId: '2022EC063',
      fullName: 'Tanmay Bhatia',
      avatarInitials: 'TB',
      department: 'Electronics & Communication',
      academicYear: '3rd Year B.Tech',
      cgpa: 6.8,
      targetRole: 'Hardware-Edge AI Firmware Trainee',
      readinessScore: 58,
      readinessBand: 'Developing Milestone',
      lastAssessmentDate: 'Oct 30, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Autonomous Navigation & Perception Edge Engine (Cortex Labs)',
      topSkills: [
        { name: 'Edge AI Inference on ARM', score: 68 },
        { name: 'C++ Systems Architecture', score: 60 },
        { name: 'Embedded Linux Kernel Drivers', score: 56 },
      ],
      mentoringNotesCount: 3,
      pendingMilestonesCount: 1,
    },
    {
      id: 'adv-18',
      studentId: '2022CS091',
      fullName: 'Ishita Banerjee',
      avatarInitials: 'IB',
      department: 'Computer Science & Engineering',
      academicYear: '4th Year B.Tech',
      cgpa: 7.9,
      targetRole: 'Database Reliability & Cloud Analyst',
      readinessScore: 79,
      readinessBand: 'Intermediate Milestone',
      lastAssessmentDate: 'Nov 01, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Cloud Container Orchestration & Security Gateway (SecureNet)',
      topSkills: [
        { name: 'Kubernetes & Docker Security', score: 82 },
        { name: 'Linux System Administration', score: 80 },
        { name: 'AWS Cloud Architecture', score: 78 },
      ],
      mentoringNotesCount: 1,
      pendingMilestonesCount: 0,
    },
    {
      id: 'adv-19',
      studentId: '2022AI022',
      fullName: 'Siddharth Mehta',
      avatarInitials: 'SM',
      department: 'Artificial Intelligence & Data Science',
      academicYear: '3rd Year B.Tech',
      cgpa: 6.7,
      targetRole: 'Data Engineering Pipelines Associate',
      readinessScore: 56,
      readinessBand: 'Developing Milestone',
      lastAssessmentDate: 'Nov 01, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Low-Latency Algorithmic Execution Audit (Apex FinTech)',
      topSkills: [
        { name: 'Python Financial Modeling', score: 64 },
        { name: 'SQL Query Optimization', score: 62 },
        { name: 'Kafka & Redis Streaming', score: 58 },
      ],
      mentoringNotesCount: 2,
      pendingMilestonesCount: 1,
    },
    {
      id: 'adv-20',
      studentId: '2022CS104',
      fullName: 'Ritu Choudhary',
      avatarInitials: 'RC',
      department: 'Computer Science & Engineering',
      academicYear: '4th Year B.Tech',
      cgpa: 8.2,
      targetRole: 'Enterprise Full-Stack Engineer',
      readinessScore: 83,
      readinessBand: 'Advanced Milestone',
      lastAssessmentDate: 'Nov 02, 2026',
      assignedAdvisorId: 'FAC-2024-ENG-089',
      isAssignedAdvisee: true,
      activeProjectTitle: 'Zero-Trust Cloud Governance & Microservice Hardening (SecureNet)',
      topSkills: [
        { name: 'Zero-Trust Infrastructure', score: 86 },
        { name: 'Docker & Kubernetes Containers', score: 84 },
        { name: 'Python Automation & CI/CD', score: 82 },
      ],
      mentoringNotesCount: 2,
      pendingMilestonesCount: 0,
    },
  ];

  try {
    const raw = localStorage.getItem(ADVISEES_STORAGE_KEY);
    let listToUse = defaultList;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === defaultList.length) {
        listToUse = parsed;
      } else {
        listToUse = defaultList;
        localStorage.setItem(ADVISEES_STORAGE_KEY, JSON.stringify(listToUse));
      }
    } else {
      localStorage.setItem(ADVISEES_STORAGE_KEY, JSON.stringify(defaultList));
    }

    // Ensure student 0 is synced with current dynamic student profile
    const dynScore = dynamicStudent.readinessScore ?? 79.8;
    const dynBand: 'Advanced Milestone' | 'Intermediate Milestone' | 'Developing Milestone' | 'Introductory Milestone' =
      dynScore >= 80 ? 'Advanced Milestone' : dynScore >= 60 ? 'Intermediate Milestone' : dynScore >= 40 ? 'Developing Milestone' : 'Introductory Milestone';

    return listToUse.map((item, idx) => {
      if (idx === 0 || item.studentId === dynamicStudent.studentId || item.fullName.toLowerCase().includes('shikha')) {
        return {
          ...item,
          studentId: dynamicStudent.studentId || item.studentId,
          fullName: dynamicStudent.fullName || item.fullName,
          department: dynamicStudent.department || item.department,
          cgpa: dynamicStudent.cgpa || item.cgpa,
          readinessScore: dynScore,
          readinessBand: dynBand,
        };
      }
      return item;
    });
  } catch (err) {
    console.warn('Error reading stored advisees:', err);
    return defaultList;
  }

  return defaultList;
}

export function saveAdvisees(list: AdviseeStudent[]): void {
  try {
    localStorage.setItem(ADVISEES_STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(ADVISEES_EVENT_KEY));
  } catch (err) {
    console.error('Error saving advisees:', err);
  }
}

export const INITIAL_MILESTONES: ProjectMilestone[] = [
  {
    id: 'mls-01',
    studentId: '2022CS045',
    studentName: 'Shikhaa Nagar',
    courseCode: 'CS-304',
    courseName: 'Systems Programming & Concurrency',
    title: 'Milestone 2: High-Throughput Stream Ingestion & Microservice Topology',
    description: 'System architecture diagram, Redis buffer caching benchmark, and Docker Compose deployment manifests for on-campus telemetry logging lab.',
    deliverables: [
      {
        name: 'CS304_Architecture_Topology_v2.pdf',
        type: 'PDF Document',
        size: '2.4 MB',
        url: 'https://res.cloudinary.com/bfs1sbgn/raw/upload/v1795886659/skillbridge/milestones/CS304_Architecture_Topology_v2.pdf',
      },
      { name: 'Stream_Ingestion_Benchmarks.csv', type: 'Data Sheet', size: '480 KB' },
      { name: 'docker-compose.telemetry.yml', type: 'Configuration', size: '4 KB' },
    ],
    submittedDate: 'Oct 22, 2026',
    status: 'PENDING_REVIEW',
    statusLabel: 'Pending Faculty Review',
  },
  {
    id: 'mls-02',
    studentId: '2022CS108',
    studentName: 'Priya Sharma',
    courseCode: 'CS-304',
    courseName: 'Systems Programming & Concurrency',
    title: 'Milestone 3: Token Bucket Distributed Rate Limiter Benchmark Suite',
    description: 'Concurrency stress testing harness with Go & Redis cluster. Achieved 99.9th percentile latency of < 4.2ms under 15,000 req/sec simulated load.',
    deliverables: [
      { name: 'Distributed_Rate_Limiter_Spec.pdf', type: 'PDF Document', size: '1.9 MB' },
      { name: 'Latency_Distribution_Chart.png', type: 'Image File', size: '820 KB' },
    ],
    submittedDate: 'Oct 24, 2026',
    status: 'PENDING_REVIEW',
    statusLabel: 'Pending Faculty Review',
  },
  {
    id: 'mls-03',
    studentId: '2022IT061',
    studentName: 'Rohan Verma',
    courseCode: 'CS-301',
    courseName: 'Advanced Data Structures & Algorithms',
    title: 'Milestone 1: WebSockets Multi-Client Connection Pool Test Harness',
    description: 'Stress testing relational database connections with Node.js and socket pooling under high network concurrency.',
    deliverables: [
      { name: 'Connection_Pool_Evaluation.pdf', type: 'PDF Document', size: '1.4 MB' },
    ],
    submittedDate: 'Oct 14, 2026',
    status: 'APPROVED',
    statusLabel: 'Approved with Distinction',
    grade: 92,
    feedbackRemarks: 'Excellent socket pool reuse metrics. Conforms directly with CS-301 concurrency rubric. Cleared for Milestone 2.',
    reviewedDate: 'Oct 16, 2026',
  },
  {
    id: 'mls-04',
    studentId: '2022CS042',
    studentName: 'Aarav Patel',
    courseCode: 'CS-304',
    courseName: 'Systems Programming & Concurrency',
    title: 'Milestone 2: Distributed Trace Ingestion Console & Benchmark Pipeline',
    description: 'Shared architecture benchmark logs, telemetry ingestion pipeline, and OpenTelemetry collector configs for evaluation.',
    deliverables: [
      { name: 'Distributed_Telemetry_Pipeline_Logs.pdf', type: 'PDF Document', size: '2.1 MB' },
      { name: 'Trace_Ingestion_Benchmarks.csv', type: 'Data Sheet', size: '620 KB' },
      { name: 'otel-collector-config.yaml', type: 'Configuration', size: '6 KB' },
    ],
    submittedDate: 'Nov 02, 2026',
    status: 'PENDING_REVIEW',
    statusLabel: 'Approaching Deadline',
  },
  {
    id: 'mls-05',
    studentId: '2022CS088',
    studentName: 'Maya Chen',
    courseCode: 'CS-304',
    courseName: 'Systems Programming & Concurrency',
    title: 'Milestone 2: Cloud Infrastructure Telemetry & Ingestion Lab',
    description: 'Candidate co-op telemetry framework with DataScale Systems. Evaluated log ingestion rates under high throughput.',
    deliverables: [
      { name: 'DataScale_Research_Proposal.pdf', type: 'PDF Document', size: '1.8 MB' },
      { name: 'Faculty_Advisor_CoSign_Form.pdf', type: 'Formal Form', size: '340 KB' },
    ],
    submittedDate: 'Oct 26, 2026',
    status: 'APPROVED',
    statusLabel: 'Approved',
    grade: 90,
    feedbackRemarks: 'Excellent research co-op deliverable. Co-sign approved by faculty advisor.',
    reviewedDate: 'Oct 28, 2026',
  },
  {
    id: 'mls-06',
    studentId: '2022CS055',
    studentName: 'Vikram Mehta',
    courseCode: 'CS-304',
    courseName: 'Systems Programming & Concurrency',
    title: 'Milestone 3: Concurrency Thread Safety & Race Condition Validator',
    description: 'Thread safety verification and memory barrier stress testing in Node.js event-loop workers.',
    deliverables: [
      { name: 'Thread_Dump_Analysis.pdf', type: 'PDF Document', size: '3.1 MB' },
      { name: 'Race_Condition_Benchmarks.csv', type: 'Data Sheet', size: '510 KB' },
    ],
    submittedDate: 'Oct 29, 2026',
    status: 'APPROVED',
    statusLabel: 'Approved',
    grade: 94,
    feedbackRemarks: 'Rigorous multi-worker test suite. Thorough demonstration of thread synchronization.',
    reviewedDate: 'Oct 31, 2026',
  },
  {
    id: 'mls-07',
    studentId: '2022CS099',
    studentName: 'Ananya Rao',
    courseCode: 'CS-304',
    courseName: 'Systems Programming & Concurrency',
    title: 'Milestone 2: High-Performance Database Replication Topology',
    description: 'PostgreSQL logical replication failover metrics, WAL stream replication benchmarks under peak transactions.',
    deliverables: [
      { name: 'Postgres_Replication_Topology.pdf', type: 'PDF Document', size: '2.5 MB' },
      { name: 'Failover_Latency_Metrics.csv', type: 'Data Sheet', size: '440 KB' },
    ],
    submittedDate: 'Oct 28, 2026',
    status: 'APPROVED',
    statusLabel: 'Approved',
    grade: 88,
    feedbackRemarks: 'Approved for external capstone co-advising track with TechLogix AI group.',
    reviewedDate: 'Oct 30, 2026',
  },
];

export function getStoredMilestones(): ProjectMilestone[] {
  const dynamicStudent = getStoredStudentProfile();
  let list = INITIAL_MILESTONES;
  try {
    const raw = localStorage.getItem(MILESTONES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const map = new Map<string, ProjectMilestone>();
        INITIAL_MILESTONES.forEach(m => map.set(m.id, m));
        parsed.forEach((m: ProjectMilestone) => {
          const base = map.get(m.id);
          map.set(m.id, { ...(base || m), ...m });
        });
        list = Array.from(map.values());
      }
    }
  } catch (err) {
    console.warn('Error reading stored milestones:', err);
  }

  return list.map(m => {
    if (m.id === 'mls-01' || m.studentId === '2022CS045' || m.studentName.toLowerCase().includes('shikha')) {
      return {
        ...m,
        studentId: dynamicStudent.studentId || m.studentId,
        studentName: dynamicStudent.fullName || m.studentName,
      };
    }
    return m;
  });
}

export function saveMilestones(list: ProjectMilestone[]): void {
  try {
    localStorage.setItem(MILESTONES_STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(MILESTONES_EVENT_KEY));
  } catch (err) {
    console.error('Error saving milestones:', err);
  }
}

export function useAdvisees() {
  const [advisees, setAdvisees] = useState<AdviseeStudent[]>(getStoredAdvisees);

  useEffect(() => {
    const sync = () => setAdvisees(getStoredAdvisees());

    // Live PostgreSQL synchronization across Admin, Academician, and Student views
    api.get<{ students: AdviseeStudent[]; cohortAverageReadiness: number }>('/student/cohort')
      .then((res) => {
        if (res.success && res.data?.students && res.data.students.length > 0) {
          const dbStudents = res.data.students;
          const currentList = getStoredAdvisees();
          const merged = currentList.map((adv) => {
            const dbMatch = dbStudents.find(
              (s) => s.studentId === adv.studentId || s.fullName.toLowerCase() === adv.fullName.toLowerCase()
            );
            if (dbMatch) {
              return {
                ...adv,
                readinessScore: dbMatch.readinessScore,
                readinessBand: dbMatch.readinessBand,
                lastAssessmentDate: dbMatch.lastAssessmentDate || adv.lastAssessmentDate,
                topSkills: dbMatch.topSkills && dbMatch.topSkills.length > 0 ? dbMatch.topSkills : adv.topSkills,
              };
            }
            return adv;
          });
          setAdvisees(merged);
          try {
            localStorage.setItem(ADVISEES_STORAGE_KEY, JSON.stringify(merged));
          } catch {}
        }
      })
      .catch(() => {
        // Silently continue if unauthenticated or offline
      });

    window.addEventListener(ADVISEES_EVENT_KEY, sync);
    window.addEventListener('skillbridge_student_profile_updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(ADVISEES_EVENT_KEY, sync);
      window.removeEventListener('skillbridge_student_profile_updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const assignedAdvisees = advisees.filter(a => a.isAssignedAdvisee);
  const cohortAverageReadiness = Math.round(
    advisees.reduce((acc, curr) => acc + curr.readinessScore, 0) / advisees.length
  );

  return {
    advisees,
    assignedAdvisees,
    totalAdviseesCount: assignedAdvisees.length,
    cohortAverageReadiness,
  };
}

export async function syncMilestonesFromBackend(): Promise<ProjectMilestone[]> {
  if (!tokenStore.get()) return getStoredMilestones();
  try {
    const res = await api.get<{ milestones: ProjectMilestone[] }>('/academician/milestones');
    if (res.success && Array.isArray(res.data?.milestones) && res.data.milestones.length > 0) {
      saveMilestones(res.data.milestones);
      return res.data.milestones;
    }
  } catch (err) {
    console.warn('Milestones backend sync skipped:', err);
  }
  return getStoredMilestones();
}

export function useMilestones() {
  const [milestones, setMilestones] = useState<ProjectMilestone[]>(getStoredMilestones);

  useEffect(() => {
    const sync = () => setMilestones(getStoredMilestones());
    if (tokenStore.get()) {
      syncMilestonesFromBackend();
    }
    window.addEventListener(MILESTONES_EVENT_KEY, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(MILESTONES_EVENT_KEY, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const pendingMilestones = milestones.filter(m => m.status === 'PENDING_REVIEW');
  const approvedMilestones = milestones.filter(m => m.status === 'APPROVED');
  const revisionMilestones = milestones.filter(m => m.status === 'CHANGES_REQUESTED');

  const updateMilestone = (
    id: string,
    updates: {
      status: ProjectMilestone['status'];
      grade?: number;
      feedbackRemarks?: string;
    }
  ) => {
    const current = getStoredMilestones();
    const updated = current.map(m => {
      if (m.id === id) {
        const statusLabel =
          updates.status === 'APPROVED'
            ? 'Approved'
            : updates.status === 'CHANGES_REQUESTED'
            ? 'Revisions Requested'
            : 'Pending Review';
        return {
          ...m,
          ...updates,
          statusLabel,
          reviewedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        };
      }
      return m;
    });
    saveMilestones(updated);
    setMilestones(updated);

    if (tokenStore.get()) {
      api
        .patch(`/academician/milestones/${id}`, updates)
        .then((res) => {
          if (res.success) {
            syncMilestonesFromBackend();
          }
        })
        .catch((err: any) => {
          console.warn('Backend sync for milestone review:', err?.message || err);
        });
    }
  };

  return {
    milestones,
    pendingMilestones,
    approvedMilestones,
    revisionMilestones,
    pendingCount: pendingMilestones.length,
    updateMilestone,
  };
}

export interface AcademicInquiry {
  id: string;
  studentId: string;
  studentName: string;
  department: string;
  academicYear: string;
  title: string;
  inquiryType: 'PREREQUISITE_WAIVER' | 'LAB_GPU_REQUISITION' | 'CO_GUIDE_ENDORSEMENT';
  inquiryTypeLabel: string;
  details: string;
  submittedDate: string;
  status: 'PENDING_FACULTY_ACTION' | 'ENDORSED' | 'REJECTED';
  statusLabel: string;
  facultyRemarks?: string;
  respondedDate?: string;
}

const INQUIRIES_STORAGE_KEY = 'skillbridge_academic_inquiries';
const INQUIRIES_EVENT_KEY = 'skillbridge_inquiries_updated';

export const INITIAL_INQUIRIES: AcademicInquiry[] = [
  {
    id: 'inq-01',
    studentId: '2022AI034',
    studentName: 'Vikram Joshi',
    department: 'Artificial Intelligence & Data Science',
    academicYear: '4th Year B.Tech',
    title: 'High-Dimensional Vector Search: GPU Accelerated Cluster Allocation Request',
    inquiryType: 'LAB_GPU_REQUISITION',
    inquiryTypeLabel: 'Compute Requisition',
    details: 'Requesting GPU compute cluster quota for HNSW indexing benchmarks on 1M vectors with PyTorch CUDA runtime.',
    submittedDate: 'Nov 02, 2026',
    status: 'PENDING_FACULTY_ACTION',
    statusLabel: 'Pending Faculty Endorsement',
  },
  {
    id: 'inq-02',
    studentId: '2022EC055',
    studentName: 'Kavita Rao',
    department: 'Electronics & Communication Engineering',
    academicYear: '4th Year B.Tech',
    title: 'Embedded Systems Telemetry: CS-412 Advanced Concurrency Waiver',
    inquiryType: 'PREREQUISITE_WAIVER',
    inquiryTypeLabel: 'Prerequisite Waiver',
    details: 'Requesting prerequisite waiver for CS-412 based on completed diagnostic score (89%) and hardware UART memory benchmark deliverable.',
    submittedDate: 'Oct 30, 2026',
    status: 'PENDING_FACULTY_ACTION',
    statusLabel: 'Pending Faculty Endorsement',
  },
];

export function getStoredInquiries(): AcademicInquiry[] {
  try {
    const raw = localStorage.getItem(INQUIRIES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const map = new Map<string, AcademicInquiry>();
        INITIAL_INQUIRIES.forEach(item => map.set(item.id, item));
        parsed.forEach((item: AcademicInquiry) => {
          const base = map.get(item.id);
          map.set(item.id, { ...(base || item), ...item });
        });
        return Array.from(map.values());
      }
    }
  } catch (err) {
    console.warn('Error reading stored inquiries:', err);
  }
  return INITIAL_INQUIRIES;
}

export function saveInquiries(list: AcademicInquiry[]): void {
  try {
    localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(INQUIRIES_EVENT_KEY));
  } catch (err) {
    console.error('Error saving inquiries:', err);
  }
}

export async function syncInquiriesFromBackend(): Promise<AcademicInquiry[]> {
  if (!tokenStore.get()) return getStoredInquiries();
  try {
    const res = await api.get<{ inquiries: AcademicInquiry[] }>('/academician/inquiries');
    if (res.success && Array.isArray(res.data?.inquiries) && res.data.inquiries.length > 0) {
      saveInquiries(res.data.inquiries);
      return res.data.inquiries;
    }
  } catch (err) {
    console.warn('Inquiries backend sync skipped:', err);
  }
  return getStoredInquiries();
}

export function useInquiries() {
  const [inquiries, setInquiries] = useState<AcademicInquiry[]>(getStoredInquiries);

  useEffect(() => {
    const sync = () => setInquiries(getStoredInquiries());
    if (tokenStore.get()) {
      syncInquiriesFromBackend();
    }
    window.addEventListener(INQUIRIES_EVENT_KEY, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(INQUIRIES_EVENT_KEY, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const pendingInquiries = inquiries.filter(i => i.status === 'PENDING_FACULTY_ACTION');
  const endorsedInquiries = inquiries.filter(i => i.status === 'ENDORSED');

  const updateInquiry = (
    id: string,
    updates: {
      status: AcademicInquiry['status'];
      facultyRemarks?: string;
    }
  ) => {
    const current = getStoredInquiries();
    const updated = current.map(item => {
      if (item.id === id) {
        const statusLabel =
          updates.status === 'ENDORSED'
            ? 'Endorsed & Approved'
            : updates.status === 'REJECTED'
            ? 'Action Declined'
            : 'Pending Faculty Endorsement';
        return {
          ...item,
          ...updates,
          statusLabel,
          respondedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        };
      }
      return item;
    });
    saveInquiries(updated);
    setInquiries(updated);

    if (tokenStore.get()) {
      api
        .patch(`/academician/inquiries/${id}`, updates)
        .then((res) => {
          if (res.success) {
            syncInquiriesFromBackend();
          }
        })
        .catch((err: any) => {
          console.warn('Inquiry PostgreSQL update error:', err?.message || err);
        });
    }
  };

  return {
    inquiries,
    pendingInquiries,
    endorsedInquiries,
    pendingInquiriesCount: pendingInquiries.length,
    updateInquiry,
  };
}
