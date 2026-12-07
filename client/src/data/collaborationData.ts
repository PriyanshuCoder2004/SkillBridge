import { useState, useEffect } from 'react';
import { api, tokenStore } from '../api/client';

export interface CollaborationProgram {
  id: string;
  title: string;
  companyName: string;
  companyRef: string;
  type: 'FDP' | 'JOINT_RESEARCH' | 'CONSULTANCY' | 'WORKSHOP';
  typeLabel: string;
  department: string;
  duration: string;
  stipendOrHonorarium: string;
  seatsTotal: number;
  seatsFilled: number;
  deadline: string;
  status: 'APPROVED' | 'PENDING' | 'ARCHIVED';
  location: string;
  overview: string;
  objectives: string[];
  prerequisites: string[];
  contactEmail: string;
}

export interface ExpressionOfInterest {
  id: string;
  programId: string;
  programTitle: string;
  companyName: string;
  facultyId: string;
  facultyName: string;
  department: string;
  statement: string;
  submittedDate: string;
  status: 'SUBMITTED' | 'ACCEPTED' | 'DECLINED';
  statusLabel: string;
  companyFeedback?: string;
}

export const INITIAL_PROGRAMS: CollaborationProgram[] = [
  {
    id: 'collab-01',
    title: 'Distributed Stream Telemetry Faculty Co-Op & Mentorship',
    companyName: 'DataScale Systems',
    companyRef: 'PRT-2026-072',
    type: 'FDP',
    typeLabel: 'Faculty Development Program (FDP)',
    department: 'Computer Science & Engineering',
    duration: '4 Weeks · Hybrid (On-Campus Lab & Virtual)',
    stipendOrHonorarium: '₹45,000 Academic Honorarium',
    seatsTotal: 4,
    seatsFilled: 2,
    deadline: 'Nov 30, 2026',
    status: 'APPROVED',
    location: 'SISTec CS Lab 4B & Boston Telemetry Center',
    overview: 'Collaborative curriculum co-design for undergraduate systems programming. Faculty will co-author hands-on laboratory modules focusing on Redis caching, microservice observability, and distributed logging under high concurrency.',
    objectives: [
      'Bridge CS-304 concurrency syllabus with production microservice observability tools',
      'Deploy on-campus Kafka and Redis streaming telemetry clusters in student laboratories',
      'Establish direct corporate feedback pipelines for final-year student capstone projects',
    ],
    prerequisites: [
      'Faculty appointment in Computer Science or Information Technology',
      'Prior teaching experience in Operating Systems, Networks, or Systems Programming',
      'Commitment of 4 hours/week for synchronous industry collaboration workshops',
    ],
    contactEmail: 'partnerships@datascalesystems.io',
  },
  {
    id: 'collab-02',
    title: 'Clinical Diagnostics Edge AI Research Co-Sponsorship',
    companyName: 'Nexus Health AI',
    companyRef: 'PRT-2026-088',
    type: 'JOINT_RESEARCH',
    typeLabel: 'Joint Sponsored Research',
    department: 'Artificial Intelligence & Computer Science',
    duration: '6 Months · Academic Term Co-Op',
    stipendOrHonorarium: '₹1,50,000 Institutional Research Grant',
    seatsTotal: 2,
    seatsFilled: 1,
    deadline: 'Dec 15, 2026',
    status: 'APPROVED',
    location: 'Bangalore R&D Hub & SISTec AI Research Suite',
    overview: 'Joint investigatory program developing quantized convolutional neural network pipelines for real-time mobile biometrics. Results to be co-published in IEEE conferences.',
    objectives: [
      'Investigate edge inference latency constraints on low-power clinical diagnostic devices',
      'Train student co-investigators on privacy-compliant anonymized health data protocols',
      'Co-publish peer-reviewed research papers citing institutional laboratory sponsorship',
    ],
    prerequisites: [
      'Ph.D. in Computer Science, AI/ML, or Computational Biology',
      'Track record of peer-reviewed publications in machine learning or signal processing',
    ],
    contactEmail: 'research@nexushealth.ai',
  },
  {
    id: 'collab-03',
    title: 'High-Throughput Cloud Microservices Curriculum Workshop',
    companyName: 'CloudSphere Technologies',
    companyRef: 'PRT-2026-044',
    type: 'WORKSHOP',
    typeLabel: 'Curriculum Alignment Workshop',
    department: 'Computer Science & Engineering',
    duration: '2 Weeks · On-Campus Seminar',
    stipendOrHonorarium: '₹25,000 Faculty Fellowship',
    seatsTotal: 6,
    seatsFilled: 3,
    deadline: 'Dec 05, 2026',
    status: 'APPROVED',
    location: 'SISTec Auditorium & Cloud Lab',
    overview: 'Reviewing college CS syllabus to map hands-on cloud-native tools (Docker, Kubernetes, Prometheus) directly into semester practical course modules.',
    objectives: [
      'Evaluate syllabus match against Fall 2026 graduate recruitment requirements',
      'Train faculty on cloud-native container orchestration teaching methodologies',
    ],
    prerequisites: [
      'Department of Computer Science faculty',
      'Familiarity with Linux command-line environments and Git version control',
    ],
    contactEmail: 'campus.relations@cloudsphere.tech',
  },
  {
    id: 'collab-04',
    title: 'Industrial Edge Robotics PLC Programming Sandbox',
    companyName: 'RoboTech Automation',
    companyRef: 'PRT-2026-065',
    type: 'CONSULTANCY',
    typeLabel: 'Industry Consultancy & Capstone',
    department: 'Electronics & Robotics',
    duration: '8 Weeks · Lab Project',
    stipendOrHonorarium: '₹60,000 Retainer',
    seatsTotal: 3,
    seatsFilled: 1,
    deadline: 'Dec 20, 2026',
    status: 'APPROVED',
    location: 'SISTec Mechatronics Sandbox',
    overview: 'Engineering consultancy bridging programmable logic controllers with modern edge microcontrollers for automated quality control sorting.',
    objectives: [
      'Build reproducible hardware laboratory experiments for final year robotics electives',
    ],
    prerequisites: [
      'Faculty appointment in ECE, Mechatronics, or Electrical Engineering',
    ],
    contactEmail: 'outreach@robotech-automation.com',
  },
];

