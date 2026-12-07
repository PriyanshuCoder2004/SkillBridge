import { useState, useEffect } from 'react';
import { getStoredCompanyProfile, saveCompanyProfile } from './companyProfileData';
import { getStoredOpportunities } from './opportunitiesData';
import { api, tokenStore } from '../api/client';

export interface PartnerDocument {
  name: string;
  size: string;
  date: string;
  fileContent?: string;
  directUrl?: string;
}

export interface IndustryPartner {
  id: string;
  name: string;
  ref: string;
  sector: string;
  status: 'ACTIVE' | 'PENDING' | 'CHANGES_REQUESTED';
  statusLabel: string;
  contactName: string;
  contactTitle: string;
  contactEmail: string;
  contactPhone: string;
  location: string;
  website: string;
  postingsCount: number;
  submittedDate: string;
  bio: string;
  isCurrentEmployerNode?: boolean;
  documents: PartnerDocument[];
}

const STORAGE_KEY = 'skillbridge_industry_partners';
const EVENT_KEY = 'skillbridge_industry_partners_updated';

export const SEED_INDUSTRY_PARTNERS: IndustryPartner[] = [
  {
    id: 'PRT-2026-072',
    name: 'DataScale Systems',
    ref: 'PRT-2026-072',
    sector: 'Enterprise Cloud & Data Telemetry',
    status: 'ACTIVE',
    statusLabel: 'Active Partner',
    contactName: 'Sarah Jenkins',
    contactTitle: 'Director of University Talent Acquisition',
    contactEmail: 'sarah.jenkins@datascalesystems.io',
    contactPhone: '+1 (617) 555-0194',
    location: 'Boston, MA & Bangalore Hub',
    website: 'https://datascalesystems.io',
    postingsCount: 3,
    submittedDate: 'Oct 10, 2026',
    bio: 'DataScale Systems specializes in distributed streaming telemetry, microservice instrumentation, and campus-integrated capstones.',
    isCurrentEmployerNode: true,
    documents: [
      {
        name: 'Company_Registration_Document.pdf',
        size: '1.8 MB',
        date: 'Oct 10, 2026',
        directUrl: 'https://res.cloudinary.com/bfs1sbgn/raw/upload/v1795886658/skillbridge/partners/Company_Registration_Document.pdf',
      },
      {
        name: 'Institutional_Profile_Overview.pdf',
        size: '840 KB',
        date: 'Oct 11, 2026',
      },
      {
        name: 'Campus_Placement_MOU_SISTec.pdf',
        size: '1.2 MB',
        date: 'Oct 14, 2026',
        directUrl: 'https://res.cloudinary.com/bfs1sbgn/raw/upload/v1795886658/skillbridge/partners/Campus_Placement_MOU_Apex.pdf',
      },
    ],
  },
  {
    id: 'PRT-2026-044',
    name: 'CloudSphere Technologies',
    ref: 'PRT-2026-044',
    sector: 'Cloud Platform Architecture',
    status: 'ACTIVE',
    statusLabel: 'Active Partner',
    contactName: 'Rajesh K. Menon',
    contactTitle: 'Campus Placement Liaison',
    contactEmail: 'rajesh.menon@cloudsphere.tech',
    contactPhone: '+91 (80) 4123-4567',
    location: 'Bangalore Tech Park',
    website: 'https://cloudsphere.tech',
    postingsCount: 2,
    submittedDate: 'Oct 05, 2026',
    bio: 'High-throughput microservices and cloud telemetry engineering provider with dedicated graduate trainee programs.',
    documents: [
      {
        name: 'Corporate_Affiliation_SISTec.pdf',
        size: '920 KB',
        date: 'Oct 05, 2026',
      },
      {
        name: 'Campus_Recruitment_Agreement_2026.pdf',
        size: '1.1 MB',
        date: 'Oct 06, 2026',
        directUrl: 'https://res.cloudinary.com/bfs1sbgn/raw/upload/v1795886659/skillbridge/partners/Campus_Recruitment_Agreement_2026.pdf',
      },
    ],
  },
  {
    id: 'PRT-2026-088',
    name: 'Nexus Health AI',
    ref: 'PRT-2026-088',
    sector: 'HealthTech & Clinical AI',
    status: 'PENDING',
    statusLabel: 'Pending Review',
    contactName: 'Dr. Vikram Sethi',
    contactTitle: 'VP Research & Academic Partnerships',
    contactEmail: 'vikram.sethi@nexushealth.ai',
    contactPhone: '+1 (415) 555-0812',
    location: 'San Francisco, CA & Bangalore R&D Hub',
    website: 'https://nexushealth.ai',
    postingsCount: 1,
    submittedDate: 'Oct 19, 2026',
    bio: 'Nexus Health AI develops machine learning workflows for clinical diagnostics and real-time biometric metrics monitoring.',
    documents: [
      { name: 'Corporate_Registration_Nexus.pdf', size: '2.1 MB', date: 'Oct 19, 2026' },
      { name: 'Clinical_AI_Lab_Syllabus_Mapping.pdf', size: '1.4 MB', date: 'Oct 19, 2026' },
    ],
  },
  {
    id: 'PRT-2026-091',
    name: 'QuantumLeap Robotics',
    ref: 'PRT-2026-091',
    sector: 'Robotics & Autonomous Systems',
    status: 'PENDING',
    statusLabel: 'Pending Review',
    contactName: 'Elena Rostova',
    contactTitle: 'Head of Autonomous Lab Partnerships',
    contactEmail: 'elena.rostova@quantumleap.ai',
    contactPhone: '+1 (408) 555-0992',
    location: 'San Jose, CA & Greater Noida Lab Co-op',
    website: 'https://quantumleap.ai',
    postingsCount: 1,
    submittedDate: 'Oct 21, 2026',
    bio: 'Hardware and embedded autonomous robotics laboratory collaborating on perception and lidar edge processing with undergraduate researchers.',
    documents: [
      { name: 'Autonomous_Lab_Safety_Certificate.pdf', size: '3.2 MB', date: 'Oct 21, 2026' },
      { name: 'Hardware_Lab_Hardware_Clearing.pdf', size: '1.5 MB', date: 'Oct 22, 2026' },
    ],
  },
  {
    id: 'PRT-2026-065',
    name: 'RoboTech Automation',
    ref: 'PRT-2026-065',
    sector: 'Industrial Robotics & Sensors',
    status: 'ACTIVE',
    statusLabel: 'Active Partner',
    contactName: 'Marcus Chen',
    contactTitle: 'Senior Director of University Outreach',
    contactEmail: 'marcus.chen@robotech-automation.com',
    contactPhone: '+1 (312) 555-4421',
    location: 'Chicago, IL & Hyderabad Center',
    website: 'https://robotech-automation.com',
    postingsCount: 1,
    submittedDate: 'Sep 28, 2026',
    bio: 'Pioneering factory automation robotics, PLC control units, and edge computing nodes with university research hubs.',
    documents: [
      { name: 'RoboTech_Incorporation_Filing.pdf', size: '1.7 MB', date: 'Sep 28, 2026' },
      { name: 'Academic_CoOp_Clearance.pdf', size: '890 KB', date: 'Sep 30, 2026' },
    ],
  },
  {
    id: 'PRT-2026-077',
    name: 'FinTech Global Systems',
    ref: 'PRT-2026-077',
    sector: 'High-Frequency Trading & Risk Systems',
    status: 'ACTIVE',
    statusLabel: 'Active Partner',
    contactName: 'Aarti Singhal',
    contactTitle: 'Head of Campus Quant & Core Engineering',
    contactEmail: 'aarti.singhal@apexfintech.in',
    contactPhone: '+91 (22) 6789-0123',
    location: 'Mumbai Financial District & Cyber City Gurugram',
    website: 'https://apexfintech.in',
    postingsCount: 1,
    submittedDate: 'Sep 15, 2026',
    bio: 'High-throughput algorithmic trading architectures, distributed risk calculating engines, and ultra-low-latency C++ frameworks.',
    documents: [
      { name: 'Financial_Licensing_Certificate.pdf', size: '2.5 MB', date: 'Sep 15, 2026' },
      { name: 'Quantitative_Internship_Charter.pdf', size: '1.3 MB', date: 'Sep 17, 2026' },
    ],
  },
];

