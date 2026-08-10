import React from 'react';
import { 
  Cpu, 
  Wrench, 
  CalendarRange, 
  AlertTriangle, 
  TrendingUp, 
  Clock, 
  Activity, 
  CheckCircle2, 
  ArrowUpRight, 
  Boxes,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { Machine, Breakdown } from '../../types';

interface DashboardViewProps {
  onNavigateTo: (tab: any) => void;
  onSelectMachine: (id: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigateTo, onSelectMachine }) => {
  const kpis = StorageService.getKPIs();
  const machines = StorageService.getMachines();
  const breakdowns = StorageService.getBreakdowns();
  const auditLogs = StorageService.getAuditLogs().slice(0, 5);

  const activeBreakdowns = breakdowns.filter(b => b.status !== 'CLOSED');

  const getStatusBadge = (status: Machine['status']) => {
    switch (status) {
      case 'RUNNING':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">RUNNING</span>;
      case 'IDLE':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">IDLE</span>;
      case 'DOWN':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse">DOWN</span>;
      case 'UNDER_MAINTENANCE':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30">MAINTENANCE</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
        <div>
          <h2 className="text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
            Plant Engineering Operational Control
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time CMMS monitoring &bull; Plant Availability: <span className="text-emerald-400 font-bold">{kpis.plantAvailabilityPct}%</span> &bull; MTTR: <span className="text-sky-400 font-bold">{kpis.mttrHours}h</span> &bull; MTBF: <span className="text-purple-400 font-bold">{kpis.mtbfHours}h</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTo('breakdowns')}
            className="bg-rose-600/20 text-rose-400 border border-rose-500/30 hover:bg-rose-600/30 px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Wrench className="w-4 h-4" />
            <span>Open Breakdowns ({kpis.openBreakdowns})</span>
          </button>

          <button
            onClick={() => onNavigateTo('pm')}
            className="bg-amber-600/20 text-amber-400 border border-amber-500/30 hover:bg-amber-600/30 px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <CalendarRange className="w-4 h-4" />
            <span>PM Due ({kpis.pmDueCount + kpis.pmOverdueCount})</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Machine Status */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider">Fleet Status</span>
            <Cpu className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-white">{kpis.totalMachines}</span>
            <span className="text-xs text-emerald-400 font-semibold">{kpis.machinesRunning} Running</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden flex">
            <div style={{ width: `${(kpis.machinesRunning / kpis.totalMachines) * 100}%` }} className="bg-emerald-500 h-full"></div>
            <div style={{ width: `${(kpis.machinesIdle / kpis.totalMachines) * 100}%` }} className="bg-amber-500 h-full"></div>
            <div style={{ width: `${(kpis.machinesDown / kpis.totalMachines) * 100}%` }} className="bg-rose-500 h-full"></div>
          </div>
          <div className="flex justify-between text-[11px] text-slate-400 pt-1">
            <span className="text-emerald-400">{kpis.machinesRunning} Active</span>
            <span className="text-amber-400">{kpis.machinesIdle} Idle</span>
            <span className="text-rose-400">{kpis.machinesDown} Down</span>
          </div>
        </div>

        {/* Card 2: Plant Availability */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider">Availability (OEE)</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-emerald-400">{kpis.plantAvailabilityPct}%</span>
            <span className="text-xs text-slate-400 font-medium">+1.2% this shift</span>
          </div>
          <p className="text-xs text-slate-400">
            Target: <span className="text-slate-200 font-bold">95.0%</span> &bull; World Class CMMS Standard
          </p>
        </div>

        {/* Card 3: Reliability Metrics (MTTR / MTBF) */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider">MTTR & MTBF</span>
            <Activity className="w-4 h-4 text-purple-400" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-[10px] text-slate-400">MTTR (Repair Time)</p>
              <p className="text-lg font-bold text-sky-400">{kpis.mttrHours} hrs</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">MTBF (Failure Gap)</p>
              <p className="text-lg font-bold text-purple-400">{kpis.mtbfHours} hrs</p>
            </div>
          </div>
        </div>

        {/* Card 4: Spare Parts Alert */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider">Low Stock Spares</span>
            <Boxes className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-amber-400">{kpis.lowStockPartsCount}</span>
            <button
              onClick={() => onNavigateTo('spare-parts')}
              className="text-xs text-sky-400 hover:underline flex items-center gap-0.5"
            >
              <span>View Inventory</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
          <p className="text-xs text-slate-400">
            Items below reorder point requiring PO request.
          </p>
        </div>

      </div>

      {/* Main Floor Status Grid & Active Breakdown Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column 2/3: Live Machine Floor Overview */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-sky-400" />
                Plant Floor Machine Matrix
              </h3>
              <p className="text-xs text-slate-400">Live operational status across all shop bays</p>
            </div>

            <button
              onClick={() => onNavigateTo('machines')}
              className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
            >
              <span>View Machine 360</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {machines.map((m, idx) => (
              <div
                key={`dash-mch-${m.id}-${idx}`}
                onClick={() => onSelectMachine(m.id)}
                className="bg-slate-800/60 hover:bg-slate-800 border border-slate-700/80 p-3.5 rounded-xl cursor-pointer transition-all hover:border-slate-600 flex flex-col justify-between space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-bold text-sky-400">{m.code}</p>
                    <h4 className="text-xs font-semibold text-white mt-0.5">{m.name}</h4>
                    <p className="text-[11px] text-slate-400">{m.area}</p>
                  </div>
                  {getStatusBadge(m.status)}
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-700/50">
                  <span>HMR: <strong className="text-slate-200">{(m.runningHmr ?? 0).toFixed(1)} hrs</strong></span>
                  <span className="text-slate-400">Crit: <strong className={m.criticality === 'HIGH' ? 'text-rose-400' : 'text-amber-400'}>{m.criticality}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column 1/3: Active Breakdowns & Activity Audit */}
        <div className="space-y-6">
          
          {/* Active Breakdowns */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                Active Breakdowns
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400">
                {activeBreakdowns.length} Open
              </span>
            </div>

            {activeBreakdowns.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="font-semibold text-slate-300">All Systems Nominal</p>
                <p className="text-[11px] text-slate-500">No active breakdown tickets.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeBreakdowns.map((bd, idx) => (
                  <div key={`dash-bd-${bd.id}-${idx}`} className="bg-rose-950/20 border border-rose-800/40 p-3 rounded-lg text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-rose-400">{bd.code}</span>
                      <span className="px-2 py-0.5 bg-rose-500/30 text-rose-300 text-[10px] font-bold rounded">
                        {bd.status}
                      </span>
                    </div>
                    <p className="font-semibold text-slate-200">{bd.machineName}</p>
                    <p className="text-slate-400 text-[11px] line-clamp-2">{bd.failureDescription}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-rose-900/40">
                      <span>Tech: {bd.assignedTo || 'Unassigned'}</span>
                      <span>{new Date(bd.downtimeStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Audit Feed */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Clock className="w-4 h-4 text-sky-400" />
              Recent Plant Audit Logs
            </h3>

            <div className="space-y-2.5">
              {auditLogs.map((log, idx) => (
                <div key={`dash-aud-${log.id}-${idx}`} className="text-xs space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-300">{log.userName}</span>
                    <span className="text-[10px] text-slate-500">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">{log.details}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
