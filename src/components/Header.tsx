import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Search, 
  User, 
  LogOut, 
  Users, 
  Menu, 
  X, 
  FileCheck2, 
  Wrench,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';
import { UserRole, User as UserType } from '../types';
import { StorageService } from '../services/storage';

interface HeaderProps {
  currentUser: UserType;
  onOpenSwitchUser: () => void;
  onLogout: () => void;
  onOpenAuditLogs: () => void;
  onSearchChange: (query: string) => void;
  searchQuery: string;
  onToggleMobileMenu?: () => void;
  isMobileMenuOpen?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onOpenSwitchUser,
  onLogout,
  onOpenAuditLogs,
  onSearchChange,
  searchQuery,
  onToggleMobileMenu,
  isMobileMenuOpen
}) => {
  const settings = StorageService.getSettings();

  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case 'ADMIN': return 'bg-purple-900/60 text-purple-300 border-purple-700/60';
      case 'MAINTENANCE_MANAGER': return 'bg-sky-900/60 text-sky-300 border-sky-700/60';
      case 'PLANT_ENGINEER': return 'bg-amber-900/60 text-amber-300 border-amber-700/60';
      case 'TECHNICIAN': return 'bg-emerald-900/60 text-emerald-300 border-emerald-700/60';
      case 'OPERATOR': return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <header className="bg-slate-900 text-slate-100 border-b border-slate-800 sticky top-0 z-30 shadow-lg print:hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Left: Mobile Hamburger & Brand Logo */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Mobile Menu Button */}
          {onToggleMobileMenu && (
            <button
              onClick={onToggleMobileMenu}
              className="lg:hidden p-2 text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 rounded-xl border border-slate-700 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5 text-sky-400" /> : <Menu className="w-5 h-5" />}
            </button>
          )}

          {/* Plant Logo & Name */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-sky-600 via-sky-500 to-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-md border border-sky-400/30">
              <Wrench className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-base sm:text-lg tracking-tight text-white font-mono">PEMMS</span>
                <span className="text-[10px] bg-sky-950 text-sky-400 border border-sky-800 font-bold px-1.5 py-0.2 rounded-full">v2.5</span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block truncate max-w-[180px] md:max-w-none">
                {settings.plantName || 'Plant Equipment & Maintenance System'}
              </p>
            </div>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="flex-1 max-w-sm hidden md:flex items-center">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search machine, breakdown, part..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-slate-950 text-slate-200 text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-sky-500 placeholder-slate-500 transition-colors"
            />
          </div>
        </div>

        {/* Right Controls: User Profile & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">

          {/* Audit Logs Trigger */}
          <button
            onClick={onOpenAuditLogs}
            className="p-2 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700/80 rounded-xl transition-colors hidden sm:flex items-center gap-1.5 text-xs font-semibold"
            title="System Audit Logs"
          >
            <FileCheck2 className="w-4 h-4 text-sky-400" />
            <span className="hidden lg:inline">Audit Trail</span>
          </button>

          {/* Logged-In User Badge & Switch/Logout Controls */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            
            {/* User Avatar & Info */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-sky-400 font-bold text-xs shadow-sm">
                {currentUser.name.charAt(0)}
              </div>
              
              <div className="hidden sm:block text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white max-w-[110px] truncate">{currentUser.name}</span>
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded border ${getRoleBadgeStyle(currentUser.role)}`}>
                    {currentUser.role.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">{currentUser.department}</p>
              </div>
            </div>

            {/* Switch User Button */}
            <button
              onClick={onOpenSwitchUser}
              className="p-2 text-slate-300 hover:text-sky-300 bg-slate-800 hover:bg-sky-950/80 border border-slate-700 hover:border-sky-700/60 rounded-xl transition-all flex items-center gap-1 text-xs font-semibold"
              title="Switch user account persona"
            >
              <Users className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden md:inline">Switch User</span>
            </button>

            {/* Logout Button */}
            <button
              onClick={onLogout}
              className="p-2 text-rose-400 hover:text-white bg-slate-800 hover:bg-rose-600 border border-slate-700 hover:border-rose-500 rounded-xl transition-all flex items-center gap-1 text-xs font-semibold shadow-sm"
              title="Logout & Lock Portal"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Logout</span>
            </button>

          </div>

        </div>

      </div>
    </header>
  );
};
