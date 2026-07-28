import React from 'react';
import { ArrowLeft, Printer, Wrench, Calendar, Clock, AlertTriangle, User, ShieldCheck, CheckCircle2, DollarSign, Image as ImageIcon, Sparkles, Building2 } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { User as UserType } from '../../types';

interface BreakdownDetailPageProps {
  breakdownId: string;
  onBack: () => void;
  currentUser: UserType;
  onDataChanged: () => void;
  onViewPmDetail?: (pmId: string) => void;
}

export const BreakdownDetailPage: React.FC<BreakdownDetailPageProps> = ({
  breakdownId,
  onBack,
  currentUser,
  onDataChanged,
  onViewPmDetail
}) => {
  const breakdowns = StorageService.getBreakdowns();
  const settings = StorageService.getPlantSettings();

  // Find breakdown by ID or Code
  const breakdown = breakdowns.find(
    b => b.id === breakdownId || b.code === breakdownId
  );

  if (!breakdown) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" />
        <h3 className="text-lg font-bold text-white">Breakdown Record Not Found</h3>
        <p className="text-sm text-slate-400">
          The requested breakdown ticket <span className="font-mono text-sky-400">{breakdownId}</span> may have been deleted or moved.
        </p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to List</span>
        </button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const totalPartsCost = breakdown.partsUsed.reduce(
    (sum, p) => sum + p.quantity * p.unitCost,
    0
  );

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'CLOSED':
      case 'COMPLETED':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'IN_PROGRESS':
      case 'TESTING':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'WAITING_PARTS':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      default:
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    }
  };

  const getPriorityBadgeClass = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return 'bg-rose-600 text-white font-extrabold';
      case 'HIGH':
        return 'bg-amber-600 text-white font-bold';
      case 'MEDIUM':
        return 'bg-sky-600 text-white font-semibold';
      default:
        return 'bg-slate-700 text-slate-200';
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto print:max-w-none print:p-0">
      
      {/* Top Action Bar - Hidden during printing */}
      <div className="flex items-center justify-between print:hidden bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm">
        <button
          onClick={onBack}
          className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to List</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold inline-flex items-center gap-2 shadow-lg shadow-sky-600/20 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Print Breakdown Ticket</span>
          </button>
        </div>
      </div>

      {/* Printable Document Body */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl print:bg-white print:text-black print:border-none print:shadow-none print:p-0 print:space-y-4">
        
        {/* Printable Header / Plant Branding */}
        <div className="border-b border-slate-800 print:border-black pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 text-sky-400 print:text-blue-700 font-black text-lg">
              <Building2 className="w-6 h-6" />
              <span>{settings.plantName || 'Industrial Manufacturing Plant'}</span>
            </div>
            <p className="text-xs text-slate-400 print:text-gray-600 mt-0.5">
              Breakdown & Maintenance Repair Record &bull; {settings.address || 'Plant Engineering Division'}
            </p>
          </div>

          <div className="text-right sm:text-right w-full sm:w-auto">
            <span className="text-2xl font-black font-mono text-rose-400 print:text-red-700 block">
              {breakdown.code}
            </span>
            <p className="text-[11px] text-slate-400 print:text-gray-600">
              Reported: {new Date(breakdown.createdAt || breakdown.downtimeStart).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Status & Priority Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/60 print:bg-gray-100 p-4 rounded-xl border border-slate-800 print:border-gray-300">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 print:text-gray-500 block mb-1">Ticket Status</span>
            <span className={`inline-block px-2.5 py-0.5 rounded text-xs font-extrabold border ${getStatusBadgeClass(breakdown.status)}`}>
              {breakdown.status}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 print:text-gray-500 block mb-1">Priority</span>
            <span className={`inline-block px-2.5 py-0.5 rounded text-xs uppercase ${getPriorityBadgeClass(breakdown.priority)}`}>
              {breakdown.priority}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 print:text-gray-500 block mb-1">Failure Mode</span>
            <span className="text-xs font-bold text-amber-400 print:text-amber-800 block truncate">
              {breakdown.failureMode}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 print:text-gray-500 block mb-1">Total Downtime</span>
            <span className="text-xs font-black text-rose-400 print:text-red-700 block">
              {breakdown.durationHours ? `${breakdown.durationHours.toFixed(1)} Hours` : 'In Progress'}
            </span>
          </div>
        </div>

        {/* Equipment & Personnel Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-950/40 print:bg-white p-4 rounded-xl border border-slate-800/80 print:border-gray-300 space-y-2">
            <h4 className="text-xs font-bold text-slate-400 print:text-gray-700 uppercase tracking-wider flex items-center gap-2">
              <Wrench className="w-4 h-4 text-sky-400 print:text-blue-600" />
              <span>Machine Information</span>
            </h4>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between border-b border-slate-800/50 print:border-gray-200 py-1">
                <span className="text-slate-400 print:text-gray-600">Machine Code:</span>
                <span className="font-extrabold text-sky-400 print:text-blue-800 font-mono">{breakdown.machineCode}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/50 print:border-gray-200 py-1">
                <span className="text-slate-400 print:text-gray-600">Machine Name:</span>
                <span className="font-bold text-white print:text-black">{breakdown.machineName}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400 print:text-gray-600">Shopfloor Area:</span>
                <span className="font-semibold text-slate-300 print:text-gray-800">{breakdown.area || 'Shopfloor'}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950/40 print:bg-white p-4 rounded-xl border border-slate-800/80 print:border-gray-300 space-y-2">
            <h4 className="text-xs font-bold text-slate-400 print:text-gray-700 uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-400 print:text-green-600" />
              <span>Personnel & Assignments</span>
            </h4>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between border-b border-slate-800/50 print:border-gray-200 py-1">
                <span className="text-slate-400 print:text-gray-600">Reported By:</span>
                <span className="font-semibold text-slate-200 print:text-black">{breakdown.reportedBy}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/50 print:border-gray-200 py-1">
                <span className="text-slate-400 print:text-gray-600">Assigned Technician(s):</span>
                <span className="font-bold text-emerald-400 print:text-green-800">{breakdown.assignedTo || 'Unassigned'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400 print:text-gray-600">Last Updated:</span>
                <span className="text-slate-300 print:text-gray-800">{new Date(breakdown.updatedAt || breakdown.createdAt).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Downtime Timeline */}
        <div className="bg-slate-950/40 print:bg-white p-4 rounded-xl border border-slate-800/80 print:border-gray-300 space-y-2">
          <h4 className="text-xs font-bold text-slate-400 print:text-gray-700 uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-rose-400 print:text-red-600" />
            <span>Downtime Duration & Timeline</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
            <div className="bg-slate-900 print:bg-gray-50 p-2.5 rounded-lg border border-slate-800 print:border-gray-200">
              <span className="text-[10px] text-slate-400 print:text-gray-500 block">Downtime Started</span>
              <span className="font-mono font-bold text-slate-200 print:text-black">{new Date(breakdown.downtimeStart).toLocaleString()}</span>
            </div>
            <div className="bg-slate-900 print:bg-gray-50 p-2.5 rounded-lg border border-slate-800 print:border-gray-200">
              <span className="text-[10px] text-slate-400 print:text-gray-500 block">Downtime Resolved / Ended</span>
              <span className="font-mono font-bold text-slate-200 print:text-black">
                {breakdown.downtimeEnd ? new Date(breakdown.downtimeEnd).toLocaleString() : 'Pending Resolution'}
              </span>
            </div>
            <div className="bg-slate-900 print:bg-gray-50 p-2.5 rounded-lg border border-slate-800 print:border-gray-200">
              <span className="text-[10px] text-slate-400 print:text-gray-500 block">Total Lost Production Time</span>
              <span className="font-mono font-extrabold text-rose-400 print:text-red-700 text-sm">
                {breakdown.durationHours ? `${breakdown.durationHours.toFixed(2)} Hours` : 'Ongoing Downtime'}
              </span>
            </div>
          </div>
        </div>

        {/* Problem Description, Root Cause & Action Taken */}
        <div className="space-y-4">
          <div className="bg-slate-950/40 print:bg-white p-4 rounded-xl border border-slate-800/80 print:border-gray-300 space-y-2">
            <h4 className="text-xs font-bold text-slate-300 print:text-black uppercase tracking-wider">
              Failure / Symptom Description
            </h4>
            <p className="text-xs text-slate-300 print:text-gray-900 leading-relaxed whitespace-pre-wrap">
              {breakdown.failureDescription || 'No description provided.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-950/40 print:bg-white p-4 rounded-xl border border-slate-800/80 print:border-gray-300 space-y-2">
              <h4 className="text-xs font-bold text-amber-400 print:text-amber-800 uppercase tracking-wider">
                Root Cause Analysis
              </h4>
              <p className="text-xs text-slate-300 print:text-gray-900 leading-relaxed whitespace-pre-wrap">
                {breakdown.rootCause || 'Root cause investigation under progress or pending technical sign-off.'}
              </p>
            </div>

            <div className="bg-slate-950/40 print:bg-white p-4 rounded-xl border border-slate-800/80 print:border-gray-300 space-y-2">
              <h4 className="text-xs font-bold text-emerald-400 print:text-green-800 uppercase tracking-wider">
                Corrective Action Taken
              </h4>
              <p className="text-xs text-slate-300 print:text-gray-900 leading-relaxed whitespace-pre-wrap">
                {breakdown.actionTaken || 'Action taken details pending technician completion notes.'}
              </p>
            </div>
          </div>
        </div>

        {/* Spare Parts Consumed Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-300 print:text-black uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400 print:text-green-700" />
              <span>Spare Parts Consumed ({breakdown.partsUsed.length})</span>
            </h4>
            <span className="text-xs font-bold text-emerald-400 print:text-green-800">
              Total Parts Expense: ₹{totalPartsCost.toFixed(2)}
            </span>
          </div>

          {breakdown.partsUsed.length === 0 ? (
            <div className="bg-slate-950/30 print:bg-gray-50 border border-slate-800 print:border-gray-300 rounded-xl p-4 text-center text-slate-500 print:text-gray-500 text-xs italic">
              No spare parts recorded for this breakdown repair.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800 print:border-gray-300">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 print:bg-gray-200 text-slate-400 print:text-gray-700 font-semibold border-b border-slate-800 print:border-gray-300">
                  <tr>
                    <th className="p-3">Part #</th>
                    <th className="p-3">Part Name</th>
                    <th className="p-3">Quantity</th>
                    <th className="p-3">Unit Cost</th>
                    <th className="p-3 text-right">Total Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 print:divide-gray-300">
                  {breakdown.partsUsed.map((p, idx) => (
                    <tr key={`p-${idx}`} className="hover:bg-slate-800/40 print:hover:bg-transparent">
                      <td className="p-3 font-mono font-bold text-amber-400 print:text-black">{p.partNumber}</td>
                      <td className="p-3 font-semibold text-slate-200 print:text-black">{p.partName}</td>
                      <td className="p-3 font-bold text-sky-400 print:text-blue-800">{p.quantity}</td>
                      <td className="p-3 text-slate-300 print:text-gray-800">₹{p.unitCost.toFixed(2)}</td>
                      <td className="p-3 text-right font-extrabold text-emerald-400 print:text-green-800">
                        ₹{(p.quantity * p.unitCost).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Gemini AI Diagnostics (If available) */}
        {breakdown.aiDiagnostics && (
          <div className="bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-950 print:bg-gray-50 p-5 rounded-xl border border-indigo-800/40 print:border-gray-300 space-y-3">
            <h4 className="text-xs font-bold text-indigo-300 print:text-indigo-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 print:text-amber-600" />
              <span>Gemini AI Engineering Diagnostics</span>
            </h4>

            {breakdown.aiDiagnostics.rootCause && (
              <p className="text-xs text-slate-300 print:text-gray-800">
                <strong className="text-indigo-300 print:text-indigo-900">Probable AI Root Cause:</strong> {breakdown.aiDiagnostics.rootCause}
              </p>
            )}

            {breakdown.aiDiagnostics.recommendedSteps && breakdown.aiDiagnostics.recommendedSteps.length > 0 && (
              <div>
                <span className="text-[11px] font-bold text-slate-400 print:text-gray-700 block mb-1">Recommended Troubleshooting Steps:</span>
                <ul className="list-disc list-inside text-xs text-slate-300 print:text-gray-800 space-y-0.5">
                  {breakdown.aiDiagnostics.recommendedSteps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Breakdown Photos (If available) */}
        {breakdown.photos && breakdown.photos.length > 0 && (
          <div className="space-y-3 print:break-inside-avoid">
            <h4 className="text-xs font-bold text-slate-300 print:text-black uppercase tracking-wider flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-sky-400 print:text-blue-600" />
              <span>Inspection Photos ({breakdown.photos.length})</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {breakdown.photos.map((photo) => (
                <div key={photo.id} className="bg-slate-950 print:bg-gray-100 p-2 rounded-lg border border-slate-800 print:border-gray-300 space-y-1">
                  <img
                    src={photo.url}
                    alt={photo.fileName}
                    className="w-full h-28 object-cover rounded"
                  />
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-amber-400 print:text-amber-800 truncate">{photo.tag}</span>
                    <span className="text-slate-500 print:text-gray-500">{new Date(photo.uploadedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Print Sign-off Block for Technical Approvals */}
        <div className="pt-8 border-t border-slate-800 print:border-gray-400 grid grid-cols-3 gap-6 text-center text-xs print:grid">
          <div className="space-y-8">
            <div className="border-b border-slate-700 print:border-gray-400 h-10"></div>
            <p className="font-semibold text-slate-300 print:text-black">Maintenance Technician Signature</p>
          </div>
          <div className="space-y-8">
            <div className="border-b border-slate-700 print:border-gray-400 h-10"></div>
            <p className="font-semibold text-slate-300 print:text-black">Plant Engineering Lead Signature</p>
          </div>
          <div className="space-y-8">
            <div className="border-b border-slate-700 print:border-gray-400 h-10"></div>
            <p className="font-semibold text-slate-300 print:text-black">Operations Manager Approval</p>
          </div>
        </div>

      </div>

    </div>
  );
};
