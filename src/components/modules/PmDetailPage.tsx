import React from 'react';
import { ArrowLeft, Printer, CalendarRange, Clock, CheckSquare, XCircle, AlertTriangle, User, DollarSign, Image as ImageIcon, Building2, CheckCircle2 } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { User as UserType } from '../../types';

interface PmDetailPageProps {
  pmId: string;
  onBack: () => void;
  currentUser: UserType;
  onDataChanged: () => void;
  onViewBreakdownDetail?: (bdId: string) => void;
}

export const PmDetailPage: React.FC<PmDetailPageProps> = ({
  pmId,
  onBack,
  currentUser,
  onDataChanged,
  onViewBreakdownDetail
}) => {
  const pmExecutions = StorageService.getPmExecutions();
  const pmSchedules = StorageService.getPmSchedules();
  const settings = StorageService.getPlantSettings();

  // Find PM Execution or PM Schedule
  const execution = pmExecutions.find(
    e => e.id === pmId || e.code === pmId || e.scheduleId === pmId
  );
  const schedule = pmSchedules.find(
    s => s.id === pmId || s.code === pmId || (execution && s.id === execution.scheduleId)
  );

  if (!execution && !schedule) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" />
        <h3 className="text-lg font-bold text-white">PM Record Not Found</h3>
        <p className="text-sm text-slate-400">
          The requested PM task record <span className="font-mono text-sky-400">{pmId}</span> could not be located.
        </p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to PM List</span>
        </button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const code = execution ? execution.code : schedule?.code;
  const machineCode = execution ? execution.machineCode : schedule?.machineCode;
  const machineName = execution ? execution.machineName : schedule?.machineName;
  const title = execution ? (execution.scheduleTitle || execution.title || schedule?.title) : schedule?.title;
  const frequency = schedule?.frequency || 'MONTHLY';
  const technician = execution ? execution.technicianName : schedule?.assignedEngineer;
  const status = execution ? (execution.isDraft ? 'DRAFT' : execution.status || 'COMPLETED') : schedule?.status || 'SCHEDULED';
  const executedDate = execution ? new Date(execution.executedAt).toLocaleString() : 'Not Executed Yet';

  const partsUsed = execution?.partsUsed || [];
  const totalPartsCost = partsUsed.reduce((sum, p) => sum + p.quantity * p.unitCost, 0);

  const checklistItems = execution?.checklistTasks || schedule?.checklist || [];
  const checklistResults = execution?.checklistResults || {};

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
            <span>Print Preventive Maintenance Report</span>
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
              Preventive Maintenance (PM) Inspection Report &bull; {settings.address || 'Plant Engineering Division'}
            </p>
          </div>

          <div className="text-right sm:text-right w-full sm:w-auto">
            <span className="text-2xl font-black font-mono text-amber-400 print:text-amber-800 block">
              {code}
            </span>
            <p className="text-[11px] text-slate-400 print:text-gray-600">
              Executed: {executedDate}
            </p>
          </div>
        </div>

        {/* Status & Frequency Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/60 print:bg-gray-100 p-4 rounded-xl border border-slate-800 print:border-gray-300">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 print:text-gray-500 block mb-1">Task Status</span>
            <span className="inline-block px-2.5 py-0.5 rounded text-xs font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 print:bg-green-100 print:text-green-800">
              {status}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 print:text-gray-500 block mb-1">PM Frequency</span>
            <span className="inline-block px-2.5 py-0.5 rounded text-xs uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40 print:bg-amber-100 print:text-amber-900 font-bold">
              {frequency}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 print:text-gray-500 block mb-1">Machine Equipment</span>
            <span className="text-xs font-extrabold text-sky-400 print:text-blue-800 block truncate">
              {machineCode} - {machineName}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 print:text-gray-500 block mb-1">PM Task Title</span>
            <span className="text-xs font-bold text-slate-200 print:text-black block truncate">
              {title}
            </span>
          </div>
        </div>

        {/* Equipment & Technician Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-950/40 print:bg-white p-4 rounded-xl border border-slate-800/80 print:border-gray-300 space-y-2">
            <h4 className="text-xs font-bold text-slate-400 print:text-gray-700 uppercase tracking-wider flex items-center gap-2">
              <CalendarRange className="w-4 h-4 text-sky-400 print:text-blue-600" />
              <span>Machine & Operating HMR</span>
            </h4>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between border-b border-slate-800/50 print:border-gray-200 py-1">
                <span className="text-slate-400 print:text-gray-600">Equipment Code:</span>
                <span className="font-extrabold text-sky-400 print:text-blue-800 font-mono">{machineCode}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/50 print:border-gray-200 py-1">
                <span className="text-slate-400 print:text-gray-600">Equipment Name:</span>
                <span className="font-bold text-white print:text-black">{machineName}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400 print:text-gray-600">Executed HMR Reading:</span>
                <span className="font-extrabold text-emerald-400 print:text-green-800">
                  {execution ? `${execution.executedHmr} Hours` : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950/40 print:bg-white p-4 rounded-xl border border-slate-800/80 print:border-gray-300 space-y-2">
            <h4 className="text-xs font-bold text-slate-400 print:text-gray-700 uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-amber-400 print:text-amber-600" />
              <span>Maintenance Team & Schedule</span>
            </h4>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between border-b border-slate-800/50 print:border-gray-200 py-1">
                <span className="text-slate-400 print:text-gray-600">Assigned Technician / Lead:</span>
                <span className="font-bold text-amber-400 print:text-amber-800">{technician || 'Unassigned'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/50 print:border-gray-200 py-1">
                <span className="text-slate-400 print:text-gray-600">Execution Downtime Duration:</span>
                <span className="font-semibold text-slate-200 print:text-black">
                  {execution ? `${execution.durationHours || 1.0} Hours` : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400 print:text-gray-600">Next Due Date:</span>
                <span className="font-bold text-sky-400 print:text-blue-800">
                  {execution?.nextDueUpdatedDate || schedule?.nextDueAt || 'Scheduled'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* PM Inspection Checklist Table */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-300 print:text-black uppercase tracking-wider flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-emerald-400 print:text-green-700" />
            <span>Inspection & Preventive Maintenance Checklist</span>
          </h4>

          {checklistItems.length === 0 ? (
            <div className="bg-slate-950/30 print:bg-gray-50 border border-slate-800 print:border-gray-300 rounded-xl p-4 text-center text-slate-500 print:text-gray-500 text-xs italic">
              No checklist items recorded for this PM schedule.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800 print:border-gray-300">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 print:bg-gray-200 text-slate-400 print:text-gray-700 font-semibold border-b border-slate-800 print:border-gray-300">
                  <tr>
                    <th className="p-3">#</th>
                    <th className="p-3">Inspection Task</th>
                    <th className="p-3">Task Type</th>
                    <th className="p-3">Expected Standard</th>
                    <th className="p-3 text-center">Status Result</th>
                    <th className="p-3">Remarks / Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 print:divide-gray-300">
                  {checklistItems.map((item, idx) => {
                    const result = checklistResults[item.id] || { status: 'PASS' };
                    return (
                      <tr key={item.id || idx} className="hover:bg-slate-800/40 print:hover:bg-transparent">
                        <td className="p-3 font-mono font-bold text-slate-500 print:text-gray-600">{idx + 1}</td>
                        <td className="p-3 font-semibold text-slate-200 print:text-black">{item.task}</td>
                        <td className="p-3 font-mono text-[11px] text-amber-400 print:text-amber-800">{item.type}</td>
                        <td className="p-3 text-slate-400 print:text-gray-700">{item.expectedStandard || 'Visual Check / Normal'}</td>
                        <td className="p-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold ${
                            result.status === 'PASS' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 print:bg-green-100 print:text-green-800' :
                            result.status === 'FAIL' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 print:bg-red-100 print:text-red-800' :
                            'bg-slate-800 text-slate-400 border border-slate-700 print:bg-gray-100 print:text-gray-600'
                          }`}>
                            {result.status || 'PASS'}
                          </span>
                        </td>
                        <td className="p-3 text-slate-300 print:text-gray-800">
                          {result.remarks || result.value || 'OK / Meets standard'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Spare Parts Consumed Table during PM */}
        {partsUsed.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 print:text-black uppercase tracking-wider flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-amber-400 print:text-amber-700" />
                <span>Spare Parts Replaced / Used ({partsUsed.length})</span>
              </h4>
              <span className="text-xs font-bold text-emerald-400 print:text-green-800">
                Total Parts Expense: ₹{totalPartsCost.toFixed(2)}
              </span>
            </div>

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
                  {partsUsed.map((p, idx) => (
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
          </div>
        )}

        {/* Technician General Remarks */}
        {(execution?.remarks || execution?.technicianRemarks) && (
          <div className="bg-slate-950/40 print:bg-white p-4 rounded-xl border border-slate-800/80 print:border-gray-300 space-y-2">
            <h4 className="text-xs font-bold text-slate-300 print:text-black uppercase tracking-wider">
              Technician Remarks & Recommendations
            </h4>
            <p className="text-xs text-slate-300 print:text-gray-900 leading-relaxed whitespace-pre-wrap">
              {execution?.remarks || execution?.technicianRemarks}
            </p>
          </div>
        )}

        {/* PM Photos (If available) */}
        {execution?.photos && execution.photos.length > 0 && (
          <div className="space-y-3 print:break-inside-avoid">
            <h4 className="text-xs font-bold text-slate-300 print:text-black uppercase tracking-wider flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-sky-400 print:text-blue-600" />
              <span>PM Execution Photos ({execution.photos.length})</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {execution.photos.map((photo) => (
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

        {/* Print Sign-off Block */}
        <div className="pt-8 border-t border-slate-800 print:border-gray-400 grid grid-cols-3 gap-6 text-center text-xs print:grid">
          <div className="space-y-8">
            <div className="border-b border-slate-700 print:border-gray-400 h-10"></div>
            <p className="font-semibold text-slate-300 print:text-black">Executing Technician Signature</p>
          </div>
          <div className="space-y-8">
            <div className="border-b border-slate-700 print:border-gray-400 h-10"></div>
            <p className="font-semibold text-slate-300 print:text-black">Maintenance Lead Inspector</p>
          </div>
          <div className="space-y-8">
            <div className="border-b border-slate-700 print:border-gray-400 h-10"></div>
            <p className="font-semibold text-slate-300 print:text-black">Quality Assurance Approval</p>
          </div>
        </div>

      </div>

    </div>
  );
};
