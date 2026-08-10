import React, { useState } from 'react';
import {
  ArrowLeft, Printer, CalendarRange, Clock, CheckSquare,
  AlertTriangle, User, DollarSign, Image as ImageIcon,
  Building2, CheckCircle2, Edit, Save, X, Download, Plus, Trash2
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { User as UserType, PmExecution, PmExecutionPhoto } from '../../types';
import { ImagePreviewModal } from '../common/ImagePreviewModal';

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
  onViewBreakdownDetail,
}) => {
  const pmExecutions = StorageService.getPmExecutions();
  const pmSchedules = StorageService.getPmSchedules();
  const settings = StorageService.getPlantSettings();
  const systemUsers = StorageService.getUsers();

  const execution = pmExecutions.find(
    e => e.id === pmId || e.code === pmId || e.scheduleId === pmId
  );
  const schedule = pmSchedules.find(
    s => s.id === pmId || s.code === pmId || (execution && s.id === execution.scheduleId)
  );

  // Lightbox Photo Modal state
  const [previewPhotoIndex, setPreviewPhotoIndex] = useState<number | null>(null);

  // ── Edit mode state ─────────────────────────────────────────────────────────
  const [isEditing, setIsEditing] = useState(false);
  const [editStatus, setEditStatus] = useState('');
  const [editAssignedTo, setEditAssignedTo] = useState<string[]>([]);
  const [editStartedAt, setEditStartedAt] = useState('');
  const [editCompletedAt, setEditCompletedAt] = useState('');
  const [editDurationHours, setEditDurationHours] = useState(1.5);
  const [editRemarks, setEditRemarks] = useState('');
  const [editTechnicianRemarks, setEditTechnicianRemarks] = useState('');
  const [editChecklistResults, setEditChecklistResults] = useState<Record<string, { status: 'PASS' | 'FAIL' | 'NA'; remarks?: string }>>({});
  const [editPhotos, setEditPhotos] = useState<PmExecutionPhoto[]>([]);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoTag, setNewPhotoTag] = useState('PM_INSPECTION');

  const handleStartEdit = () => {
    if (!execution && !schedule) return;
    setEditStatus(execution ? (execution.isDraft ? 'DRAFT' : execution.status || 'COMPLETED') : schedule?.status || 'SCHEDULED');
    const techStr = execution?.technicianName || schedule?.assignedEngineer || '';
    setEditAssignedTo(techStr ? techStr.split(', ').filter(Boolean) : []);
    setEditStartedAt(execution?.startedAt ? new Date(execution.startedAt).toISOString().slice(0, 16) : '');
    setEditCompletedAt(execution?.completedAt ? new Date(execution.completedAt).toISOString().slice(0, 16) : '');
    setEditDurationHours(execution?.durationHours ?? 1.5);
    setEditRemarks(execution?.remarks || '');
    setEditTechnicianRemarks(execution?.technicianRemarks || '');
    setEditChecklistResults(execution?.checklistResults || {});
    setEditPhotos(execution?.photos || []);
    setIsEditing(true);
  };

  const handleCancelEdit = () => setIsEditing(false);

  const handleAddPhoto = () => {
    if (!newPhotoUrl.trim()) return;
    const p: PmExecutionPhoto = {
      id: 'photo_' + Date.now(),
      url: newPhotoUrl.trim(),
      fileName: `pm_execution_${Date.now()}.jpg`,
      tag: newPhotoTag,
      uploadedAt: new Date().toISOString(),
    };
    setEditPhotos([...editPhotos, p]);
    setNewPhotoUrl('');
  };

  const handleRemovePhoto = (id: string) => {
    setEditPhotos(editPhotos.filter(p => p.id !== id));
  };

  const handleSave = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!execution) return;
    const assignedStr = editAssignedTo.join(', ') || currentUser.name;
    const updated: PmExecution = {
      ...execution,
      status: editStatus as any,
      technicianName: assignedStr,
      assignedTo: assignedStr,
      startedAt: editStartedAt ? new Date(editStartedAt).toISOString() : execution.startedAt,
      completedAt: editCompletedAt ? new Date(editCompletedAt).toISOString() : execution.completedAt,
      durationHours: Number(editDurationHours),
      remarks: editRemarks,
      technicianRemarks: editTechnicianRemarks,
      checklistResults: editChecklistResults,
      photos: editPhotos,
    };
    StorageService.savePmExecution(updated, currentUser);
    setIsEditing(false);
    onDataChanged();
  };

  const toggleAssignedUser = (name: string) => {
    setEditAssignedTo(prev =>
      prev.includes(name) ? prev.filter(u => u !== name) : [...prev, name]
    );
  };

  const toggleChecklistItem = (itemId: string, currentStatus: 'PASS' | 'FAIL' | 'NA') => {
    const next: 'PASS' | 'FAIL' | 'NA' = currentStatus === 'PASS' ? 'FAIL' : currentStatus === 'FAIL' ? 'NA' : 'PASS';
    setEditChecklistResults(prev => ({ ...prev, [itemId]: { ...prev[itemId], status: next } }));
  };

  // ── Not found ───────────────────────────────────────────────────────────────
  if (!execution && !schedule) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" />
        <h3 className="text-lg font-bold text-white">PM Record Not Found</h3>
        <p className="text-sm text-slate-400">
          The requested PM task <span className="font-mono text-sky-400">{pmId}</span> could not be located.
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

  const handlePrint = () => window.print();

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
  const checklistResults = isEditing ? editChecklistResults : (execution?.checklistResults || {});

  const pmStatuses = ['SCHEDULED', 'DUE', 'OVERDUE', 'IN_PROGRESS', 'COMPLETED', 'CLOSED', 'DRAFT'];

  return (
    <div className="space-y-6 max-w-5xl mx-auto print:max-w-none print:p-0">

      {/* ── Top Action Bar ───────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between print:hidden bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm">
        <button
          onClick={onBack}
          className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to List</span>
        </button>

        <div className="flex items-center gap-2">
          {!isEditing ? (
            <>
              {execution && (
                <button
                  onClick={handleStartEdit}
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold inline-flex items-center gap-2 shadow-lg shadow-sky-600/20 transition-all"
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit PM Record</span>
                </button>
              )}
              <button
                onClick={handlePrint}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs font-bold inline-flex items-center gap-2 transition-all"
              >
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-3.5 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-all"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button
                form="pm-edit-form"
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold inline-flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Inline Edit Form ─────────────────────────────────────────────────── */}
      {isEditing && (
        <div className="bg-slate-900 border border-sky-700/50 rounded-xl p-6 shadow-xl print:hidden">
          <div className="flex items-center gap-2 mb-5">
            <Edit className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-bold text-white">Editing PM Record — {code}</h3>
          </div>

          <form id="pm-edit-form" onSubmit={handleSave} className="space-y-5">

            {/* Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Status</label>
                <select
                  value={editStatus}
                  onChange={e => setEditStatus(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-emerald-400 font-bold focus:border-sky-500 outline-none"
                >
                  {pmStatuses.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Duration (Hours)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={editDurationHours}
                  onChange={e => setEditDurationHours(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:border-sky-500 outline-none"
                />
              </div>
            </div>

            {/* Assigned To */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                Assigned Technician(s) ({editAssignedTo.length} selected)
              </label>
              <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-3">
                <div className="flex flex-wrap gap-1.5">
                  {systemUsers.map(u => {
                    const sel = editAssignedTo.includes(u.name);
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => toggleAssignedUser(u.name)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1.5 transition-all ${
                          sel
                            ? 'bg-amber-600 text-white border border-amber-400 shadow-sm'
                            : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-700'
                        }`}
                      >
                        <span>{u.name}</span>
                        <span className="text-[9px] opacity-70">({u.role.replace('_', ' ')})</span>
                        {sel && <CheckCircle2 className="w-3 h-3 text-emerald-300" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Timestamps */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">PM Started At</label>
                <input
                  type="datetime-local"
                  value={editStartedAt}
                  onChange={e => setEditStartedAt(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:border-sky-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">PM Completed At</label>
                <input
                  type="datetime-local"
                  value={editCompletedAt}
                  onChange={e => setEditCompletedAt(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:border-sky-500 outline-none"
                />
              </div>
            </div>

            {/* Checklist quick toggle */}
            {checklistItems.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Checklist Results (click to cycle: PASS → FAIL → N/A)</label>
                <div className="bg-slate-800/60 border border-slate-700 rounded-lg divide-y divide-slate-700/60 overflow-hidden">
                  {checklistItems.map((item, idx) => {
                    const res = editChecklistResults[item.id] || { status: 'PASS' };
                    return (
                      <div key={item.id || idx} className="flex items-center justify-between px-3 py-2">
                        <span className="text-xs text-slate-300">{item.task}</span>
                        <button
                          type="button"
                          onClick={() => toggleChecklistItem(item.id || String(idx), res.status as any)}
                          className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold transition-all ${
                            res.status === 'PASS' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' :
                            res.status === 'FAIL' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' :
                            'bg-slate-700 text-slate-400 border border-slate-600'
                          }`}
                        >
                          {res.status}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Photos Upload & Management */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Attach PM Execution Photos</label>
              <div className="flex flex-col sm:flex-row gap-2 mb-3">
                <input
                  type="url"
                  placeholder="Paste photo image URL (e.g. https://...)"
                  value={newPhotoUrl}
                  onChange={e => setNewPhotoUrl(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:border-sky-500 outline-none"
                />
                <select
                  value={newPhotoTag}
                  onChange={e => setNewPhotoTag(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:border-sky-500 outline-none"
                >
                  <option value="PM_INSPECTION">PM Inspection</option>
                  <option value="LUBRICATION">Lubrication / Fluid</option>
                  <option value="COMPONENT_REPLACEMENT">Component Replacement</option>
                  <option value="CALIBRATION">Calibration &amp; Testing</option>
                </select>
                <button
                  type="button"
                  onClick={handleAddPhoto}
                  className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Photo</span>
                </button>
              </div>

              {editPhotos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-800/60 border border-slate-700/60 p-3 rounded-xl">
                  {editPhotos.map(photo => (
                    <div key={photo.id} className="relative group bg-slate-950 p-2 rounded-lg border border-slate-800 space-y-1">
                      <img src={photo.url} alt={photo.fileName} className="w-full h-24 object-cover rounded" />
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold text-amber-400 truncate">{photo.tag}</span>
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(photo.id)}
                          className="text-rose-400 hover:text-rose-300 p-0.5"
                          title="Remove Photo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </form>
        </div>
      )}

      {/* ── Printable Document Body ──────────────────────────────────────────── */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl print:bg-white print:text-black print:border-none print:shadow-none print:p-0 print:space-y-4">

        {/* Plant Branding */}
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
          <div className="text-right w-full sm:w-auto">
            <span className="text-2xl font-black font-mono text-amber-400 print:text-amber-800 block">{code}</span>
            <p className="text-[11px] text-slate-400 print:text-gray-600">Executed: {executedDate}</p>
          </div>
        </div>

        {/* Status Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/60 print:bg-gray-100 p-4 rounded-xl border border-slate-800 print:border-gray-300">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Task Status</span>
            <span className="inline-block px-2.5 py-0.5 rounded text-xs font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              {status}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">PM Frequency</span>
            <span className="inline-block px-2.5 py-0.5 rounded text-xs uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
              {frequency}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Equipment</span>
            <span className="text-xs font-extrabold text-sky-400 block truncate">{machineCode} - {machineName}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">PM Task</span>
            <span className="text-xs font-bold text-slate-200 block truncate">{title}</span>
          </div>
        </div>

        {/* Equipment & Team */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <CalendarRange className="w-4 h-4 text-sky-400" /><span>Machine &amp; Operating HMR</span>
            </h4>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between border-b border-slate-800/50 py-1">
                <span className="text-slate-400">Equipment Code:</span>
                <span className="font-extrabold text-sky-400 font-mono">{machineCode}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/50 py-1">
                <span className="text-slate-400">Equipment Name:</span>
                <span className="font-bold text-white">{machineName}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Executed HMR Reading:</span>
                <span className="font-extrabold text-emerald-400">
                  {execution ? `${execution.executedHmr} Hours` : 'N/A'}
                </span>
              </div>
            </div>
          </div>
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-amber-400" /><span>Maintenance Team &amp; Schedule</span>
            </h4>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between border-b border-slate-800/50 py-1">
                <span className="text-slate-400">Assigned Technician:</span>
                <span className="font-bold text-amber-400">{technician || 'Unassigned'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/50 py-1">
                <span className="text-slate-400">Duration:</span>
                <span className="font-semibold text-slate-200">
                  {execution ? `${execution.durationHours || 1.0} Hours` : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Next Due Date:</span>
                <span className="font-bold text-sky-400">
                  {execution?.nextDueUpdatedDate || schedule?.nextDueAt || 'Scheduled'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* PM Checklist */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-emerald-400" />
            <span>Inspection &amp; PM Checklist ({checklistItems.length} items)</span>
          </h4>
          {checklistItems.length === 0 ? (
            <div className="bg-slate-950/30 border border-slate-800 rounded-xl p-4 text-center text-slate-500 text-xs italic">
              No checklist items recorded for this PM schedule.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-3">#</th>
                    <th className="p-3">Inspection Task</th>
                    <th className="p-3">Task Type</th>
                    <th className="p-3">Expected Standard</th>
                    <th className="p-3 text-center">Result</th>
                    <th className="p-3">Remarks / Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {checklistItems.map((item, idx) => {
                    const result = checklistResults[item.id] || { status: 'PASS' };
                    return (
                      <tr key={item.id || idx} className="hover:bg-slate-800/40">
                        <td className="p-3 font-mono font-bold text-slate-500">{idx + 1}</td>
                        <td className="p-3 font-semibold text-slate-200">{item.task}</td>
                        <td className="p-3 font-mono text-[11px] text-amber-400">{item.type}</td>
                        <td className="p-3 text-slate-400">{item.expectedStandard || 'Visual Check'}</td>
                        <td className="p-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold ${
                            result.status === 'PASS' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' :
                            result.status === 'FAIL' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' :
                            'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}>
                            {result.status || 'PASS'}
                          </span>
                        </td>
                        <td className="p-3 text-slate-300">{result.remarks || 'OK'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Spare Parts */}
        {partsUsed.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-amber-400" />
                <span>Spare Parts Replaced / Used ({partsUsed.length})</span>
              </h4>
              <span className="text-xs font-bold text-emerald-400">
                Total: &#8377;{(totalPartsCost ?? 0).toFixed(2)}
              </span>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-3">Part #</th>
                    <th className="p-3">Part Name</th>
                    <th className="p-3">Qty</th>
                    <th className="p-3">Unit Cost</th>
                    <th className="p-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {partsUsed.map((p, idx) => (
                    <tr key={`p-${idx}`} className="hover:bg-slate-800/40">
                      <td className="p-3 font-mono font-bold text-amber-400">{p.partNumber}</td>
                      <td className="p-3 font-semibold text-slate-200">{p.partName}</td>
                      <td className="p-3 font-bold text-sky-400">{p.quantity}</td>
                      <td className="p-3 text-slate-300">&#8377;{(p.unitCost ?? 0).toFixed(2)}</td>
                      <td className="p-3 text-right font-extrabold text-emerald-400">
                        &#8377;{(p.quantity * p.unitCost).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Technician Remarks */}
        {(execution?.remarks || execution?.technicianRemarks) && (
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Technician Remarks &amp; Recommendations
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
              {execution?.remarks || execution?.technicianRemarks}
            </p>
          </div>
        )}

        {/* Clickable PM Execution Photos */}
        {execution?.photos && execution.photos.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-sky-400" />
                <span>PM Execution Photos ({execution.photos.length})</span>
              </h4>
              <span className="text-[11px] text-sky-400 font-semibold">Click photo to view full screen &amp; download</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {execution.photos.map((photo, idx) => (
                <div
                  key={photo.id}
                  onClick={() => setPreviewPhotoIndex(idx)}
                  className="bg-slate-950 p-2 rounded-xl border border-slate-800 hover:border-sky-500 cursor-pointer group transition-all space-y-1.5 relative overflow-hidden"
                >
                  <div className="relative overflow-hidden rounded-lg">
                    <img
                      src={photo.url}
                      alt={photo.fileName}
                      className="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white font-bold text-xs">
                      <Download className="w-4 h-4 text-sky-400" />
                      <span>View &amp; Download</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-amber-400 truncate">{photo.tag}</span>
                    <span className="text-slate-500">{new Date(photo.uploadedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sign-off */}
        <div className="pt-8 border-t border-slate-800 print:border-gray-400 grid grid-cols-3 gap-6 text-center text-xs">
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

      {/* Lightbox Photo Preview Modal */}
      {previewPhotoIndex !== null && execution?.photos && (
        <ImagePreviewModal
          photos={execution.photos}
          initialIndex={previewPhotoIndex}
          onClose={() => setPreviewPhotoIndex(null)}
        />
      )}
    </div>
  );
};
