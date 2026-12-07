import { useState, useEffect } from 'react';
import { api, tokenStore } from '../api/client';

export interface Opportunity {
  id: string;
  title: string;
  companyName: string;
  companyInitials: string;
  type: string;
  mode: string;
  location: string;
  deadline: string;
  compensation: string;
  matchScore: number;
  isBookmarked: boolean;
  description: string;
  skills: string[];
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  statusLabel?: string;
  dept?: string;
  cgpaCutoff?: number;
  ref?: string;
  tier?: string;
  seats?: string;
  applicantsCount?: number;
  breakdown: {
    skillOverlap: number;
    skillOverlapWeighted: number;
    diagnosticAlignment: number;
    diagnosticAlignmentWeighted: number;
    eligibilityScore: number;
    eligibilityScoreWeighted: number;
  };
  details: {
    skillDetails: string;
    diagnosticDetails: string;
    eligibilityDetails: string;
  };
}

export const OPPORTUNITIES_CATALOG: Opportunity[] = [
  {
    id: 'opp-ds-01',
    title: 'Junior Full-Stack Software Engineer (Intern to Associate)',
    companyName: 'DataScale Systems',
    companyInitials: 'DS',
    type: 'Campus Internship · 6 Months',
    mode: 'Hybrid',
    location: 'Bangalore · Campus Recruitment Drive (Demo)',
    deadline: 'Nov 15, 2026',
    compensation: '₹35,000/mo (Illustrative Demo)',
    matchScore: 80,
    isBookmarked: true,
    description: 'Focuses on responsive dashboard surfaces, internal telemetry APIs, and reactive data tables for institutional data processing. Direct mentorship from university tech partners.',
    skills: ['React.js', 'Node.js', 'PostgreSQL', 'RESTful APIs', 'Git'],
    breakdown: {
      skillOverlap: 80,
      skillOverlapWeighted: 40,
      diagnosticAlignment: 70,
      diagnosticAlignmentWeighted: 21,
      eligibilityScore: 85,
      eligibilityScoreWeighted: 17,
    },
    details: {
      skillDetails: 'React.js (73% assessed / 80% bench), SQL Schema Design (88% assessed).',
      diagnosticDetails: 'Internal algorithmic logic & API structure diagnostic scores.',
      eligibilityDetails: 'B.Tech CS 3rd/4th Year, CGPA 7.0+ (Illustrative academic record).',
    },
  },
  {
    id: 'opp-cs-02',
    title: 'Backend Platform Developer Trainee',
    companyName: 'CloudSphere Technologies',
    companyInitials: 'CS',
    type: 'Graduate Full-Time · 12 Months',
    mode: 'On-Campus / Hybrid',
    location: 'Bangalore · Fictional Campus Drive (Demo)',
    deadline: 'Nov 28, 2026',
    compensation: '₹40,000/mo (Illustrative Demo)',
    matchScore: 82,
    isBookmarked: false,
    description: 'Focuses on high-throughput microservices, telemetry ingestion queues, and relational data architecture. Includes comprehensive 3-month institutional mentorship.',
    skills: ['Node.js', 'PostgreSQL', 'Docker', 'Redis', 'System Architecture'],
    breakdown: {
      skillOverlap: 84,
      skillOverlapWeighted: 42,
      diagnosticAlignment: 78,
      diagnosticAlignmentWeighted: 23.4,
      eligibilityScore: 83,
      eligibilityScoreWeighted: 16.6,
    },
    details: {
      skillDetails: 'SQL Architecture (88% assessed), Git & Container Basics.',
      diagnosticDetails: 'Microservices & queue pipeline diagnostic evaluations.',
      eligibilityDetails: 'Computer Science Undergraduate, Class of 2026 (Illustrative academic record).',
    },
  },
  {
    id: 'opp-nh-03',
    title: 'Front-End UI Engineer (React / TypeScript)',
    companyName: 'Nexus Health AI',
    companyInitials: 'NH',
    type: 'Sponsored Capstone / Internship · 4 Months',
    mode: 'Remote Co-Op',
    location: 'Remote · Campus Lab Co-Op',
    deadline: 'Dec 05, 2026',
    compensation: '₹25,000/mo (Illustrative Demo)',
    matchScore: 70,
    isBookmarked: false,
    description: 'Build patient triage workflow views and real-time medical metric charts using modern React design primitives and WCAG AA accessibility standards.',
    skills: ['React.js', 'TypeScript', 'Tailwind CSS', 'State Management'],
    breakdown: {
      skillOverlap: 72,
      skillOverlapWeighted: 36,
      diagnosticAlignment: 66,
      diagnosticAlignmentWeighted: 19.8,
      eligibilityScore: 71,
      eligibilityScoreWeighted: 14.2,
    },
    details: {
      skillDetails: 'React.js Component Architecture (73% assessed), UI Prototyping.',
      diagnosticDetails: 'State Management & Context API diagnostic benchmark (remediation in progress CS-304).',
      eligibilityDetails: 'Engineering Senior or Pre-Finalist with Capstone clearance (Illustrative academic record).',
    },
  },
  {
    id: 'opp-cortex-04',
    title: 'Applied AI & Python Data Engineer Intern',
    companyName: 'Cortex Labs AI',
    companyInitials: 'CL',
    type: 'Campus Internship · 6 Months',
    mode: 'Remote Co-Op',
    location: 'Remote · AI Innovation Hub',
    deadline: 'Nov 10, 2026',
    compensation: '₹42,000/mo (Illustrative Demo)',
    matchScore: 86,
    isBookmarked: false,
    description: 'Work on predictive telemetry data streams, Python async pipelines, and vector database retrieval evaluation for enterprise diagnostics.',
    skills: ['Python', 'PostgreSQL', 'FastAPI', 'PyTorch', 'Data Pipelines'],
    breakdown: {
      skillOverlap: 88,
      skillOverlapWeighted: 44,
      diagnosticAlignment: 82,
      diagnosticAlignmentWeighted: 24.6,
      eligibilityScore: 87,
      eligibilityScoreWeighted: 17.4,
    },
    details: {
      skillDetails: 'Python Data Scripting, SQL Schema optimization (88% assessed).',
      diagnosticDetails: 'Vector search embeddings & data modeling benchmarks.',
      eligibilityDetails: 'B.Tech/Dual Degree with pre-requisite in Algorithms and Linear Algebra.',
    },
  },
  {
    id: 'opp-sec-05',
    title: 'DevOps & Cloud Infrastructure Trainee',
    companyName: 'SecureNet Cyber Systems',
    companyInitials: 'SN',
    type: 'Graduate Full-Time · 12 Months',
    mode: 'On-Campus / Physical',
    location: 'Hyderabad Tech Park',
    deadline: 'Dec 12, 2026',
    compensation: '₹48,000/mo (Illustrative Demo)',
    matchScore: 68,
    isBookmarked: false,
    description: 'Deploy containerized workloads, configure continuous integration runners, and ensure zero-trust compliance on university-partnered cloud accounts.',
    skills: ['Docker', 'Kubernetes', 'Linux', 'AWS', 'Python', 'Git'],
    breakdown: {
      skillOverlap: 65,
      skillOverlapWeighted: 32.5,
      diagnosticAlignment: 68,
      diagnosticAlignmentWeighted: 20.4,
      eligibilityScore: 76,
      eligibilityScoreWeighted: 15.2,
    },
    details: {
      skillDetails: 'Container deployment fundamentals, Linux shell automation.',
      diagnosticDetails: 'Cloud infrastructure security & access boundary diagnostics.',
      eligibilityDetails: 'Graduating Batch 2026 with 0 active backlogs.',
    },
  },
  {
    id: 'opp-fin-06',
    title: 'Enterprise SQL & Financial Systems Analyst',
    companyName: 'Quantix FinTech Solutions',
    companyInitials: 'QX',
    type: 'Graduate Full-Time · 12 Months',
    mode: 'On-Campus / Hybrid',
    location: 'Bangalore · Campus Tech Center',
    deadline: 'Nov 08, 2026',
    compensation: '₹55,000/mo (Illustrative Demo)',
    matchScore: 92,
    isBookmarked: false,
    description: 'Perform ledger query optimizations, ACID-compliant database auditing, and financial pipeline benchmarks under senior database architects.',
    skills: ['PostgreSQL', 'SQL', 'Node.js', 'System Architecture', 'Git'],
    breakdown: {
      skillOverlap: 94,
      skillOverlapWeighted: 47,
      diagnosticAlignment: 90,
      diagnosticAlignmentWeighted: 27,
      eligibilityScore: 90,
      eligibilityScoreWeighted: 18,
    },
    details: {
      skillDetails: 'PostgreSQL Relational Design (88% assessed), ACID indexing.',
      diagnosticDetails: 'High-throughput transactional queue diagnostic benchmarks.',
      eligibilityDetails: 'CS/IT Major, CGPA 7.5+ with Database Systems clearance.',
    },
  }
];

