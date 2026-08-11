import React, { useState } from 'react';
import { Clock, Plus, CheckCircle2, TrendingUp, AlertCircle, Edit, Trash2, X } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { User, HmrLog } from '../../types';
import { Pagination } from '../common/Pagination';

interface DailyHmrViewProps {
  currentUser: User;
  onDataChanged: () => void;
}

export const DailyHmrView: React.FC<DailyHmrViewProps> = ({ currentUser, onDataChanged }) => {
  const machines = StorageService.getMachines();
  const hmrLogs = StorageService.getHmrLogs();

  const settings = StorageService.getPlantSettings();
  const configuredShifts = settings.shifts || [
    { name: 'Shift A', startTime: '06:00', endTime: '14:00' },
    { name: 'Shift B', startTime: '14:00', endTime: '22:00' },
    { name: 'Shift C', startTime: '22:00', endTime: '06:00' }
  ];

  const [selectedMachineId, setSelectedMachineId] = useState(machines[0]?.id || '');
  const [newHmr, setNewHmr] = useState<number>(machines[0]?.runningHmr || 0);
  const [shift, setShift] = useState(`${configuredShifts[0]?.name || 'Shift A'} (${configuredShifts[0]?.startTime || '06:00'}-${configuredShifts[0]?.endTime || '14:00'})`);
  const [loggedBy, setLoggedBy] = useState(currentUser.name);
  const [notes, setNotes] = useState('');

  // Edit Modal State
  const [editingLog, setEditingLog] = useState<HmrLog | null>(null);
  const [editHmr, setEditHmr] = useState<number>(0);
  const [editShift, setEditShift] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const paginatedLogs = hmrLogs.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const currentMachine = machines.find(m => m.id === selectedMachineId);

  const handleMachineSelect = (mId: string) => {
    setSelectedMachineId(mId);
    const m = machines.find(x => x.id === mId);
    if (m) setNewHmr(m.runningHmr);
  };

  const handleLogHmr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentMachine) return;

    if (newHmr < currentMachine.runningHmr) {
      alert(`New HMR (${newHmr}) cannot be lower than previous reading (${currentMachine.runningHmr}).`);
      return;
    }

    const loggingUser = { ...currentUser, name: loggedBy.trim() || currentUser.name };
    StorageService.logHmr(selectedMachineId, Number(newHmr), loggingUser, shift, notes);
    setNotes('');
    onDataChanged();
  };

  const handleOpenEdit = (log: HmrLog) => {
    setEditingLog(log);
    setEditHmr(log.currentHmr);
    setEditShift(log.shift);
    setEditNotes(log.notes || '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLog) return;

    const updated: HmrLog = {
      ...editingLog,
      currentHmr: Number(editHmr),
      shift: editShift,
      notes: editNotes.trim()
    };

    StorageService.updateHmrLog(updated, currentUser);
    setEditingLog(null);
    onDataChanged();
  };

  const handleDeleteLog = (id: string) => {
    if (confirm('Are you sure you want to delete this HMR log record?')) {
      StorageService.deleteHmrLog(id, currentUser);
      onDataChanged();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-sky-400" />
            Daily Hour Meter Reading (HMR) Logger
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Log shift operating hours for machine runtime calculations, PM triggers, and MTBF tracking.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Form: Log New Reading */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Log HMR Update</h3>

          <form onSubmit={handleLogHmr} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Select Equipment *</label>
              <select
                value={selectedMachineId}
                onChange={(e) => handleMachineSelect(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
              >
                {machines.map((m, idx) => (
                  <option key={`hmr-mch-${m.id}-${idx}`} value={m.id}>
                    {m.code} - {m.name} ({(m.runningHmr ?? 0).toFixed(1)} hrs)
                  </option>
                ))}
              </select>
            </div>

            {currentMachine && (
              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Current HMR:</span>
                  <strong className="text-sky-400 font-extrabold">{(currentMachine.runningHmr ?? 0).toFixed(1)} hrs</strong>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Last Updated:</span>
                  <span>{currentMachine.lastHmrUpdate}</span>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">New HMR Reading *</label>
              <input
                type="number"
                step="0.1"
                value={newHmr}
                onChange={(e) => setNewHmr(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500 font-bold"
                required
              />
              {currentMachine && (
                <p className="text-[11px] text-emerald-400 mt-1">
                  Operating Hours Added: +{Math.max(0, newHmr - currentMachine.runningHmr).toFixed(1)} hrs
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Logged By (User Name) *</label>
              <input
                type="text"
                value={loggedBy}
                onChange={(e) => setLoggedBy(e.target.value)}
                placeholder="Operator / Engineer Name"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500 font-semibold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Shift</label>
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200"
              >
                {configuredShifts.map((s, idx) => (
                  <option key={`hmr-shift-${idx}`} value={`${s.name} (${s.startTime}-${s.endTime})`}>
                    {s.name} ({s.startTime}-{s.endTime})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Remarks / Shift Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="Optional notes regarding shift production load..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-sky-600 hover:bg-sky-500 text-white font-semibold py-2.5 rounded-lg text-xs shadow-sm transition-colors"
            >
              Confirm HMR Entry
            </button>
          </form>
        </div>

        {/* Right 2/3: HMR Audit Trail */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl shadow-sm flex flex-col justify-between overflow-hidden">
          <div className="p-5 space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Historical HMR Audit Log ({hmrLogs.length})</h3>

            {hmrLogs.length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-xs">
                <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p>No HMR logs recorded yet. Use the form to submit shift readings.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {paginatedLogs.map((log, idx) => (
                  <div key={`hmr-log-${log.id}-${idx}`} className="bg-slate-800/60 border border-slate-700/60 p-3.5 rounded-xl text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sky-400">{log.machineCode}</span>
                        <span className="font-semibold text-white">{log.machineName}</span>
                      </div>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        Shift: {log.shift} &bull; Logged by: <strong className="text-slate-300">{log.loggedBy}</strong>
                      </p>
                      {log.notes && <p className="text-slate-400 italic text-[11px] mt-1">"{log.notes}"</p>}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-slate-200">{(log.currentHmr ?? 0).toFixed(1)} hrs</p>
                        <p className="text-[10px] font-bold text-emerald-400">+{(log.operatingHours ?? 0).toFixed(1)} hrs run</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{new Date(log.loggedAt).toLocaleString()}</p>
                      </div>

                      <div className="flex flex-col gap-1">
                        <button
                          onClick={() => handleOpenEdit(log)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded transition-colors"
                          title="Edit HMR Entry"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteLog(log.id)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-rose-400 rounded transition-colors"
                          title="Delete HMR Entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {hmrLogs.length > 0 && (
            <Pagination
              totalItems={hmrLogs.length}
              currentPage={currentPage}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
            />
          )}
        </div>

      </div>

      {/* Edit HMR Log Modal */}
      {editingLog && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Edit HMR Entry - {editingLog.machineCode}</h3>
              <button onClick={() => setEditingLog(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Updated HMR Reading *</label>
                <input
                  type="number"
                  step="0.1"
                  value={editHmr}
                  onChange={(e) => setEditHmr(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Shift</label>
                <select
                  value={editShift}
                  onChange={(e) => setEditShift(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200"
                >
                  <option value="Shift A (06:00-14:00)">Shift A (06:00-14:00)</option>
                  <option value="Shift B (14:00-22:00)">Shift B (14:00-22:00)</option>
                  <option value="Shift C (22:00-06:00)">Shift C (22:00-06:00)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Remarks / Shift Notes</label>
                <textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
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
