import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  GraduationCap, 
  Mail, 
  Lock, 
  User, 
  Hash, 
  Building, 
  Calendar, 
  ArrowRight, 
  ArrowLeft,
  AlertCircle, 
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { api } from '../../api/client';
import { Department } from '../../types/auth';

export const G04StudentRegisterPage: React.FC = () => {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [batchYear, setBatchYear] = useState<number>(2026);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoadingDepts, setIsLoadingDepts] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function fetchDepartments() {
      try {
        const res = await api.get<{ departments: Department[] }>('/auth/departments');
        if (res.success && res.data?.departments && res.data.departments.length > 0) {
          setDepartments(res.data.departments);
          setDepartmentId(res.data.departments[0].id);
        } else {
          // Fallback initial seeds if API returns empty during initial setup
          const defaultDepts: Department[] = [
            { id: 'dept-cse', code: 'CSE', name: 'Computer Science & Engineering' },
            { id: 'dept-it', code: 'IT', name: 'Information Technology' },
            { id: 'dept-ece', code: 'ECE', name: 'Electronics & Communication Engineering' },
            { id: 'dept-me', code: 'ME', name: 'Mechanical Engineering' },
          ];
          setDepartments(defaultDepts);
          setDepartmentId(defaultDepts[0].id);
        }
      } catch {
        const defaultDepts: Department[] = [
          { id: 'dept-cse', code: 'CSE', name: 'Computer Science & Engineering' },
          { id: 'dept-it', code: 'IT', name: 'Information Technology' },
          { id: 'dept-ece', code: 'ECE', name: 'Electronics & Communication Engineering' },
          { id: 'dept-me', code: 'ME', name: 'Mechanical Engineering' },
        ];
        setDepartments(defaultDepts);
        setDepartmentId(defaultDepts[0].id);
      } finally {
        setIsLoadingDepts(false);
      }
    }
    fetchDepartments();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setError('Password must contain at least one uppercase letter (A-Z).');
      return;
    }

    if (!/[0-9]/.test(password)) {
      setError('Password must contain at least one number (0-9).');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.post('/auth/register/student', {
        fullName,
        email,
        studentId,
        departmentId,
        batchYear: Number(batchYear),
        password,
      });

      if (res.success) {
        navigate('/check-email', {
          state: {
            email,
            context: 'verification',
            message: 'Your student registration has been created. Please check your institutional email to verify your account.',
          },
        });
      } else {
        if (res.error?.details && Array.isArray(res.error.details) && res.error.details.length > 0) {
          const detailedMsg = res.error.details
            .map((d: any) => `${d.field ? d.field + ': ' : ''}${d.issue}`)
            .join(' | ');
          setError(detailedMsg);
        } else {
          setError(res.error?.message || 'Failed to complete registration.');
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Network error encountered during registration.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg">
        {/* Navigation back to landing / roles */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#94a3b8] hover:text-[#4fdbc8] transition-colors group px-2.5 py-1.5 rounded-lg hover:bg-white/[0.04]"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform text-[#4fdbc8]" />
            <span>Change Role</span>
          </Link>
          <Link
            to="/"
            className="text-xs text-[#94a3b8] hover:text-white transition-colors flex items-center gap-1"
          >
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-surfaceElevated border border-brand-border text-xs font-semibold text-brand-cobalt mb-3">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Student Onboarding</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Register Student Account
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-brand-slateText">
            Create your campus profile to access assessments, readiness scores, and vetted placement opportunities.
          </p>
        </div>

        {/* Card */}
        <div className="bg-brand-surfaceElevated border border-brand-border rounded-2xl shadow-card-3d p-6 sm:p-8 subtle-glass">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                Full Legal Name
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-slateText">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Shikhaa Nagar"
                  className="block w-full pl-10 pr-4 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-cobalt transition-all"
                />
              </div>
            </div>

            {/* Email & Student ID Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Institutional Email
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-slateText">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@apex.edu"
                    className="block w-full pl-10 pr-3 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-cobalt transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Student ID / Roll No.
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-slateText">
                    <Hash className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g. 22CSE041"
                    className="block w-full pl-10 pr-3 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-cobalt transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Department & Batch Year */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Academic Department
                </label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  disabled={isLoadingDepts}
                  className="block w-full px-3 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-cobalt transition-all"
                >
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.code} — {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Graduation Batch Year
                </label>
                <select
                  value={batchYear}
                  onChange={(e) => setBatchYear(Number(e.target.value))}
                  className="block w-full px-3 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-cobalt transition-all"
                >
                  <option value={2025}>2025</option>
                  <option value={2026}>2026</option>
                  <option value={2027}>2027</option>
                  <option value={2028}>2028</option>
                </select>
              </div>
            </div>

            {/* Password & Confirm */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="block w-full px-3.5 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-cobalt transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="block w-full px-3.5 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-cobalt transition-all"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm bg-brand-cobalt hover:bg-brand-cobaltHover text-white shadow-md shadow-brand-cobalt/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-3"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Registering Account...</span>
                </>
              ) : (
                <>
                  <span>Complete Student Registration</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 pt-5 border-t border-brand-border text-center text-xs text-brand-slateText">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-cobalt hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
