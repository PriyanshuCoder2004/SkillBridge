import { useState, useEffect } from 'react';
import { getStoredStudentProfile } from './studentProfileData';
import { api, tokenStore } from '../api/client';

export interface MentorshipLog {
  id: string;
  studentId: string;
  studentName: string;
  department: string;
  date: string;
  durationMinutes: number;
  meetingFormat: 'IN_PERSON_OFFICE' | 'CAMPUS_LAB' | 'VIRTUAL_CALL';
  topic: string;
  summary: string;
  actionItems: string[];
  followUpDate?: string;
  facultyName: string;
  confidentialityLevel: 'STANDARD_ACADEMIC' | 'CONFIDENTIAL_ADVISEE';
}

const dynamicStudent = getStoredStudentProfile();

export const INITIAL_MENTORSHIP_LOGS: MentorshipLog[] = [
  {
    id: 'mnt-01',
    studentId: dynamicStudent.studentId || '2022CS045',
    studentName: dynamicStudent.fullName || 'Shikhaa Nagar',
    department: dynamicStudent.department || 'Computer Science & Engineering',
    date: 'Oct 19, 2026',
    durationMinutes: 45,
    meetingFormat: 'CAMPUS_LAB',
    topic: 'CS-304 Concurrency Benchmarks & DataScale Telemetry Application',
    summary: 'Reviewed telemetry ingestion microservice architecture. Advised candidate to prioritize Redis pipeline buffering before proceeding with final year capstone thesis draft.',
    actionItems: [
      'Refactor connection pool timeout from 5000ms to 1500ms in stream listener',
      'Benchmark p99 latency against CS Lab 4B test rig',
      'Submit updated architecture diagram before Nov 15 deadline',
    ],
    followUpDate: 'Nov 02, 2026',
    facultyName: 'Dr. Aris Thorne',
    confidentialityLevel: 'STANDARD_ACADEMIC',
  },
  {
    id: 'mnt-02',
    studentId: '2022CS108',
    studentName: 'Priya Sharma',
    department: 'Computer Science & Engineering',
    date: 'Oct 15, 2026',
    durationMinutes: 30,
    meetingFormat: 'IN_PERSON_OFFICE',
    topic: 'Distributed Token Bucket Rate Limiter & Thesis Proposal',
    summary: 'Discussed Redis cluster sharding and consistency models for high-throughput gateway. Candidate demonstrated 84% benchmark in diagnostic scoring.',
    actionItems: [
      'Document token bucket refresh interval edge conditions under network split',
      'Prepare 2-page project deliverable summary for TPO clearance',
    ],
    followUpDate: 'Oct 29, 2026',
    facultyName: 'Dr. Aris Thorne',
    confidentialityLevel: 'STANDARD_ACADEMIC',
  },
  {
    id: 'mnt-03',
    studentId: '2022IT061',
    studentName: 'Rohan Verma',
    department: 'Information Technology',
    date: 'Oct 10, 2026',
    durationMinutes: 40,
    meetingFormat: 'VIRTUAL_CALL',
    topic: 'WebSockets Reactive Streams & Docker Compose Deployment',
    summary: 'Evaluation of socket connection pooling and backpressure handling in Node.js event loop.',
    actionItems: [
      'Run Docker container memory benchmark with 2,000 simulated socket connections',
      'Attach performance report to Milestone 1 submission',
    ],
    followUpDate: 'Oct 24, 2026',
    facultyName: 'Dr. Aris Thorne',
    confidentialityLevel: 'CONFIDENTIAL_ADVISEE',
  },
  {
    id: 'mnt-04',
    studentId: '2022CS119',
    studentName: 'Ananya Iyer',
    department: 'Computer Science & Engineering',
    date: 'Oct 21, 2026',
    durationMinutes: 35,
    meetingFormat: 'IN_PERSON_OFFICE',
    topic: 'Microservices Distributed Tracing & OpenTelemetry Collector Configuration',
    summary: 'Discussed trace context propagation across asynchronous HTTP queues and gRPC endpoints.',
    actionItems: [
      'Implement W3C TraceContext headers in gateway middleware',
      'Validate trace sampling rate of 10% under production volume simulation',
    ],
    followUpDate: 'Nov 04, 2026',
    facultyName: 'Dr. Aris Thorne',
    confidentialityLevel: 'STANDARD_ACADEMIC',
  },
  {
    id: 'mnt-05',
    studentId: '2022CS042',
    studentName: 'Aarav Patel',
    department: 'Computer Science & Engineering',
    date: 'Oct 18, 2026',
    durationMinutes: 45,
    meetingFormat: 'CAMPUS_LAB',
    topic: 'Distributed Trace Ingestion Console Architecture Review',
    summary: 'Assessed memory footprint of local OpenTelemetry collector agent running in Docker container.',
    actionItems: [
      'Optimize batch processor timeout to prevent memory spikes',
      'Submit Milestone 2 benchmark log CSV before departmental review deadline',
    ],
    followUpDate: 'Nov 03, 2026',
    facultyName: 'Dr. Aris Thorne',
    confidentialityLevel: 'STANDARD_ACADEMIC',
  },
  {
    id: 'mnt-06',
    studentId: '2022CS088',
    studentName: 'Maya Chen',
    department: 'Computer Science & Engineering',
    date: 'Oct 25, 2026',
    durationMinutes: 40,
    meetingFormat: 'IN_PERSON_OFFICE',
    topic: 'DataScale Systems Industry Research Co-Op Proposal Review',
    summary: 'Evaluated co-op learning plan and alignment with department elective requirements.',
    actionItems: [
      'Attach signed industry mentor clearance letter',
      'Schedule mid-term co-op sync with Sarah Jenkins (Industry Lead)',
    ],
    followUpDate: 'Nov 08, 2026',
    facultyName: 'Dr. Aris Thorne',
    confidentialityLevel: 'STANDARD_ACADEMIC',
  },
  {
    id: 'mnt-07',
    studentId: '2022CS055',
    studentName: 'Vikram Mehta',
    department: 'Computer Science & Engineering',
    date: 'Oct 22, 2026',
    durationMinutes: 30,
    meetingFormat: 'CAMPUS_LAB',
    topic: 'React Architecture & Concurrency Multi-Threading Diagnostic Review',
    summary: 'Candidate scored 92% on diagnostic assessment. Reviewed waiver application for CS-412 Advanced Concurrency.',
    actionItems: [
      'Submit formal diagnostic transcript to academic dean',
      'Prepare thread safety benchmark test harness',
    ],
    followUpDate: 'Nov 05, 2026',
    facultyName: 'Dr. Aris Thorne',
    confidentialityLevel: 'STANDARD_ACADEMIC',
  },
  {
    id: 'mnt-08',
    studentId: '2022CS099',
    studentName: 'Ananya Rao',
    department: 'Computer Science & Engineering',
    date: 'Oct 16, 2026',
    durationMinutes: 35,
    meetingFormat: 'VIRTUAL_CALL',
    topic: 'Database High-Availability Topology & WAL Replication Ingestion',
    summary: 'Consultation on TechLogix AI Research Group external capstone advisory arrangement.',
    actionItems: [
      'Submit external co-guide credentials form for Senate endorsement',
      'Finalize write-ahead log benchmark metrics',
    ],
    followUpDate: 'Oct 30, 2026',
    facultyName: 'Dr. Aris Thorne',
    confidentialityLevel: 'STANDARD_ACADEMIC',
  },
  {
    id: 'mnt-09',
    studentId: '2022AI034',
    studentName: 'Vikram Joshi',
    department: 'Artificial Intelligence & Data Science',
    date: 'Oct 12, 2026',
    durationMinutes: 45,
    meetingFormat: 'CAMPUS_LAB',
    topic: 'Vector Embeddings & High-Dimensional Search Indexing',
    summary: 'Advisory on HNSW indexing parameters for high-dimensional vector search on PostgreSQL pgvector.',
    actionItems: [
      'Benchmark cosine similarity query latency against 1M vector dataset',
      'Integrate hybrid keyword + vector retrieval pipeline',
    ],
    followUpDate: 'Oct 26, 2026',
    facultyName: 'Dr. Aris Thorne',
    confidentialityLevel: 'STANDARD_ACADEMIC',
  },
  {
    id: 'mnt-10',
    studentId: '2022EC055',
    studentName: 'Kavita Rao',
    department: 'Electronics & Communication Engineering',
    date: 'Oct 14, 2026',
    durationMinutes: 30,
    meetingFormat: 'IN_PERSON_OFFICE',
    topic: 'IoT Edge Telemetry Logger & Embedded Systems Diagnostics',
    summary: 'Reviewed C/C++ memory allocation constraints on ARM Cortex microcontroller.',
    actionItems: [
      'Reduce circular buffer allocation from 64KB to 16KB',
      'Attach hardware UART diagnostic oscilloscope captures to milestone repo',
    ],
    followUpDate: 'Oct 28, 2026',
    facultyName: 'Dr. Aris Thorne',
    confidentialityLevel: 'STANDARD_ACADEMIC',
  },
];

