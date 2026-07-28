import React, { useState } from 'react';
import { BookOpenCheck, Plus, Wrench, CalendarRange, CheckSquare, Square, X, Edit, Trash2, Filter, Search } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { User, DailyLog } from '../../types';
import { Pagination } from '../common/Pagination';

interface DailyLogsViewProps {
  currentUser: User;
  onDataChanged: () => void;
}

export const DailyLogsView: React.FC<DailyLogsViewProps> = ({ currentUser, onDataChanged }) => {
  const machines = StorageService.getMachines();
  const dailyLogs = StorageService.getDailyLogs();
  const breakdowns = StorageService.getBreakdowns();
  const pmSchedules = StorageService.getPmSchedules();
  const pmExecutions = StorageService.getPmExecutions();

  // Date Filter State
  const [filterDate, setFilterDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Edit Modal State
  const [editingLog, setEditingLog] = useState<DailyLog | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editShift, setEditShift] = useState('');
  const [editRemarks, setEditRemarks] = useState('');
  const [editLinkedBd, setEditLinkedBd] = useState('');
  const [editLinkedPm, setEditLinkedPm] = useState('');

  // Multi-select equipment state
  const [selectedMachineIds, setSelectedMachineIds] = useState<string[]>(
    machines.length > 0 ? [machines[0].id] : []
  );
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [shift, setShift] = useState('Shift A (06:00-14:00)');
  const [linkedBreakdownId, setLinkedBreakdownId] = useState('');
  const [linkedPmTaskId, setLinkedPmTaskId] = useState('');
  const [operatorName] = useState(currentUser.name);
  const [remarks, setRemarks] = useState('');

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

  // Filter logs by date & search term
  const filteredDailyLogs = dailyLogs.filter(log => {
    const matchesDate = !filterDate || log.date === filterDate;
    const matchesSearch =
      log.machineName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.machineCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.remarks.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.operatorName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDate && matchesSearch;
  });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const paginatedDailyLogs = filteredDailyLogs.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const selectedBreakdown = breakdowns.find(b => b.id === linkedBreakdownId);
  const selectedPmOption = sortedPmOptions.find(p => p.id === linkedPmTaskId);

  const handleToggleMachine = (machineId: string) => {
    if (selectedMachineIds.includes(machineId)) {
      setSelectedMachineIds(selectedMachineIds.filter(id => id !== machineId));
    } else {
      setSelectedMachineIds([...selectedMachineIds, machineId]);
    }
  };

  const handleSelectAllMachines = () => {
    if (selectedMachineIds.length === machines.length) {
      setSelectedMachineIds([]);
    } else {
      setSelectedMachineIds(machines.map(m => m.id));
    }
  };

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMachineIds.length === 0) {
      alert('Please select at least one piece of equipment.');
      return;
    }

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
          linkedBreakdownCode: selectedBreakdown ? selectedBreakdown.code : undefined,
          linkedPmTaskId: linkedPmTaskId || undefined,
          linkedPmTaskCode: selectedPmOption ? selectedPmOption.code : undefined,
          machineStatus: machine.status,
          hmrValue: machine.runningHmr,
          remarks: remarks || 'Performed shift routine check and maintenance log.'
        },
        currentUser
      );
    });

    setRemarks('');
    setLinkedBreakdownId('');
    setLinkedPmTaskId('');
    onDataChanged();
  };

  const handleOpenEdit = (log: DailyLog) => {
    setEditingLog(log);
    setEditDate(log.date);
    setEditShift(log.shift);
    setEditRemarks(log.remarks);
    setEditLinkedBd(log.linkedBreakdownId || '');
    setEditLinkedPm(log.linkedPmTaskId || '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLog) return;

    const bdObj = breakdowns.find(b => b.id === editLinkedBd);
    const pmObj = sortedPmOptions.find(p => p.id === editLinkedPm);

    const updated: DailyLog = {
      ...editingLog,
      date: editDate,
      shift: editShift,
      remarks: editRemarks.trim(),
      linkedBreakdownId: editLinkedBd || undefined,
      linkedBreakdownCode: bdObj ? bdObj.code : undefined,
      linkedPmTaskId: editLinkedPm || undefined,
      linkedPmTaskCode: pmObj ? pmObj.code : undefined
    };

    StorageService.updateDailyLog(updated, currentUser);
    setEditingLog(null);
    onDataChanged();
  };

  const handleDeleteLog = (id: string) => {
    if (confirm('Are you sure you want to delete this shift log entry?')) {
      StorageService.deleteDailyLog(id, currentUser);
      onDataChanged();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <BookOpenCheck className="w-5 h-5 text-sky-400" />
            Daily Shift Activity Logbook
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Log shift work executed, equipment activity, linked breakdown tickets, and PM task observations.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Form Column */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Log Daily Shift Activity</h3>

          <form onSubmit={handleSaveLog} className="space-y-4">
            
            {/* Equipment * (Multi-Select) */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-semibold text-slate-400">
                  Equipment * ({selectedMachineIds.length} selected)
                </label>
                <button
                  type="button"
                  onClick={handleSelectAllMachines}
                  className="text-[11px] text-sky-400 hover:underline font-medium"
                >
                  {selectedMachineIds.length === machines.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 max-h-48 overflow-y-auto space-y-1.5">
                {machines.map((m, idx) => {
                  const isSelected = selectedMachineIds.includes(m.id);
                  return (
                    <div
                      key={`dlog-mch-${m.id}-${idx}`}
                      onClick={() => handleToggleMachine(m.id)}
                      className={`flex items-center justify-between p-2 rounded cursor-pointer border text-xs transition-all ${
                        isSelected
                          ? 'bg-sky-500/10 border-sky-500/40 text-sky-300 font-semibold'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-sky-400 flex-shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-600 flex-shrink-0" />
                        )}
                        <span>{m.name}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">{m.code}</span>
                    </div>
                  );
                })}
              </div>

              {/* Selected Equipment Badges Preview */}
              {selectedMachineIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedMachineIds.map((id, idx) => {
                    const m = machines.find(mac => mac.id === id);
                    if (!m) return null;
                    return (
                      <span
                        key={`sel-${id}-${idx}`}
                        className="bg-sky-500/20 text-sky-300 border border-sky-500/30 text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1"
                      >
                        <span>{m.code}</span>
                        <button
                          type="button"
                          onClick={() => handleToggleMachine(id)}
                          className="hover:text-rose-400"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Log Date * and Shift * */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Log Date *</label>
                <input
                  type="date"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Shift *</label>
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                  required
                >
                  <option value="Shift A (06:00-14:00)">Shift A (06:00-14:00)</option>
                  <option value="Shift B (14:00-22:00)">Shift B (14:00-22:00)</option>
                  <option value="Shift C (22:00-06:00)">Shift C (22:00-06:00)</option>
                </select>
              </div>
            </div>

            {/* Link Breakdown Ticket (Optional) - latest to oldest */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Link Breakdown Ticket (Optional)</label>
              <select
                value={linkedBreakdownId}
                onChange={(e) => setLinkedBreakdownId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
              >
                <option value="">None (No linked breakdown)</option>
                {sortedBreakdowns.map((b, idx) => (
                  <option key={`bd-${b.id}-${idx}`} value={b.id}>
                    {b.code} - {b.machineName} ({b.failureMode})
                  </option>
                ))}
              </select>
            </div>

            {/* Link PM Task (Optional) - latest to oldest (Executions & Schedules) */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Link PM Task (Optional)</label>
              <select
                value={linkedPmTaskId}
                onChange={(e) => setLinkedPmTaskId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
              >
                <option value="">None (No linked PM task)</option>
                {sortedPmOptions.map((p, idx) => (
                  <option key={`pm-opt-${p.id}-${idx}`} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Shift Remarks / Observations * */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Shift Remarks / Observations *</label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                rows={4}
                placeholder="Describe what you did during this shift, breakdown tickets attended, observations, and maintenance handovers..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-sky-600 hover:bg-sky-500 text-white font-semibold py-2.5 rounded-lg text-xs shadow-sm transition-all"
            >
              Submit Shift Log Entry
            </button>
          </form>
        </div>

        {/* Right 2/3 Log Feed */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl flex flex-col justify-between overflow-hidden shadow-sm">
          <div className="p-5 space-y-4">
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">
                Submitted Shift Logs Stream ({filteredDailyLogs.length})
              </h3>

              {/* Date Filter & Search */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="bg-slate-800 border border-slate-700 text-slate-200 text-xs px-2.5 py-1.5 rounded-lg"
                />
                {filterDate && (
                  <button
                    onClick={() => setFilterDate('')}
                    className="text-[11px] text-rose-400 hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {filteredDailyLogs.length === 0 ? (
                <div className="text-center text-slate-500 py-10 text-xs">
                  No shift log entries matching the criteria.
                </div>
              ) : (
                paginatedDailyLogs.map((log, idx) => (
                  <div key={`dlog-${log.id}-${idx}`} className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-xl text-xs space-y-3 shadow-sm">
                    
                    <div className="flex items-center justify-between border-b border-slate-700/50 pb-2">
                      <div>
                        <span className="font-bold text-white text-sm">{log.machineName}</span>
                        <span className="font-extrabold text-sky-400 text-xs ml-2">({log.machineCode})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="bg-slate-900 border border-slate-700 px-2.5 py-0.5 rounded text-[11px] font-semibold text-slate-300">
                          {log.date} &bull; {log.shift}
                        </span>
                        <button
                          onClick={() => handleOpenEdit(log)}
                          className="p-1 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded"
                          title="Edit Shift Log"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteLog(log.id)}
                          className="p-1 bg-slate-800 hover:bg-slate-700 text-rose-400 rounded"
                          title="Delete Shift Log"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Linked Ticket Badges */}
                    <div className="flex flex-wrap gap-2">
                      {log.linkedBreakdownCode ? (
                        <span className="bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2.5 py-1 rounded-md font-bold text-[11px] flex items-center gap-1">
                          <Wrench className="w-3.5 h-3.5 text-rose-400" />
                          Linked Breakdown: {log.linkedBreakdownCode}
                        </span>
                      ) : (
                        <span className="bg-slate-900 text-slate-500 px-2 py-0.5 rounded text-[10px]">
                          No Breakdown Linked
                        </span>
                      )}

                      {log.linkedPmTaskCode ? (
                        <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded-md font-bold text-[11px] flex items-center gap-1">
                          <CalendarRange className="w-3.5 h-3.5 text-amber-400" />
                          Linked PM Task: {log.linkedPmTaskCode}
                        </span>
                      ) : (
                        <span className="bg-slate-900 text-slate-500 px-2 py-0.5 rounded text-[10px]">
                          No PM Task Linked
                        </span>
                      )}
                    </div>

                    {/* Remarks & Observations */}
                    <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-lg text-slate-200">
                      <p className="text-[11px] font-bold text-slate-400 mb-1">Shift Remarks / Observations:</p>
                      <p className="text-xs leading-relaxed text-slate-100">{log.remarks}</p>
                    </div>

                    <div className="text-[10px] text-slate-500 flex justify-between border-t border-slate-700/50 pt-2">
                      <span>Logged By: <strong className="text-slate-300">{log.operatorName}</strong></span>
                      <span>{new Date(log.loggedAt).toLocaleString()}</span>
                    </div>

                  </div>
                ))
              )}
            </div>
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

      {/* Edit Shift Log Modal */}
      {editingLog && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Edit Shift Log - {editingLog.machineName}</h3>
              <button onClick={() => setEditingLog(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Date *</label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Shift *</label>
                  <select
                    value={editShift}
                    onChange={(e) => setEditShift(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                  >
                    <option value="Shift A (06:00-14:00)">Shift A (06:00-14:00)</option>
                    <option value="Shift B (14:00-22:00)">Shift B (14:00-22:00)</option>
                    <option value="Shift C (22:00-06:00)">Shift C (22:00-06:00)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Link Breakdown Ticket</label>
                <select
                  value={editLinkedBd}
                  onChange={(e) => setEditLinkedBd(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                >
                  <option value="">None</option>
                  {sortedBreakdowns.map((b, idx) => (
                    <option key={`edit-bd-${b.id}-${idx}`} value={b.id}>
                      {b.code} - {b.machineName} ({b.failureMode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Link PM Task</label>
                <select
                  value={editLinkedPm}
                  onChange={(e) => setEditLinkedPm(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                >
                  <option value="">None</option>
                  {sortedPmOptions.map((p, idx) => (
                    <option key={`edit-pm-${p.id}-${idx}`} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Remarks *</label>
                <textarea
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingLog(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold rounded-lg text-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
