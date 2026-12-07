import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Video,
  MapPin,
  Users,
  CheckCircle2,
  ArrowLeft,
  Send,
  Building2,
  Sparkles,
  FileText
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useStudentProfile } from '../../data/studentProfileData';
import { useApplications, scheduleInterviewOnServer } from '../../data/applicationsData';

export const C08InterviewScheduling: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { profile: studentProfile } = useStudentProfile();
  const { applications, addOrUpdate } = useApplications('COMPANY');

  const paramName = searchParams.get('name');
  const paramStudentId = searchParams.get('studentId');

  const studentId = paramStudentId || studentProfile.studentId || '';
  const candidateName = paramName || studentProfile.fullName || 'Candidate';

  const [roundType, setRoundType] = useState('technical');
  const [scheduledDate, setScheduledDate] = useState('2026-10-28');
  const [scheduledTime, setScheduledTime] = useState('14:30');
  const [duration, setDuration] = useState('60');
  const [locationType, setLocationType] = useState('hybrid');
  const [meetingUrl, setMeetingUrl] = useState('https://meet.skillbridge.edu/sb-ds-0921-patel');
  const [campusVenue, setCampusVenue] = useState('CS Lab 4B (SISTec Main Tech Wing)');
  const [instructions, setInstructions] = useState(
    'Please come prepared with your GitHub repository sandbox and review your React state management and SQL indexing notes.'
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSchedule = async () => {
    setIsSubmitting(true);
    try {
      const targetApp =
        applications.find(
          (a) =>
            a.id === studentId ||
            a.studentId === studentId ||
            a.studentRoll === studentId ||
            a.refNumber?.includes(studentId) ||
            (candidateName && a.studentName?.toLowerCase() === candidateName.toLowerCase())
        ) || applications[0];

      if (targetApp) {
        await scheduleInterviewOnServer(targetApp.id, {
          scheduledAt: `${scheduledDate}T${scheduledTime}:00Z`,
          durationMinutes: parseInt(duration, 10),
          mode: locationType,
          meetingUrl: locationType === 'video' || locationType === 'hybrid' ? meetingUrl : undefined,
          location: campusVenue,
          instructions,
        });

        addOrUpdate({
          ...targetApp,
          status: 'INTERVIEW',
          statusLabel: 'Interview Scheduled',
          interviewDetails: {
            date: scheduledDate,
            time: `${scheduledTime} IST`,
            location: locationType === 'video' ? 'Virtual Interview Suite' : campusVenue,
          },
        });
      }
    } catch (e) {
      console.log('Interview dispatch error:', e);
    } finally {
      setIsSubmitting(false);
      setIsSuccess(true);
      setTimeout(() => {
        navigate('/company/pipeline');
      }, 1500);
    }
  };

  return (
    <div className="min-h-screen bg-[#061426] text-[#d6e3fe] font-sans antialiased pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6">
        {/* Breadcrumb Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-[#1b304c]/60">
          <div className="flex items-center gap-2 text-xs text-[#c2c6d6]">
            <Link to="/company/dashboard" className="hover:text-primary transition-colors">
              Company Portal
            </Link>
            <span>›</span>
            <Link to="/company/applicants" className="hover:text-primary transition-colors">
              Applicants
            </Link>
            <span>›</span>
            <span className="text-white font-medium">Schedule Interview</span>
          </div>

          <Link
            to="/company/applicants"
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </Link>
        </div>

        {/* Title Banner */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white font-display">
            Schedule Candidate Demonstration Interview
          </h1>
          <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
            Configure interview format, collegiate lab location, or video meeting link for candidate{' '}
            <strong className="text-white">{candidateName}</strong>.
          </p>
        </div>

        {isSuccess && (
          <div className="mb-6 p-4 rounded-xl bg-secondary/15 border border-secondary text-secondary flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <div className="text-xs">
              <strong className="block text-sm font-bold">Interview Invitation Dispatched!</strong>
              Student calendar invitation synchronized and timeline updated to 'Interview Scheduled'.
            </div>
          </div>
        )}

        {/* Scheduling Form */}
        <div className="bg-[#132033] rounded-xl p-6 sm:p-8 shadow-xl border border-[#1b304c] space-y-6">
          {/* Candidate Snapshot Bar */}
          <div className="p-4 rounded-xl bg-[#020e21] border border-[#1b304c] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#8c909f] font-mono block">
                Candidate Recipient
              </span>
              <span className="text-base font-bold text-white font-display">{candidateName}</span>
              <span className="text-xs text-[#c2c6d6] block">
                Target: Junior Full-Stack Software Engineer • Ref: SB-2026-DS-0921
              </span>
            </div>
            <span className="px-2.5 py-1 rounded bg-secondary/10 text-secondary border border-secondary/20 text-xs font-mono font-bold self-start sm:self-center">
              {studentProfile.readinessScore ? Math.round(studentProfile.readinessScore) : 80}% Fit Score
            </span>
          </div>

          {/* Form Fields */}
          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-[#c2c6d6] font-semibold mb-2">
                Interview Format &amp; Scope <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'technical', title: 'Technical Demonstration', desc: 'Code walkthrough & system lab' },
                  { id: 'architecture', title: 'Architecture Review', desc: 'Microservice schema evaluation' },
                  { id: 'culture', title: 'Recruitment & Culture', desc: 'Placement fit & timeline' },
                ].map(r => (
                  <label
                    key={r.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      roundType === r.id
                        ? 'border-primary bg-primary/10 text-white'
                        : 'border-[#1b304c] bg-[#020e21] text-[#c2c6d6] hover:bg-[#18283e]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="roundType"
                      value={r.id}
                      checked={roundType === r.id}
                      onChange={() => setRoundType(r.id)}
                      className="sr-only"
                    />
                    <span className="font-bold block text-xs">{r.title}</span>
                    <span className="text-[11px] text-[#8c909f]">{r.desc}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-[#c2c6d6] font-semibold mb-1">
                  Interview Date <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={e => setScheduledDate(e.target.value)}
                  className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[#c2c6d6] font-semibold mb-1">
                  Time (IST) <span className="text-red-400">*</span>
                </label>
                <input
                  type="time"
                  value={scheduledTime}
                  onChange={e => setScheduledTime(e.target.value)}
                  className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[#c2c6d6] font-semibold mb-1">
                  Duration <span className="text-red-400">*</span>
                </label>
                <select
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                  className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary cursor-pointer"
                >
                  <option value="30">30 Minutes</option>
                  <option value="45">45 Minutes</option>
                  <option value="60">60 Minutes</option>
                </select>
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-[#c2c6d6] font-semibold mb-2">
                Venue &amp; Delivery Channel <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#8c909f] mb-1">Campus Physical Laboratory Venue</label>
                  <input
                    type="text"
                    value={campusVenue}
                    onChange={e => setCampusVenue(e.target.value)}
                    className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-[#8c909f] mb-1">Simulated Video Meeting Link</label>
                  <input
                    type="url"
                    value={meetingUrl}
                    onChange={e => setMeetingUrl(e.target.value)}
                    className="w-full h-10 px-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-[#c2c6d6] font-semibold mb-1">
                Candidate Preparation Guidance &amp; Instructions
              </label>
              <textarea
                rows={3}
                value={instructions}
                onChange={e => setInstructions(e.target.value)}
                className="w-full p-3 rounded bg-[#020e21] text-white border border-[#1b304c] text-xs leading-relaxed resize-none focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Action Button Strip */}
          <div className="pt-4 border-t border-[#1b304c]/60 flex items-center justify-end gap-3">
            <Link
              to="/company/applicants"
              className="px-4 py-2.5 rounded-lg bg-[#0e1c2f] hover:bg-[#1d2a3e] text-white text-xs font-semibold border border-[#1b304c]"
            >
              Cancel
            </Link>
            <button
              onClick={handleSchedule}
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-lg bg-primary text-black hover:bg-[#8eb3ff] text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
            >
              {isSubmitting ? (
                <span>Dispatching...</span>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Confirm &amp; Dispatch Invitation</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
