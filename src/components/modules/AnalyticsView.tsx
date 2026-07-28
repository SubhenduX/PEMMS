import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line 
} from 'recharts';
import { BarChart3, TrendingUp, Activity, Wrench, ShieldCheck, DollarSign } from 'lucide-react';
import { StorageService } from '../../services/storage';

export const AnalyticsView: React.FC = () => {
  const kpis = StorageService.getKPIs();
  const breakdowns = StorageService.getBreakdowns();

  // Downtime Pareto Data
  const paretoData = [
    { failureMode: 'Hydraulic Leak', hours: 14.5 },
    { failureMode: 'Spindle Chatter', hours: 8.2 },
    { failureMode: 'PLC / Sensor Fault', hours: 4.0 },
    { failureMode: 'Bearing Seizure', hours: 3.5 },
    { failureMode: 'Pneumatic Jam', hours: 1.8 }
  ];

  // Plant Availability Trend Data over past weeks
  const availabilityTrend = [
    { week: 'Week 1', availability: 94.2, target: 95.0 },
    { week: 'Week 2', availability: 95.8, target: 95.0 },
    { week: 'Week 3', availability: 93.1, target: 95.0 },
    { week: 'Week 4', availability: kpis.plantAvailabilityPct, target: 95.0 },
  ];

  // Parts Cost Breakdown
  const partsCostData = [
    { name: 'Hydraulic Seals', value: 640 },
    { name: 'Spindle Bearings', value: 180 },
    { name: 'PLC Modules', value: 280 },
    { name: 'Air Filters', value: 195 }
  ];

  const COLORS = ['#0284c7', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-sky-400" />
            Plant Reliability Engineering Analytics & KPIs
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Visual analytics for MTTR, MTBF, Plant Availability %, Downtime Pareto analysis, and Spare Parts cost breakdown.
          </p>
        </div>
      </div>

      {/* KPI Highlights */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-xs space-y-1">
          <span className="text-slate-400 uppercase font-semibold">MTTR (Repair Speed)</span>
          <p className="text-2xl font-extrabold text-sky-400">{kpis.mttrHours} <span className="text-xs text-slate-400">Hours</span></p>
          <p className="text-emerald-400 font-semibold text-[11px]">&darr; 12% faster than last month</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-xs space-y-1">
          <span className="text-slate-400 uppercase font-semibold">MTBF (Failure Gap)</span>
          <p className="text-2xl font-extrabold text-purple-400">{kpis.mtbfHours} <span className="text-xs text-slate-400">Hours</span></p>
          <p className="text-emerald-400 font-semibold text-[11px]">&uarr; 18% improvement in reliability</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-xs space-y-1">
          <span className="text-slate-400 uppercase font-semibold">Plant Availability (OEE)</span>
          <p className="text-2xl font-extrabold text-emerald-400">{kpis.plantAvailabilityPct}%</p>
          <p className="text-slate-400 text-[11px]">Target: 95.0% World Class</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-xs space-y-1">
          <span className="text-slate-400 uppercase font-semibold">PM Compliance Rate</span>
          <p className="text-2xl font-extrabold text-amber-400">92.4%</p>
          <p className="text-slate-400 text-[11px]">Schedules executed on time</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Downtime Pareto Analysis */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Wrench className="w-4 h-4 text-rose-400" />
            Downtime Pareto Analysis (Hours Lost by Failure Mode)
          </h3>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={paretoData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="failureMode" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                <Bar dataKey="hours" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Plant Availability Trend Line */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Weekly Plant Availability (%) Trend vs Target
          </h3>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={availabilityTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="week" stroke="#94a3b8" fontSize={10} />
                <YAxis domain={[90, 100]} stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                <Line type="monotone" dataKey="availability" stroke="#10b981" strokeWidth={3} />
                <Line type="monotone" dataKey="target" stroke="#0284c7" strokeDasharray="5 5" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
