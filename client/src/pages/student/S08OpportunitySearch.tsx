import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  MapPin,
  DollarSign,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  Sparkles,
  TrendingUp,
  AlertCircle,
  HelpCircle,
  RotateCcw,
  SlidersHorizontal,
  X,
  FileText
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { Opportunity, useOpportunities, OPPORTUNITIES_CATALOG } from '../../data/opportunitiesData';

export const S08OpportunitySearch: React.FC = () => {
  const navigate = useNavigate();
  const { opportunities: storedOpportunities } = useOpportunities();

  // Design review state switcher
  const [designState, setDesignState] = useState<'default' | 'filtered' | 'loading' | 'empty'>('default');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterSkill, setFilterSkill] = useState('all');
  const [filterMode, setFilterMode] = useState('all');
  const [filterDeadline, setFilterDeadline] = useState('all');
  const [sortBy, setSortBy] = useState('best-match');
  const [quickTab, setQuickTab] = useState<'all' | 'high-match' | 'internship' | 'fulltime' | 'saved'>('all');

  // Bookmarked IDs
  const [bookmarkedIds, setBookmarkedIds] = useState<Record<string, boolean>>({
    'opp-ds-01': true,
  });

  const [opportunities, setOpportunities] = useState<Opportunity[]>(() =>
    storedOpportunities.filter(o => o.status === 'APPROVED' || !o.status)
  );

  useEffect(() => {
    const visibleOpps = storedOpportunities.filter(o => o.status === 'APPROVED' || !o.status);
    setOpportunities(visibleOpps);
  }, [storedOpportunities]);

  // Attempt to fetch from backend if available
  useEffect(() => {
    async function fetchOpportunities() {
      try {
        const res = await apiClient.get<any>('/opportunities');
        if (res.data?.opportunities && res.data.opportunities.length > 0) {
          const backendList = res.data.opportunities.map((o: any) => ({
            id: o.id,
            title: o.title,
            companyName: o.company?.companyName || 'Campus Partner',
            companyInitials: (o.company?.companyName || 'CP').substring(0, 2).toUpperCase(),
            type: o.type === 'INTERNSHIP' ? 'Campus Internship · 6 Months' : 'Graduate Full-Time · 12 Months',
            mode: o.workMode === 'HYBRID' ? 'Hybrid' : o.workMode === 'REMOTE' ? 'Remote Co-Op' : 'On-Campus',
            location: o.location || 'Campus Drive',
            deadline: new Date(o.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            compensation: o.stipendSalary || 'Competitive',
            matchScore: o.matchScore || 75,
            isBookmarked: false,
            description: o.description || 'Verified campus recruitment opportunity.',
            skills: o.requiredSkills?.map((s: any) => s.skill?.name || 'Software') || ['Full-Stack'],
            status: 'APPROVED' as const,
            statusLabel: 'Approved & Active',
            breakdown: {
              skillOverlap: 80,
              skillOverlapWeighted: 40,
              diagnosticAlignment: 75,
              diagnosticAlignmentWeighted: 22.5,
              eligibilityScore: 80,
              eligibilityScoreWeighted: 16,
            },
            details: {
              skillDetails: 'Verified curriculum skill overlap.',
              diagnosticDetails: 'Verified diagnostic alignment.',
              eligibilityDetails: 'Standard department clearance.',
            },
          }));
          const existingIds = new Set(storedOpportunities.map(x => x.id));
          const uniqueBackend = backendList.filter((b: any) => !existingIds.has(b.id));
          const combined = [...storedOpportunities, ...uniqueBackend].filter(o => o.status === 'APPROVED' || !o.status);
          setOpportunities(combined);
        }
      } catch (e) {
        // Fallback to rich shared catalog
      }
    }
    fetchOpportunities();
  }, [storedOpportunities]);

  // Toggle bookmark
  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setBookmarkedIds(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleClearAllFilters = () => {
    setSearchQuery('');
    setFilterType('all');
    setFilterSkill('all');
    setFilterMode('all');
    setFilterDeadline('all');
    setSortBy('best-match');
    setQuickTab('all');
    setDesignState('default');
  };

  // Determine active criteria list with per-item clear handlers
  const activeCriteria: { label: string; key: string; color: string; clear: () => void }[] = [];
  
  if (searchQuery.trim() !== '') {
    activeCriteria.push({
      label: `Search: "${searchQuery}"`,
      key: 'search',
      color: 'text-primary',
      clear: () => setSearchQuery('')
    });
  }
  
  if (filterType !== 'all') {
    const typeMap: Record<string, string> = {
      internship: 'Type: Internship',
      fulltime: 'Type: Graduate Full-Time',
      capstone: 'Type: Sponsored Capstone',
    };
    activeCriteria.push({
      label: typeMap[filterType] || `Type: ${filterType}`,
      key: 'type',
      color: 'text-primary',
      clear: () => setFilterType('all')
    });
  }

  if (filterSkill !== 'all') {
    const skillMap: Record<string, string> = {
      react: 'Skill: React.js',
      node: 'Skill: Node.js',
      sql: 'Skill: PostgreSQL / SQL',
      ts: 'Skill: TypeScript',
      python: 'Skill: Python / AI',
      docker: 'Skill: Docker / DevOps'
    };
    activeCriteria.push({
      label: skillMap[filterSkill] || `Skill: ${filterSkill}`,
      key: 'skill',
      color: 'text-secondary',
      clear: () => setFilterSkill('all')
    });
  }

  if (filterMode !== 'all') {
    const modeMap: Record<string, string> = {
      hybrid: 'Mode: Hybrid',
      remote: 'Mode: Remote Co-Op',
      metro: 'Location: Bangalore',
      hyderabad: 'Location: Hyderabad',
      onsite: 'Mode: On-Campus Lab'
    };
    activeCriteria.push({
      label: modeMap[filterMode] || `Mode: ${filterMode}`,
      key: 'mode',
      color: 'text-secondary',
      clear: () => setFilterMode('all')
    });
  }

  if (filterDeadline !== 'all') {
    const dlMap: Record<string, string> = {
      '7days': 'Deadline: Closing Soon (≤ 7 Days)',
      '30days': 'Deadline: Closing This Month',
    };
    activeCriteria.push({
      label: dlMap[filterDeadline] || `Deadline: ${filterDeadline}`,
      key: 'deadline',
      color: 'text-tertiary',
      clear: () => setFilterDeadline('all')
    });
  }

  if (quickTab !== 'all') {
    const tabMap: Record<string, string> = {
      'high-match': 'High Match (75%+)',
      'internship': 'Internships Only',
      'fulltime': 'Full-Time Only',
      'saved': 'Saved Only'
    };
    activeCriteria.push({
      label: tabMap[quickTab] || quickTab,
      key: 'quickTab',
      color: 'text-amber-400',
      clear: () => setQuickTab('all')
    });
  }

  // Reactive, dynamic filtered and sorted list computation
  const displayedList = useMemo(() => {
    if (designState === 'loading') return [];
    if (designState === 'empty') return [];

    let list = [...opportunities];

    // 1. Text Search Filter
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(o =>
        o.title.toLowerCase().includes(q) ||
        o.companyName.toLowerCase().includes(q) ||
        o.location.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q) ||
        o.skills.some(s => s.toLowerCase().includes(q))
      );
    }

    // 2. Opportunity Type Filter
    if (filterType !== 'all') {
      list = list.filter(o => {
        const typeLower = o.type.toLowerCase();
        if (filterType === 'internship') return typeLower.includes('internship') || typeLower.includes('intern');
        if (filterType === 'fulltime') return typeLower.includes('full-time') || typeLower.includes('graduate');
        if (filterType === 'capstone') return typeLower.includes('capstone');
        return true;
      });
    }

    // 3. Target Skill Filter
    if (filterSkill !== 'all') {
      list = list.filter(o =>
        o.skills.some(s => {
          const sLower = s.toLowerCase();
          if (filterSkill === 'react') return sLower.includes('react');
          if (filterSkill === 'node') return sLower.includes('node');
          if (filterSkill === 'sql') return sLower.includes('sql') || sLower.includes('postgre');
          if (filterSkill === 'ts') return sLower.includes('typescript') || sLower.includes('ts') || sLower.includes('javascript');
          if (filterSkill === 'python') return sLower.includes('python');
          if (filterSkill === 'docker') return sLower.includes('docker') || sLower.includes('kubernetes') || sLower.includes('aws');
          return sLower.includes(filterSkill.toLowerCase());
        })
      );
    }

    // 4. Location / Mode Filter
    if (filterMode !== 'all') {
      list = list.filter(o => {
        const combined = `${o.mode} ${o.location}`.toLowerCase();
        if (filterMode === 'hybrid') return combined.includes('hybrid');
        if (filterMode === 'remote') return combined.includes('remote') || combined.includes('co-op');
        if (filterMode === 'metro') return combined.includes('bangalore') || combined.includes('metro');
        if (filterMode === 'hyderabad') return combined.includes('hyderabad');
        if (filterMode === 'onsite') return combined.includes('on-campus') || combined.includes('physical');
        return true;
      });
    }

    // 5. Application Deadline Filter
    if (filterDeadline !== 'all') {
      list = list.filter(o => {
        if (filterDeadline === '7days') {
          return o.deadline.includes('Nov 08') || o.deadline.includes('Nov 10') || o.deadline.includes('Nov 15');
        }
        if (filterDeadline === '30days') {
          return o.deadline.includes('Nov') || o.deadline.includes('Dec');
        }
        return true;
      });
    }

    // 6. Quick Tab Filter
    if (quickTab === 'saved') {
      list = list.filter(o => !!bookmarkedIds[o.id]);
    } else if (quickTab === 'high-match') {
      list = list.filter(o => o.matchScore >= 75);
    } else if (quickTab === 'internship') {
      list = list.filter(o => o.type.toLowerCase().includes('internship') || o.type.toLowerCase().includes('intern'));
    } else if (quickTab === 'fulltime') {
      list = list.filter(o => o.type.toLowerCase().includes('full-time') || o.type.toLowerCase().includes('graduate'));
    }

    // 7. Sort
    if (sortBy === 'best-match') {
      list.sort((a, b) => b.matchScore - a.matchScore);
    } else if (sortBy === 'earliest-deadline') {
      list.sort((a, b) => a.deadline.localeCompare(b.deadline));
    } else if (sortBy === 'recent') {
      list.reverse();
    } else if (sortBy === 'match-asc') {
      list.sort((a, b) => a.matchScore - b.matchScore);
    }

    return list;
  }, [opportunities, searchQuery, filterType, filterSkill, filterMode, filterDeadline, sortBy, quickTab, bookmarkedIds, designState]);

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-16">
      {/* Design Review State Switcher Bar */}
      <div className="w-full bg-[#020e21]/80 backdrop-blur-md border-b border-[#1b304c] sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-secondary" />
            <span className="text-xs uppercase tracking-wider text-[#c2c6d6] font-bold">
              Preset Modes:
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => {
                setDesignState('default');
                handleClearAllFilters();
              }}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                designState === 'default' && activeCriteria.length === 0
                  ? 'bg-[#132033] text-primary border border-primary/30'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              {designState === 'default' && activeCriteria.length === 0 && <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>}
              Show All ({opportunities.length})
            </button>
            <button
              onClick={() => {
                setDesignState('default');
                setFilterType('internship');
                setFilterMode('hybrid');
                setQuickTab('all');
                setSearchQuery('');
              }}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                filterType === 'internship' && filterMode === 'hybrid'
                  ? 'bg-[#132033] text-primary border border-primary/30'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              {filterType === 'internship' && filterMode === 'hybrid' && <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>}
              Sample: Hybrid Internships
            </button>
            <button
              onClick={() => setDesignState('loading')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                designState === 'loading'
                  ? 'bg-[#132033] text-primary border border-primary/30'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              {designState === 'loading' && <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>}
              Loading State
            </button>
            <button
              onClick={() => {
                setDesignState('empty');
                setSearchQuery('Quantum Computing Rust Intern');
              }}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                designState === 'empty'
                  ? 'bg-[#132033] text-primary border border-primary/30'
                  : 'text-[#c2c6d6] hover:bg-[#1d2a3e]'
              }`}
            >
              {designState === 'empty' && <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>}
              Empty Results Variant
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {/* Navigation Breadcrumbs & Alignment Banner */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#1b304c]/60">
          <div className="flex items-center gap-2 text-xs text-[#c2c6d6]">
            <Link to="/student/dashboard" className="hover:text-primary transition-colors">
              Dashboard
            </Link>
            <span>›</span>
            <span className="text-white font-medium">Opportunity Search</span>
            <span className="ml-2 px-2 py-0.5 rounded bg-[#132033] text-secondary font-mono text-[10px] uppercase font-bold tracking-wider">
              DEMO PREVIEW
            </span>
          </div>

          <div className="flex items-center gap-2 bg-[#0e1c2f] border border-[#1b304c] px-3 py-1 rounded text-xs">
            <Sparkles className="w-3.5 h-3.5 text-secondary" />
            <span className="text-[#c2c6d6]">Target Role Alignment:</span>
            <span className="text-primary font-semibold">Junior Full-Stack Software Engineer</span>
            <span className="text-[#8c909f]">•</span>
            <span className="text-[#c2c6d6]">Illustrative Demo</span>
          </div>
        </div>

        {/* Page Title & Term Badge */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
                Campus Opportunities &amp; Internships
              </h1>
              <span className="bg-[#132033] px-2 py-0.5 rounded text-tertiary font-mono text-[10px] uppercase font-bold tracking-wider">
                ILLUSTRATIVE DEMO
              </span>
            </div>
            <p className="text-sm text-[#c2c6d6] mt-1.5 max-w-3xl leading-relaxed">
              Curated campus recruitment postings and partner listings mapped to your academic profile and assessed competencies. All listings are illustrative demo data.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-[#c2c6d6]">Current Term:</span>
            <span className="px-3 py-1 rounded bg-[#1d2a3e] text-secondary text-xs font-bold font-mono">
              Fall 2026 Academic Cycle
            </span>
          </div>
        </div>

        {/* Multi-Filter & Search Console */}
        <div className="bg-[#132033] rounded-xl p-4 sm:p-5 mb-8 shadow-lg border border-[#1b304c]/60">
          {/* Quick Filter Category Pills */}
          <div className="flex flex-wrap items-center gap-2 mb-4 pb-3 border-b border-[#1b304c]/50">
            <span className="text-[11px] font-bold text-[#8c909f] uppercase tracking-wider mr-1">Quick Filter:</span>
            {[
              { id: 'all', label: 'All Postings', count: opportunities.length },
              { id: 'high-match', label: 'High Match (75%+)', count: opportunities.filter(o => o.matchScore >= 75).length },
              { id: 'internship', label: 'Internships', count: opportunities.filter(o => o.type.toLowerCase().includes('internship') || o.type.toLowerCase().includes('intern')).length },
              { id: 'fulltime', label: 'Full-Time Roles', count: opportunities.filter(o => o.type.toLowerCase().includes('full-time') || o.type.toLowerCase().includes('graduate')).length },
              { id: 'saved', label: 'Saved Bookmarks', count: Object.values(bookmarkedIds).filter(Boolean).length },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setQuickTab(tab.id as any);
                  if (designState !== 'default') setDesignState('default');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  quickTab === tab.id
                    ? 'bg-primary text-black font-bold shadow-md scale-[1.02]'
                    : 'bg-[#0e1c2f] hover:bg-[#1d2a3e] text-[#c2c6d6] border border-[#1b304c]'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${quickTab === tab.id ? 'bg-black/20 text-black' : 'bg-[#132033] text-[#8c909f]'}`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Top Search Input */}
          <div className="relative w-full mb-4">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8c909f]" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                if (designState !== 'default') setDesignState('default');
              }}
              placeholder="Search by role, fictional company, or keywords (e.g., Full-Stack, React, Node.js, Python, Docker)..."
              className="w-full h-11 bg-[#020e21] text-white placeholder:text-[#8c909f] pl-10 pr-10 rounded border border-[#1b304c] text-sm focus:outline-none focus:border-primary transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8c909f] hover:text-white cursor-pointer"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Dropdown Strips */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#c2c6d6] mb-1 uppercase tracking-wider">
                Opportunity Type
              </label>
              <select
                value={filterType}
                onChange={e => {
                  setFilterType(e.target.value);
                  if (designState !== 'default') setDesignState('default');
                }}
                className="w-full h-9 bg-[#0e1c2f] text-white text-xs px-3 rounded border border-[#1b304c] focus:outline-none focus:border-primary cursor-pointer"
              >
                <option value="all">All Opportunities</option>
                <option value="internship">Internship (Campus)</option>
                <option value="fulltime">Graduate Full-Time</option>
                <option value="capstone">Sponsored Capstone</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#c2c6d6] mb-1 uppercase tracking-wider">
                Target Skill
              </label>
              <select
                value={filterSkill}
                onChange={e => {
                  setFilterSkill(e.target.value);
                  if (designState !== 'default') setDesignState('default');
                }}
                className="w-full h-9 bg-[#0e1c2f] text-white text-xs px-3 rounded border border-[#1b304c] focus:outline-none focus:border-primary cursor-pointer"
              >
                <option value="all">All Assessed Skills</option>
                <option value="react">React.js</option>
                <option value="node">Node.js</option>
                <option value="sql">PostgreSQL / SQL</option>
                <option value="ts">TypeScript</option>
                <option value="python">Python / AI</option>
                <option value="docker">Docker / DevOps</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#c2c6d6] mb-1 uppercase tracking-wider">
                Location / Mode
              </label>
              <select
                value={filterMode}
                onChange={e => {
                  setFilterMode(e.target.value);
                  if (designState !== 'default') setDesignState('default');
                }}
                className="w-full h-9 bg-[#0e1c2f] text-white text-xs px-3 rounded border border-[#1b304c] focus:outline-none focus:border-primary cursor-pointer"
              >
                <option value="all">All Modes</option>
                <option value="hybrid">On-Campus / Hybrid</option>
                <option value="remote">Remote Co-Op</option>
                <option value="metro">Metro Bangalore</option>
                <option value="hyderabad">Hyderabad Tech Park</option>
                <option value="onsite">On-Campus Lab / Physical</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#c2c6d6] mb-1 uppercase tracking-wider">
                Application Deadline
              </label>
              <select
                value={filterDeadline}
                onChange={e => {
                  setFilterDeadline(e.target.value);
                  if (designState !== 'default') setDesignState('default');
                }}
                className="w-full h-9 bg-[#0e1c2f] text-white text-xs px-3 rounded border border-[#1b304c] focus:outline-none focus:border-primary cursor-pointer"
              >
                <option value="all">All Deadlines</option>
                <option value="7days">Closing Soon (≤ 7 Days)</option>
                <option value="30days">Closing This Month</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#c2c6d6] mb-1 uppercase tracking-wider">
                Sort Criterion
              </label>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="w-full h-9 bg-[#0e1c2f] text-white text-xs px-3 rounded border border-[#1b304c] focus:outline-none focus:border-primary cursor-pointer"
              >
                <option value="best-match">Best Skill Match (Highest %)</option>
                <option value="match-asc">Lowest Skill Match</option>
                <option value="earliest-deadline">Earliest Deadline</option>
                <option value="recent">Recently Added</option>
              </select>
            </div>
          </div>

          {/* Active Filter Tags */}
          <div className="mt-4 pt-3 border-t border-[#1b304c]/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#c2c6d6] font-semibold mr-1">Active Criteria:</span>
              {activeCriteria.length > 0 ? (
                activeCriteria.map((c, idx) => (
                  <span
                    key={idx}
                    className={`inline-flex items-center gap-1.5 bg-[#1d2a3e] px-2.5 py-1 rounded text-xs font-medium ${c.color} border border-[#1b304c] shadow-sm`}
                  >
                    {c.label}
                    <button
                      onClick={c.clear}
                      className="hover:text-red-400 transition-colors p-0.5 cursor-pointer"
                      title={`Remove ${c.label}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#8c909f] italic">All opportunities shown (no filter restrictions applied)</span>
              )}
              {activeCriteria.length > 0 && (
                <button
                  onClick={handleClearAllFilters}
                  className="text-xs text-[#38bdf8] hover:text-red-400 underline ml-2 transition-colors cursor-pointer"
                >
                  Clear All Filters ({activeCriteria.length} active)
                </button>
              )}
            </div>

            <div className="text-xs text-[#c2c6d6]">
              Showing <strong className="text-white">{displayedList.length}</strong> of{' '}
              <span className="text-white font-semibold">{opportunities.length}</span> opportunities
            </div>
          </div>
        </div>

        {/* Main Content Dual-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Opportunity Feed / States (8 Cols on Desktop) */}
          <div className="lg:col-span-8 space-y-6">
            {/* LOADING STATE */}
            {designState === 'loading' && (
              <div className="space-y-4">
                {[1, 2].map(n => (
                  <div
                    key={n}
                    className="bg-[#132033] rounded-xl p-6 shadow-md animate-pulse space-y-4 border border-[#1b304c]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#1d2a3e] rounded-lg"></div>
                        <div className="space-y-2">
                          <div className="h-4 w-40 bg-[#1d2a3e] rounded"></div>
                          <div className="h-3 w-56 bg-[#1d2a3e] rounded"></div>
                        </div>
                      </div>
                      <div className="h-6 w-28 bg-[#1d2a3e] rounded"></div>
                    </div>
                    <div className="h-6 w-3/4 bg-[#1d2a3e] rounded"></div>
                    <div className="h-16 w-full bg-[#020e21] rounded"></div>
                    <div className="flex justify-between items-center pt-2">
                      <div className="h-4 w-48 bg-[#1d2a3e] rounded"></div>
                      <div className="h-8 w-28 bg-[#1d2a3e] rounded"></div>
                    </div>
                  </div>
                ))}
                <div className="text-center py-4 text-[#c2c6d6] text-xs flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                  Fetching campus opportunities and evaluating illustrative skill overlap...
                </div>
              </div>
            )}

            {/* EMPTY STATE */}
            {(designState === 'empty' || (designState !== 'loading' && displayedList.length === 0)) && (
              <div className="bg-[#132033] rounded-xl p-8 sm:p-12 shadow-md text-center border border-[#1b304c]">
                <div className="w-16 h-16 rounded-full bg-[#1d2a3e] mx-auto flex items-center justify-center mb-4 text-[#8c909f]">
                  <Filter className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2 font-display">
                  No matching opportunities found
                </h3>
                <p className="text-sm text-[#c2c6d6] max-w-md mx-auto mb-6">
                  {activeCriteria.length > 0
                    ? `No listings match your current filters (${activeCriteria.map(a => a.label).join(', ')}). Try adjusting or resetting your filter criteria.`
                    : "We couldn't find any campus listings matching your exact combination of skill filters and work mode. Try adjusting your parameters."}
                </p>
                <button
                  onClick={handleClearAllFilters}
                  className="px-6 py-2.5 rounded bg-primary text-black font-semibold text-xs hover:bg-[#8eb3ff] transition-colors inline-flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset All Filters
                </button>
              </div>
            )}

            {/* OPPORTUNITY CARDS (DEFAULT & FILTERED) */}
            {designState !== 'loading' && designState !== 'empty' && displayedList.length > 0 && (
              <div className="space-y-6">
                {displayedList.map(opp => {
                  const isBookmarked = !!bookmarkedIds[opp.id];
                  return (
                    <article
                      key={opp.id}
                      className="bg-[#132033] rounded-xl p-5 sm:p-6 transition-all hover:bg-[#18263c] shadow-lg border border-[#1b304c]"
                    >
                      {/* Top Header */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#1b304c]/60">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-lg bg-[#020e21] border border-[#1b304c] flex items-center justify-center shrink-0">
                            <span className="font-display text-lg font-bold text-primary tracking-tighter">
                              {opp.companyInitials}
                            </span>
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="text-sm font-bold text-white">{opp.companyName}</span>
                              <span className="bg-[#020e21] px-2 py-0.5 rounded text-[#8c909f] text-[10px] uppercase font-bold font-mono">
                                Fictional Demo
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#c2c6d6]">
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-secondary" />
                                {opp.location}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-[#8c909f]" />
                                Deadline: {opp.deadline}
                              </span>
                              <span className="flex items-center gap-1">
                                <DollarSign className="w-3.5 h-3.5 text-[#8c909f]" />
                                {opp.compensation}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-secondary/10 border border-secondary/20 text-secondary text-xs font-bold font-mono">
                            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
                            <span>{opp.matchScore}% Skill Match</span>
                            <span className="text-[#8c909f] text-[10px] font-normal uppercase">(Illustrative)</span>
                          </div>
                          <button
                            onClick={e => toggleBookmark(opp.id, e)}
                            className={`p-1.5 rounded transition-colors flex items-center gap-1 text-xs ${
                              isBookmarked ? 'text-primary' : 'text-[#8c909f] hover:text-white'
                            }`}
                          >
                            {isBookmarked ? (
                              <>
                                <BookmarkCheck className="w-5 h-5 fill-primary text-primary" />
                                <span className="sm:hidden">Saved</span>
                              </>
                            ) : (
                              <>
                                <Bookmark className="w-5 h-5" />
                                <span className="sm:hidden">Save</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Title & Description */}
                      <div className="mt-4">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <h2 className="text-lg font-bold text-white font-display">
                            {opp.title}
                          </h2>
                          <span className="px-2 py-0.5 rounded bg-[#0e1c2f] text-primary text-[11px] font-semibold border border-primary/20">
                            {opp.type}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#c2c6d6] mb-4 leading-relaxed">
                          {opp.description}
                        </p>
                      </div>

                      {/* Component Match Breakdown (50% Overlap + 30% Diagnostic + 20% Eligibility) */}
                      <div className="bg-[#020e21] rounded-lg p-3 sm:p-4 mb-4 space-y-2 border border-[#1b304c]/60">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs uppercase tracking-wider text-secondary font-bold flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            Why This Matches Your Assessed Profile
                          </span>
                          <span className="text-[11px] text-[#8c909f]">
                            Component Match Breakdown (Illustrative)
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                          <div className="bg-[#132033]/80 p-2.5 rounded border border-[#1b304c]/40">
                            <div className="text-secondary text-[11px] font-bold flex items-center justify-between mb-0.5">
                              <span>Skill Overlap Estimate (50%)</span>
                              <span className="text-white font-mono">{opp.breakdown.skillOverlap}% (→{opp.breakdown.skillOverlapWeighted}%)</span>
                            </div>
                            <p className="text-[#c2c6d6] text-[11px] leading-tight">
                              {opp.details.skillDetails}
                            </p>
                          </div>

                          <div className="bg-[#132033]/80 p-2.5 rounded border border-[#1b304c]/40">
                            <div className="text-primary text-[11px] font-bold flex items-center justify-between mb-0.5">
                              <span>Diagnostic Alignment (30%)</span>
                              <span className="text-white font-mono">{opp.breakdown.diagnosticAlignment}% (→{opp.breakdown.diagnosticAlignmentWeighted}%)</span>
                            </div>
                            <p className="text-[#c2c6d6] text-[11px] leading-tight">
                              {opp.details.diagnosticDetails}
                            </p>
                          </div>

                          <div className="bg-[#132033]/80 p-2.5 rounded border border-[#1b304c]/40">
                            <div className="text-tertiary text-[11px] font-bold flex items-center justify-between mb-0.5">
                              <span>Eligibility Preview (20%)</span>
                              <span className="text-white font-mono">{opp.breakdown.eligibilityScore}% (→{opp.breakdown.eligibilityScoreWeighted}%)</span>
                            </div>
                            <p className="text-[#c2c6d6] text-[11px] leading-tight">
                              {opp.details.eligibilityDetails}
                            </p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#1b304c]/40 flex items-center justify-between text-[11px] text-[#8c909f]">
                          <span>
                            Formula sum: {opp.breakdown.skillOverlapWeighted}% + {opp.breakdown.diagnosticAlignmentWeighted}% + {opp.breakdown.eligibilityScoreWeighted}% ={' '}
                            <strong className="text-secondary font-semibold font-mono">
                              {opp.matchScore}% Overall Match
                            </strong>
                          </span>
                          <span>Demo scores · Not hiring guarantees</span>
                        </div>
                      </div>

                      {/* Footer Skills & Actions */}
                      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {opp.skills.map((skill, sIdx) => (
                            <span
                              key={sIdx}
                              className="px-2.5 py-0.5 rounded bg-[#1d2a3e] text-[#c2c6d6] text-xs font-medium border border-[#1b304c]/60"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
                          <Link
                            to={`/student/opportunities/${opp.id}`}
                            className="px-4 py-2 rounded bg-[#1d2a3e] hover:bg-[#28354a] text-white text-xs font-semibold transition-colors flex items-center gap-1"
                          >
                            View Opportunity Details →
                          </Link>
                          <Link
                            to={`/student/opportunities/${opp.id}/apply`}
                            className="px-4 py-2 rounded bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold transition-all shadow-md"
                          >
                            Simulated Apply (Demo)
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT: Institutional Sidebar / Diagnostics Breakdown (4 Cols on Desktop) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Card 1: Explainable Match Formula */}
            <div className="bg-[#132033] rounded-xl p-5 shadow-lg border-t-2 border-t-secondary border-x border-b border-[#1b304c]">
              <div className="flex items-center gap-2 mb-3 text-secondary">
                <Sparkles className="w-5 h-5" />
                <h3 className="text-base font-bold text-white font-display">
                  Explainable Match Formula
                </h3>
              </div>
              <p className="text-xs text-[#c2c6d6] mb-4 leading-relaxed">
                Match percentages are computed deterministically from estimated syllabus alignment, illustrative diagnostic assessments, and academic eligibility criteria:
              </p>
              <div className="bg-[#020e21] rounded p-3 font-mono text-[11px] leading-relaxed text-primary border-l-2 border-primary mb-4">
                Match score = (Estimated Skill Overlap × 50%) + (Diagnostic Assessment Alignment × 30%) + (Eligibility Score × 20%)
              </div>

              <div className="space-y-2 text-xs text-[#c2c6d6] mb-4">
                <div className="flex items-center justify-between pb-1.5 border-b border-[#1b304c]">
                  <span>Skill Overlap Estimate:</span>
                  <span className="font-semibold text-white font-mono">50%</span>
                </div>
                <div className="flex items-center justify-between pb-1.5 border-b border-[#1b304c]">
                  <span>Diagnostic Alignment Estimate:</span>
                  <span className="font-semibold text-white font-mono">30%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Eligibility Preview (Academic Record):</span>
                  <span className="font-semibold text-white font-mono">20%</span>
                </div>
              </div>

              <div className="p-3 bg-[#0e1c2f] rounded text-[11px] text-[#8c909f] leading-relaxed border border-[#1b304c]/40">
                <strong className="text-white block mb-0.5">Mandatory Academic Notice:</strong>
                Component and aggregate match scores are illustrative demo values and not hiring guarantees or job placement predictions.
              </div>
            </div>

            {/* Card 2: Saved Bookmarks */}
            <div className="bg-[#132033] rounded-xl p-5 shadow-lg border border-[#1b304c]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-primary" />
                  <h3 className="text-base font-bold text-white font-display">Saved Postings</h3>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#1d2a3e] text-primary text-xs font-bold font-mono">
                  {Object.values(bookmarkedIds).filter(Boolean).length} Saved
                </span>
              </div>

              <div className="space-y-3 mb-4">
                {Object.entries(bookmarkedIds).some(([_, v]) => v) ? (
                  opportunities
                    .filter(opp => bookmarkedIds[opp.id])
                    .map(opp => (
                      <div
                        key={opp.id}
                        className="bg-[#020e21] p-3 rounded transition-colors hover:bg-[#18263c] border border-[#1b304c]/60"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-bold text-white">{opp.title}</h4>
                            <p className="text-[11px] text-[#c2c6d6] mt-0.5">
                              {opp.companyName} · {opp.location}
                            </p>
                            <div className="mt-1 flex items-center gap-2 text-[11px] text-secondary font-mono">
                              <span>{opp.matchScore}% Match</span>
                              <span className="text-[#8c909f]">•</span>
                              <span className="text-[#8c909f]">Deadline: {opp.deadline}</span>
                            </div>
                          </div>
                          <button
                            onClick={e => toggleBookmark(opp.id, e)}
                            className="text-[#8c909f] hover:text-red-400 transition-colors p-1"
                            title="Remove bookmark"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                ) : (
                  <div className="p-4 text-center text-xs text-[#8c909f] bg-[#020e21] rounded">
                    No postings saved yet.
                  </div>
                )}
              </div>

              <Link
                to="/student/applications"
                className="block text-center w-full py-2 rounded bg-[#1d2a3e] hover:bg-[#28354a] text-white text-xs font-semibold transition-colors"
              >
                Track My Applications →
              </Link>
            </div>

            {/* Card 3: Institutional Placement Policy Notice */}
            <div className="bg-[#132033] rounded-xl p-5 shadow-lg border-t-2 border-t-[#8c909f] border-x border-b border-[#1b304c]">
              <div className="flex items-center gap-2 mb-2 text-white">
                <CheckCircle2 className="w-4 h-4 text-secondary" />
                <h4 className="text-sm font-bold">Institutional Placement Policy</h4>
              </div>
              <p className="text-xs text-[#c2c6d6] mb-3 leading-relaxed">
                All opportunities displayed are mock listings designed for single-college prototype validation. All postings and match metrics are illustrative simulations and do not guarantee recruitment outcomes or bypass college placement policies or dean-cleared co-op credits.
              </p>
              <div className="flex items-center justify-between text-xs text-[#8c909f]">
                <span>Coordinator: Dr. M. Roy</span>
                <span className="text-primary font-mono text-[11px]">SISTec TPO Sandbox</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
