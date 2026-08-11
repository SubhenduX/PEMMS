import React from 'react';
import { 
  LayoutDashboard, 
  Cpu, 
  Clock3, 
  BookOpenCheck, 
  Wrench, 
  CalendarRange, 
  ListCheck,
  Boxes, 
  GraduationCap, 
  Tag, 
  ShieldAlert, 
  FileText, 
  BarChart3, 
  Settings,
  X,
  Menu,
  ChevronRight,
  PackageX
} from 'lucide-react';

export type ActiveTab = 
  | 'dashboard'
  | 'machines'
  | 'hmr'
  | 'daily-logs'
  | 'breakdowns'
  | 'hold'
  | 'pm'
  | 'pm-settings'
  | 'spare-parts'
  | 'training'
  | 'machine-issues'
  | 'safety'
  | 'reports'
  | 'analytics'
  | 'settings';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  openBreakdownsCount: number;
  pmDueCount: number;
  isMobileOpen?: boolean;
  onCloseMobileMenu?: () => void;
}

interface NavItem {
  id: ActiveTab;
  label: string;
  icon: React.ElementType;
  badge?: number;
  badgeColor?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  openBreakdownsCount,
  pmDueCount,
  isMobileOpen = false,
  onCloseMobileMenu
}) => {
  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'machines', label: 'Machine Details', icon: Cpu },
    { id: 'hmr', label: 'Daily HMR Updates', icon: Clock3 },
    { id: 'daily-logs', label: 'Daily Shift Logs', icon: BookOpenCheck },
    { 
      id: 'breakdowns', 
      label: 'Breakdown Log', 
      icon: Wrench, 
      badge: openBreakdownsCount > 0 ? openBreakdownsCount : undefined, 
      badgeColor: 'bg-rose-500 text-white' 
    },
    { id: 'hold', label: 'On Hold Records', icon: PackageX },
    { 
      id: 'pm', 
      label: 'PM Planner & Execution', 
      icon: CalendarRange, 
      badge: pmDueCount > 0 ? pmDueCount : undefined, 
      badgeColor: 'bg-amber-500 text-white' 
    },
    { id: 'pm-settings', label: 'PM Checklist Settings', icon: ListCheck },
    { id: 'spare-parts', label: 'Spare Parts', icon: Boxes },
    { id: 'training', label: 'Training Conducted', icon: GraduationCap },
    { id: 'machine-issues', label: 'Machine Issues & Tags', icon: Tag },
    { id: 'safety', label: 'EHS & Safety Issues', icon: ShieldAlert },
    { id: 'reports', label: 'Reports Engine', icon: FileText },
    { id: 'analytics', label: 'Analytics & KPIs', icon: BarChart3 },
    { id: 'settings', label: 'Plant Settings', icon: Settings },
  ];

  const handleMobileNav = (id: ActiveTab) => {
    onSelectTab(id);
    if (onCloseMobileMenu) onCloseMobileMenu();
  };

  return (
    <>
      {/* 1. Desktop Permanent Sidebar */}
      <aside className="hidden lg:flex w-64 bg-slate-900 border-r border-slate-800 flex-col shrink-0 min-h-[calc(100vh-4rem)] print:hidden">
        <div className="p-4 border-b border-slate-800">
          <p className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Navigation Modules</p>
        </div>

        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-sky-600/20 text-sky-400 border border-sky-500/30'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-sky-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* System Status Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs text-slate-400 font-medium">PEMMS Cloud Stack Online</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">
            Real-time Sync &bull; Mobile Ready
          </p>
        </div>
      </aside>

      {/* 2. Mobile Slide-over Drawer Menu */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex">
          <div className="bg-slate-900 border-r border-slate-800 w-4/5 max-w-xs h-full flex flex-col p-4 shadow-2xl animate-in slide-in-from-left duration-200">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-2">
              <span className="text-xs font-bold text-sky-400 tracking-wider uppercase">PEMMS Modules</span>
              <button
                onClick={onCloseMobileMenu}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto space-y-1 pr-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleMobileNav(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-3 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-sky-600/20 text-sky-400 border border-sky-500/30'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-sky-400' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>

                    {item.badge !== undefined ? (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400 text-center">
              PEMMS Mobile Portal &bull; v2.5
            </div>

          </div>

          <div className="flex-1" onClick={onCloseMobileMenu} />
        </div>
      )}

      {/* 3. Mobile Bottom Navigation Bar (High Frequency Actions) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 border-t border-slate-800 backdrop-blur-md px-2 py-1.5 flex items-center justify-around text-[10px] font-semibold text-slate-400 print:hidden">
        
        <button
          onClick={() => handleMobileNav('dashboard')}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg min-w-[56px] transition-colors ${
            activeTab === 'dashboard' ? 'text-sky-400 font-bold' : 'hover:text-slate-200'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span>Dashboard</span>
        </button>

        <button
          onClick={() => handleMobileNav('machines')}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg min-w-[56px] transition-colors ${
            activeTab === 'machines' ? 'text-sky-400 font-bold' : 'hover:text-slate-200'
          }`}
        >
          <Cpu className="w-5 h-5" />
          <span>Machines</span>
        </button>

        <button
          onClick={() => handleMobileNav('breakdowns')}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg min-w-[56px] transition-colors relative ${
            activeTab === 'breakdowns' ? 'text-rose-400 font-bold' : 'hover:text-slate-200'
          }`}
        >
          <div className="relative">
            <Wrench className="w-5 h-5" />
            {openBreakdownsCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-rose-500 text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                {openBreakdownsCount}
              </span>
            )}
          </div>
          <span>Breakdowns</span>
        </button>

        <button
          onClick={() => handleMobileNav('pm')}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg min-w-[56px] transition-colors relative ${
            activeTab === 'pm' ? 'text-amber-400 font-bold' : 'hover:text-slate-200'
          }`}
        >
          <div className="relative">
            <CalendarRange className="w-5 h-5" />
            {pmDueCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-amber-500 text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                {pmDueCount}
              </span>
            )}
          </div>
          <span>PM Planner</span>
        </button>

        <button
          onClick={() => onCloseMobileMenu ? onCloseMobileMenu() : null}
          className="flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg min-w-[56px] text-slate-300 hover:text-white"
        >
          <Menu className="w-5 h-5 text-sky-400" />
          <span>More</span>
        </button>

      </div>
    </>
  );
};
