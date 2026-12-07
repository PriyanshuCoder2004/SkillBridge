import { useState, useEffect } from 'react';
import { getStoredStudentProfile } from './studentProfileData';
import { api, tokenStore } from '../api/client';

export interface MilestoneStage {
  step?: number;
  title: string;
  date: string;
  desc: string;
  completed: boolean;
  current?: boolean;
}

export interface ApplicationItem {
  id: string;
  studentId?: string;
  studentName?: string;
  studentRoll?: string;
  studentDept?: string;
  studentCgpa?: number;
  tpoClearance?: 'CLEARED' | 'PENDING' | 'FLAGGED';
  tpoRemarks?: string;
  topSkills?: string[];
  companyName: string;
  companyInitials: string;
  roleTitle: string;
  refNumber: string;
  oppId: string;
  status: 'INTERVIEW' | 'UNDER_REVIEW' | 'SUBMITTED' | 'SHORTLISTED' | 'NOT_SELECTED';
  statusLabel: string;
  statusBadgeColor: string;
  type: string;
  location: string;
  appliedDate: string;
  compensation: string;
  matchScore: number;
  fitScore: number;
  fitLabel: string;
  matchDetails: string;
  nextStepTitle: string;
  nextStepDesc: string;
  sharedSummary: string;
  stages: MilestoneStage[];
  milestones: MilestoneStage[];
  resumeAttached?: string;
  consentedDocumentIds?: string[];
  consentedDocuments?: {
    id: string;
    title: string;
    documentType: string;
    directUrl?: string;
    fileSizeBytes?: number;
    consentStatus: 'ACTIVE' | 'REVOKED';
  }[];
  interviewDetails?: {
    date: string;
    time: string;
    location: string;
  };
}

