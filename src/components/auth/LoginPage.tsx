import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Wrench, 
  Lock, 
  UserCheck, 
  Mail, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  UserPlus, 
  Building2, 
  Sparkles,
  CheckCircle2,
  KeyRound,
  Shield
} from 'lucide-react';
import { User, UserRole } from '../../types';
import { ApiService } from '../../services/api';

interface LoginPageProps {
  onLoginSuccess: (user: User) => void;
}

const DEMO_USERS: User[] = [
  {
    id: 'usr_admin_1',
    name: 'Subhendu Pradhan',
    email: 'subhendu@plant.engg.co.in',
    role: 'ADMIN',
    department: 'Plant Management',
    shift: 'Shift A',
  },
  {
    id: 'usr_mgr_1',
    name: 'Rajesh Kumar',
    email: 'rajesh.maint@plant.engg.co.in',
    role: 'MAINTENANCE_MANAGER',
    department: 'Maintenance',
    shift: 'Shift A',
  },
  {
    id: 'usr_eng_1',
    name: 'Amit Verma',
    email: 'amit.engg@plant.engg.co.in',
    role: 'PLANT_ENGINEER',
    department: 'Engineering & PM',
    shift: 'Shift A',
  },
  {
    id: 'usr_tech_1',
    name: 'Suresh Patel',
    email: 'suresh.tech@plant.engg.co.in',
    role: 'TECHNICIAN',
    department: 'Mechanical Maintenance',
    shift: 'Shift A',
  },
  {
    id: 'usr_op_1',
    name: 'Vikram Singh',
    email: 'vikram.op@plant.engg.co.in',
    role: 'OPERATOR',
    department: 'CNC Machining Bay',
    shift: 'Shift A',
  },
];

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [activeTab, setActiveTab] = useState<'login' | 'demo' | 'register'>('demo');
  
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

  const [isLoading, setIsLoading] = React.useState(false);
  const users = DEMO_USERS;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const user = await ApiService.login(email.trim(), password);
      onLoginSuccess(user);
    } catch (err: any) {
      setError(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoSelect = async (demoUser: User) => {
    setError(null);
    setIsLoading(true);
    try {
      // Demo users: use their known credentials
      const credMap: Record<string, string> = {
        'subhendu@plant.engg.co.in': 'admin',
        'rajesh.maint@plant.engg.co.in': 'manager',
        'amit.engg@plant.engg.co.in': 'engineer',
        'suresh.tech@plant.engg.co.in': 'tech',
        'vikram.op@plant.engg.co.in': 'operator',
      };
      const pwd = credMap[demoUser.email] || 'plant123';
      const user = await ApiService.login(demoUser.email, pwd);
      onLoginSuccess(user);
    } catch (err: any) {
      setError(err.message || 'Demo login failed.');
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
        password: regPassword || 'plant123'
      } as any);
      setRegSuccess(true);
      setTimeout(async () => {
        const user = await ApiService.login(regEmail.trim(), regPassword || 'plant123');
        onLoginSuccess(user);
      }, 800);
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'ADMIN': return 'bg-purple-900/60 text-purple-300 border-purple-700/60';
      case 'MAINTENANCE_MANAGER': return 'bg-sky-900/60 text-sky-300 border-sky-700/60';
      case 'PLANT_ENGINEER': return 'bg-amber-900/60 text-amber-300 border-amber-700/60';
      case 'TECHNICIAN': return 'bg-emerald-900/60 text-emerald-300 border-emerald-700/60';
      case 'OPERATOR': return 'bg-slate-800 text-slate-300 border-slate-700';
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
            <span>Secure Access Gated &bull; Authentication Required</span>
          </div>
        </div>

        {/* Card Box */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl backdrop-blur-lg space-y-5">
          
          {/* Navigation Tabs */}
          <div className="grid grid-cols-3 bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
            <button
              onClick={() => { setActiveTab('demo'); setError(null); }}
              className={`py-2 px-1 rounded-lg transition-all flex items-center justify-center gap-1 ${
                activeTab === 'demo' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Demo Login</span>
            </button>

            <button
              onClick={() => { setActiveTab('login'); setError(null); }}
              className={`py-2 px-1 rounded-lg transition-all flex items-center justify-center gap-1 ${
                activeTab === 'login' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>

            <button
              onClick={() => { setActiveTab('register'); setError(null); }}
              className={`py-2 px-1 rounded-lg transition-all flex items-center justify-center gap-1 ${
                activeTab === 'register' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Register</span>
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-rose-950/80 border border-rose-800/80 text-rose-300 p-3 rounded-xl text-xs flex items-start gap-2 animate-shake">
              <Shield className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Tab 1: Demo Quick Persona Login */}
          {activeTab === 'demo' && (
            <div className="space-y-3">
              <div className="text-center">
                <p className="text-xs text-slate-300 font-semibold">Select a Plant Team Persona to Enter Instant Portal</p>
                <p className="text-[11px] text-slate-500 mt-0.5">One-click authorization with pre-configured permissions</p>
              </div>

              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {users.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => handleDemoSelect(u)}
                    className="w-full text-left bg-slate-800/80 hover:bg-sky-950/60 border border-slate-700/80 hover:border-sky-500/50 p-3 rounded-xl transition-all flex items-center justify-between group active:scale-[0.98]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-slate-700 group-hover:bg-sky-600 flex items-center justify-center text-slate-200 group-hover:text-white font-bold text-sm transition-colors shadow-sm">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white group-hover:text-sky-300 transition-colors">{u.name}</span>
                          <span className={`text-[10px] font-semibold px-2 py-0.2 rounded border ${getRoleBadge(u.role)}`}>
                            {u.role.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">{u.department} &bull; {u.shift}</p>
                      </div>
                    </div>

                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tab 2: Standard Email & Password Sign In */}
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
                <p className="text-[10px] text-slate-500 mt-1">Default demo passwords: admin / manager / engineer / tech / operator</p>
              </div>

              <button
                type="submit"
                className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.98]"
              >
                <Lock className="w-4 h-4" />
                <span>Authenticate & Enter System</span>
              </button>
            </form>
          )}

          {/* Tab 3: Register New User Account */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              {regSuccess ? (
                <div className="text-center py-6 space-y-2">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                  <p className="text-sm font-bold text-white">User Registered Successfully!</p>
                  <p className="text-xs text-slate-400">Logging you into PEMMS portal...</p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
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
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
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
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Assign Role</label>
                      <select
                        value={regRole}
                        onChange={(e) => setRegRole(e.target.value as UserRole)}
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 text-xs rounded-xl px-2 py-2 focus:outline-none focus:border-sky-500"
                      >
                        <option value="ADMIN">Admin</option>
                        <option value="MAINTENANCE_MANAGER">Maint Manager</option>
                        <option value="PLANT_ENGINEER">Plant Engineer</option>
                        <option value="TECHNICIAN">Technician</option>
                        <option value="OPERATOR">Operator</option>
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
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Set Password</label>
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
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.98] mt-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Create Account & Sign In</span>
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