/**
 * Get stored partners, seamlessly synchronizing the active employer node with the current company profile
 * and computing live opportunity posting counts.
 */
export function getStoredPartners(): IndustryPartner[] {
  const currentCompany = getStoredCompanyProfile();
  const opportunities = getStoredOpportunities();

  // Load uploaded institution docs if any
  let uploadedCompanyDocs: PartnerDocument[] = [];
  try {
    const rawDocs = localStorage.getItem('skillbridge_company_institution_docs');
    if (rawDocs) {
      const parsed = JSON.parse(rawDocs);
      if (Array.isArray(parsed) && parsed.length > 0) {
        uploadedCompanyDocs = parsed.map((d: any) => ({
          name: d.name || 'Document.pdf',
          size: d.size || '1.0 MB',
          date: d.date || 'Oct 2026',
        }));
      }
    }
  } catch (err) {
    console.warn('Error reading stored institution docs:', err);
  }

  let list: IndustryPartner[] = SEED_INDUSTRY_PARTNERS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        list = parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading stored industry partners:', err);
  }

  // Ensure active employer node is synchronized with currentCompany
  const activeStatus: IndustryPartner['status'] =
    currentCompany.verificationStatus === 'APPROVED'
      ? 'ACTIVE'
      : currentCompany.verificationStatus === 'ACTION_REQUIRED'
      ? 'CHANGES_REQUESTED'
      : 'PENDING';

  const activeStatusLabel =
    activeStatus === 'ACTIVE'
      ? 'Active Partner'
      : activeStatus === 'CHANGES_REQUESTED'
      ? 'Changes Requested'
      : 'Pending Review';

  let foundCurrent = false;
  const merged = list.map(partner => {
    // If this partner matches the active company profile or is designated current node
    if (
      partner.isCurrentEmployerNode ||
      partner.name.toLowerCase() === currentCompany.companyName.toLowerCase() ||
      partner.id === 'PRT-2026-072'
    ) {
      foundCurrent = true;
      const docs = uploadedCompanyDocs.length > 0 ? uploadedCompanyDocs : partner.documents;
      return {
        ...partner,
        name: currentCompany.companyName,
        sector: currentCompany.industry || partner.sector,
        contactName: currentCompany.recruiterName || partner.contactName,
        contactTitle: currentCompany.recruiterTitle || partner.contactTitle,
        contactEmail: currentCompany.recruiterEmail || partner.contactEmail,
        contactPhone: currentCompany.recruiterPhone || partner.contactPhone,
        location: currentCompany.location || partner.location,
        website: currentCompany.website || partner.website,
        bio: currentCompany.bio || partner.bio,
        status: activeStatus,
        statusLabel: activeStatusLabel,
        isCurrentEmployerNode: true,
        documents: docs,
      };
    }
    return partner;
  });

  if (!foundCurrent) {
    merged.unshift({
      id: `PRT-${Date.now().toString().slice(-4)}`,
      name: currentCompany.companyName,
      ref: `PRT-2026-${Date.now().toString().slice(-3)}`,
      sector: currentCompany.industry || 'Technology & Software',
      status: activeStatus,
      statusLabel: activeStatusLabel,
      contactName: currentCompany.recruiterName,
      contactTitle: currentCompany.recruiterTitle,
      contactEmail: currentCompany.recruiterEmail,
      contactPhone: currentCompany.recruiterPhone,
      location: currentCompany.location,
      website: currentCompany.website,
      postingsCount: 1,
      submittedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      bio: currentCompany.bio,
      isCurrentEmployerNode: true,
      documents:
        uploadedCompanyDocs.length > 0
          ? uploadedCompanyDocs
          : [
              { name: 'Company_Registration_Document.pdf', size: '1.8 MB', date: 'Oct 10, 2026' },
              { name: 'Institutional_Profile_Overview.pdf', size: '840 KB', date: 'Oct 11, 2026' },
            ],
    });
  }

  // Update live opportunity counts
  return merged.map(partner => {
    const pName = partner.name.toLowerCase();
    const count = opportunities.filter(
      opp => opp.companyName.toLowerCase() === pName || pName.includes(opp.companyName.toLowerCase())
    ).length;
    return {
      ...partner,
      postingsCount: Math.max(count, partner.postingsCount || 1),
    };
  });
}