export const INITIAL_EOIS: ExpressionOfInterest[] = [
  {
    id: 'eoi-01',
    programId: 'collab-01',
    programTitle: 'Distributed Stream Telemetry Faculty Co-Op & Mentorship',
    companyName: 'DataScale Systems',
    facultyId: 'FAC-2024-ENG-089',
    facultyName: 'Dr. Aris Thorne',
    department: 'Department of Computer Science & Engineering',
    statement: 'I serve as Chair of Systems & Concurrency Curriculum Cell and lead the CS-304 Concurrency laboratory. Our students have demonstrated high proficiency in Redis and Node.js streaming pipelines; partnering with DataScale directly matches our laboratory milestones.',
    submittedDate: 'Oct 20, 2026',
    status: 'ACCEPTED',
    statusLabel: 'Accepted by Partner',
    companyFeedback: 'Proposal approved by Sarah Jenkins. Co-op agreement dispatched to College TPO.',
  },
  {
    id: 'eoi-02',
    programId: 'collab-03',
    programTitle: 'High-Throughput Cloud Microservices Curriculum Workshop',
    companyName: 'CloudSphere Technologies',
    facultyId: 'FAC-2024-ENG-089',
    facultyName: 'Dr. Aris Thorne',
    department: 'Department of Computer Science & Engineering',
    statement: 'Interested in leading the curriculum alignment track for CS-402 Distributed Cloud Architectures.',
    submittedDate: 'Oct 25, 2026',
    status: 'SUBMITTED',
    statusLabel: 'Pending Sponsor Review',
  },
];