export const INITIAL_APPLICATIONS: ApplicationItem[] = [
  // 1. Shikha Nagar -> DataScale Systems
  {
    id: 'datascaling',
    studentId: 'usr-std-01',
    studentName: 'Shikha Nagar',
    studentRoll: '2022CS045',
    studentDept: 'Computer Science & Engineering',
    studentCgpa: 7.8,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'Verified 0 active disciplinary flags; prerequisite coursework cleared by Dr. Aris Thorne.',
    topSkills: ['React.js (73%)', 'SQL Schema (88%)', 'Node.js (76%)', 'Git & Docker'],
    companyName: 'DataScale Systems',
    companyInitials: 'DS',
    roleTitle: 'Junior Full-Stack Software Engineer (Intern to Associate)',
    refNumber: 'SB-2026-DS-0921',
    oppId: 'opp-ds-01',
    status: 'UNDER_REVIEW',
    statusLabel: 'Under Review',
    statusBadgeColor: 'bg-[#1e1b4b] border-[#4338ca]/60 text-[#c7d2fe]',
    type: 'Campus Internship • 6 Months',
    location: 'Hybrid • On-Campus Lab',
    appliedDate: 'Oct 02, 2026',
    compensation: '₹35,000 / mo',
    matchScore: 80,
    fitScore: 80,
    fitLabel: '80% Fit • High Correlation',
    matchDetails: 'Matches: SQL (88%), Git, Python Assessed; Gap: React.js target threshold',
    nextStepTitle: 'Recruiter Portfolio Review',
    nextStepDesc: 'Dossier under technical evaluation by DataScale recruitment panel.',
    sharedSummary: 'Sample Campus Resume (1.2 MB) • Academic Profile • Candidate Statement (211 chars)',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Oct 02 (Completed)', desc: 'Consented attributes shared: Student Profile, CGPA 7.8, Placement Resume.', completed: true },
      { title: 'Placement Cell Advisory Clearance', date: 'Oct 05 (Completed)', desc: 'Academic standing verified: 0 disciplinary flags, prerequisite cleared.', completed: true },
      { title: 'Recruiter Dossier Shortlisting', date: 'Oct 09 (Completed)', desc: 'Recruiter Note: “High diagnostic score in SQL schema optimization and solid structure.”', completed: true, current: true },
      { title: 'Technical Demonstration Interview', date: 'Pending Schedule', desc: 'Live hands-on system demonstration in CS Lab 4B / Video link.', completed: false },
      { title: 'Simulated Selection Notice', date: 'Pending', desc: 'Outcome status will appear here after sample interview.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Oct 02 (Completed)', desc: 'Consented attributes shared: Student Profile, CGPA 7.8, Placement Resume.', completed: true },
      { step: 2, title: 'Placement Cell Advisory Clearance', date: 'Oct 05 (Completed)', desc: 'Academic standing verified: 0 disciplinary flags, prerequisite cleared.', completed: true },
      { step: 3, title: 'Recruiter Dossier Shortlisting', date: 'Oct 09 (Completed)', desc: 'Recruiter Note: “High diagnostic score in SQL schema optimization and solid structure.”', completed: true, current: true },
      { step: 4, title: 'Technical Demonstration Interview', date: 'Pending Schedule', desc: 'Live hands-on system demonstration in CS Lab 4B / Video link.', completed: false },
      { step: 5, title: 'Simulated Selection Notice', date: 'Pending', desc: 'Outcome status will appear here after sample interview.', completed: false },
    ],
  },

  // 2. Priya Sharma -> CloudSphere Technologies
  {
    id: 'cloudsphere',
    studentId: 'usr-std-02',
    studentName: 'Priya Sharma',
    studentRoll: '2022CS108',
    studentDept: 'Computer Science & Engineering',
    studentCgpa: 8.2,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'High academic standing verified; 8.2 CGPA fulfills premier placement cutoff.',
    topSkills: ['React.js (86%)', 'TypeScript (82%)', 'SQL (85%)', 'System Design'],
    companyName: 'CloudSphere Technologies',
    companyInitials: 'CS',
    roleTitle: 'Backend Platform Developer Trainee',
    refNumber: 'SB-2026-CS-0419',
    oppId: 'opp-cs-02',
    status: 'UNDER_REVIEW',
    statusLabel: 'Technical Assessment Scheduled',
    statusBadgeColor: 'bg-[#0e2749] border-[#1d4ed8]/60 text-[#93c5fd]',
    type: 'Graduate Full-Time • 12 Months',
    location: 'Bengaluru Campus Tech Park',
    appliedDate: 'Oct 12, 2026',
    compensation: '₹40,000 / mo',
    matchScore: 82,
    fitScore: 82,
    fitLabel: '82% Fit • Strong Match',
    matchDetails: 'Matches: Node.js, SQL, Docker Assessed; Gap: System Design',
    nextStepTitle: 'Technical Assessment Scheduled',
    nextStepDesc: 'Placement Cell & Department Syllabus Benchmark Review (Pending)',
    sharedSummary: 'Shared: Sample Academic Transcript & Sample Golang Repo (Demo)',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Oct 12 (Completed)', desc: 'Packet submitted and archived.', completed: true },
      { title: 'Department Syllabus Benchmark Review', date: 'In Progress', desc: 'Evaluating syllabus benchmark alignment.', completed: false, current: true },
      { title: 'Recruiter Assessment Shortlisting', date: 'Pending', desc: 'Awaiting recruiter portfolio inspection.', completed: false },
      { title: 'Interview Milestone', date: 'Pending', desc: 'Technical evaluation round.', completed: false },
      { title: 'Final Decision', date: 'Pending', desc: 'Offer or feedback notification.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Oct 12 (Completed)', desc: 'Packet submitted and archived.', completed: true },
      { step: 2, title: 'Department Syllabus Benchmark Review', date: 'In Progress', desc: 'Evaluating syllabus benchmark alignment.', completed: false, current: true },
      { step: 3, title: 'Recruiter Assessment Shortlisting', date: 'Pending', desc: 'Awaiting recruiter portfolio inspection.', completed: false },
      { step: 4, title: 'Interview Milestone', date: 'Pending', desc: 'Technical evaluation round.', completed: false },
      { step: 5, title: 'Final Decision', date: 'Pending', desc: 'Offer or feedback notification.', completed: false },
    ],
  },

  // 3. Rohan Verma -> Nexus Health AI
  {
    id: 'nexus',
    studentId: 'usr-std-03',
    studentName: 'Rohan Verma',
    studentRoll: '2022IT061',
    studentDept: 'Information Technology',
    studentCgpa: 7.4,
    tpoClearance: 'PENDING',
    tpoRemarks: 'Awaiting faculty advisor lab hours attendance sign-off.',
    topSkills: ['Node.js (78%)', 'SQL (75%)', 'Docker (70%)', 'Express'],
    companyName: 'Nexus Health AI',
    companyInitials: 'NH',
    roleTitle: 'Front-End UI Engineer (React / TypeScript)',
    refNumber: 'SB-2026-NH-1102',
    oppId: 'opp-nh-03',
    status: 'UNDER_REVIEW',
    statusLabel: 'Under Review',
    statusBadgeColor: 'bg-[#042f2e] border-[#0d9488]/50 text-[#5eead4]',
    type: 'Sponsored Capstone • 4 Months',
    location: 'Remote Research Lab Co-Op',
    appliedDate: 'Oct 16, 2026',
    compensation: '₹25,000 / mo',
    matchScore: 70,
    fitScore: 70,
    fitLabel: '70% Fit • Baseline Threshold',
    matchDetails: 'Matches: Full-Stack Core, SQL Assessed; In Review',
    nextStepTitle: 'Profile Viewed by Campus Recruiter',
    nextStepDesc: 'Candidate Packet Dispatched to Sandbox Recruiter Portal (Oct 16, 2026)',
    sharedSummary: 'Shared: Sample Diagnostic Scorecard & Sample Candidate Statement',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Oct 16 (Completed)', desc: 'Dispatched to sandbox recruiting portal.', completed: true, current: true },
      { title: 'Institutional Routing', date: 'Pending', desc: 'TPO verification pipeline.', completed: false },
      { title: 'Partner Review', date: 'Pending', desc: 'Lab mentor review.', completed: false },
      { title: 'Technical Review', date: 'Pending', desc: 'UI architecture evaluation.', completed: false },
      { title: 'Final Decision', date: 'Pending', desc: 'Capstone outcome notification.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Oct 16 (Completed)', desc: 'Dispatched to sandbox recruiting portal.', completed: true, current: true },
      { step: 2, title: 'Institutional Routing', date: 'Pending', desc: 'TPO verification pipeline.', completed: false },
      { step: 3, title: 'Partner Review', date: 'Pending', desc: 'Lab mentor review.', completed: false },
      { step: 4, title: 'Technical Review', date: 'Pending', desc: 'UI architecture evaluation.', completed: false },
      { step: 5, title: 'Final Decision', date: 'Pending', desc: 'Capstone outcome notification.', completed: false },
    ],
  },

  // 4. Vikram Joshi -> Cortex Labs AI
  {
    id: 'cortex',
    studentId: 'usr-std-05',
    studentName: 'Vikram Joshi',
    studentRoll: '2022CS134',
    studentDept: 'Artificial Intelligence & Data Science',
    studentCgpa: 8.0,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'Vector search benchmark and data modeling diagnostic verified.',
    topSkills: ['Python (85%)', 'PostgreSQL (82%)', 'PyTorch (75%)', 'Data Pipelines'],
    companyName: 'Cortex Labs AI',
    companyInitials: 'CL',
    roleTitle: 'Applied AI & Python Data Engineer Intern',
    refNumber: 'SB-2026-CL-0544',
    oppId: 'opp-cortex-04',
    status: 'SHORTLISTED',
    statusLabel: 'Recruiter Shortlisted',
    statusBadgeColor: 'bg-[#451a03]/80 border-[#b45309] text-[#fcd34d]',
    type: 'Campus Internship • 6 Months',
    location: 'Remote • AI Innovation Hub',
    appliedDate: 'Oct 20, 2026',
    compensation: '₹42,000 / mo',
    matchScore: 86,
    fitScore: 86,
    fitLabel: '86% Fit • High Correlation',
    matchDetails: 'Matches: Python, PostgreSQL, Data Pipelines Assessed; Vector search benchmark',
    nextStepTitle: 'Department Placement Advisory Clearance',
    nextStepDesc: 'Evaluating academic pre-requisites and vector search diagnostic scores',
    sharedSummary: 'Shared: Python Code Sample & Capstone Data Preprocessing Whitepaper',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Oct 20 (Completed)', desc: 'Consented attributes shared: CGPA 8.0, Python & SQL assessment records.', completed: true },
      { title: 'Department Advisory Clearance', date: 'Oct 21 (Completed)', desc: 'Faculty mentor approving lab internship credits.', completed: true },
      { title: 'Technical Portfolio Review', date: 'Oct 25 (Completed)', desc: 'Engineering team shortlisted candidate for AI interview.', completed: true, current: true },
      { title: 'Interview Milestone', date: 'Pending', desc: 'ML architecture and streaming assessment.', completed: false },
      { title: 'Offer Decision', date: 'Pending', desc: 'Final campus co-op outcome.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Oct 20 (Completed)', desc: 'Consented attributes shared: CGPA 8.0, Python & SQL assessment records.', completed: true },
      { step: 2, title: 'Department Advisory Clearance', date: 'Oct 21 (Completed)', desc: 'Faculty mentor approving lab internship credits.', completed: true },
      { step: 3, title: 'Technical Portfolio Review', date: 'Oct 25 (Completed)', desc: 'Engineering team shortlisted candidate for AI interview.', completed: true, current: true },
      { step: 4, title: 'Interview Milestone', date: 'Pending', desc: 'ML architecture and streaming assessment.', completed: false },
      { step: 5, title: 'Offer Decision', date: 'Pending', desc: 'Final campus co-op outcome.', completed: false },
    ],
  },

  // 5. Kavita Rao -> SecureNet Cyber Systems
  {
    id: 'securenet',
    studentId: 'usr-std-06',
    studentName: 'Kavita Rao',
    studentRoll: '2022EC089',
    studentDept: 'Electronics & Communication',
    studentCgpa: 7.9,
    tpoClearance: 'PENDING',
    tpoRemarks: 'Awaiting cloud security pre-requisite clearance from Department.',
    topSkills: ['Embedded C (80%)', 'IoT Systems (78%)', 'Git (82%)', 'Microcontrollers'],
    companyName: 'SecureNet Cyber Systems',
    companyInitials: 'SN',
    roleTitle: 'DevOps & Cloud Infrastructure Trainee',
    refNumber: 'SB-2026-SN-0811',
    oppId: 'opp-sec-05',
    status: 'UNDER_REVIEW',
    statusLabel: 'Prerequisite Verification In Progress',
    statusBadgeColor: 'bg-[#451a03]/80 border-[#b45309] text-[#fcd34d]',
    type: 'Graduate Full-Time • 12 Months',
    location: 'Hyderabad Tech Park',
    appliedDate: 'Oct 22, 2026',
    compensation: '₹48,000 / mo',
    matchScore: 68,
    fitScore: 68,
    fitLabel: '68% Fit • Baseline Match',
    matchDetails: 'Matches: Docker, Git, Linux Assessed; Gap: Cloud Security Boundaries',
    nextStepTitle: 'Prerequisite & Backlog Verification',
    nextStepDesc: 'TPO Cell checking final semester credit clearance and prerequisite checklist',
    sharedSummary: 'Shared: DevOps CI/CD Lab Demonstration & Academic Standing Dossier',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Oct 22 (Completed)', desc: 'Application packet archived in college portal.', completed: true },
      { title: 'Prerequisite Verification', date: 'In Progress', desc: 'TPO checking academic credits and standing.', completed: false, current: true },
      { title: 'Technical Evaluation Round', date: 'Pending', desc: 'Linux & Docker benchmark diagnostics.', completed: false },
      { title: 'Infrastructure Interview', date: 'Pending', desc: 'On-site technical evaluation round.', completed: false },
      { title: 'Placement Outcome', date: 'Pending', desc: 'Campus recruitment outcome notification.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Oct 22 (Completed)', desc: 'Application packet archived in college portal.', completed: true },
      { step: 2, title: 'Prerequisite Verification', date: 'In Progress', desc: 'TPO checking academic credits and standing.', completed: false, current: true },
      { step: 3, title: 'Technical Evaluation Round', date: 'Pending', desc: 'Linux & Docker benchmark diagnostics.', completed: false },
      { step: 4, title: 'Infrastructure Interview', date: 'Pending', desc: 'On-site technical evaluation round.', completed: false },
      { step: 5, title: 'Placement Outcome', date: 'Pending', desc: 'Campus recruitment outcome notification.', completed: false },
    ],
  },

  // 6. Ananya Iyer -> Quantix FinTech Solutions
  {
    id: 'quantix',
    studentId: 'usr-std-04',
    studentName: 'Ananya Iyer',
    studentRoll: '2022CS119',
    studentDept: 'Computer Science & Engineering',
    studentCgpa: 8.4,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'Top 5% database percentile; fast-track institutional clearance granted.',
    topSkills: ['PostgreSQL (90%)', 'ACID Transactions', 'SQL (88%)', 'Enterprise Architecture'],
    companyName: 'Quantix FinTech Solutions',
    companyInitials: 'QX',
    roleTitle: 'Enterprise SQL & Financial Systems Analyst',
    refNumber: 'SB-2026-QX-0312',
    oppId: 'opp-fin-06',
    status: 'INTERVIEW',
    statusLabel: 'Interview Scheduled (Simulated)',
    statusBadgeColor: 'bg-[#0e2749] border-[#1d4ed8]/60 text-[#93c5fd]',
    type: 'Graduate Full-Time • 12 Months',
    location: 'Bangalore · Campus Tech Center',
    appliedDate: 'Oct 24, 2026',
    compensation: '₹55,000 / mo',
    matchScore: 92,
    fitScore: 92,
    fitLabel: '92% Fit • Strong Match',
    matchDetails: 'Matches: PostgreSQL, SQL (88%), System Architecture, Node.js; Top 5% cohort score',
    nextStepTitle: 'Senior Database Architecture Interview',
    nextStepDesc: 'Scheduled for Nov 04, 2026 • 11:00 AM IST (Virtual Campus Interview Suite)',
    interviewDetails: {
      date: 'Nov 04, 2026',
      time: '11:00 AM IST',
      location: 'Virtual Campus Interview Suite / Video Link Dispatched',
    },
    sharedSummary: 'Shared: ACID Schema Optimization Report & High-Throughput Diagnostic Scorecard',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Oct 24 (Completed)', desc: 'High-score profile and database portfolio delivered.', completed: true },
      { title: 'TPO Priority Fast-Track', date: 'Oct 25 (Completed)', desc: 'Institutional clearance granted based on 92% match.', completed: true },
      { title: 'Recruiter Priority Shortlist', date: 'Oct 26 (Completed)', desc: 'Shortlisted for top percentile database optimization role.', completed: true },
      { title: 'Database Architecture Interview', date: 'Nov 04 (Scheduled)', desc: 'Technical evaluation with FinTech architects.', completed: false, current: true },
      { title: 'Campus Selection Decision', date: 'Pending', desc: 'Final placement determination.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Oct 24 (Completed)', desc: 'High-score profile and database portfolio delivered.', completed: true },
      { step: 2, title: 'TPO Priority Fast-Track', date: 'Oct 25 (Completed)', desc: 'Institutional clearance granted based on 92% match.', completed: true },
      { step: 3, title: 'Recruiter Priority Shortlist', date: 'Oct 26 (Completed)', desc: 'Shortlisted for top percentile database optimization role.', completed: true },
      { step: 4, title: 'Database Architecture Interview', date: 'Nov 04 (Scheduled)', desc: 'Technical evaluation with FinTech architects.', completed: false, current: true },
      { step: 5, title: 'Campus Selection Decision', date: 'Pending', desc: 'Final placement determination.', completed: false },
    ],
  },

  // 7. Aarav Patel -> QuantumLeap Robotics
  {
    id: 'quantumleap',
    studentId: 'usr-std-07',
    studentName: 'Aarav Patel',
    studentRoll: '2022CS012',
    studentDept: 'Computer Science & Engineering',
    studentCgpa: 7.6,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'Embedded lab safety and faculty supervisor endorsement confirmed.',
    topSkills: ['C++ (82%)', 'ROS 2', 'Embedded Linux', 'RTOS'],
    companyName: 'QuantumLeap Robotics',
    companyInitials: 'QR',
    roleTitle: 'Robotics Embedded Systems & Edge AI Trainee',
    refNumber: 'SB-2026-QR-0210',
    oppId: 'opp-qr-07',
    status: 'UNDER_REVIEW',
    statusLabel: 'Under Review',
    statusBadgeColor: 'bg-[#1e1b4b] border-[#4338ca]/60 text-[#c7d2fe]',
    type: 'Sponsored Co-Op • 6 Months',
    location: 'Pune Robotics Facility',
    appliedDate: 'Oct 26, 2026',
    compensation: '₹38,000 / mo',
    matchScore: 76,
    fitScore: 76,
    fitLabel: '76% Fit • Baseline Match',
    matchDetails: 'Matches: ROS 2, C++, Embedded Systems; Diagnostics cleared',
    nextStepTitle: 'Faculty Co-Op Pre-Clearance',
    nextStepDesc: 'Advisory clearance for off-campus robotics lab credits',
    sharedSummary: 'Shared: Embedded C Project & Firmware Simulation Repo',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Oct 26 (Completed)', desc: 'Packet submitted with faculty advisory consent.', completed: true, current: true },
      { title: 'Institutional Verification', date: 'Pending', desc: 'Academician endorsement review.', completed: false },
      { title: 'Recruiter Screening', date: 'Pending', desc: 'Firmware diagnostic review.', completed: false },
      { title: 'Technical Interview', date: 'Pending', desc: 'Robotics lab simulation round.', completed: false },
      { title: 'Outcome Notice', date: 'Pending', desc: 'Final selection announcement.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Oct 26 (Completed)', desc: 'Packet submitted with faculty advisory consent.', completed: true, current: true },
      { step: 2, title: 'Institutional Verification', date: 'Pending', desc: 'Academician endorsement review.', completed: false },
      { step: 3, title: 'Recruiter Screening', date: 'Pending', desc: 'Firmware diagnostic review.', completed: false },
      { step: 4, title: 'Technical Interview', date: 'Pending', desc: 'Robotics lab simulation round.', completed: false },
      { step: 5, title: 'Outcome Notice', date: 'Pending', desc: 'Final selection announcement.', completed: false },
    ],
  },

  // 8. Sneha Kulkarni -> RoboTech Automation
  {
    id: 'robotech',
    studentId: 'usr-std-08',
    studentName: 'Sneha Kulkarni',
    studentRoll: '2022IT044',
    studentDept: 'Information Technology',
    studentCgpa: 8.1,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'Academic attendance and laboratory record verified.',
    topSkills: ['Python (84%)', 'MQTT & Telemetry', 'Docker', 'Linux'],
    companyName: 'RoboTech Automation',
    companyInitials: 'RT',
    roleTitle: 'Industrial IoT Automation Software Engineer',
    refNumber: 'SB-2026-RT-0433',
    oppId: 'opp-rt-08',
    status: 'UNDER_REVIEW',
    statusLabel: 'Recruiter Technical Review',
    statusBadgeColor: 'bg-[#1e1b4b] border-[#4338ca]/60 text-[#c7d2fe]',
    type: 'Graduate Full-Time • 12 Months',
    location: 'Gurugram Industrial Hub',
    appliedDate: 'Oct 28, 2026',
    compensation: '₹45,000 / mo',
    matchScore: 80,
    fitScore: 80,
    fitLabel: '80% Fit • Strong Match',
    matchDetails: 'Matches: Python, MQTT, Node.js, Industrial Protocols',
    nextStepTitle: 'Department Standing Verification',
    nextStepDesc: 'Placement Cell verifying final semester attendance and credits',
    sharedSummary: 'Shared: Industrial SCADA simulation & Python IoT telemetry dashboard',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Oct 28 (Completed)', desc: 'Candidate packet delivered to corporate HR portal.', completed: true },
      { title: 'TPO Credit Clearance', date: 'Oct 30 (Completed)', desc: 'Verified 0 active backlogs.', completed: true },
      { title: 'Recruiter Screening', date: 'In Progress', desc: 'IoT protocols and firmware evaluation.', completed: false, current: true },
      { title: 'Demonstration Interview', date: 'Pending', desc: 'Hands-on SCADA automation demo.', completed: false },
      { title: 'Placement Final Decision', date: 'Pending', desc: 'Final campus co-op outcome.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Oct 28 (Completed)', desc: 'Candidate packet delivered to corporate HR portal.', completed: true },
      { step: 2, title: 'TPO Credit Clearance', date: 'Oct 30 (Completed)', desc: 'Verified 0 active backlogs.', completed: true },
      { step: 3, title: 'Recruiter Screening', date: 'In Progress', desc: 'IoT protocols and firmware evaluation.', completed: false, current: true },
      { step: 4, title: 'Demonstration Interview', date: 'Pending', desc: 'Hands-on SCADA automation demo.', completed: false },
      { step: 5, title: 'Placement Final Decision', date: 'Pending', desc: 'Final campus co-op outcome.', completed: false },
    ],
  },

  // 9. Neha Gupta -> FinTech Global Systems
  {
    id: 'app-af-01',
    studentId: 'usr-std-09',
    studentName: 'Neha Gupta',
    studentRoll: '2022CS088',
    studentDept: 'Computer Science & Engineering',
    studentCgpa: 8.5,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'Outstanding academic record (8.5 CGPA); cleared for high-frequency trading track.',
    topSkills: ['C++ High-Performance (92%)', 'Low-Latency Linux (88%)', 'Algorithms', 'Distributed Systems'],
    companyName: 'FinTech Global Systems',
    companyInitials: 'AF',
    roleTitle: 'High-Frequency Algorithmic Systems Analyst',
    refNumber: 'SB-2026-AF-0912',
    oppId: 'opp-af-09',
    status: 'SHORTLISTED',
    statusLabel: 'Recruiter Shortlisted',
    statusBadgeColor: 'bg-[#451a03]/80 border-[#b45309] text-[#fcd34d]',
    type: 'Graduate Full-Time • 12 Months',
    location: 'Mumbai Financial Centre',
    appliedDate: 'Oct 29, 2026',
    compensation: '₹60,000 / mo',
    matchScore: 94,
    fitScore: 94,
    fitLabel: '94% Fit • Exceptional Match',
    matchDetails: 'Matches: C++, Multithreading, Kernel Bypassing, Financial Data Structures',
    nextStepTitle: 'Algorithmic Trading Technical Interview',
    nextStepDesc: 'Senior quant developer scheduled to conduct low-latency systems review',
    sharedSummary: 'Shared: C++ Order Book Engine & High-Performance Benchmark Suite',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Oct 29 (Completed)', desc: 'Academic records and low-latency portfolio shared.', completed: true },
      { title: 'TPO Fast-Track Clearance', date: 'Oct 30 (Completed)', desc: 'Cleared directly with Dean approval.', completed: true },
      { title: 'Quant Panel Shortlist', date: 'Nov 01 (Completed)', desc: 'Shortlisted for top-bracket compensation tier.', completed: true, current: true },
      { title: 'Live Coding Interview', date: 'Pending Schedule', desc: 'C++ memory layout and lock-free queue demo.', completed: false },
      { title: 'Placement Offer', date: 'Pending', desc: 'Final institutional selection notice.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Oct 29 (Completed)', desc: 'Academic records and low-latency portfolio shared.', completed: true },
      { step: 2, title: 'TPO Fast-Track Clearance', date: 'Oct 30 (Completed)', desc: 'Cleared directly with Dean approval.', completed: true },
      { step: 3, title: 'Quant Panel Shortlist', date: 'Nov 01 (Completed)', desc: 'Shortlisted for top-bracket compensation tier.', completed: true, current: true },
      { step: 4, title: 'Live Coding Interview', date: 'Pending Schedule', desc: 'C++ memory layout and lock-free queue demo.', completed: false },
      { step: 5, title: 'Placement Offer', date: 'Pending', desc: 'Final institutional selection notice.', completed: false },
    ],
  },

  // 10. Rahul Deshmukh -> DataScale Systems
  {
    id: 'app-ds-02',
    studentId: 'usr-std-10',
    studentName: 'Rahul Deshmukh',
    studentRoll: '2022CS142',
    studentDept: 'Computer Science & Engineering',
    studentCgpa: 7.5,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'Prerequisite coursework and department credits endorsed.',
    topSkills: ['React.js (72%)', 'Python & Flask (78%)', 'PostgreSQL (74%)', 'Docker'],
    companyName: 'DataScale Systems',
    companyInitials: 'DS',
    roleTitle: 'Junior Full-Stack Software Engineer (Intern to Associate)',
    refNumber: 'SB-2026-DS-0922',
    oppId: 'opp-ds-01',
    status: 'UNDER_REVIEW',
    statusLabel: 'Under Review',
    statusBadgeColor: 'bg-[#1e1b4b] border-[#4338ca]/60 text-[#c7d2fe]',
    type: 'Campus Internship • 6 Months',
    location: 'Hybrid • On-Campus Lab',
    appliedDate: 'Oct 30, 2026',
    compensation: '₹35,000 / mo',
    matchScore: 74,
    fitScore: 74,
    fitLabel: '74% Fit • Baseline Match',
    matchDetails: 'Matches: Python, PostgreSQL, Git Assessed; Next: React evaluation',
    nextStepTitle: 'TPO Prerequisite Check',
    nextStepDesc: 'Placement Cell verifying elective course credits and attendance',
    sharedSummary: 'Shared: Full-Stack Web App Portfolio & Laboratory Evaluation Dossier',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Oct 30 (Completed)', desc: 'Dossier archived in campus recruitment server.', completed: true, current: true },
      { title: 'TPO Advisory Review', date: 'Pending', desc: 'Verification of elective completion.', completed: false },
      { title: 'Recruiter Screening', date: 'Pending', desc: 'DataScale tech screening.', completed: false },
      { title: 'Demonstration Interview', date: 'Pending', desc: 'Lab coding demo.', completed: false },
      { title: 'Final Decision', date: 'Pending', desc: 'Selection notification.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Oct 30 (Completed)', desc: 'Dossier archived in campus recruitment server.', completed: true, current: true },
      { step: 2, title: 'TPO Advisory Review', date: 'Pending', desc: 'Verification of elective completion.', completed: false },
      { step: 3, title: 'Recruiter Screening', date: 'Pending', desc: 'DataScale tech screening.', completed: false },
      { step: 4, title: 'Demonstration Interview', date: 'Pending', desc: 'Lab coding demo.', completed: false },
      { step: 5, title: 'Final Decision', date: 'Pending', desc: 'Selection notification.', completed: false },
    ],
  },

  // 11. Aditya Nair -> Quantix FinTech Solutions
  {
    id: 'app-qx-02',
    studentId: 'usr-std-11',
    studentName: 'Aditya Nair',
    studentRoll: '2022CS014',
    studentDept: 'Computer Science & Engineering',
    studentCgpa: 8.3,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'High SQL schema diagnostic score (88%) matches FinTech track prerequisites.',
    topSkills: ['SQL Database Tuning (88%)', 'ACID Transactions', 'Node.js (76%)', 'REST APIs'],
    companyName: 'Quantix FinTech Solutions',
    companyInitials: 'QX',
    roleTitle: 'Enterprise SQL & Financial Systems Analyst',
    refNumber: 'SB-2026-QX-0315',
    oppId: 'opp-fin-06',
    status: 'SHORTLISTED',
    statusLabel: 'Recruiter Shortlisted',
    statusBadgeColor: 'bg-[#451a03]/80 border-[#b45309] text-[#fcd34d]',
    type: 'Graduate Full-Time • 12 Months',
    location: 'Bangalore · Campus Tech Center',
    appliedDate: 'Oct 30, 2026',
    compensation: '₹55,000 / mo',
    matchScore: 85,
    fitScore: 85,
    fitLabel: '85% Fit • High Correlation',
    matchDetails: 'Matches: Relational Database Design, SQL Query Optimization, Transactional Rigor',
    nextStepTitle: 'Technical Architecture Round Pre-Schedule',
    nextStepDesc: 'Quantix recruitment team preparing virtual interview slot for database architecture',
    sharedSummary: 'Shared: ACID Schema Optimization Report & Academic Profile',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Oct 30 (Completed)', desc: 'Dispatched to Quantix FinTech portal.', completed: true },
      { title: 'TPO Advisory Verification', date: 'Nov 01 (Completed)', desc: 'Verified 0 backlogs and high SQL score.', completed: true },
      { title: 'Recruiter Shortlist', date: 'Nov 03 (Completed)', desc: 'Priority shortlist granted based on 88% SQL score.', completed: true, current: true },
      { title: 'Technical Interview', date: 'Pending Schedule', desc: 'Enterprise database architecture round.', completed: false },
      { title: 'Selection Decision', date: 'Pending', desc: 'Final campus placement notice.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Oct 30 (Completed)', desc: 'Dispatched to Quantix FinTech portal.', completed: true },
      { step: 2, title: 'TPO Advisory Verification', date: 'Nov 01 (Completed)', desc: 'Verified 0 backlogs and high SQL score.', completed: true },
      { step: 3, title: 'Recruiter Shortlist', date: 'Nov 03 (Completed)', desc: 'Priority shortlist granted based on 88% SQL score.', completed: true, current: true },
      { step: 4, title: 'Technical Interview', date: 'Pending Schedule', desc: 'Enterprise database architecture round.', completed: false },
      { step: 5, title: 'Selection Decision', date: 'Pending', desc: 'Final campus placement notice.', completed: false },
    ],
  },

  // 12. Meera Krishnan -> Nexus Health AI
  {
    id: 'app-nh-02',
    studentId: 'usr-std-12',
    studentName: 'Meera Krishnan',
    studentRoll: '2022CS089',
    studentDept: 'Computer Science & Engineering',
    studentCgpa: 8.0,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'Healthcare data modeling elective cleared with Grade A.',
    topSkills: ['TypeScript (82%)', 'PostgreSQL (85%)', 'HIPAA Data Standards', 'REST APIs'],
    companyName: 'Nexus Health AI',
    companyInitials: 'NH',
    roleTitle: 'Healthcare Data Modeling & Analytics Intern',
    refNumber: 'SB-2026-NH-1108',
    oppId: 'opp-nh-03',
    status: 'UNDER_REVIEW',
    statusLabel: 'Under Review',
    statusBadgeColor: 'bg-[#1e1b4b] border-[#4338ca]/60 text-[#c7d2fe]',
    type: 'Sponsored Capstone • 4 Months',
    location: 'Remote Research Lab Co-Op',
    appliedDate: 'Nov 01, 2026',
    compensation: '₹28,000 / mo',
    matchScore: 79,
    fitScore: 79,
    fitLabel: '79% Fit • High Correlation',
    matchDetails: 'Matches: Relational Schema, Healthcare Data Modeling, TypeScript',
    nextStepTitle: 'TPO Institutional Clearance',
    nextStepDesc: 'Awaiting formal faculty capstone advisor sign-off for off-campus credits',
    sharedSummary: 'Shared: Healthcare Schema Project & Academic CV',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Nov 01 (Completed)', desc: 'Dispatched with student consent.', completed: true, current: true },
      { title: 'TPO Capstone Routing', date: 'Pending', desc: 'Institutional credit clearance.', completed: false },
      { title: 'Lab Recruiter Screening', date: 'Pending', desc: 'Evaluation of medical records schema.', completed: false },
      { title: 'Technical Interview', date: 'Pending', desc: 'Virtual demonstration.', completed: false },
      { title: 'Offer Decision', date: 'Pending', desc: 'Final capstone outcome.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Nov 01 (Completed)', desc: 'Dispatched with student consent.', completed: true, current: true },
      { step: 2, title: 'TPO Capstone Routing', date: 'Pending', desc: 'Institutional credit clearance.', completed: false },
      { step: 3, title: 'Lab Recruiter Screening', date: 'Pending', desc: 'Evaluation of medical records schema.', completed: false },
      { step: 4, title: 'Technical Interview', date: 'Pending', desc: 'Virtual demonstration.', completed: false },
      { step: 5, title: 'Offer Decision', date: 'Pending', desc: 'Final capstone outcome.', completed: false },
    ],
  },

  // 13. Karan Malhotra -> DataScale Systems
  {
    id: 'app-ds-03',
    studentId: 'usr-std-13',
    studentName: 'Karan Malhotra',
    studentRoll: '2022IT044',
    studentDept: 'Information Technology',
    studentCgpa: 7.5,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'Docker CI/CD lab coursework cleared.',
    topSkills: ['Node.js (78%)', 'Express & REST', 'Docker (70%)', 'PostgreSQL'],
    companyName: 'DataScale Systems',
    companyInitials: 'DS',
    roleTitle: 'Junior Full-Stack Software Engineer (Intern to Associate)',
    refNumber: 'SB-2026-DS-0925',
    oppId: 'opp-ds-01',
    status: 'UNDER_REVIEW',
    statusLabel: 'Recruiter Screening',
    statusBadgeColor: 'bg-[#1e1b4b] border-[#4338ca]/60 text-[#c7d2fe]',
    type: 'Campus Internship • 6 Months',
    location: 'Hybrid • On-Campus Lab',
    appliedDate: 'Nov 02, 2026',
    compensation: '₹35,000 / mo',
    matchScore: 75,
    fitScore: 75,
    fitLabel: '75% Fit • Strong Match',
    matchDetails: 'Matches: Node.js, Express, Docker, PostgreSQL; Gap: React state composition',
    nextStepTitle: 'Technical Portfolio Review',
    nextStepDesc: 'DataScale engineering panel reviewing Node.js stream telemetry repository',
    sharedSummary: 'Shared: Node.js Telemetry Ingestion Repo & Academic CV',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Nov 02 (Completed)', desc: 'Packet delivered to DataScale portal.', completed: true },
      { title: 'TPO Advisory Clearance', date: 'Nov 03 (Completed)', desc: 'Verified 0 active backlogs.', completed: true },
      { title: 'Technical Review', date: 'In Progress', desc: 'Recruiter reviewing code sample.', completed: false, current: true },
      { title: 'Interview Round', date: 'Pending', desc: 'Hands-on lab interview.', completed: false },
      { title: 'Outcome Notice', date: 'Pending', desc: 'Selection decision.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Nov 02 (Completed)', desc: 'Packet delivered to DataScale portal.', completed: true },
      { step: 2, title: 'TPO Advisory Clearance', date: 'Nov 03 (Completed)', desc: 'Verified 0 active backlogs.', completed: true },
      { step: 3, title: 'Technical Review', date: 'In Progress', desc: 'Recruiter reviewing code sample.', completed: false, current: true },
      { step: 4, title: 'Interview Round', date: 'Pending', desc: 'Hands-on lab interview.', completed: false },
      { step: 5, title: 'Outcome Notice', date: 'Pending', desc: 'Selection decision.', completed: false },
    ],
  },

  // 14. Divya Sen -> CloudSphere Technologies
  {
    id: 'app-cs-02',
    studentId: 'usr-std-14',
    studentName: 'Divya Sen',
    studentRoll: '2022AI051',
    studentDept: 'Artificial Intelligence & Data Science',
    studentCgpa: 8.6,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'High academic CGPA 8.6; verified cleared for premier cloud graduate track.',
    topSkills: ['Distributed Systems', 'Node.js (80%)', 'SQL Architecture (88%)', 'Redis'],
    companyName: 'CloudSphere Technologies',
    companyInitials: 'CS',
    roleTitle: 'Backend Platform Developer Trainee',
    refNumber: 'SB-2026-CS-0422',
    oppId: 'opp-cs-02',
    status: 'SHORTLISTED',
    statusLabel: 'Recruiter Shortlisted',
    statusBadgeColor: 'bg-[#451a03]/80 border-[#b45309] text-[#fcd34d]',
    type: 'Graduate Full-Time • 12 Months',
    location: 'Bengaluru Campus Tech Park',
    appliedDate: 'Nov 03, 2026',
    compensation: '₹40,000 / mo',
    matchScore: 88,
    fitScore: 88,
    fitLabel: '88% Fit • Strong Match',
    matchDetails: 'Matches: Node.js, SQL, Distributed Caching, System Architecture',
    nextStepTitle: 'Technical Demonstration Interview Preparation',
    nextStepDesc: 'CloudSphere team preparing interview panel for distributed caching and database design',
    sharedSummary: 'Shared: Distributed Token Bucket Repo & Academic Transcript',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Nov 03 (Completed)', desc: 'Application delivered.', completed: true },
      { title: 'TPO Clearance', date: 'Nov 04 (Completed)', desc: 'High CGPA fast-track.', completed: true },
      { title: 'Recruiter Shortlist', date: 'Nov 05 (Completed)', desc: 'Shortlisted by technical hiring lead.', completed: true, current: true },
      { title: 'Interview Round', date: 'Pending Schedule', desc: 'Live system design demonstration.', completed: false },
      { title: 'Selection Notice', date: 'Pending', desc: 'Offer announcement.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Nov 03 (Completed)', desc: 'Application delivered.', completed: true },
      { step: 2, title: 'TPO Clearance', date: 'Nov 04 (Completed)', desc: 'High CGPA fast-track.', completed: true },
      { step: 3, title: 'Recruiter Shortlist', date: 'Nov 05 (Completed)', desc: 'Shortlisted by technical hiring lead.', completed: true, current: true },
      { step: 4, title: 'Interview Round', date: 'Pending Schedule', desc: 'Live system design demonstration.', completed: false },
      { step: 5, title: 'Selection Notice', date: 'Pending', desc: 'Offer announcement.', completed: false },
    ],
  },

  // 15. Arjun Singhania -> Quantix FinTech Solutions
  {
    id: 'app-qx-03',
    studentId: 'usr-std-15',
    studentName: 'Arjun Singhania',
    studentRoll: '2022CS132',
    studentDept: 'Computer Science & Engineering',
    studentCgpa: 7.6,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'Vector search and data engineering diagnostic benchmarks verified.',
    topSkills: ['Python (85%)', 'PostgreSQL & pgvector (82%)', 'NumPy & Pandas', 'Data Pipelines'],
    companyName: 'Quantix FinTech Solutions',
    companyInitials: 'QX',
    roleTitle: 'Enterprise SQL & Financial Systems Analyst',
    refNumber: 'SB-2026-QX-0318',
    oppId: 'opp-fin-06',
    status: 'UNDER_REVIEW',
    statusLabel: 'Recruiter Technical Review',
    statusBadgeColor: 'bg-[#1e1b4b] border-[#4338ca]/60 text-[#c7d2fe]',
    type: 'Graduate Full-Time • 12 Months',
    location: 'Bangalore · Campus Tech Center',
    appliedDate: 'Nov 04, 2026',
    compensation: '₹55,000 / mo',
    matchScore: 82,
    fitScore: 82,
    fitLabel: '82% Fit • Strong Match',
    matchDetails: 'Matches: PostgreSQL, Vector Embeddings, Python ETL, ACID Reliability',
    nextStepTitle: 'Financial Data Modeling Review',
    nextStepDesc: 'Quantix evaluation panel reviewing high-dimensional financial embedding whitepaper',
    sharedSummary: 'Shared: Vector Embedding Search Pipeline & Capstone Dossier',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Nov 04 (Completed)', desc: 'Packet delivered to Quantix HR.', completed: true },
      { title: 'TPO Clearance', date: 'Nov 05 (Completed)', desc: 'Verified 0 disciplinary issues.', completed: true },
      { title: 'Technical Evaluation', date: 'In Progress', desc: 'Data modeling review.', completed: false, current: true },
      { title: 'Interview Round', date: 'Pending', desc: 'FinTech analytics demo.', completed: false },
      { title: 'Final Determination', date: 'Pending', desc: 'Selection decision.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Nov 04 (Completed)', desc: 'Packet delivered to Quantix HR.', completed: true },
      { step: 2, title: 'TPO Clearance', date: 'Nov 05 (Completed)', desc: 'Verified 0 disciplinary issues.', completed: true },
      { step: 3, title: 'Technical Evaluation', date: 'In Progress', desc: 'Data modeling review.', completed: false, current: true },
      { step: 4, title: 'Interview Round', date: 'Pending', desc: 'FinTech analytics demo.', completed: false },
      { step: 5, title: 'Final Determination', date: 'Pending', desc: 'Selection decision.', completed: false },
    ],
  },

  // 16. Pooja Hegde -> QuantumLeap Robotics (Interview Scheduled)
  {
    id: 'app-qr-02',
    studentId: 'usr-std-16',
    studentName: 'Pooja Hegde',
    studentRoll: '2022IT018',
    studentDept: 'Information Technology',
    studentCgpa: 7.2,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'Hardware safety orientation and lab supervisor sign-off confirmed.',
    topSkills: ['Embedded C (80%)', 'ROS 2 Micro', 'Hardware Telemetry', 'RTOS'],
    companyName: 'QuantumLeap Robotics',
    companyInitials: 'QR',
    roleTitle: 'Robotics Embedded Systems & Edge AI Trainee',
    refNumber: 'SB-2026-QR-0214',
    oppId: 'opp-qr-07',
    status: 'INTERVIEW',
    statusLabel: 'Interview Scheduled',
    statusBadgeColor: 'bg-[#0e2749] border-[#1d4ed8]/60 text-[#93c5fd]',
    type: 'Sponsored Co-Op • 6 Months',
    location: 'Pune Robotics Facility',
    appliedDate: 'Nov 05, 2026',
    compensation: '₹38,000 / mo',
    matchScore: 84,
    fitScore: 84,
    fitLabel: '84% Fit • Strong Match',
    matchDetails: 'Matches: Embedded C, IoT Firmware, RTOS, Sensor Telemetry',
    nextStepTitle: 'Robotics Firmware Demonstration Interview',
    nextStepDesc: 'Scheduled for Nov 08, 2026 • 02:00 PM IST (Campus Embedded Systems Lab 2A)',
    interviewDetails: {
      date: 'Nov 08, 2026',
      time: '02:00 PM IST',
      location: 'Campus Embedded Systems Lab 2A / QuantumLeap Lead Engineer Remote Link',
    },
    sharedSummary: 'Shared: IoT Edge Telemetry Firmware Code & Laboratory Portfolio',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Nov 05 (Completed)', desc: 'Dispatched to QuantumLeap portal.', completed: true },
      { title: 'TPO Safety Clearance', date: 'Nov 06 (Completed)', desc: 'Hardware lab clearance endorsed.', completed: true },
      { title: 'Technical Shortlist', date: 'Nov 06 (Completed)', desc: 'Shortlisted by firmware engineering lead.', completed: true },
      { title: 'Firmware Interview', date: 'Nov 08 (Scheduled)', desc: 'Live hands-on microcontroller demonstration.', completed: false, current: true },
      { title: 'Co-Op Outcome', date: 'Pending', desc: 'Final sponsorship decision.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Nov 05 (Completed)', desc: 'Dispatched to QuantumLeap portal.', completed: true },
      { step: 2, title: 'TPO Safety Clearance', date: 'Nov 06 (Completed)', desc: 'Hardware lab clearance endorsed.', completed: true },
      { step: 3, title: 'Technical Shortlist', date: 'Nov 06 (Completed)', desc: 'Shortlisted by firmware engineering lead.', completed: true },
      { step: 4, title: 'Firmware Interview', date: 'Nov 08 (Scheduled)', desc: 'Live hands-on microcontroller demonstration.', completed: false, current: true },
      { step: 5, title: 'Co-Op Outcome', date: 'Pending', desc: 'Final sponsorship decision.', completed: false },
    ],
  },

  // 17. Tanmay Bhatia -> CloudSphere Technologies
  {
    id: 'app-cs-03',
    studentId: 'usr-std-17',
    studentName: 'Tanmay Bhatia',
    studentRoll: '2022EC063',
    studentDept: 'Electronics & Communication',
    studentCgpa: 6.8,
    tpoClearance: 'PENDING',
    tpoRemarks: 'Awaiting cloud infrastructure lab credit endorsement from advisor.',
    topSkills: ['Linux Systems (80%)', 'Docker & Kubernetes (74%)', 'Bash Scripting', 'Git'],
    companyName: 'CloudSphere Technologies',
    companyInitials: 'CS',
    roleTitle: 'Backend Platform Developer Trainee',
    refNumber: 'SB-2026-CS-0428',
    oppId: 'opp-cs-02',
    status: 'UNDER_REVIEW',
    statusLabel: 'Under Review',
    statusBadgeColor: 'bg-[#1e1b4b] border-[#4338ca]/60 text-[#c7d2fe]',
    type: 'Graduate Full-Time • 12 Months',
    location: 'Bengaluru Campus Tech Park',
    appliedDate: 'Nov 06, 2026',
    compensation: '₹40,000 / mo',
    matchScore: 77,
    fitScore: 77,
    fitLabel: '77% Fit • High Correlation',
    matchDetails: 'Matches: Linux, Docker, SQL, Scripting; Gap: Microservices scaling',
    nextStepTitle: 'Department Advisor Endorsement',
    nextStepDesc: 'Advisor reviewing candidate elective standing for off-campus full-time eligibility',
    sharedSummary: 'Shared: Linux Container Automation Scripts & Academic CV',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Nov 06 (Completed)', desc: 'Delivered to CloudSphere HR.', completed: true, current: true },
      { title: 'TPO Verification', date: 'Pending', desc: 'Academician sign-off.', completed: false },
      { title: 'Recruiter Screening', date: 'Pending', desc: 'Cloud infrastructure review.', completed: false },
      { title: 'Interview Milestone', date: 'Pending', desc: 'Technical evaluation.', completed: false },
      { title: 'Selection Notice', date: 'Pending', desc: 'Final offer announcement.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Nov 06 (Completed)', desc: 'Delivered to CloudSphere HR.', completed: true, current: true },
      { step: 2, title: 'TPO Verification', date: 'Pending', desc: 'Academician sign-off.', completed: false },
      { step: 3, title: 'Recruiter Screening', date: 'Pending', desc: 'Cloud infrastructure review.', completed: false },
      { step: 4, title: 'Interview Milestone', date: 'Pending', desc: 'Technical evaluation.', completed: false },
      { step: 5, title: 'Selection Notice', date: 'Pending', desc: 'Final offer announcement.', completed: false },
    ],
  },

  // 18. Ishita Banerjee -> DataScale Systems
  {
    id: 'app-ds-04',
    studentId: 'usr-std-18',
    studentName: 'Ishita Banerjee',
    studentRoll: '2022CS091',
    studentDept: 'Computer Science & Engineering',
    studentCgpa: 7.9,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'High IT academic score; verified eligible for full-stack associate tier.',
    topSkills: ['React.js (80%)', 'Python & Flask (84%)', 'SQL (82%)', 'Telemetry Streams'],
    companyName: 'DataScale Systems',
    companyInitials: 'DS',
    roleTitle: 'Junior Full-Stack Software Engineer (Intern to Associate)',
    refNumber: 'SB-2026-DS-0929',
    oppId: 'opp-ds-01',
    status: 'SHORTLISTED',
    statusLabel: 'Recruiter Shortlisted',
    statusBadgeColor: 'bg-[#451a03]/80 border-[#b45309] text-[#fcd34d]',
    type: 'Campus Internship • 6 Months',
    location: 'Hybrid • On-Campus Lab',
    appliedDate: 'Nov 07, 2026',
    compensation: '₹35,000 / mo',
    matchScore: 83,
    fitScore: 83,
    fitLabel: '83% Fit • Strong Match',
    matchDetails: 'Matches: Python, React, Telemetry Streaming, PostgreSQL; Strong coding portfolio',
    nextStepTitle: 'Demonstration Interview Scheduling',
    nextStepDesc: 'DataScale team finalizing slot for live front-end and telemetry demo',
    sharedSummary: 'Shared: Industrial Telemetry Dashboard & Full-Stack Capstone CV',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Nov 07 (Completed)', desc: 'Delivered to DataScale campus queue.', completed: true },
      { title: 'TPO Clearance', date: 'Nov 08 (Completed)', desc: '0 disciplinary flags confirmed.', completed: true },
      { title: 'Recruiter Shortlist', date: 'Nov 08 (Completed)', desc: 'Shortlisted by Sarah Jenkins (HR Lead).', completed: true, current: true },
      { title: 'Technical Interview', date: 'Pending Schedule', desc: 'System demonstration round.', completed: false },
      { title: 'Selection Decision', date: 'Pending', desc: 'Final placement decision.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Nov 07 (Completed)', desc: 'Delivered to DataScale campus queue.', completed: true },
      { step: 2, title: 'TPO Clearance', date: 'Nov 08 (Completed)', desc: '0 disciplinary flags confirmed.', completed: true },
      { step: 3, title: 'Recruiter Shortlist', date: 'Nov 08 (Completed)', desc: 'Shortlisted by Sarah Jenkins (HR Lead).', completed: true, current: true },
      { step: 4, title: 'Technical Interview', date: 'Pending Schedule', desc: 'System demonstration round.', completed: false },
      { step: 5, title: 'Selection Decision', date: 'Pending', desc: 'Final placement decision.', completed: false },
    ],
  },

  // 19. Siddharth Mehta -> Cortex Labs AI (Interview Scheduled)
  {
    id: 'app-cl-02',
    studentId: 'usr-std-19',
    studentName: 'Siddharth Mehta',
    studentRoll: '2022AI022',
    studentDept: 'Artificial Intelligence & Data Science',
    studentCgpa: 6.7,
    tpoClearance: 'CLEARED',
    tpoRemarks: 'Top 1% cohort score in Algorithms and High-Performance Compute.',
    topSkills: ['Python ML (92%)', 'PyTorch & CUDA', 'Vector DBs (90%)', 'Algorithms'],
    companyName: 'Cortex Labs AI',
    companyInitials: 'CL',
    roleTitle: 'Applied AI & Python Data Engineer Intern',
    refNumber: 'SB-2026-CL-0549',
    oppId: 'opp-cortex-04',
    status: 'INTERVIEW',
    statusLabel: 'Interview Scheduled',
    statusBadgeColor: 'bg-[#0e2749] border-[#1d4ed8]/60 text-[#93c5fd]',
    type: 'Campus Internship • 6 Months',
    location: 'Remote • AI Innovation Hub',
    appliedDate: 'Nov 08, 2026',
    compensation: '₹42,000 / mo',
    matchScore: 95,
    fitScore: 95,
    fitLabel: '95% Fit • Exceptional Match',
    matchDetails: 'Matches: PyTorch, Vector Search, Distributed Training, Python Data Pipelines',
    nextStepTitle: 'Senior ML Scientist Technical Interview',
    nextStepDesc: 'Scheduled for Nov 10, 2026 • 03:30 PM IST (Cortex Virtual Video Suite)',
    interviewDetails: {
      date: 'Nov 10, 2026',
      time: '03:30 PM IST',
      location: 'Cortex Labs Virtual AI Research Suite / Remote Link Dispatched',
    },
    sharedSummary: 'Shared: Distributed ML Training Whitepaper & PyTorch Benchmark Repo',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Nov 08 (Completed)', desc: 'Delivered to Cortex Labs queue.', completed: true },
      { title: 'TPO Fast-Track', date: 'Nov 08 (Completed)', desc: 'Institutional clearance granted immediately.', completed: true },
      { title: 'ML Team Priority Shortlist', date: 'Nov 09 (Completed)', desc: 'Shortlisted for top percentile AI research position.', completed: true },
      { title: 'ML Architecture Interview', date: 'Nov 10 (Scheduled)', desc: 'Virtual technical evaluation with ML scientists.', completed: false, current: true },
      { title: 'Selection Decision', date: 'Pending', desc: 'Final placement outcome.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Nov 08 (Completed)', desc: 'Delivered to Cortex Labs queue.', completed: true },
      { step: 2, title: 'TPO Fast-Track', date: 'Nov 08 (Completed)', desc: 'Institutional clearance granted immediately.', completed: true },
      { step: 3, title: 'ML Team Priority Shortlist', date: 'Nov 09 (Completed)', desc: 'Shortlisted for top percentile AI research position.', completed: true },
      { step: 4, title: 'ML Architecture Interview', date: 'Nov 10 (Scheduled)', desc: 'Virtual technical evaluation with ML scientists.', completed: false, current: true },
      { step: 5, title: 'Selection Decision', date: 'Pending', desc: 'Final placement outcome.', completed: false },
    ],
  },

  // 20. Ritu Choudhary -> SecureNet Cyber Systems
  {
    id: 'app-sn-02',
    studentId: 'usr-std-20',
    studentName: 'Ritu Choudhary',
    studentRoll: '2022CS104',
    studentDept: 'Computer Science & Engineering',
    studentCgpa: 8.2,
    tpoClearance: 'PENDING',
    tpoRemarks: 'Awaiting network security lab completion verification.',
    topSkills: ['Linux Systems (75%)', 'Network Security', 'Docker Basics', 'Bash'],
    companyName: 'SecureNet Cyber Systems',
    companyInitials: 'SN',
    roleTitle: 'DevOps & Cloud Infrastructure Trainee',
    refNumber: 'SB-2026-SN-0819',
    oppId: 'opp-sec-05',
    status: 'UNDER_REVIEW',
    statusLabel: 'Under Review',
    statusBadgeColor: 'bg-[#1e1b4b] border-[#4338ca]/60 text-[#c7d2fe]',
    type: 'Graduate Full-Time • 12 Months',
    location: 'Hyderabad Tech Park',
    appliedDate: 'Nov 09, 2026',
    compensation: '₹48,000 / mo',
    matchScore: 72,
    fitScore: 72,
    fitLabel: '72% Fit • Baseline Match',
    matchDetails: 'Matches: Linux, Shell, Security Core; Gap: Production Kubernetes',
    nextStepTitle: 'TPO Prerequisite & Attendance Review',
    nextStepDesc: 'Placement Cell checking 8th semester attendance and lab standing',
    sharedSummary: 'Shared: Linux Security Hardening Scripts & Academic CV',
    stages: [
      { title: 'Candidate Packet Dispatched', date: 'Nov 09 (Completed)', desc: 'Packet delivered to SecureNet HR.', completed: true, current: true },
      { title: 'TPO Advisory Review', date: 'Pending', desc: 'Attendance and credit verification.', completed: false },
      { title: 'Technical Screening', date: 'Pending', desc: 'Linux diagnostics evaluation.', completed: false },
      { title: 'Infrastructure Interview', date: 'Pending', desc: 'On-site technical evaluation.', completed: false },
      { title: 'Placement Outcome', date: 'Pending', desc: 'Final recruitment announcement.', completed: false },
    ],
    milestones: [
      { step: 1, title: 'Candidate Packet Dispatched', date: 'Nov 09 (Completed)', desc: 'Packet delivered to SecureNet HR.', completed: true, current: true },
      { step: 2, title: 'TPO Advisory Review', date: 'Pending', desc: 'Attendance and credit verification.', completed: false },
      { step: 3, title: 'Technical Screening', date: 'Pending', desc: 'Linux diagnostics evaluation.', completed: false },
      { step: 4, title: 'Infrastructure Interview', date: 'Pending', desc: 'On-site technical evaluation.', completed: false },
      { step: 5, title: 'Placement Outcome', date: 'Pending', desc: 'Final recruitment announcement.', completed: false },
    ],
  },
];