const STORAGE_KEY = 'skillbridge_mentorship_logs';
const EVENT_KEY = 'skillbridge_mentorship_logs_updated';

export function getStoredMentorshipLogs(): MentorshipLog[] {
  const currentDynamicStudent = getStoredStudentProfile();
  let list: MentorshipLog[] = INITIAL_MENTORSHIP_LOGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Merge any newly added default items that might be missing in stored list
        const map = new Map<string, MentorshipLog>();
        INITIAL_MENTORSHIP_LOGS.forEach(item => map.set(item.id, item));
        parsed.forEach((item: MentorshipLog) => map.set(item.id, item));
        list = Array.from(map.values());
      }
    }
  } catch (err) {
    console.warn('Error reading mentorship logs:', err);
  }

  // Ensure Shikha initial session and stored sessions match dynamic student id & name
  return list.map(item => {
    if (
      item.id === 'mnt-01' ||
      item.studentId === '2022CS045' ||
      item.studentName.toLowerCase().includes('shikha')
    ) {
      return {
        ...item,
        studentId: currentDynamicStudent.studentId || item.studentId,
        studentName: currentDynamicStudent.fullName || item.studentName,
        department: currentDynamicStudent.department || item.department,
      };
    }
    return item;
  });
}

export function saveMentorshipLogs(list: MentorshipLog[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(EVENT_KEY));
  } catch (err) {
    console.error('Error saving mentorship logs:', err);
  }
}