export function savePartners(list: IndustryPartner[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(EVENT_KEY));
  } catch (err) {
    console.error('Error saving industry partners:', err);
  }
}

export function updatePartnerStatus(
  partnerId: string,
  newStatus: IndustryPartner['status'],
  _notes?: string
): IndustryPartner | undefined {
  const current = getStoredPartners();
  let updatedPartner: IndustryPartner | undefined;

  const nextList = current.map(partner => {
    if (partner.id === partnerId || partner.ref === partnerId) {
      const statusLabel =
        newStatus === 'ACTIVE'
          ? 'Active Partner'
          : newStatus === 'CHANGES_REQUESTED'
          ? 'Changes Requested'
          : 'Pending Review';

      updatedPartner = {
        ...partner,
        status: newStatus,
        statusLabel,
      };

      // If updating active company node, reflect in company profile store too!
      if (partner.isCurrentEmployerNode) {
        const compVerification: 'APPROVED' | 'PENDING' | 'ACTION_REQUIRED' =
          newStatus === 'ACTIVE'
            ? 'APPROVED'
            : newStatus === 'CHANGES_REQUESTED'
            ? 'ACTION_REQUIRED'
            : 'PENDING';
        saveCompanyProfile({ verificationStatus: compVerification });
      }

      return updatedPartner;
    }
    return partner;
  });

  savePartners(nextList);
  if (tokenStore.get()) {
    api
      .patch(`/admin/partners/${partnerId}/status`, { status: newStatus, notes: _notes })
      .then(() => syncPartnersFromBackend())
      .catch((err) => console.warn('Partner status PostgreSQL update error:', err));
  }
  return updatedPartner;
}