const STORAGE_KEY = 'skillbridge_campus_applications_v9';

export function clearApplicationsCache(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event('skillbridge_applications_updated'));
  } catch {}
}

export function mapBackendApplication(app: any): ApplicationItem {
  const rawStatus = String(app.status || 'APPLIED').toUpperCase();
  let status: ApplicationItem['status'] = 'SUBMITTED';
  let statusLabel = 'Applied';
  let statusBadgeColor = 'bg-[#082236] border-[#0e486b] text-[#38bdf8]';

  if (rawStatus === 'UNDER_REVIEW') {
    status = 'UNDER_REVIEW';
    statusLabel = 'Under Review';
    statusBadgeColor = 'bg-[#1e1b4b] border-[#4338ca]/60 text-[#c7d2fe]';
  } else if (rawStatus === 'SHORTLISTED' || rawStatus === 'SELECTED') {
    status = 'SHORTLISTED';
    statusLabel = rawStatus === 'SELECTED' ? 'Selected' : 'Shortlisted';
    statusBadgeColor = 'bg-[#042f2e] border-[#0d9488]/60 text-[#34d399]';
  } else if (rawStatus === 'INTERVIEW') {
    status = 'INTERVIEW';
    statusLabel = 'Interview Scheduled';
    statusBadgeColor = 'bg-[#0e2749] border-[#1d4ed8]/60 text-[#93c5fd]';
  } else if (rawStatus === 'REJECTED' || rawStatus === 'WITHDRAWN') {
    status = 'NOT_SELECTED';
    statusLabel = rawStatus === 'WITHDRAWN' ? 'Withdrawn' : 'Not Selected';
    statusBadgeColor = 'bg-[#2b1218] border-[#9f1239]/60 text-[#fda4af]';
  }

  const companyName = app.opportunity?.company?.companyName || 'Campus Partner';
  const latestInterview = Array.isArray(app.interviews) && app.interviews.length > 0 ? app.interviews[0] : null;
  const student = app.student;
  const topSkills: string[] = Array.isArray(student?.skillScores) && student.skillScores.length > 0
    ? student.skillScores.slice(0, 4).map((ss: any) => `${ss.skill?.name || 'Skill'} (${Math.round(ss.score)}%)`)
    : ['Assessed Skills'];

  const history = Array.isArray(app.statusHistory) ? app.statusHistory : [];
  const stages: MilestoneStage[] =
    history.length > 0
      ? history
          .slice()
          .reverse()
          .map((h: any, idx: number, arr: any[]) => ({
            step: idx + 1,
            title: String(h.toStatus || 'UPDATED').replace(/_/g, ' '),
            date: new Date(h.createdAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
            desc: h.remarks || 'Recorded in PostgreSQL ledger.',
            completed: true,
            current: idx === arr.length - 1,
          }))
      : [
          {
            step: 1,
            title: 'Application Submitted',
            date: new Date(app.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
            desc: `Consented fields: ${(app.disclosedProfileFields || []).join(', ')}`,
            completed: true,
            current: true,
          },
        ];

  const consentedDocuments = Array.isArray(app.documentGrants)
    ? app.documentGrants.map((g: any) => ({
        id: g.document?.id || g.documentId,
        title: g.document?.title || 'Consented Document',
        documentType: g.document?.documentType || 'RESUME',
        fileSizeBytes: g.document?.fileSizeBytes,
        consentStatus: g.status || 'ACTIVE',
      }))
    : undefined;

  return {
    id: app.id,
    studentId: student?.id || app.studentId,
    studentName: student?.fullName || 'Student',
    studentRoll: student?.studentId || '—',
    studentDept: student?.department?.name || 'Computer Science & Engineering',
    studentCgpa: student?.cgpa ?? 0,
    tpoClearance: (app.tpoClearance as 'CLEARED' | 'PENDING' | 'FLAGGED') || 'CLEARED',
    tpoRemarks: app.tpoRemarks || app.recruiterNotes || 'Synced from institutional database.',
    topSkills,
    companyName,
    companyInitials: companyName.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'CO',
    roleTitle: app.opportunity?.title || 'Campus Role',
    refNumber: `SB-${String(app.id).slice(0, 8).toUpperCase()}`,
    oppId: app.opportunityId || app.opportunity?.id,
    status,
    statusLabel,
    statusBadgeColor,
    type: app.opportunity?.type || 'Campus Opportunity',
    location: app.opportunity?.location || 'Campus Hub',
    appliedDate: new Date(app.createdAt || Date.now()).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }),
    compensation: app.opportunity?.stipendSalary || 'Competitive',
    matchScore: Math.round(app.matchScore || 0),
    fitScore: Math.round(app.matchScore || 0),
    fitLabel: `${Math.round(app.matchScore || 0)}% Fit • PostgreSQL Matched`,
    matchDetails: topSkills.join(', '),
    nextStepTitle: latestInterview ? 'Technical Interview Scheduled' : statusLabel,
    nextStepDesc: latestInterview
      ? `${new Date(latestInterview.scheduledAt).toLocaleString()} • ${latestInterview.instructions || latestInterview.meetingUrl || ''}`
      : stages[stages.length - 1]?.desc || 'Tracked live in PostgreSQL.',
    sharedSummary: `Shared: ${(app.disclosedProfileFields || []).join(', ')}`,
    stages,
    milestones: stages,
    consentedDocuments,
    interviewDetails: latestInterview
      ? {
          date: new Date(latestInterview.scheduledAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
          time: new Date(latestInterview.scheduledAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          location: latestInterview.instructions || latestInterview.meetingUrl || latestInterview.mode,
        }
      : undefined,
  };
}

export async function syncApplicationsFromBackend(role?: string): Promise<ApplicationItem[]> {
  if (!tokenStore.get()) return getApplications();
  try {
    const endpoint = role === 'STUDENT' ? '/applications/my' : '/company/applicants';
    const res = await api.get<{ applications: any[] }>(endpoint);
    if (res.success && Array.isArray(res.data?.applications)) {
      const mapped = res.data.applications.map(mapBackendApplication);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
      window.dispatchEvent(new Event('skillbridge_applications_updated'));
      return mapped;
    }
  } catch (err) {
    console.warn('Applications backend sync failed:', err);
  }
  return getApplications();
}

export async function submitApplicationToServer(payload: {
  opportunityId: string;
  profileConsentGranted: boolean;
  disclosedProfileFields: string[];
  consentTextVersion: string;
  consentedDocumentIds?: string[];
}): Promise<{ success: boolean; application?: ApplicationItem; error?: string }> {
  const res = await api.post<{ application: any }>('/applications', payload);
  if (res.success && res.data?.application) {
    await syncApplicationsFromBackend('STUDENT');
    return {
      success: true,
      application: mapBackendApplication(res.data.application),
    };
  }
  return {
    success: false,
    error: res.error?.message || 'Unable to submit application.',
  };
}

export async function updateApplicationStatusOnServer(
  id: string,
  status: string,
  remarks?: string
): Promise<{ success: boolean; error?: string }> {
  const res = await api.patch(`/applications/${id}/status`, { status, remarks });
  if (res.success) {
    await syncApplicationsFromBackend('COMPANY');
    return { success: true };
  }
  return { success: false, error: res.error?.message || 'Failed to update status.' };
}

export async function scheduleInterviewOnServer(
  applicationId: string,
  payload: {
    scheduledAt: string;
    durationMinutes?: number;
    mode?: string;
    meetingUrl?: string;
    instructions?: string;
    location?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  const res = await api.post(`/applications/${applicationId}/interview`, payload);
  if (res.success) {
    await syncApplicationsFromBackend('COMPANY');
    return { success: true };
  }
  return { success: false, error: res.error?.message || 'Failed to schedule interview.' };
}

/**
 * Reads stored applications from localStorage cache (hydrated from PostgreSQL when authenticated).
 */
export function getApplications(): ApplicationItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // fallback
  }

  return INITIAL_APPLICATIONS;
}

export function saveApplication(app: ApplicationItem): void {
  try {
    const current = getApplications();
    const existingIndex = current.findIndex(a => a.id === app.id || a.oppId === app.oppId);
    let updated: ApplicationItem[];
    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = { ...updated[existingIndex], ...app };
    } else {
      updated = [app, ...current];
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('skillbridge_applications_updated'));

    // Persist application submission directly to PostgreSQL database via API
    api
      .post('/applications', {
        opportunityId: app.oppId,
        profileConsentGranted: true,
        disclosedProfileFields: ['fullName', 'studentId', 'department', 'cgpa', 'verifiedSkills', 'academicProjects', 'documents'],
        consentTextVersion: 'v1.0-2026-11-DPDP',
      })
      .catch((err: any) => {
        console.warn('Backend sync for application submission:', err?.message || err);
      });
  } catch (e) {
    console.warn('Failed to save application to storage', e);
  }
}