const STORAGE_KEY = 'skillbridge_opportunities';
const EVENT_KEY = 'skillbridge_opportunities_updated';

export function clearOpportunitiesCache(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(EVENT_KEY));
  } catch {}
}

export function mapBackendOpportunity(o: any): Opportunity {
  const companyName = o.company?.companyName || o.companyName || 'Campus Partner';
  const rawStatus = String(o.status || 'APPROVED').toUpperCase();
  const status: Opportunity['status'] =
    rawStatus === 'PENDING_APPROVAL' || rawStatus === 'PENDING' || rawStatus === 'DRAFT'
      ? 'PENDING'
      : rawStatus === 'REJECTED'
      ? 'REJECTED'
      : 'APPROVED';

  const statusLabel =
    status === 'PENDING'
      ? 'Pending TPO Review'
      : status === 'REJECTED'
      ? 'Rejected / Revision'
      : 'Approved & Active';

  const rawType = String(o.type || '').toUpperCase();
  const type =
    rawType === 'INTERNSHIP'
      ? 'Campus Internship · 6 Months'
      : rawType === 'LIVE_PROJECT'
      ? 'Sponsored Capstone · 4 Months'
      : rawType === 'APPRENTICESHIP'
      ? 'Apprenticeship · 6 Months'
      : 'Graduate Full-Time · 12 Months';

  const rawMode = String(o.workMode || o.mode || 'HYBRID').toUpperCase();
  const mode =
    rawMode === 'REMOTE'
      ? 'Remote Co-Op'
      : rawMode === 'ON_SITE' || rawMode === 'ON-CAMPUS'
      ? 'On-Campus'
      : 'Hybrid';

  const skills: string[] = Array.isArray(o.requiredSkills) && o.requiredSkills.length > 0
    ? o.requiredSkills.map((rs: any) => rs.skillName || rs.skill?.name).filter(Boolean)
    : Array.isArray(o.skills) && o.skills.length > 0
    ? o.skills
    : ['React.js', 'Node.js', 'SQL'];

  const matchScore = o.matchResult?.matchScore ?? o.matchScore ?? 78;

  return {
    id: o.id,
    title: o.title,
    companyName,
    companyInitials: companyName.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'CO',
    type,
    mode,
    location: o.location || o.company?.headquarters || 'Campus Drive',
    deadline: o.deadline
      ? new Date(o.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : 'Nov 30, 2026',
    compensation: o.stipendSalary || o.compensation || 'Competitive',
    matchScore: Math.round(matchScore),
    isBookmarked: Boolean(o.isBookmarked),
    description: o.description || 'Verified institutional opportunity.',
    skills,
    status,
    statusLabel,
    dept:
      Array.isArray(o.allowedDepartments) && o.allowedDepartments.length > 0
        ? o.allowedDepartments.join(', ')
        : 'All Engineering Branches',
    cgpaCutoff: o.minCgpa ?? 7.0,
    ref: `OPP-${String(o.id).slice(0, 8).toUpperCase()}`,
    tier: 'Verified Campus Partner',
    seats: `${o.openings || 1} Opening${(o.openings || 1) > 1 ? 's' : ''}`,
    applicantsCount: typeof o.applicationCount === 'number' ? o.applicationCount : (o._count?.applications ?? 0),
    breakdown: {
      skillOverlap: Math.round(matchScore),
      skillOverlapWeighted: Math.round(matchScore * 0.5),
      diagnosticAlignment: Math.round(matchScore),
      diagnosticAlignmentWeighted: Math.round(matchScore * 0.3),
      eligibilityScore: o.matchResult?.isEligible === false ? 40 : 90,
      eligibilityScoreWeighted: o.matchResult?.isEligible === false ? 8 : 18,
    },
    details: {
      skillDetails: `Required: ${skills.join(', ')}`,
      diagnosticDetails: o.matchResult?.ineligibilityReasons?.length
        ? o.matchResult.ineligibilityReasons.join('; ')
        : 'Curriculum & assessment alignment evaluated live.',
      eligibilityDetails: `Min CGPA ${o.minCgpa ?? 6.5} · Verified Student Standing`,
    },
  };
}

export async function syncOpportunitiesFromBackend(_role?: string): Promise<Opportunity[]> {
  try {
    const res = await api.get<{ opportunities: any[] }>('/opportunities');
    if (res.success && Array.isArray(res.data?.opportunities)) {
      const mapped = res.data.opportunities.map(mapBackendOpportunity);
      saveOpportunities(mapped);
      return mapped;
    }
  } catch (err) {
    console.warn('Opportunities backend sync failed:', err);
  }
  return getStoredOpportunities();
}

export async function createOpportunityOnServer(payload: {
  title: string;
  type: string;
  mode: string;
  location?: string;
  deadline?: string;
  compensation?: string;
  description?: string;
  skills?: string[];
  cgpaCutoff?: number;
  allowedDepartments?: string[];
}): Promise<{ success: boolean; opportunity?: Opportunity; error?: string }> {
  const res = await api.post<{ opportunity: any }>('/opportunities', {
    title: payload.title,
    type: payload.type,
    workMode: payload.mode,
    location: payload.location,
    deadline: payload.deadline,
    stipendSalary: payload.compensation,
    description: payload.description,
    skills: payload.skills,
    minCgpa: payload.cgpaCutoff,
    allowedDepartments: payload.allowedDepartments,
  });

  if (res.success && res.data?.opportunity) {
    const mapped = mapBackendOpportunity(res.data.opportunity);
    const current = getStoredOpportunities();
    saveOpportunities([mapped, ...current.filter((o) => o.id !== mapped.id)]);
    return { success: true, opportunity: mapped };
  }

  return {
    success: false,
    error: res.error?.message || 'Failed to publish opportunity to PostgreSQL.',
  };
}

export async function updateOpportunityOnServer(
  id: string,
  payload: Partial<{
    title: string;
    type: string;
    mode: string;
    location: string;
    deadline: string;
    compensation: string;
    description: string;
    skills: string[];
    cgpaCutoff: number;
  }>
): Promise<{ success: boolean; opportunity?: Opportunity; error?: string }> {
  const res = await api.put<{ opportunity: any }>(`/opportunities/${id}`, {
    title: payload.title,
    type: payload.type,
    workMode: payload.mode,
    location: payload.location,
    deadline: payload.deadline,
    stipendSalary: payload.compensation,
    description: payload.description,
    skills: payload.skills,
    minCgpa: payload.cgpaCutoff,
  });

  if (res.success && res.data?.opportunity) {
    const mapped = mapBackendOpportunity(res.data.opportunity);
    updateOpportunity(id, mapped);
    return { success: true, opportunity: mapped };
  }

  return {
    success: false,
    error: res.error?.message || 'Failed to update opportunity in PostgreSQL.',
  };
}

export async function reviewOpportunityOnServer(
  id: string,
  decision: 'APPROVED' | 'REJECTED',
  remarks?: string
): Promise<{ success: boolean; error?: string }> {
  const endpoint = decision === 'APPROVED' ? `/opportunities/${id}/approve` : `/opportunities/${id}/reject`;
  const res = await api.post(endpoint, { remarks });
  if (res.success) {
    updateOpportunity(id, {
      status: decision,
      statusLabel: decision === 'APPROVED' ? 'Approved & Active' : 'Rejected / Revision',
    });
    return { success: true };
  }
  return {
    success: false,
    error: res.error?.message || 'Failed to persist opportunity governance decision.',
  };
}

export function getStoredOpportunities(): Opportunity[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((o: Opportunity) => ({
          ...o,
          status: o.status || 'APPROVED',
          statusLabel: o.statusLabel || 'Approved & Active',
        }));
      }
    }
  } catch (err) {
    console.warn('Error reading stored opportunities:', err);
  }
  return OPPORTUNITIES_CATALOG.map(o => ({
    ...o,
    status: o.status || 'APPROVED',
    statusLabel: o.statusLabel || 'Approved & Active',
  }));
}

