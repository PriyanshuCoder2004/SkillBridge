import { useState, useEffect } from 'react';
import { api } from '../api/client';

export type DocumentType = 'RESUME' | 'CERTIFICATE' | 'TRANSCRIPT' | 'PROJECT_REPORT';
export type PortfolioCategory =
  | 'ACADEMIC_PROJECT'
  | 'INTERNSHIP'
  | 'CERTIFICATION'
  | 'HACKATHON'
  | 'PUBLICATION';

export interface StudentDocumentItem {
  id: string;
  title: string;
  documentType: DocumentType;
  cloudinaryPublicId: string;
  fileFormat: string;
  fileSizeBytes: number;
  uploadedAt: string;
  isMasterResume?: boolean;
  directUrl?: string;
  consentCount?: number;
}

export interface StudentPortfolioItem {
  id: string;
  title: string;
  category: PortfolioCategory;
  description: string;
  projectUrl?: string;
  isVerified: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  createdAt: string;
}

export const CLOUDINARY_CONFIG = {
  cloudName: 'bfs1sbgn',
  apiKey: '593857713377967',
  uploadFolder: 'skillbridge/documents',
};

const DEFAULT_DOCUMENTS: StudentDocumentItem[] = [
  {
    id: 'doc-res-01',
    title: 'Shikhaa_Nagar_FullStack_Placement_Resume_2026.pdf',
    documentType: 'RESUME',
    cloudinaryPublicId: 'skillbridge/documents/shikhaa_nagar_master_resume.pdf',
    fileFormat: 'pdf',
    fileSizeBytes: 1314,
    uploadedAt: 'Nov 28, 2026',
    isMasterResume: true,
    directUrl: 'https://res.cloudinary.com/bfs1sbgn/raw/upload/v1795886651/skillbridge/documents/shikhaa_nagar_master_resume.pdf',
    consentCount: 2,
  },
  {
    id: 'doc-trn-01',
    title: 'AIT_Semester_V_Official_Grade_Transcript.pdf',
    documentType: 'TRANSCRIPT',
    cloudinaryPublicId: 'skillbridge/documents/shikhaa_sem5_transcript.pdf',
    fileFormat: 'pdf',
    fileSizeBytes: 1181,
    uploadedAt: 'Nov 28, 2026',
    directUrl: 'https://res.cloudinary.com/bfs1sbgn/raw/upload/v1795886652/skillbridge/documents/shikhaa_sem5_transcript.pdf',
    consentCount: 1,
  },
  {
    id: 'doc-crt-01',
    title: 'AWS_Certified_Cloud_Practitioner_Badge.pdf',
    documentType: 'CERTIFICATE',
    cloudinaryPublicId: 'skillbridge/documents/shikhaa_aws_certified_cloud_practitioner.pdf',
    fileFormat: 'pdf',
    fileSizeBytes: 1054,
    uploadedAt: 'Nov 28, 2026',
    directUrl: 'https://res.cloudinary.com/bfs1sbgn/raw/upload/v1795886654/skillbridge/documents/shikhaa_aws_certified_cloud_practitioner.pdf',
    consentCount: 2,
  },
  {
    id: 'doc-rep-01',
    title: 'Distributed_Systems_Capstone_Project_Report.pdf',
    documentType: 'PROJECT_REPORT',
    cloudinaryPublicId: 'skillbridge/documents/shikhaa_distributed_systems_capstone_report.pdf',
    fileFormat: 'pdf',
    fileSizeBytes: 1119,
    uploadedAt: 'Nov 28, 2026',
    directUrl: 'https://res.cloudinary.com/bfs1sbgn/raw/upload/v1795886655/skillbridge/documents/shikhaa_distributed_systems_capstone_report.pdf',
    consentCount: 1,
  },
];

