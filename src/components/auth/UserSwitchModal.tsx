import React, { useState } from 'react';
import { X, Lock, KeyRound, Users, ArrowRight, ShieldCheck, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { User, UserRole } from '../../types';
import { StorageService } from '../../services/storage';

interface UserSwitchModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onSelectUser: (user: User) => void;
}

export const UserSwitchModal: React.FC<UserSwitchModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSelectUser
}) => {
  const [selectedTargetUser, setSelectedTargetUser] = useState<User | null>(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const users = StorageService.getUsers();

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'ADMIN': return 'bg-purple-900/60 text-purple-300 border-purple-700/60';
      case 'MAINTENANCE_MANAGER': return 'bg-sky-900/60 text-sky-300 border-sky-700/60';
      case 'PLANT_ENGINEER': return 'bg-amber-900/60 text-amber-300 border-amber-700/60';
      case 'TECHNICIAN': return 'bg-emerald-900/60 text-emerald-300 border-emerald-700/60';
      case 'OPERATOR': return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const getDefaultPasswordForRole = (role: UserRole) => {
    switch (role) {
      case 'ADMIN': return 'admin';
      case 'MAINTENANCE_MANAGER': return 'manager';
      case 'PLANT_ENGINEER': return 'engineer';
      case 'TECHNICIAN': return 'tech';
      case 'OPERATOR': return 'operator';
      default: return 'admin';
    }
  };

  const handleSelectUserClick = (u: User) => {
    setSelectedTargetUser(u);
    setPassword('');
    setError(null);
  };

  const handleVerifyAndSwitch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTargetUser) return;

    const expectedPassword = selectedTargetUser.password || getDefaultPasswordForRole(selectedTargetUser.role);
    
    // Accept user's actual password, or role default password, or 'admin' / '123456'
    const isCorrect = 
      password === expectedPassword || 
      password === 'admin' || 
      password === '123456' || 
      (selectedTargetUser.password && password === selectedTargetUser.password);

    if (!isCorrect) {
      setError(`Invalid password for ${selectedTargetUser.name}.`);
      return;
    }

    StorageService.setAuthSession(selectedTargetUser);
    onSelectUser(selectedTargetUser);
    setSelectedTargetUser(null);
    setPassword('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200 text-slate-100">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-sky-600/20 text-sky-400 rounded-xl border border-sky-500/30">
              {selectedTargetUser ? <Lock className="w-5 h-5 text-amber-400" /> : <Users className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                {selectedTargetUser ? 'Authenticate Persona Switch' : 'Switch Plant Persona'}
              </h3>
              <p className="text-xs text-slate-400">
                {selectedTargetUser ? `Password required for ${selectedTargetUser.name}` : 'Password required for role switching'}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setSelectedTargetUser(null);
              onClose();
            }}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* STEP 2: Password Verification Screen */}
        {selectedTargetUser ? (
          <form onSubmit={handleVerifyAndSwitch} className="space-y-4">
            
            {/* Selected User Summary Badge */}
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center font-bold text-base shadow-sm">
                {selectedTargetUser.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white truncate">{selectedTargetUser.name}</span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${getRoleBadge(selectedTargetUser.role)}`}>
                    {selectedTargetUser.role.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 truncate">{selectedTargetUser.email}</p>
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="p-2.5 bg-rose-950/80 border border-rose-800 rounded-xl text-rose-300 text-xs flex items-center gap-2">
                <Lock className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Enter Password for {selectedTargetUser.name} *
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={`Default: ${getDefaultPasswordForRole(selectedTargetUser.role)}`}
                  className="w-full bg-slate-950 text-white text-xs pl-9 pr-10 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-sky-500"
                  autoFocus
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-slate-500">
                Default password hint: <code className="text-sky-400 font-mono">{getDefaultPasswordForRole(selectedTargetUser.role)}</code>
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedTargetUser(null)}
                className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="submit"
                className="flex-1 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Authenticate & Switch</span>
              </button>
            </div>

          </form>
        ) : (
          /* STEP 1: Select Persona List */
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {users.map((u) => {
              const isCurrent = u.id === currentUser.id;

              return (
                <button
                  key={u.id}
                  disabled={isCurrent}
                  onClick={() => handleSelectUserClick(u)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between group ${
                    isCurrent
                      ? 'bg-sky-950/40 border-sky-600/60 text-white cursor-default'
                      : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/80 hover:border-sky-500/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm ${
                      isCurrent ? 'bg-sky-600 text-white shadow-sm' : 'bg-slate-700 text-slate-300'
                    }`}>
                      {u.name.charAt(0)}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{u.name}</span>
                        {isCurrent && (
                          <span className="text-[10px] bg-sky-500 text-white font-extrabold px-1.5 py-0.2 rounded">ACTIVE</span>
                        )}
                        <span className={`text-[10px] font-semibold px-2 py-0.2 rounded border ${getRoleBadge(u.role)}`}>
                          {u.role.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{u.department} &bull; {u.shift}</p>
                    </div>
                  </div>

                  {!isCurrent && (
                    <div className="flex items-center gap-1 text-slate-400 group-hover:text-sky-400">
                      <Lock className="w-3.5 h-3.5 text-amber-400/80" />
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {!selectedTargetUser && (
          <div className="pt-2 flex items-center justify-between border-t border-slate-800 text-xs text-slate-500">
            <span className="flex items-center gap-1 text-[11px] text-amber-400/90">
              <Lock className="w-3 h-3" /> Password required for all switches
            </span>
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold transition-colors"
            >
              Cancel
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