export function updateTpoClearance(
  appId: string,
  clearance: 'CLEARED' | 'PENDING' | 'FLAGGED',
  remarks?: string
): void {
  const current = getApplications();
  const updated = current.map((app) => {
    if (app.id === appId) {
      return {
        ...app,
        tpoClearance: clearance,
        tpoRemarks: remarks !== undefined ? remarks : app.tpoRemarks,
      };
    }
    return app;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event('skillbridge_applications_updated'));

  // Persist TPO institutional clearance directly to PostgreSQL database via API
  if (tokenStore.get()) {
    api
      .patch(`/admin/applications/${appId}/clearance`, {
        clearance,
        remarks: remarks || `TPO Institutional Clearance: ${clearance}`,
      })
      .catch((err: any) => {
        console.warn('Backend sync for TPO clearance:', err?.message || err);
      });
  }
}

export function getApplicationById(id: string): ApplicationItem | undefined {
  const all = getApplications();
  return all.find(a => a.id === id || a.oppId === id);
}

export function resetApplications(): ApplicationItem[] {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_APPLICATIONS));
  window.dispatchEvent(new Event('skillbridge_applications_updated'));
  return getApplications();
}

export function useApplications(role?: string) {
  const [applications, setApplications] = useState<ApplicationItem[]>(() => getApplications());

  useEffect(() => {
    const sync = () => {
      setApplications(getApplications());
    };
    if (tokenStore.get()) {
      syncApplicationsFromBackend(role);
    }
    window.addEventListener('skillbridge_applications_updated', sync);
    window.addEventListener('storage', sync);
    window.addEventListener('skillbridge_student_profile_updated', sync);
    return () => {
      window.removeEventListener('skillbridge_applications_updated', sync);
      window.removeEventListener('storage', sync);
      window.removeEventListener('skillbridge_student_profile_updated', sync);
    };
  }, [role]);

  const addOrUpdate = (app: ApplicationItem) => {
    saveApplication(app);
  };

  const setClearance = (appId: string, clearance: 'CLEARED' | 'PENDING' | 'FLAGGED', remarks?: string) => {
    updateTpoClearance(appId, clearance, remarks);
    setApplications(getApplications());
  };

  return { applications, addOrUpdate, setClearance, resetApplications };
}