export function saveOpportunities(list: Opportunity[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(EVENT_KEY));
  } catch (err) {
    console.error('Error saving opportunities:', err);
  }
}

export function addOpportunity(newOpp: Partial<Opportunity>): Opportunity {
  const current = getStoredOpportunities();
  const id = newOpp.id || `opp-custom-${Date.now()}`;
  const fullOpp: Opportunity = {
    id,
    title: newOpp.title || 'Software Engineering Associate',
    companyName: newOpp.companyName || 'DataScale Systems',
    companyInitials: newOpp.companyInitials || (newOpp.companyName ? newOpp.companyName.slice(0, 2).toUpperCase() : 'DS'),
    type: newOpp.type || 'Campus Internship · 6 Months',
    mode: newOpp.mode || 'Hybrid',
    location: newOpp.location || 'Bangalore / Campus Node',
    deadline: newOpp.deadline || 'Nov 30, 2026',
    compensation: newOpp.compensation || '₹40,000 / mo',
    matchScore: newOpp.matchScore || 82,
    isBookmarked: false,
    description: newOpp.description || 'Campus recruitment requisition posted via company portal.',
    skills: newOpp.skills && newOpp.skills.length > 0 ? newOpp.skills : ['React.js', 'Node.js', 'SQL', 'RESTful APIs'],
    status: newOpp.status || 'PENDING',
    statusLabel: newOpp.statusLabel || (newOpp.status === 'APPROVED' ? 'Approved & Active' : 'Pending TPO Review'),
    dept: newOpp.dept || 'Computer Science & Engineering',
    cgpaCutoff: newOpp.cgpaCutoff || 7.0,
    ref: newOpp.ref || `OPP-2026-${String(Math.floor(1000 + Math.random() * 9000))}`,
    tier: newOpp.tier || 'Tech Partner Tier 1',
    seats: newOpp.seats || '3 Openings',
    breakdown: newOpp.breakdown || {
      skillOverlap: 80,
      skillOverlapWeighted: 40,
      diagnosticAlignment: 75,
      diagnosticAlignmentWeighted: 22,
      eligibilityScore: 85,
      eligibilityScoreWeighted: 17,
    },
    details: newOpp.details || {
      skillDetails: 'Assessed skills benchmark match',
      diagnosticDetails: 'Campus recruitment standard requirements',
      eligibilityDetails: 'B.Tech / M.Tech Placement Clearance eligible',
    },
  };

  const updated = [fullOpp, ...current];
  saveOpportunities(updated);
  return fullOpp;
}

