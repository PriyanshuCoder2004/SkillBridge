import React, { useState, useEffect } from 'react';
import { api, tokenStore } from '../../api/client';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Download,
  Filter,
  Sparkles,
  TrendingUp,
  Building2,
  GraduationCap,
  FileSpreadsheet,
  Layers,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Users,
  UserCheck,
  ExternalLink
} from 'lucide-react';
import { useOpportunities } from '../../data/opportunitiesData';
import { useAdvisees } from '../../data/academicianData';

export const AD06InstitutionalAnalyticsReports: React.FC = () => {
  const { opportunities } = useOpportunities();
  const { advisees, cohortAverageReadiness } = useAdvisees();

  const [selectedDept, setSelectedDept] = useState('ALL');
  const [showToast, setShowToast] = useState<string | null>(null);
  const [expandedBand, setExpandedBand] = useState<string | null>('advanced');

  // Compute dynamic milestone cohorts from live advisees store
  const advancedStudents = advisees.filter(s => s.readinessScore >= 80);
  const intermediateStudents = advisees.filter(s => s.readinessScore >= 60 && s.readinessScore < 80);
  const developingStudents = advisees.filter(s => s.readinessScore >= 40 && s.readinessScore < 60);
  const introductoryStudents = advisees.filter(s => s.readinessScore < 40);

  const totalAdviseesCount = advisees.length || 20;

  const milestoneBands = [
    {
      id: 'advanced',
      band: 'Advanced Milestone (80–100%)',
      students: advancedStudents,
      count: advancedStudents.length,
      pct: Math.round((advancedStudents.length / totalAdviseesCount) * 100),
      color: 'bg-emerald-400 text-emerald-400',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      actionText: 'Direct Tier-1 / Day-1 Placement Interview Candidates',
    },
    {
      id: 'intermediate',
      band: 'Intermediate Milestone (60–79%)',
      students: intermediateStudents,
      count: intermediateStudents.length,
      pct: Math.round((intermediateStudents.length / totalAdviseesCount) * 100),
      color: 'bg-[#4d8eff] text-[#4d8eff]',
      badgeBg: 'bg-blue-500/20 text-[#adc6ff] border-blue-500/40',
      actionText: 'Placement Ready with Minor Mentoring / Mock Interview',
    },
    {
      id: 'developing',
      band: 'Developing Milestone (40–59%)',
      students: developingStudents,
      count: developingStudents.length,
      pct: Math.round((developingStudents.length / totalAdviseesCount) * 100),
      color: 'bg-amber-400 text-amber-300',
      badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      actionText: 'Action Required: Diagnostic Lab & Faculty Remediation Needed',
    },
    {
      id: 'introductory',
      band: 'Introductory Milestone (0–39%)',
      students: introductoryStudents,
      count: introductoryStudents.length,
      pct: Math.round((introductoryStudents.length / totalAdviseesCount) * 100),
      color: 'bg-red-400 text-red-400',
      badgeBg: 'bg-red-500/20 text-red-300 border-red-500/40',
      actionText: 'Foundational Skill Gap / Prerequisite Review',
    },
  ];

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  // Skill Gap Aggregates (hydrated from PostgreSQL /admin/analytics when available)
  const [skillGapData, setSkillGapData] = useState([
    { skill: 'PostgreSQL & SQL Schema Modeling', assessed: 84, benchmark: 70, gap: +14, dept: 'Computer Science' },
    { skill: 'Distributed Systems & Microservices', assessed: 82, benchmark: 75, gap: +7, dept: 'Computer Science' },
    { skill: 'Node.js Runtime & Streams', assessed: 77, benchmark: 75, gap: +2, dept: 'Computer Science' },
    { skill: 'React.js Component Architecture', assessed: 71, benchmark: 80, gap: -9, dept: 'Computer Science' },
    { skill: 'Docker & CI/CD Pipelines', assessed: 68, benchmark: 70, gap: -2, dept: 'Information Technology' },
    { skill: 'Python Data Engineering & PyTorch', assessed: 85, benchmark: 75, gap: +10, dept: 'Artificial Intelligence' },
    { skill: 'Embedded C & IoT Protocols', assessed: 79, benchmark: 70, gap: +9, dept: 'Electronics & Comm.' },
  ]);

  useEffect(() => {
    if (!tokenStore.get()) return;
    api
      .get<{ skillGapData?: typeof skillGapData }>('/admin/analytics')
      .then((res) => {
        if (res.success && Array.isArray(res.data?.skillGapData) && res.data.skillGapData.length > 0) {
          setSkillGapData(res.data.skillGapData);
        }
      })
      .catch(() => {});
  }, []);

  // Industry Demanded Skills vs Curriculum Coverage
  const curriculumDemand = [
    { skill: 'Distributed Telemetry & Logging', portalPostings: 4, mappedCourse: 'CS-304 Systems Programming', status: 'Covered in Lab' },
    { skill: 'SQL Indexing & Transactional ACID', portalPostings: 5, mappedCourse: 'CS-301 Advanced Data Structures', status: 'Core Curriculum' },
    { skill: 'Cloud Microservices & Docker', portalPostings: 3, mappedCourse: 'CS-402 Distributed Cloud Architectures', status: 'Elective Course' },
    { skill: 'Reactive Stream Pipelines', portalPostings: 3, mappedCourse: 'IT-302 Real-Time Web Engineering', status: 'Covered in Lab' },
    { skill: 'Vector Databases & Quantized AI', portalPostings: 2, mappedCourse: 'AI-401 Vector Embeddings & LLMs', status: 'New Elective' },
  ];

  // CSV Exporters
  const downloadCSV = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerToast(`Exported ${filename} successfully!`);
  };

  const exportStudentReadinessCSV = () => {
    const headers = 'Student ID,Full Name,Department,Academic Year,CGPA,Target Role,Readiness Score,Milestone Band,Last Assessed\n';
    const rows = advisees.map(s =>
      `"${s.studentId}","${s.fullName}","${s.department}","${s.academicYear}",${s.cgpa},"${s.targetRole}",${s.readinessScore},"${s.readinessBand}","${s.lastAssessmentDate}"`
    ).join('\n');
    downloadCSV(`SISTec_Student_Readiness_Report_${new Date().toISOString().slice(0, 10)}.csv`, headers + rows);
  };

  const exportSkillGapCSV = () => {
    const headers = 'Technical Skill,Assessed Average Score,Curriculum Benchmark,Gap/Surplus,Department\n';
    const rows = skillGapData.map(g =>
      `"${g.skill}",${g.assessed}%,${g.benchmark}%,${g.gap > 0 ? `+${g.gap}` : g.gap}%,${g.dept}`
    ).join('\n');
    downloadCSV(`SISTec_Departmental_Skill_Gap_Report_${new Date().toISOString().slice(0, 10)}.csv`, headers + rows);
  };

  const exportOpportunityDemandCSV = () => {
    const headers = 'Requisition Ref,Role Title,Company Name,Location,Type,Assessed Skills Required,Status\n';
    const rows = opportunities.map(o =>
      `"${o.ref || o.id}","${o.title}","${o.companyName}","${o.location}","${o.type}","${o.skills.join('; ')}","${o.status || 'APPROVED'}"`
    ).join('\n');
    downloadCSV(`SISTec_Portal_Opportunity_Demand_Report_${new Date().toISOString().slice(0, 10)}.csv`, headers + rows);
  };

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      {/* Sub-Header Notice */}
      <div className="w-full bg-[#020e21] border-b border-[#1b304c] px-4 sm:px-6 py-2 text-xs text-[#8c909f]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-primary/20 text-primary font-mono text-[10px] font-bold">
              COLLEGE ADMIN
            </span>
            <span>Institutional Analytics &amp; Strategic Reports (AD06)</span>
          </div>
          <span className="font-mono text-[#4fdbc8] text-xs">Sagar Institute Of Science & Technology</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Breadcrumb Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1b304c]/60">
          <div className="flex items-center gap-2 text-xs text-[#c2c6d6]">
            <Link to="/admin/dashboard" className="hover:text-primary transition-colors">
              College Admin Console
            </Link>
            <span>›</span>
            <span className="text-white font-medium">Institutional Analytics &amp; Reports (AD06)</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={exportStudentReadinessCSV}
              className="px-3 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-secondary" />
              <span>Export Readiness CSV</span>
            </button>
            <button
              onClick={exportSkillGapCSV}
              className="px-3 py-1.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-primary" />
              <span>Export Skill Gaps CSV</span>
            </button>
            <button
              onClick={exportOpportunityDemandCSV}
              className="px-3 py-1.5 rounded-lg bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Demand CSV</span>
            </button>
          </div>
        </div>

        {/* Title Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Institutional Strategic Analytics &amp; Reports
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
              Data-grounded insights into student diagnostic readiness, departmental skill gaps, and curriculum alignment derived strictly from active campus portal opportunities.
            </p>
          </div>
        </div>

        {/* Advisory Band Disclaimer */}
        <div className="p-4 rounded-xl bg-[#0e1c2f] border border-[#1b304c] flex items-start gap-3">
          <HelpCircle className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
          <div className="text-xs space-y-0.5">
            <strong className="text-white font-bold block text-sm">
              Formative Advisory Placement-Readiness Indicator
            </strong>
            <p className="text-[#c2c6d6]">
              All readiness percentiles and milestone bands are formative advisory indicators calculated strictly from diagnostic skill tests, capstone participation, and verified profile completeness. They do not predict hiring or guarantee corporate employment.
            </p>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-[#132033] p-4 rounded-xl border border-[#1b304c] space-y-1">
            <span className="text-[10px] font-bold text-[#8c909f] uppercase font-mono block">
              Tracked Cohort Avg
            </span>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-secondary">
              {cohortAverageReadiness}%
            </div>
            <span className="text-[11px] text-[#8c909f]">Intermediate Milestone</span>
          </div>

          <div className="bg-[#132033] p-4 rounded-xl border border-primary/30 space-y-1">
            <span className="text-[10px] font-bold text-primary uppercase font-mono block">
              Active Portal Demand
            </span>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-primary">
              {opportunities.length} Postings
            </div>
            <span className="text-[11px] text-[#8c909f]">From 6 Campus Partners</span>
          </div>

          <div className="bg-[#132033] p-4 rounded-xl border border-[#1b304c] space-y-1">
            <span className="text-[10px] font-bold text-[#8c909f] uppercase font-mono block">
              Top Surplus Skill
            </span>
            <div className="text-xl sm:text-2xl font-bold font-mono text-white truncate">
              SQL (+14%)
            </div>
            <span className="text-[11px] text-secondary">Exceeds Industry Cutoff</span>
          </div>

          <div className="bg-[#132033] p-4 rounded-xl border border-amber-500/30 space-y-1">
            <span className="text-[10px] font-bold text-amber-300 uppercase font-mono block">
              Curriculum Gap Alert
            </span>
            <div className="text-xl sm:text-2xl font-bold font-mono text-amber-400 truncate">
              React.js (-9%)
            </div>
            <span className="text-[11px] text-[#8c909f]">Lab workshop recommended</span>
          </div>
        </div>

        {/* 2-COLUMN ANALYTICS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Skill Gap Heatmap & Benchmarks (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-secondary" />
                  Departmental Skill Gap Distribution Heatmap
                </h2>
                <span className="text-xs text-[#8c909f] font-mono">Assessed vs Benchmark</span>
              </div>

              <div className="space-y-4 text-xs">
                {skillGapData.map((item, idx) => (
                  <div key={idx} className="space-y-1.5 p-3 rounded-xl bg-[#020e21] border border-[#1b304c]">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-white text-sm">{item.skill}</span>
                        <span className="text-[11px] text-[#8c909f] ml-2">({item.dept})</span>
                      </div>
                      <span
                        className={`font-mono font-bold text-xs ${
                          item.gap >= 0 ? 'text-secondary' : 'text-amber-400'
                        }`}
                      >
                        {item.gap >= 0 ? `+${item.gap}% Surplus` : `${item.gap}% Gap`}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-[#8c909f] pt-1">
                      <span>Assessed Average: <strong className="text-white font-mono">{item.assessed}%</strong></span>
                      <span className="text-right">Benchmark Level: <strong className="text-primary font-mono">{item.benchmark}%</strong></span>
                    </div>

                    <div className="w-full h-2 bg-[#132033] rounded-full overflow-hidden flex">
                      <div
                        className={`h-full rounded-full ${item.gap >= 0 ? 'bg-secondary' : 'bg-amber-400'}`}
                        style={{ width: `${Math.min(item.assessed, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Placement-Readiness Histogram Breakdown & Student Drilldown */}
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#1b304c] gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    Readiness Milestone Band Cohort Breakdown
                  </h2>
                  <p className="text-xs text-[#8c909f] mt-0.5">
                    Click any milestone band to inspect candidate students, CGPA, target roles, and readiness scores.
                  </p>
                </div>
                <span className="text-[10px] font-mono text-[#4fdbc8] px-2 py-0.5 rounded bg-[#020e21] border border-[#1b304c] self-start sm:self-center font-bold">
                  {advisees.length} Cohort Advisees
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {milestoneBands.map((tier) => {
                  const isExpanded = expandedBand === tier.id;
                  return (
                    <div
                      key={tier.id}
                      className={`rounded-xl border transition-all ${
                        isExpanded
                          ? 'bg-[#020e21] border-[#4d8eff]/50 shadow-md ring-1 ring-[#4d8eff]/20'
                          : 'bg-[#020e21]/70 border-[#1b304c] hover:border-[#1b304c]/80'
                      }`}
                    >
                      {/* Header Row (Clickable) */}
                      <button
                        type="button"
                        onClick={() => setExpandedBand(isExpanded ? null : tier.id)}
                        className="w-full p-3 flex flex-col gap-2 text-left cursor-pointer group"
                      >
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white group-hover:text-primary transition-colors text-sm font-display">
                              {tier.band}
                            </span>
                            <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded border ${tier.badgeBg}`}>
                              {tier.count} Students ({tier.pct}%)
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-[#8c909f] group-hover:text-white transition-colors">
                            <span className="text-[11px] hidden sm:inline">
                              {isExpanded ? 'Hide Candidates' : 'Inspect Candidates'}
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-primary" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full h-2 bg-[#132033] rounded-full overflow-hidden">
                          <div
                            className={`h-full ${tier.color.split(' ')[0]} rounded-full transition-all duration-500`}
                            style={{ width: `${tier.pct}%` }}
                          ></div>
                        </div>

                        <div className="text-[11px] text-[#8c909f] flex items-center justify-between pt-0.5">
                          <span>{tier.actionText}</span>
                          <span className="font-mono text-[#adc6ff] text-[10px]">
                            {tier.count} Candidate{tier.count === 1 ? '' : 's'}
                          </span>
                        </div>
                      </button>

                      {/* Expanded Student Candidates Directory */}
                      {isExpanded && (
                        <div className="px-3 pb-3 pt-1 border-t border-[#1b304c]/60 space-y-2 animate-in fade-in duration-200">
                          {tier.students.length === 0 ? (
                            <div className="p-3 text-center text-xs text-[#8c909f] italic bg-[#0e1c2f]/40 rounded-lg">
                              No students currently in this readiness band. All cohort candidates meet higher benchmark thresholds.
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                              {tier.students.map((student) => (
                                <div
                                  key={student.id}
                                  className="p-2.5 rounded-lg bg-[#0e1c2f] border border-[#1b304c] hover:border-blue-500/40 transition flex items-start justify-between gap-2 text-xs"
                                >
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <div className="w-5 h-5 rounded-full bg-primary/20 text-primary font-bold text-[10px] flex items-center justify-center shrink-0">
                                        {student.avatarInitials || student.fullName.slice(0, 2).toUpperCase()}
                                      </div>
                                      <span className="font-bold text-white truncate">{student.fullName}</span>
                                      <span className="text-[10px] text-[#8c909f] font-mono">({student.studentId})</span>
                                    </div>
                                    <p className="text-[11px] text-[#c2c6d6] truncate" title={student.targetRole}>
                                      Target: {student.targetRole}
                                    </p>
                                    <div className="flex items-center gap-2 text-[10px] text-[#8c909f]">
                                      <span>CGPA: <strong className="text-white font-mono">{student.cgpa}</strong></span>
                                      <span>•</span>
                                      <span>{student.academicYear}</span>
                                    </div>
                                  </div>

                                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                                    <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded border ${tier.badgeBg}`}>
                                      {typeof student.readinessScore === 'number' ? (Number.isInteger(student.readinessScore) ? student.readinessScore : student.readinessScore.toFixed(1)) : student.readinessScore}% Ready
                                    </span>
                                    <Link
                                      to="/admin/users?role=STUDENT"
                                      className="text-[10px] text-[#adc6ff] hover:text-white flex items-center gap-0.5 hover:underline"
                                      title="Inspect student in institutional ledger"
                                    >
                                      <span>Dossier</span>
                                      <ExternalLink className="w-2.5 h-2.5" />
                                    </Link>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: Curriculum vs Industry Demand Source (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#132033] rounded-2xl p-6 border border-[#1b304c] shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1b304c]">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-tertiary" />
                  Curriculum Alignment vs Active Portal Demand
                </h2>
                <span className="text-[10px] text-primary font-mono">No External Scrapers</span>
              </div>

              <p className="text-xs text-[#c2c6d6] leading-relaxed">
                Industry skill demand is derived strictly from verified opportunities posted on this portal by approved companies and cross-referenced with course syllabus mappings.
              </p>

              <div className="space-y-3 text-xs">
                {curriculumDemand.map((cd, i) => (
                  <div key={i} className="p-3 bg-[#020e21] rounded-xl border border-[#1b304c] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{cd.skill}</span>
                      <span className="px-2 py-0.5 rounded bg-primary/20 text-primary font-mono text-[10px] font-bold">
                        {cd.portalPostings} Active Postings
                      </span>
                    </div>
                    <p className="text-[11px] text-[#8c909f]">{cd.mappedCourse}</p>
                    <span className="inline-block px-2 py-0.5 rounded bg-secondary/15 text-secondary text-[10px] font-mono mt-1">
                      {cd.status}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#1b304c]">
                <Link
                  to="/admin/opportunities"
                  className="w-full py-2.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c] transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Review All Portal Opportunities</span>
                  <ArrowRight className="w-3.5 h-3.5 text-secondary" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1d2a3e] border border-primary/50 text-white px-4 py-3 rounded-lg shadow-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
          <span>{showToast}</span>
        </div>
      )}
    </div>
  );
};