export async function syncPartnersFromBackend(): Promise<IndustryPartner[]> {
  if (!tokenStore.get()) return getStoredPartners();
  try {
    const res = await api.get<{ partners: IndustryPartner[] }>('/admin/partners');
    if (res.success && Array.isArray(res.data?.partners) && res.data.partners.length > 0) {
      savePartners(res.data.partners);
      return res.data.partners;
    }
  } catch (err) {
    console.warn('Partners backend sync skipped:', err);
  }
  return getStoredPartners();
}

export function addPartner(
  newPartner: Omit<IndustryPartner, 'id' | 'ref' | 'submittedDate' | 'statusLabel'>
): IndustryPartner {
  const current = getStoredPartners();
  const id = `PRT-${Date.now().toString().slice(-4)}`;
  const ref = `PRT-2026-${String(current.length + 1).padStart(3, '0')}`;
  const submittedDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const statusLabel =
    newPartner.status === 'ACTIVE'
      ? 'Active Partner'
      : newPartner.status === 'CHANGES_REQUESTED'
      ? 'Changes Requested'
      : 'Pending Review';

  const partner: IndustryPartner = {
    ...newPartner,
    id,
    ref,
    submittedDate,
    statusLabel,
    postingsCount: newPartner.postingsCount || 0,
    documents: newPartner.documents || [
      { name: `${newPartner.name.replace(/\s+/g, '_')}_Registration.pdf`, size: '1.5 MB', date: submittedDate },
    ],
  };

  const nextList = [partner, ...current];
  savePartners(nextList);
  if (tokenStore.get()) {
    api
      .post('/admin/partners', newPartner)
      .then(() => syncPartnersFromBackend())
      .catch((err) => console.warn('Partner PostgreSQL create error:', err));
  }
  return partner;
}