const DEFAULT_PORTFOLIO: StudentPortfolioItem[] = [
  {
    id: 'port-01',
    title: 'Distributed Stream Telemetry Ingestion Hub',
    category: 'ACADEMIC_PROJECT',
    description:
      'High-throughput asynchronous telemetry aggregator built with Node.js streams, Redis cluster buffers, and React WebSockets client. Handles 12,000 evt/sec with zero dropped frames.',
    projectUrl: 'https://github.com/shikhaanagar-demo/task-orchestrator',
    isVerified: true,
    verifiedBy: 'Dr. Aris Thorne (Head of CSE)',
    verifiedAt: 'Nov 20, 2026',
    createdAt: 'Nov 10, 2026',
  },
  {
    id: 'port-02',
    title: 'CloudSphere Technologies — Cloud Platform Intern',
    category: 'INTERNSHIP',
    description:
      'Collaborated on Dockerizing internal enterprise microservices and configuring automated GitHub Actions CI/CD pipelines deploying to AWS ECS Fargate.',
    isVerified: true,
    verifiedBy: 'Prof. Rajeshwar Verma',
    verifiedAt: 'Oct 28, 2026',
    createdAt: 'Oct 20, 2026',
  },
  {
    id: 'port-03',
    title: 'Smart India Hackathon 2025 Regional Finalist',
    category: 'HACKATHON',
    description:
      'Engineered an automated emergency relief logistics dispatch algorithm optimizing truck routing under fluctuating cellular coverage constraints.',
    projectUrl: 'https://github.com/shikhaanagar-demo/relief-dispatch',
    isVerified: true,
    verifiedBy: 'Institutional TPO Review',
    verifiedAt: 'Sep 15, 2026',
    createdAt: 'Sep 10, 2026',
  },
];

const DOCS_STORAGE_KEY = 'skillbridge_student_documents_v2';
const PORTFOLIO_STORAGE_KEY = 'skillbridge_student_portfolio_v2';
const DOCS_EVENT = 'skillbridge_documents_updated';
const PORTFOLIO_EVENT = 'skillbridge_portfolio_updated';

export function getStoredDocuments(): StudentDocumentItem[] {
  try {
    const raw = localStorage.getItem(DOCS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.warn('Error reading stored student documents:', err);
  }
  return DEFAULT_DOCUMENTS;
}

export function saveDocuments(docs: StudentDocumentItem[]): void {
  try {
    localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(docs));
    window.dispatchEvent(new Event(DOCS_EVENT));
  } catch (err) {
    console.error('Error saving student documents:', err);
  }
}

export function getStoredPortfolio(): StudentPortfolioItem[] {
  try {
    const raw = localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.warn('Error reading stored portfolio:', err);
  }
  return DEFAULT_PORTFOLIO;
}

export function savePortfolio(items: StudentPortfolioItem[]): void {
  try {
    localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(PORTFOLIO_EVENT));
  } catch (err) {
    console.error('Error saving portfolio items:', err);
  }
}

/**
 * Uploads a file directly to Cloudinary or falls back to client-side storage simulator
 */