export async function syncMentorshipFromBackend(): Promise<MentorshipLog[]> {
  if (!tokenStore.get()) return getStoredMentorshipLogs();
  try {
    const res = await api.get<{ logs: MentorshipLog[] }>('/academician/mentorship');
    if (res.success && Array.isArray(res.data?.logs) && res.data.logs.length > 0) {
      saveMentorshipLogs(res.data.logs);
      return res.data.logs;
    }
  } catch (err) {
    console.warn('Mentorship logs backend sync skipped:', err);
  }
  return getStoredMentorshipLogs();
}

export function useMentorshipLogs() {
  const [logs, setLogs] = useState<MentorshipLog[]>(getStoredMentorshipLogs);

  useEffect(() => {
    const sync = () => setLogs(getStoredMentorshipLogs());
    if (tokenStore.get()) {
      syncMentorshipFromBackend();
    }
    window.addEventListener(EVENT_KEY, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT_KEY, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const addLog = (newLog: Omit<MentorshipLog, 'id'>) => {
    const id = `mnt-${Date.now().toString().slice(-4)}`;
    const created: MentorshipLog = { ...newLog, id };
    const nextLogs = [created, ...logs];
    saveMentorshipLogs(nextLogs);
    setLogs(nextLogs);

    if (tokenStore.get()) {
      api
        .post<{ log: MentorshipLog }>('/academician/mentorship', newLog)
        .then((res) => {
          if (res.success && res.data?.log) {
            syncMentorshipFromBackend();
          }
        })
        .catch((err) => {
          console.warn('Mentorship log PostgreSQL save error:', err);
        });
    }
    return created;
  };

  return {
    logs,
    addLog,
  };
}
