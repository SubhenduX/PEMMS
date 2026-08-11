import React, { useState } from 'react';
import { 
  BookOpenCheck, Plus, Wrench, CalendarRange, CheckSquare, Square, 
  X, Edit, Trash2, Search, ArrowLeft, Printer, Save, FileText, 
  Clock, User as UserIcon, Building2, CheckCircle2, AlertCircle, FileEdit
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { User, DailyLog } from '../../types';
import { Pagination } from '../common/Pagination';
import { WysiwygEditor } from '../common/WysiwygEditor';

interface DailyLogsViewProps {
  currentUser: User;
  onDataChanged: () => void;
  onViewBreakdownDetail?: (bdId: string) => void;
  onViewPmDetail?: (pmId: string) => void;
}

export const DailyLogsView: React.FC<DailyLogsViewProps> = ({ 
  currentUser, 
  onDataChanged,
  onViewBreakdownDetail,
  onViewPmDetail
}) => {
  const machines = StorageService.getMachines();
  const dailyLogs = StorageService.getDailyLogs();
  const breakdowns = StorageService.getBreakdowns();
  const pmSchedules = StorageService.getPmSchedules();
  const pmExecutions = StorageService.getPmExecutions();
  const settings = StorageService.getPlantSettings();

  // Page View state
  const [viewMode, setViewMode] = useState<'LIST' | 'DETAIL' | 'FORM'>('LIST');
  const [selectedLog, setSelectedLog] = useState<DailyLog | null>(null);

  // Search & Filter State
  const [filterDate, setFilterDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'DRAFT' | 'SUBMITTED'>('ALL');

  // Form State (New or Edit)
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [selectedMachineIds, setSelectedMachineIds] = useState<string[]>(
    machines.length > 0 ? [machines[0].id] : []
  );
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [shift, setShift] = useState('Shift A (06:00-14:00)');
  const [linkedBreakdownId, setLinkedBreakdownId] = useState('');
  const [linkedPmTaskId, setLinkedPmTaskId] = useState('');
  const [operatorName, setOperatorName] = useState(currentUser.name);
  const [remarks, setRemarks] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Sort breakdowns latest to oldest
  const sortedBreakdowns = [...breakdowns].sort((a, b) => {
    const timeA = new Date(a.createdAt || a.downtimeStart || 0).getTime();
    const timeB = new Date(b.createdAt || b.downtimeStart || 0).getTime();
    return timeB - timeA;
  });

  // Combine PM Executions & Schedules sorted latest to oldest
  const sortedPmOptions = [
    ...pmExecutions.map(e => ({
      id: e.id,
      code: e.code,
      title: `${e.code} - ${e.scheduleTitle || e.title || 'Executed PM'} (${e.machineName}) - [EXECUTED ${new Date(e.executedAt).toLocaleDateString()}]`,
      type: 'EXECUTION'
    })),
    ...pmSchedules.map(p => ({
      id: p.id,
      code: p.code,
      title: `${p.code} - ${p.title} (${p.machineName}) - [SCHEDULED]`,
      type: 'SCHEDULE'
    }))
  ];

  // Filter logs
  const filteredDailyLogs = dailyLogs.filter(log => {
    const matchesDate = !filterDate || log.date === filterDate;
    const matchesSearch =
      log.machineName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.machineCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.remarks.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.operatorName.toLowerCase().includes(searchTerm.toLowerCase());
    const isDraft = log.isDraft || log.status === 'DRAFT';
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'DRAFT' && isDraft) ||
      (statusFilter === 'SUBMITTED' && !isDraft);
    return matchesDate && matchesSearch && matchesStatus;
  });

  const paginatedDailyLogs = filteredDailyLogs.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleOpenAddForm = () => {
    setEditingLogId(null);
    setSelectedMachineIds(machines.length > 0 ? [machines[0].id] : []);
    setLogDate(new Date().toISOString().split('T')[0]);
    setShift('Shift A (06:00-14:00)');
    setLinkedBreakdownId('');
    setLinkedPmTaskId('');
    setOperatorName(currentUser.name);
    setRemarks('');
    setViewMode('FORM');
  };

  const handleOpenEditForm = (log: DailyLog) => {
    setEditingLogId(log.id);
    setSelectedMachineIds([log.machineId]);
    setLogDate(log.date);
    setShift(log.shift);
    setLinkedBreakdownId(log.linkedBreakdownId || '');
    setLinkedPmTaskId(log.linkedPmTaskId || '');
    setOperatorName(log.operatorName || currentUser.name);
    setRemarks(log.remarks || '');
    setViewMode('FORM');
  };

  const handleOpenDetail = (log: DailyLog) => {
    setSelectedLog(log);
    setViewMode('DETAIL');
  };

  const handleToggleMachine = (machineId: string) => {
    if (editingLogId) {
      setSelectedMachineIds([machineId]);
    } else {
      if (selectedMachineIds.includes(machineId)) {
        setSelectedMachineIds(selectedMachineIds.filter(id => id !== machineId));
      } else {
        setSelectedMachineIds([...selectedMachineIds, machineId]);
      }
    }
  };

  const handleSelectAllMachines = () => {
    if (selectedMachineIds.length === machines.length) {
      setSelectedMachineIds([]);
    } else {
      setSelectedMachineIds(machines.map(m => m.id));
    }
  };

  const handleSaveLog = (isDraft: boolean) => {
    if (selectedMachineIds.length === 0) {
      alert('Please select at least one piece of equipment.');
      return;
    }
    if (!remarks.trim()) {
      alert('Please enter shift remarks/observations.');
      return;
    }

    const bdObj = breakdowns.find(b => b.id === linkedBreakdownId);
    const pmObj = sortedPmOptions.find(p => p.id === linkedPmTaskId);

    if (editingLogId) {
      // Updating existing log
      const existing = dailyLogs.find(l => l.id === editingLogId);
      const machine = machines.find(m => m.id === selectedMachineIds[0]) || {
        id: existing?.machineId || '',
        code: existing?.machineCode || '',
        name: existing?.machineName || '',
        status: existing?.machineStatus || 'RUNNING',
        runningHmr: existing?.hmrValue || 0,
      };

      const updatedLog: DailyLog = {
        ...(existing || { id: editingLogId, loggedAt: new Date().toISOString() }),
        id: editingLogId,
        machineId: machine.id,
        machineCode: machine.code,
        machineName: machine.name,
        date: logDate,
        shift,
        operatorName,
        linkedBreakdownId: linkedBreakdownId || undefined,
        linkedBreakdownCode: bdObj ? bdObj.code : undefined,
        linkedPmTaskId: linkedPmTaskId || undefined,
        linkedPmTaskCode: pmObj ? pmObj.code : undefined,
        machineStatus: machine.status as any,
        hmrValue: machine.runningHmr,
        remarks: remarks.trim(),
        isDraft,
        status: isDraft ? 'DRAFT' : 'SUBMITTED',
      };

      StorageService.updateDailyLog(updatedLog, currentUser);
    } else {
      // Creating new log (multi-equipment allowed)
      selectedMachineIds.forEach(machineId => {
        const machine = machines.find(m => m.id === machineId);
        if (!machine) return;

        StorageService.addDailyLog(
          {
            machineId: machine.id,
            machineCode: machine.code,
            machineName: machine.name,
            date: logDate,
            shift,
            operatorName,
            linkedBreakdownId: linkedBreakdownId || undefined,
            linkedBreakdownCode: bdObj ? bdObj.code : undefined,
            linkedPmTaskId: linkedPmTaskId || undefined,
            linkedPmTaskCode: pmObj ? pmObj.code : undefined,
            machineStatus: machine.status,
            hmrValue: machine.runningHmr,
            remarks: remarks.trim(),
            isDraft,
            status: isDraft ? 'DRAFT' : 'SUBMITTED',
          },
          currentUser
        );
      });
    }

    onDataChanged();
    setViewMode('LIST');
  };

  const handleDeleteLog = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (confirm('Are you sure you want to delete this shift log entry?')) {
      StorageService.deleteDailyLog(id, currentUser);
      onDataChanged();
      if (viewMode === 'DETAIL') setViewMode('LIST');
    }
  };

  // ── VIEW 1: FULL LOG DETAIL PAGE ─────────────────────────────────────────────
  if (viewMode === 'DETAIL' && selectedLog) {
    const isDraft = selectedLog.isDraft || selectedLog.status === 'DRAFT';
    return (
      <div className="space-y-6 max-w-5xl mx-auto print:max-w-none print:p-0">
        
        {/* Top Action Bar */}
        <div className="flex items-center justify-between print:hidden bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm">
          <button
            onClick={() => setViewMode('LIST')}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shift Logs List</span>
          </button>

          <div className="flex items-center gap-2">
            {isDraft && (
              <button
                onClick={() => {
                  const updated = { ...selectedLog, isDraft: false, status: 'SUBMITTED' as const };
                  StorageService.updateDailyLog(updated, currentUser);
                  setSelectedLog(updated);
                  onDataChanged();
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold inline-flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Submit &amp; Finalize Log</span>
              </button>
            )}

            <button
              onClick={() => handleOpenEditForm(selectedLog)}
              className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold inline-flex items-center gap-2 shadow-lg shadow-sky-600/20 transition-all"
            >
              <Edit className="w-4 h-4" />
              <span>Edit Log Entry</span>
            </button>

            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs font-bold inline-flex items-center gap-2 transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Printable Log Detail Document */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl print:bg-white print:text-black print:border-none print:shadow-none print:p-0">
          
          {/* Header Branding */}
          <div className="border-b border-slate-800 print:border-black pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 text-sky-400 print:text-black font-black text-xl">
                <Building2 className="w-6 h-6 print:hidden" />
                <span>Amrut Distilleries</span>
              </div>
              <p className="text-xs text-slate-400 print:text-gray-700 mt-0.5 font-semibold">
                Shift Activity Log Record &bull; Maintenance Department
              </p>
            </div>

            <div className="text-right w-full sm:w-auto">
              <span className={`inline-block px-3 py-1 rounded text-xs font-black uppercase border ${
                isDraft ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              }`}>
                {isDraft ? 'DRAFT SHIFT LOG' : 'OFFICIAL SUBMITTED LOG'}
              </span>
              <p className="text-[11px] text-slate-400 print:text-gray-600 mt-1">
                Logged: {new Date(selectedLog.loggedAt).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Key Log Metadata Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/60 print:bg-gray-100 p-4 rounded-xl border border-slate-800 print:border-gray-300">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Equipment Code</span>
              <span className="text-xs font-extrabold text-sky-400 font-mono block truncate">{selectedLog.machineCode}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Equipment Name</span>
              <span className="text-xs font-bold text-white block truncate">{selectedLog.machineName}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Log Date &amp; Shift</span>
              <span className="text-xs font-bold text-slate-200 block truncate">{selectedLog.date} &bull; {selectedLog.shift}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Operator / Logger</span>
              <span className="text-xs font-bold text-emerald-400 block truncate">{selectedLog.operatorName}</span>
            </div>
          </div>

          {/* Linked Tickets & HMR */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Wrench className="w-4 h-4 text-rose-400" /><span>Linked Breakdown Ticket</span>
              </h4>
              {selectedLog.linkedBreakdownCode ? (
                <div className="bg-rose-500/10 border border-rose-500/30 p-3 rounded-lg flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-rose-400 text-sm">{selectedLog.linkedBreakdownCode}</span>
                    <p className="text-[11px] text-slate-400 mt-0.5">Linked breakdown activity attended during shift</p>
                  </div>
                  {onViewBreakdownDetail && selectedLog.linkedBreakdownId && (
                    <button
                      onClick={() => onViewBreakdownDetail(selectedLog.linkedBreakdownId!)}
                      className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded text-[11px]"
                    >
                      View Breakdown
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-1">No breakdown ticket linked to this shift log entry.</p>
              )}
            </div>

            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <CalendarRange className="w-4 h-4 text-amber-400" /><span>Linked PM Task</span>
              </h4>
              {selectedLog.linkedPmTaskCode ? (
                <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-lg flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-amber-400 text-sm">{selectedLog.linkedPmTaskCode}</span>
                    <p className="text-[11px] text-slate-400 mt-0.5">Linked preventive maintenance task performed</p>
                  </div>
                  {onViewPmDetail && selectedLog.linkedPmTaskId && (
                    <button
                      onClick={() => onViewPmDetail(selectedLog.linkedPmTaskId!)}
                      className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded text-[11px]"
                    >
                      View PM
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-1">No PM task linked to this shift log entry.</p>
              )}
            </div>
          </div>

          {/* Full Shift Remarks */}
          <div className="bg-slate-950/40 p-5 rounded-xl border border-slate-800/80 space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-sky-400" />
              <span>Shift Remarks, Work Done &amp; Observations</span>
            </h4>
            {selectedLog.remarks && selectedLog.remarks.includes('<') ? (
              <div 
                className="text-xs text-slate-100 leading-relaxed font-sans bg-slate-900/80 p-4 rounded-lg border border-slate-800 prose prose-invert max-w-none prose-xs"
                dangerouslySetInnerHTML={{ __html: selectedLog.remarks }}
              />
            ) : (
              <p className="text-xs text-slate-100 leading-relaxed whitespace-pre-wrap font-sans bg-slate-900/80 p-4 rounded-lg border border-slate-800">
                {selectedLog.remarks}
              </p>
            )}
          </div>

          {/* Sign-off Footer — Single Logger Signature */}
          <div className="pt-8 border-t border-slate-800 print:border-gray-400 max-w-xs mx-auto text-center text-xs">
            <div className="space-y-8">
              <div className="border-b border-slate-700 print:border-gray-400 h-10"></div>
              <p className="font-bold text-slate-300 print:text-black">Logging Operator Signature ({selectedLog.operatorName})</p>
            </div>
          </div>

        </div>
      </div>
    );
  }

  // ── VIEW 2: FULL FORM PAGE (ADD / EDIT SHIFT LOG) ───────────────────────────
  if (viewMode === 'FORM') {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm">
          <button
            onClick={() => setViewMode('LIST')}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Cancel &amp; Back to Logs</span>
          </button>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <FileEdit className="w-4 h-4 text-sky-400" />
            <span>{editingLogId ? 'Edit Shift Log Entry' : 'Create New Shift Log Entry'}</span>
          </h2>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
          <form className="space-y-6">
            
            {/* Equipment Selection */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-semibold text-slate-300">
                  Equipment * ({selectedMachineIds.length} selected)
                </label>
                {!editingLogId && (
                  <button
                    type="button"
                    onClick={handleSelectAllMachines}
                    className="text-[11px] text-sky-400 hover:underline font-medium"
                  >
                    {selectedMachineIds.length === machines.length ? 'Deselect All' : 'Select All Equipment'}
                  </button>
                )}
              </div>

              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 max-h-56 overflow-y-auto space-y-1.5">
                {machines.map((m) => {
                  const isSelected = selectedMachineIds.includes(m.id);
                  return (
                    <div
                      key={`form-mch-${m.id}`}
                      onClick={() => handleToggleMachine(m.id)}
                      className={`flex items-center justify-between p-2.5 rounded-lg cursor-pointer border text-xs transition-all ${
                        isSelected
                          ? 'bg-sky-500/10 border-sky-500/40 text-sky-300 font-semibold'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-sky-400 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-600 shrink-0" />
                        )}
                        <span>{m.name}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-mono">{m.code}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Log Date & Shift */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Log Date *</label>
                <input
                  type="date"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Shift *</label>
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                  required
                >
                  {(settings.shifts || []).map((s, idx) => (
                    <option key={`dl-shift-${idx}`} value={`${s.name} (${s.startTime}-${s.endTime})`}>
                      {s.name} ({s.startTime}-{s.endTime})
                    </option>
                  ))}
                  {(!settings.shifts || settings.shifts.length === 0) && (
                    <>
                      <option value="Shift A (06:00-14:00)">Shift A (06:00-14:00)</option>
                      <option value="Shift B (14:00-22:00)">Shift B (14:00-22:00)</option>
                      <option value="Shift C (22:00-06:00)">Shift C (22:00-06:00)</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            {/* Link Breakdown & Link PM Task */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Link Breakdown Ticket (Optional)</label>
                <select
                  value={linkedBreakdownId}
                  onChange={(e) => setLinkedBreakdownId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                >
                  <option value="">None (No breakdown linked)</option>
                  {sortedBreakdowns.map((b) => (
                    <option key={`form-bd-${b.id}`} value={b.id}>
                      {b.code} - {b.machineName} ({b.failureMode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Link PM Task (Optional)</label>
                <select
                  value={linkedPmTaskId}
                  onChange={(e) => setLinkedPmTaskId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                >
                  <option value="">None (No PM task linked)</option>
                  {sortedPmOptions.map((p) => (
                    <option key={`form-pm-${p.id}`} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Operator Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Operator / Logger Name</label>
              <input
                type="text"
                value={operatorName}
                onChange={(e) => setOperatorName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none font-semibold"
                required
              />
            </div>

            {/* Remarks / Observations (WYSIWYG Editor) */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Shift Remarks / Activity Log *</label>
              <WysiwygEditor
                value={remarks}
                onChange={setRemarks}
                placeholder="Detail equipment condition, checks performed, maintenance handovers, or anomalies noted during shift..."
                minHeight="150px"
              />
            </div>

            {/* Form Actions: Save as Draft vs Submit */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setViewMode('LIST')}
                className="w-full sm:w-auto px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => handleSaveLog(true)}
                className="w-full sm:w-auto px-6 py-2.5 bg-amber-600/30 hover:bg-amber-600/40 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <Save className="w-4 h-4" />
                <span>Save as Draft</span>
              </button>

              <button
                type="button"
                onClick={() => handleSaveLog(false)}
                className="w-full sm:w-auto px-6 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-sky-600/20"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Submit Shift Log</span>
              </button>
            </div>

          </form>
        </div>
      </div>
    );
  }

  // ── VIEW 3: MAIN SHIFT LOGS STREAM (LIST VIEW) ─────────────────────────────
  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <BookOpenCheck className="w-5 h-5 text-sky-400" />
            Daily Shift Activity Logbook
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Log shift work executed, equipment activity, linked breakdown tickets, and PM task observations.
          </p>
        </div>

        <button
          onClick={handleOpenAddForm}
          className="w-full sm:w-auto bg-sky-600 hover:bg-sky-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-sky-600/20 transition-all shrink-0 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Shift Log</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search shift logs by machine, operator, or remarks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3 py-2 rounded-lg"
          >
            <option value="ALL">All Statuses ({dailyLogs.length})</option>
            <option value="DRAFT">Drafts Only</option>
            <option value="SUBMITTED">Submitted Only</option>
          </select>

          {/* Date Filter */}
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3 py-2 rounded-lg"
          />

          {(filterDate || searchTerm || statusFilter !== 'ALL') && (
            <button
              onClick={() => { setFilterDate(''); setSearchTerm(''); setStatusFilter('ALL'); }}
              className="text-xs text-rose-400 hover:underline px-2 font-medium"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Log Feed Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col justify-between overflow-hidden shadow-sm min-h-[400px]">
        <div className="p-5 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-3">
            Shift Log Entries Stream ({filteredDailyLogs.length})
          </h3>

          {filteredDailyLogs.length === 0 ? (
            <div className="text-center text-slate-500 py-16 text-xs space-y-2">
              <BookOpenCheck className="w-10 h-10 text-slate-700 mx-auto" />
              <p className="font-semibold text-slate-400">No shift log entries found.</p>
              <p>Click "+ Add Shift Log" above to log a new entry.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paginatedDailyLogs.map((log, idx) => {
                const isDraft = log.isDraft || log.status === 'DRAFT';
                return (
                  <div
                    key={`dlog-${log.id}-${idx}`}
                    onClick={() => handleOpenDetail(log)}
                    className="bg-slate-800/70 hover:bg-slate-800 border border-slate-700/70 hover:border-sky-500/50 p-4 rounded-xl text-xs space-y-3 shadow-sm cursor-pointer transition-all group"
                  >
                    <div className="flex items-center justify-between border-b border-slate-700/50 pb-2">
                      <div>
                        <span className="font-extrabold text-sky-400 font-mono text-xs">{log.machineCode}</span>
                        <span className="font-bold text-white text-sm ml-2 group-hover:text-sky-300 transition-colors">{log.machineName}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                            isDraft
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                              : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                          }`}
                        >
                          {isDraft ? 'DRAFT' : 'SUBMITTED'}
                        </span>
                        
                        <button
                          onClick={(e) => { e.stopPropagation(); handleOpenEditForm(log); }}
                          className="p-1 bg-slate-900 hover:bg-slate-700 text-sky-400 rounded transition-colors"
                          title="Edit Shift Log"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteLog(log.id, e)}
                          className="p-1 bg-slate-900 hover:bg-slate-700 text-rose-400 rounded transition-colors"
                          title="Delete Shift Log"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Linked Tickets Badges */}
                    <div className="flex flex-wrap gap-2">
                      {log.linkedBreakdownCode && (
                        <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                          <Wrench className="w-3 h-3 text-rose-400" />
                          BD: {log.linkedBreakdownCode}
                        </span>
                      )}

                      {log.linkedPmTaskCode && (
                        <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                          <CalendarRange className="w-3 h-3 text-amber-400" />
                          PM: {log.linkedPmTaskCode}
                        </span>
                      )}
                    </div>

                    {/* Remarks Snippet */}
                    <p className="text-slate-300 text-xs line-clamp-3 leading-relaxed bg-slate-950/40 p-2.5 rounded-lg border border-slate-900/60">
                      {log.remarks}
                    </p>

                    {/* Footer */}
                    <div className="text-[10px] text-slate-400 flex items-center justify-between border-t border-slate-700/50 pt-2">
                      <span>Log Date: <strong className="text-slate-200">{log.date} ({log.shift.split(' ')[0]})</strong></span>
                      <span>Operator: <strong className="text-slate-200">{log.operatorName}</strong></span>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

        {filteredDailyLogs.length > 0 && (
          <Pagination
            totalItems={filteredDailyLogs.length}
            currentPage={currentPage}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
          />
        )}
      </div>

    </div>
  );
};