export async function uploadFileToCloudinary(
  file: File,
  documentType: DocumentType,
  onProgress?: (percent: number) => void
): Promise<StudentDocumentItem> {
  // 5MB limit validation
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('File size exceeds institutional 5MB ceiling.');
  }

  onProgress?.(15);

  let cloudinaryPublicId = '';
  let directUrl = '';

  // 1. Fetch server-signed upload signature for authenticated Cloudinary upload
  const sigRes = await api.post('/documents/upload-signature', {
    folder: CLOUDINARY_CONFIG.uploadFolder,
  });
  const sigData = (sigRes as any)?.data;
  if (!sigData?.signature || !sigData?.apiKey || !sigData?.timestamp) {
    throw new Error(
      (sigRes as any)?.error?.message ||
        (sigRes as any)?.message ||
        'Unable to obtain Cloudinary upload signature from server.'
    );
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', sigData.folder || CLOUDINARY_CONFIG.uploadFolder);
  formData.append('api_key', sigData.apiKey);
  formData.append('timestamp', sigData.timestamp.toString());
  formData.append('signature', sigData.signature);

  onProgress?.(45);

  const cloudName = sigData.cloudName || CLOUDINARY_CONFIG.cloudName;
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
    method: 'POST',
    body: formData,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.error?.message || `Cloudinary upload failed (HTTP ${res.status}).`);
  }

  cloudinaryPublicId = json.public_id;
  directUrl = json.secure_url;

  onProgress?.(85);

  // 2. Persist document metadata directly to PostgreSQL database via POST /documents
  const createdRes = await api.post('/documents', {
    documentType,
    title: file.name,
    cloudinaryPublicId,
    fileFormat: (json.format || file.name.split('.').pop() || 'pdf').toLowerCase(),
    fileSizeBytes: json.bytes || file.size,
    isPrivate: true,
  });
  const dbDoc = (createdRes as any)?.data;

  const newDoc: StudentDocumentItem = {
    id: dbDoc?.id || `doc-${Date.now()}`,
    title: file.name,
    documentType,
    cloudinaryPublicId,
    fileFormat: (json.format || file.name.split('.').pop() || 'pdf').toLowerCase(),
    fileSizeBytes: json.bytes || file.size,
    uploadedAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    isMasterResume: documentType === 'RESUME',
    directUrl,
    consentCount: 0,
  };

  const existing = getStoredDocuments();
  // If new doc is a master resume, demote previous master
  const updated = existing.map((d) => (d.documentType === 'RESUME' && newDoc.isMasterResume ? { ...d, isMasterResume: false } : d));
  const finalDocs = [newDoc, ...updated];
  saveDocuments(finalDocs);

  onProgress?.(100);
  return newDoc;
}

export function useStudentDocuments() {
  const [documents, setDocuments] = useState<StudentDocumentItem[]>(getStoredDocuments);

  useEffect(() => {
    const sync = () => setDocuments(getStoredDocuments());
    window.addEventListener(DOCS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(DOCS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const addDocument = (doc: StudentDocumentItem) => {
    const existing = getStoredDocuments();
    saveDocuments([doc, ...existing]);
  };

  const removeDocument = (id: string) => {
    const existing = getStoredDocuments();
    saveDocuments(existing.filter((d) => d.id !== id));
    if (!id.startsWith('doc-')) {
      api.delete(`/documents/${id}`).catch((err: any) => {
        console.warn('Backend sync for document delete:', err?.message || err);
      });
    }
  };

  const setMasterResume = (id: string) => {
    const existing = getStoredDocuments();
    const updated = existing.map((d) => ({
      ...d,
      isMasterResume: d.id === id,
    }));
    saveDocuments(updated);
  };

  return { documents, addDocument, removeDocument, setMasterResume };
}

export function useStudentPortfolio() {
  const [portfolioItems, setPortfolioItems] = useState<StudentPortfolioItem[]>(getStoredPortfolio);

  useEffect(() => {
    const sync = () => setPortfolioItems(getStoredPortfolio());
    window.addEventListener(PORTFOLIO_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(PORTFOLIO_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const addPortfolioItem = (item: Omit<StudentPortfolioItem, 'id' | 'createdAt'>) => {
    const newItem: StudentPortfolioItem = {
      ...item,
      id: `port-${Date.now()}`,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    const existing = getStoredPortfolio();
    savePortfolio([newItem, ...existing]);

    // Persist directly to PostgreSQL database via API
    api
      .post('/documents/portfolio/items', {
        title: newItem.title,
        category: newItem.category,
        description: newItem.description,
        projectUrl: newItem.projectUrl,
      })
      .catch((err: any) => {
        console.warn('Backend sync for portfolio item:', err?.message || err);
      });

    return newItem;
  };

  const removePortfolioItem = (id: string) => {
    const existing = getStoredPortfolio();
    savePortfolio(existing.filter((p) => p.id !== id));
  };

  return { portfolioItems, addPortfolioItem, removePortfolioItem };
}