const PROGRAMS_STORAGE_KEY = 'skillbridge_collaboration_programs';
const EOIS_STORAGE_KEY = 'skillbridge_expressions_of_interest';
const COLLAB_EVENT_KEY = 'skillbridge_collaborations_updated';

export function getStoredCollaborationPrograms(): CollaborationProgram[] {
  try {
    const raw = localStorage.getItem(PROGRAMS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.warn('Error reading collaboration programs:', err);
  }
  return INITIAL_PROGRAMS;
}

export function saveCollaborationPrograms(list: CollaborationProgram[]): void {
  try {
    localStorage.setItem(PROGRAMS_STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(COLLAB_EVENT_KEY));
  } catch (err) {
    console.error('Error saving collaboration programs:', err);
  }
}

export function addCollaborationProgram(
  program: Omit<CollaborationProgram, 'id'>
): CollaborationProgram {
  const current = getStoredCollaborationPrograms();
  const newProg: CollaborationProgram = {
    ...program,
    id: `collab-${Date.now().toString().slice(-4)}`,
  };
  const nextList = [newProg, ...current];
  saveCollaborationPrograms(nextList);
  return newProg;
}

export function deleteCollaborationProgram(programId: string): void {
  const current = getStoredCollaborationPrograms();
  const nextList = current.filter(p => p.id !== programId);
  saveCollaborationPrograms(nextList);
}

export function getStoredEOIs(): ExpressionOfInterest[] {
  try {
    const raw = localStorage.getItem(EOIS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.warn('Error reading stored EOIs:', err);
  }
  return INITIAL_EOIS;
}

export function saveEOIs(list: ExpressionOfInterest[]): void {
  try {
    localStorage.setItem(EOIS_STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(COLLAB_EVENT_KEY));
  } catch (err) {
    console.error('Error saving EOIs:', err);
  }
}

export async function syncCollaborationsFromBackend(): Promise<{
  programs: CollaborationProgram[];
  eois: ExpressionOfInterest[];
}> {
  if (!tokenStore.get()) {
    return { programs: getStoredCollaborationPrograms(), eois: getStoredEOIs() };
  }
  try {
    const res = await api.get<{ programs: CollaborationProgram[]; eois: ExpressionOfInterest[] }>('/collaborations');
    if (res.success && res.data) {
      if (Array.isArray(res.data.programs) && res.data.programs.length > 0) {
        saveCollaborationPrograms(res.data.programs);
      }
      if (Array.isArray(res.data.eois)) {
        saveEOIs(res.data.eois);
      }
      return {
        programs: res.data.programs?.length ? res.data.programs : getStoredCollaborationPrograms(),
        eois: res.data.eois || getStoredEOIs(),
      };
    }
  } catch (err) {
    console.warn('Collaborations backend sync skipped:', err);
  }
  return { programs: getStoredCollaborationPrograms(), eois: getStoredEOIs() };
}

export function useCollaborationPrograms() {
  const [programs, setPrograms] = useState<CollaborationProgram[]>(getStoredCollaborationPrograms);
  const [eois, setEois] = useState<ExpressionOfInterest[]>(getStoredEOIs);

  useEffect(() => {
    const sync = () => {
      setPrograms(getStoredCollaborationPrograms());
      setEois(getStoredEOIs());
    };
    if (tokenStore.get()) {
      syncCollaborationsFromBackend();
    }
    window.addEventListener(COLLAB_EVENT_KEY, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(COLLAB_EVENT_KEY, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const submitEOI = (data: {
    programId: string;
    statement: string;
    facultyId?: string;
    facultyName?: string;
    department?: string;
  }) => {
    const targetProgram = programs.find(p => p.id === data.programId);
    if (!targetProgram) return;

    const newEOI: ExpressionOfInterest = {
      id: `eoi-${Date.now().toString().slice(-4)}`,
      programId: targetProgram.id,
      programTitle: targetProgram.title,
      companyName: targetProgram.companyName,
      facultyId: data.facultyId || 'FAC-2024-ENG-089',
      facultyName: data.facultyName || 'Dr. Aris Thorne',
      department: data.department || 'Department of Computer Science & Engineering',
      statement: data.statement,
      submittedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: 'SUBMITTED',
      statusLabel: 'Pending Sponsor Review',
    };

    const nextEOIs = [newEOI, ...eois];
    saveEOIs(nextEOIs);
    setEois(nextEOIs);

    if (tokenStore.get()) {
      api
        .post(`/collaborations/${targetProgram.id}/eoi`, { statement: data.statement })
        .then(() => syncCollaborationsFromBackend())
        .catch((err) => console.warn('EOI PostgreSQL submit error:', err));
    }
    return newEOI;
  };

  const updateEOIStatus = (eoiId: string, status: ExpressionOfInterest['status'], feedback?: string) => {
    const targetEOI = eois.find(e => e.id === eoiId);
    const nextEOIs = eois.map(e => {
      if (e.id === eoiId) {
        return {
          ...e,
          status,
          statusLabel: status === 'ACCEPTED' ? 'Accepted by Partner' : status === 'DECLINED' ? 'Declined' : 'Pending Review',
          companyFeedback: feedback || e.companyFeedback,
        };
      }
      return e;
    });
    saveEOIs(nextEOIs);
    setEois(nextEOIs);

    if (status === 'ACCEPTED' && targetEOI) {
      const nextPrograms = programs.map(p => {
        if (p.id === targetEOI.programId) {
          return {
            ...p,
            seatsFilled: Math.min(p.seatsTotal, (p.seatsFilled || 0) + 1),
          };
        }
        return p;
      });
      saveCollaborationPrograms(nextPrograms);
      setPrograms(nextPrograms);
    }

    if (tokenStore.get()) {
      api
        .patch(`/collaborations/eoi/${eoiId}/status`, { status, feedback })
        .then(() => syncCollaborationsFromBackend())
        .catch((err) => console.warn('EOI PostgreSQL update error:', err));
    }
  };

  const updateProgramStatus = (programId: string, status: CollaborationProgram['status']) => {
    const nextPrograms = programs.map(p => (p.id === programId ? { ...p, status } : p));
    saveCollaborationPrograms(nextPrograms);
    setPrograms(nextPrograms);

    if (tokenStore.get()) {
      api
        .patch(`/collaborations/${programId}/status`, { status })
        .then(() => syncCollaborationsFromBackend())
        .catch((err) => console.warn('Program status PostgreSQL update error:', err));
    }
  };

  const addProgram = (newProgram: Omit<CollaborationProgram, 'id'>) => {
    const created = addCollaborationProgram(newProgram);
    setPrograms(getStoredCollaborationPrograms());

    if (tokenStore.get()) {
      api
        .post('/collaborations', newProgram)
        .then(() => syncCollaborationsFromBackend())
        .catch((err) => console.warn('Program PostgreSQL create error:', err));
    }
    return created;
  };

  const deleteProgram = (programId: string) => {
    deleteCollaborationProgram(programId);
    setPrograms(getStoredCollaborationPrograms());

    if (tokenStore.get()) {
      api
        .delete(`/collaborations/${programId}`)
        .then(() => syncCollaborationsFromBackend())
        .catch((err) => console.warn('Program PostgreSQL delete error:', err));
    }
  };

  const activePrograms = programs.filter(p => p.status === 'APPROVED');
  const pendingPrograms = programs.filter(p => p.status === 'PENDING');
  const archivedPrograms = programs.filter(p => p.status === 'ARCHIVED');

  return {
    programs,
    activePrograms,
    pendingPrograms,
    archivedPrograms,
    activeCount: activePrograms.length,
    pendingCount: pendingPrograms.length,
    totalCount: programs.length,
    eois,
    addProgram,
    deleteProgram,
    submitEOI,
    updateEOIStatus,
    updateProgramStatus,
  };
}
