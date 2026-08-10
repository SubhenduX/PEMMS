import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Wrench, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  UserPlus, 
  CheckCircle2,
  KeyRound,
  Shield,
  Clock
} from 'lucide-react';
import { User, UserRole } from '../../types';
import { ApiService } from '../../services/api';

interface LoginPageProps {
  onLoginSuccess: (user: User) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Login Form
  const [email, setEmail] = useState('subhendu@plant.engg.co.in');
  const [password, setPassword] = useState('admin');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Register Form
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('TECHNICIAN');
  const [regDepartment, setRegDepartment] = useState('Maintenance');
  const [regShift, setRegShift] = useState('Shift A');
  const [regPassword, setRegPassword] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const user = await ApiService.login(email.trim(), password);
      if (user.approved === false) {
        setError('Your account registration is pending admin approval. Please contact a plant manager or administrator.');
        return;
      }
      onLoginSuccess(user);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials or account pending approval.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim()) {
      setError('Please provide name and email.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      await ApiService.saveUser({
        name: regName.trim(),
        email: regEmail.trim(),
        role: regRole,
        department: regDepartment,
        shift: regShift,
        password: regPassword || 'plant123',
        approved: false, // New registered users require admin approval
      } as any);
      setRegSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden font-sans select-none">
      
      {/* Subtle Background Glows */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-sky-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-md relative z-10 space-y-6">
        
        {/* Header Branding Logo */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center p-3.5 bg-gradient-to-br from-sky-500/20 via-sky-600/10 to-indigo-600/20 rounded-2xl border border-sky-500/30 shadow-xl backdrop-blur-md">
            <div className="w-12 h-12 bg-gradient-to-tr from-sky-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Wrench className="w-6 h-6 text-white" />
            </div>
          </div>
          
          <div>
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-3xl font-black tracking-tight text-white font-mono">PEMMS</h1>
              <span className="text-[10px] bg-sky-950 text-sky-400 border border-sky-800/80 font-bold px-2 py-0.5 rounded-full">v2.5</span>
            </div>
            <p className="text-xs text-slate-400 font-medium mt-1">
              Plant Engineering & Maintenance Management System
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full text-[11px] font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Secure Access Gated &bull; Admin Approval Required</span>
          </div>
        </div>

        {/* Card Box */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl backdrop-blur-lg space-y-5">
          
          {/* Navigation Tabs */}
          <div className="grid grid-cols-2 bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
            <button
              onClick={() => { setActiveTab('login'); setError(null); }}
              className={`py-2 px-1 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'login' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>

            <button
              onClick={() => { setActiveTab('register'); setError(null); setRegSuccess(false); }}
              className={`py-2 px-1 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'register' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Register Account</span>
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-rose-950/80 border border-rose-800/80 text-rose-300 p-3 rounded-xl text-xs flex items-start gap-2 animate-shake">
              <Shield className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Tab 1: Standard Email & Password Sign In */}
          {activeTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email or Plant ID</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. subhendu@plant.engg.co.in"
                    className="w-full bg-slate-950 border border-slate-700 focus:border-sky-500 text-slate-100 text-xs rounded-xl pl-9 pr-3 py-2.5 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full bg-slate-950 border border-slate-700 focus:border-sky-500 text-slate-100 text-xs rounded-xl pl-9 pr-10 py-2.5 focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.98]"
              >
                <Lock className="w-4 h-4" />
                <span>{isLoading ? 'Authenticating...' : 'Sign In to Portal'}</span>
              </button>
            </form>
          )}

          {/* Tab 2: Register New User Account */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              {regSuccess ? (
                <div className="bg-slate-950/80 border border-emerald-500/40 p-5 rounded-xl text-center space-y-3">
                  <Clock className="w-10 h-10 text-amber-400 mx-auto animate-pulse" />
                  <div>
                    <p className="text-sm font-bold text-white">Registration Submitted Successfully!</p>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Your account registration has been submitted and is currently <strong className="text-amber-400">pending admin approval</strong>.
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-500 bg-slate-900 p-2 rounded border border-slate-800">
                    An Administrator will review and approve your account. Once approved, you can log in with your email and password.
                  </p>
                  <button
                    type="button"
                    onClick={() => { setActiveTab('login'); setRegSuccess(false); }}
                    className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-lg text-xs transition-colors"
                  >
                    Return to Sign In
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="e.g. Ramesh Chandra"
                      className="w-full bg-slate-950 border border-slate-700 text-slate-100 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="e.g. ramesh.tech@plant.com"
                      className="w-full bg-slate-950 border border-slate-700 text-slate-100 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Requested Role</label>
                      <select
                        value={regRole}
                        onChange={(e) => setRegRole(e.target.value as UserRole)}
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 text-xs rounded-xl px-2 py-2 focus:outline-none focus:border-sky-500"
                      >
                        <option value="TECHNICIAN">Technician</option>
                        <option value="OPERATOR">Operator</option>
                        <option value="PLANT_ENGINEER">Plant Engineer</option>
                        <option value="MAINTENANCE_MANAGER">Maint Manager</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
                      <select
                        value={regDepartment}
                        onChange={(e) => setRegDepartment(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 text-xs rounded-xl px-2 py-2 focus:outline-none focus:border-sky-500"
                      >
                        <option value="Maintenance">Maintenance</option>
                        <option value="Machining">Machining</option>
                        <option value="Press Shop">Press Shop</option>
                        <option value="Assembly">Assembly</option>
                        <option value="Utilities">Utilities</option>
                        <option value="Plant Engineering">Plant Engineering</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Set Password *</label>
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Min 4 characters"
                      className="w-full bg-slate-950 border border-slate-700 text-slate-100 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.98] mt-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{isLoading ? 'Submitting...' : 'Register Account'}</span>
                  </button>
                </>
              )}
            </form>
          )}

        </div>

        {/* System Footer */}
        <div className="text-center text-[11px] text-slate-500 space-y-1">
          <p>PEMMS Operations &bull; Plant Equipment & Maintenance Control System</p>
          <p className="text-slate-600">Enterprise Cloud Database Active &bull; ISO 55001 Compliant</p>
        </div>

      </div>
    </div>
  );
};

