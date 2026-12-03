import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  BookOpen, 
  Mail, 
  Lock, 
  User, 
  BadgeCheck, 
  Briefcase, 
  ArrowRight, 
  AlertCircle, 
  Loader2 
} from 'lucide-react';
import { api } from '../../api/client';
import { Department } from '../../types/auth';

export const G05AcademicianRegisterPage: React.FC = () => {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [designation, setDesignation] = useState('Assistant Professor');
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
      setError('Password must be at least 8 characters long.');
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
      const res = await api.post('/auth/register/academician', {
        fullName,
        email,
        employeeId,
        departmentId,
        designation,
        password,
      });

      if (res.success) {
        // Also synchronize new faculty into AD02 user directory so College Admin has complete record
        try {
          const raw = localStorage.getItem('skillbridge_managed_users');
          const usersList = raw ? JSON.parse(raw) : [];
          const selectedDeptName = departments.find(d => d.id === departmentId)?.name || 'Computer Science & Engineering';
          const newUser = {
            id: `usr-${Date.now().toString().slice(-4)}`,
            name: fullName.trim(),
            email: email.trim(),
            role: 'ACADEMICIAN' as const,
            roleLabel: designation || 'Assistant Professor',
            departmentOrCompany: selectedDeptName,
            codeOrId: employeeId.trim() || `FAC-${Date.now().toString().slice(-3)}`,
            status: 'ACTIVE' as const,
            joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          };
          usersList.unshift(newUser);
          localStorage.setItem('skillbridge_managed_users', JSON.stringify(usersList));
        } catch {}

        navigate('/login', {
          state: {
            registrationSuccess: true,
            email,
            message: 'Faculty account created and activated successfully! You can now sign in immediately.',
          },
        });
      } else {
        if (res.error?.details && Array.isArray(res.error.details) && res.error.details.length > 0) {
          const detailedMsg = res.error.details
            .map((d: any) => `${d.field ? d.field + ': ' : ''}${d.issue}`)
            .join(' | ');
          setError(detailedMsg);
        } else {
          setError(res.error?.message || 'Faculty registration failed.');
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
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-surfaceElevated border border-brand-border text-xs font-semibold text-brand-violet mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Faculty Onboarding</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Academician Registration
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-brand-slateText">
            Register your faculty credentials to mentor advisees, evaluate project milestones, and explore industry collaborations.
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
                  placeholder="e.g. Dr. Priya Sharma"
                  className="block w-full pl-10 pr-4 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-violet transition-all"
                />
              </div>
            </div>

            {/* Email & Employee ID */}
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
                    placeholder="faculty@apex.edu"
                    className="block w-full pl-10 pr-3 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-violet transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Employee ID
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-slateText">
                    <BadgeCheck className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    placeholder="e.g. FAC-CSE-104"
                    className="block w-full pl-10 pr-3 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-violet transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Department & Designation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-lightText mb-1.5">
                  Department
                </label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  disabled={isLoadingDepts}
                  className="block w-full px-3 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-violet transition-all"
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
                  Academic Designation
                </label>
                <select
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="block w-full px-3 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-violet transition-all"
                >
                  <option value="Assistant Professor">Assistant Professor</option>
                  <option value="Associate Professor">Associate Professor</option>
                  <option value="Professor">Professor</option>
                  <option value="Head of Department">Head of Department</option>
                  <option value="Dean">Dean</option>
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
                  className="block w-full px-3.5 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-violet transition-all"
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
                  className="block w-full px-3.5 py-2.5 bg-brand-navy border border-brand-border rounded-xl text-sm text-white placeholder-brand-slateText/50 focus:outline-none focus:ring-2 focus:ring-brand-violet transition-all"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm bg-brand-violet hover:bg-purple-600 text-white shadow-md shadow-brand-violet/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-3"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Registering Faculty Account...</span>
                </>
              ) : (
                <>
                  <span>Complete Faculty Registration</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 pt-5 border-t border-brand-border text-center text-xs text-brand-slateText">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-brand-violet hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