export function downloadPartnerDocument(docName: string, partnerName: string) {
  const content = `================================================================================
INSTITUTIONAL PARTNER CLEARANCE & ACCREDITATION DOSSIER
APEX INSTITUTE OF TECHNOLOGY - TRAINING & PLACEMENT CELL (TPO)
================================================================================
Document Name: ${docName}
Organization: ${partnerName}
Verification Authority: Dean of Corporate Relations & Academic Alignment
Issued Date: ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
Compliance Standard: Higher Education Corporate Engagement Protocol & DPDP 2023

1. CORPORATE VERIFICATION & STATUTORY CLEARANCE
--------------------------------------------------------------------------------
This document confirms that ${partnerName} has completed formal campus
placement accreditation with the Institute. The organization is cleared to
conduct campus placement drives, technical screenings, and student internships.

- Corporate Identity / CIN: Verified by Placement Cell
- Minimum Stipend / Package Transparency: Compliant with Institute Fair Pay Guidelines
- Student Data Privacy Protocol: Governed under DPDP 2023 Digital Sandbox Consent
- Non-Disclosure & Intellectual Property: Cleared under Institutional Research MOU

2. AUTHORIZED RECRUITMENT LIAISON
--------------------------------------------------------------------------------
Authorized recruitment coordinators are granted single-sign-on access to the
SkillBridge Recruiter Terminal to inspect consented student profiles, schedule
in-person or remote interviews, and issue campus placement offers.

TPO Verification Seal: [VERIFIED & DIGITALLY COUNTERSIGNED]
Director of Training & Placement, Sagar Institute Of Science & Technology
================================================================================
`;

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = docName.endsWith('.pdf') ? docName.replace('.pdf', '_verified.txt') : `${docName}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function useIndustryPartners() {
  const [partners, setPartners] = useState<IndustryPartner[]>(getStoredPartners);

  useEffect(() => {
    const sync = () => {
      setPartners(getStoredPartners());
    };

    if (tokenStore.get()) {
      syncPartnersFromBackend();
    }

    window.addEventListener(EVENT_KEY, sync);
    window.addEventListener('skillbridge_company_profile_updated', sync);
    window.addEventListener('skillbridge_opportunities_updated', sync);
    window.addEventListener('storage', sync);

    return () => {
      window.removeEventListener(EVENT_KEY, sync);
      window.removeEventListener('skillbridge_company_profile_updated', sync);
      window.removeEventListener('skillbridge_opportunities_updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const activePartners = partners.filter(p => p.status === 'ACTIVE');
  const pendingPartners = partners.filter(p => p.status === 'PENDING');
  const changesRequestedPartners = partners.filter(p => p.status === 'CHANGES_REQUESTED');

  return {
    partners,
    activePartners,
    pendingPartners,
    changesRequestedPartners,
    totalCount: partners.length,
    activeCount: activePartners.length,
    pendingCount: pendingPartners.length,
    changesRequestedCount: changesRequestedPartners.length,
    updateStatus: (id: string, newStatus: IndustryPartner['status'], notes?: string) =>
      updatePartnerStatus(id, newStatus, notes),
    registerPartner: (partner: Omit<IndustryPartner, 'id' | 'ref' | 'submittedDate' | 'statusLabel'>) =>
      addPartner(partner),
    downloadDocument: downloadPartnerDocument,
  };
}