export function updateOpportunity(id: string, updates: Partial<Opportunity>): Opportunity | undefined {
  const current = getStoredOpportunities();
  let index = current.findIndex(o => o.id === id);
  if (index === -1) {
    const target = getOpportunityById(id);
    if (target) {
      index = current.findIndex(o => o.id === target.id);
    }
  }
  if (index === -1) {
    return addOpportunity({ ...updates, id });
  }
  const existing = current[index];
  const updatedOpp: Opportunity = {
    ...existing,
    ...updates,
    id: existing.id,
    breakdown: updates.breakdown ? { ...existing.breakdown, ...updates.breakdown } : existing.breakdown,
    details: updates.details ? { ...existing.details, ...updates.details } : existing.details,
  };
  const updatedList = [...current];
  updatedList[index] = updatedOpp;
  saveOpportunities(updatedList);
  return updatedOpp;
}

export function useOpportunities(scopeRole?: string) {
  const [opportunities, setOpportunities] = useState<Opportunity[]>(getStoredOpportunities);

  useEffect(() => {
    const sync = () => {
      setOpportunities(getStoredOpportunities());
    };

    if (tokenStore.get() || scopeRole === 'PUBLIC') {
      syncOpportunitiesFromBackend(scopeRole);
    }

    window.addEventListener(EVENT_KEY, sync);
    window.addEventListener('storage', sync);

    return () => {
      window.removeEventListener(EVENT_KEY, sync);
      window.removeEventListener('storage', sync);
    };
  }, [scopeRole]);

  const createOpportunity = (opp: Partial<Opportunity>) => {
    return addOpportunity(opp);
  };

  const editOpportunity = (id: string, updates: Partial<Opportunity>) => {
    return updateOpportunity(id, updates);
  };

  return {
    opportunities,
    createOpportunity,
    editOpportunity,
  };
}

export function getOpportunityById(id: string): Opportunity | undefined {
  if (!id) return undefined;
  const list = getStoredOpportunities();
  // Exact match
  const found = list.find(o => o.id === id);
  if (found) return found;

  // Flexible slug / substring match
  const lower = id.toLowerCase();
  if (lower.includes('ds') || lower.includes('data')) return list[0];
  if (lower.includes('cs') || lower.includes('cloud')) return list[1];
  if (lower.includes('nh') || lower.includes('nexus')) return list[2];
  if (lower.includes('cortex') || lower.includes('ai') || lower.includes('cl')) return list[3];
  if (lower.includes('sec') || lower.includes('cyber') || lower.includes('sn')) return list[4];
  if (lower.includes('fin') || lower.includes('quantix') || lower.includes('qx')) return list[5];

  return list[0];
}
