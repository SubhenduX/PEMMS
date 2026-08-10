import React, { useState } from 'react';
import {
  ArrowLeft, Printer, Wrench, Clock, AlertTriangle, User,
  DollarSign, Image as ImageIcon, Sparkles, Building2,
  Edit, Save, X, CheckCircle2, Download, Plus, Trash2
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { User as UserType, Breakdown, BreakdownPhoto } from '../../types';
import { ImagePreviewModal } from '../common/ImagePreviewModal';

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
  onViewPmDetail,
}) => {
  const breakdowns = StorageService.getBreakdowns();
  const settings = StorageService.getPlantSettings();
  const systemUsers = StorageService.getUsers();

  const breakdown = breakdowns.find(
    b => b.id === breakdownId || b.code === breakdownId
  );

  const breakdownStatuses = settings.breakdownStatuses && settings.breakdownStatuses.length > 0
    ? settings.breakdownStatuses
    : ['REPORTED', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_PARTS', 'TESTING', 'COMPLETED', 'CLOSED'];

  // Photo Lightbox state
  const [previewPhotoIndex, setPreviewPhotoIndex] = useState<number | null>(null);

  // ── Edit mode state ─────────────────────────────────────────────────────────
  const [isEditing, setIsEditing] = useState(false);
  const [editStatus, setEditStatus] = useState('');
  const [editPriority, setEditPriority] = useState<'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'>('HIGH');
  const [editAssignedTo, setEditAssignedTo] = useState<string[]>([]);
  const [editFailureMode, setEditFailureMode] = useState('');
  const [editFailureDescription, setEditFailureDescription] = useState('');
  const [editRootCause, setEditRootCause] = useState('');
  const [editActionTaken, setEditActionTaken] = useState('');
  const [editDowntimeStart, setEditDowntimeStart] = useState('');
  const [editDowntimeEnd, setEditDowntimeEnd] = useState('');
  const [editPhotos, setEditPhotos] = useState<BreakdownPhoto[]>([]);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoTag, setNewPhotoTag] = useState('FAILURE_LOCATION');

  const handleStartEdit = () => {
    if (!breakdown) return;
    setEditStatus(breakdown.status);
    setEditPriority(breakdown.priority);
    setEditAssignedTo(breakdown.assignedTo ? breakdown.assignedTo.split(', ').filter(Boolean) : []);
    setEditFailureMode(breakdown.failureMode);
    setEditFailureDescription(breakdown.failureDescription);
    setEditRootCause(breakdown.rootCause || '');
    setEditActionTaken(breakdown.actionTaken || '');
    setEditDowntimeStart(breakdown.downtimeStart ? new Date(breakdown.downtimeStart).toISOString().slice(0, 16) : '');
    setEditDowntimeEnd(breakdown.downtimeEnd ? new Date(breakdown.downtimeEnd).toISOString().slice(0, 16) : '');
    setEditPhotos(breakdown.photos || []);
    setIsEditing(true);
  };

  const handleCancelEdit = () => setIsEditing(false);

  const handleAddPhoto = () => {
    if (!newPhotoUrl.trim()) return;
    const p: BreakdownPhoto = {
      id: 'photo_' + Date.now(),
      url: newPhotoUrl.trim(),
      fileName: `inspection_${Date.now()}.jpg`,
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
    if (!breakdown) return;
    const updated: Breakdown = {
      ...breakdown,
      status: editStatus as any,
      priority: editPriority,
      assignedTo: editAssignedTo.join(', ') || 'Unassigned',
      failureMode: editFailureMode,
      failureDescription: editFailureDescription,
      rootCause: editRootCause,
      actionTaken: editActionTaken,
      downtimeStart: new Date(editDowntimeStart).toISOString(),
      downtimeEnd: editDowntimeEnd ? new Date(editDowntimeEnd).toISOString() : undefined,
      photos: editPhotos,
      updatedAt: new Date().toISOString(),
    };
    StorageService.saveBreakdown(updated, currentUser);
    setIsEditing(false);
    onDataChanged();
  };

  const toggleAssignedUser = (name: string) => {
    setEditAssignedTo(prev =>
      prev.includes(name) ? prev.filter(u => u !== name) : [...prev, name]
    );
  };

  // ── Not found ───────────────────────────────────────────────────────────────
  if (!breakdown) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" />
        <h3 className="text-lg font-bold text-white">Breakdown Record Not Found</h3>
        <p className="text-sm text-slate-400">
          The requested breakdown ticket{' '}
          <span className="font-mono text-sky-400">{breakdownId}</span> may have been deleted.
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

  const handlePrint = () => window.print();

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
      case 'CRITICAL': return 'bg-rose-600 text-white font-extrabold';
      case 'HIGH':     return 'bg-amber-600 text-white font-bold';
      case 'MEDIUM':   return 'bg-sky-600 text-white font-semibold';
      default:         return 'bg-slate-700 text-slate-200';
    }
  };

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
              <button
                onClick={handleStartEdit}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold inline-flex items-center gap-2 shadow-lg shadow-sky-600/20 transition-all"
              >
                <Edit className="w-4 h-4" />
                <span>Edit Breakdown</span>
              </button>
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
                form="breakdown-edit-form"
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
            <h3 className="text-sm font-bold text-white">
              Editing — {breakdown.code}
            </h3>
          </div>

          <form id="breakdown-edit-form" onSubmit={handleSave} className="space-y-5">

            {/* Status & Priority */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Status *</label>
                <select
                  value={editStatus}
                  onChange={e => setEditStatus(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-rose-400 font-bold focus:border-sky-500 outline-none"
                  required
                >
                  {breakdownStatuses.map(s => (
                    <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Priority</label>
                <select
                  value={editPriority}
                  onChange={e => setEditPriority(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 font-semibold focus:border-sky-500 outline-none"
                >
                  <option value="CRITICAL">CRITICAL</option>
                  <option value="HIGH">HIGH</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="LOW">LOW</option>
                </select>
              </div>
            </div>

            {/* Assigned To */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                Assigned To ({editAssignedTo.length} selected)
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
                            ? 'bg-sky-600 text-white border border-sky-400 shadow-sm'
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

            {/* Failure Mode & Description */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Failure Mode *</label>
                <input
                  type="text"
                  value={editFailureMode}
                  onChange={e => setEditFailureMode(e.target.value)}
                  list="bdEditFailureModes"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:border-sky-500 outline-none"
                  required
                />
                <datalist id="bdEditFailureModes">
                  {(settings.failureModes || []).map(fm => <option key={fm} value={fm} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Failure Description *</label>
                <textarea
                  value={editFailureDescription}
                  onChange={e => setEditFailureDescription(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:border-sky-500 outline-none resize-none"
                  required
                />
              </div>
            </div>

            {/* Root Cause & Corrective Action */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Confirmed Root Cause</label>
                <textarea
                  value={editRootCause}
                  onChange={e => setEditRootCause(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:border-sky-500 outline-none resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Corrective Action Taken</label>
                <textarea
                  value={editActionTaken}
                  onChange={e => setEditActionTaken(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:border-sky-500 outline-none resize-none"
                />
              </div>
            </div>

            {/* Photos Upload & Management */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Attach Breakdown / Repair Photos</label>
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
                  <option value="FAILURE_LOCATION">Failure Location</option>
                  <option value="DAMAGE_INSPECTION">Damage Inspection</option>
                  <option value="REPAIRED_COMPONENT">Repaired Component</option>
                  <option value="TESTING_VERIFICATION">Testing Verification</option>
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
              Breakdown &amp; Maintenance Repair Record &bull; {settings.address || 'Plant Engineering Division'}
            </p>
          </div>
          <div className="text-right w-full sm:w-auto">
            <span className="text-2xl font-black font-mono text-rose-400 print:text-red-700 block">{breakdown.code}</span>
            <p className="text-[11px] text-slate-400 print:text-gray-600">
              Reported: {new Date(breakdown.createdAt || breakdown.downtimeStart).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Status Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/60 print:bg-gray-100 p-4 rounded-xl border border-slate-800 print:border-gray-300">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Ticket Status</span>
            <span className={`inline-block px-2.5 py-0.5 rounded text-xs font-extrabold border ${getStatusBadgeClass(breakdown.status)}`}>
              {breakdown.status}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Priority</span>
            <span className={`inline-block px-2.5 py-0.5 rounded text-xs uppercase ${getPriorityBadgeClass(breakdown.priority)}`}>
              {breakdown.priority}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Failure Mode</span>
            <span className="text-xs font-bold text-amber-400 block truncate">{breakdown.failureMode}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Total Downtime</span>
            <span className="text-xs font-black text-rose-400 block">
              {breakdown.durationHours ? `${(breakdown.durationHours ?? 0).toFixed(1)} Hours` : 'In Progress'}
            </span>
          </div>
        </div>

        {/* Equipment & Personnel */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Wrench className="w-4 h-4 text-sky-400" /><span>Machine Information</span>
            </h4>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between border-b border-slate-800/50 py-1">
                <span className="text-slate-400">Machine Code:</span>
                <span className="font-extrabold text-sky-400 font-mono">{breakdown.machineCode}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/50 py-1">
                <span className="text-slate-400">Machine Name:</span>
                <span className="font-bold text-white">{breakdown.machineName}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Shopfloor Area:</span>
                <span className="font-semibold text-slate-300">{breakdown.area || 'Shopfloor'}</span>
              </div>
            </div>
          </div>
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-400" /><span>Personnel &amp; Assignments</span>
            </h4>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between border-b border-slate-800/50 py-1">
                <span className="text-slate-400">Reported By:</span>
                <span className="font-semibold text-slate-200">{breakdown.reportedBy}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/50 py-1">
                <span className="text-slate-400">Assigned Technician(s):</span>
                <span className="font-bold text-emerald-400">{breakdown.assignedTo || 'Unassigned'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Last Updated:</span>
                <span className="text-slate-300">{new Date(breakdown.updatedAt || breakdown.createdAt).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Downtime Timeline */}
        <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-2">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-rose-400" /><span>Downtime Duration &amp; Timeline</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Downtime Started</span>
              <span className="font-mono font-bold text-slate-200">{new Date(breakdown.downtimeStart).toLocaleString()}</span>
            </div>
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Downtime Resolved</span>
              <span className="font-mono font-bold text-slate-200">
                {breakdown.downtimeEnd ? new Date(breakdown.downtimeEnd).toLocaleString() : 'Pending Resolution'}
              </span>
            </div>
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Total Lost Production Time</span>
              <span className="font-mono font-extrabold text-rose-400 text-sm">
                {breakdown.durationHours ? `${(breakdown.durationHours ?? 0).toFixed(2)} Hours` : 'Ongoing'}
              </span>
            </div>
          </div>
        </div>

        {/* Description / Root Cause / Action */}
        <div className="space-y-4">
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Failure / Symptom Description</h4>
            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
              {breakdown.failureDescription || 'No description provided.'}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-2">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">Root Cause Analysis</h4>
              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                {breakdown.rootCause || 'Root cause investigation pending.'}
              </p>
            </div>
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 space-y-2">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Corrective Action Taken</h4>
              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                {breakdown.actionTaken || 'Action details pending.'}
              </p>
            </div>
          </div>
        </div>

        {/* Spare Parts Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <span>Spare Parts Consumed ({breakdown.partsUsed.length})</span>
            </h4>
            <span className="text-xs font-bold text-emerald-400">Total: &#8377;{(totalPartsCost ?? 0).toFixed(2)}</span>
          </div>
          {breakdown.partsUsed.length === 0 ? (
            <div className="bg-slate-950/30 border border-slate-800 rounded-xl p-4 text-center text-slate-500 text-xs italic">
              No spare parts recorded for this breakdown.
            </div>
          ) : (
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
                  {breakdown.partsUsed.map((p, idx) => (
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
          )}
        </div>

        {/* AI Diagnostics */}
        {breakdown.aiDiagnostics && (
          <div className="bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-950 p-5 rounded-xl border border-indigo-800/40 space-y-3">
            <h4 className="text-xs font-bold text-indigo-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Gemini AI Engineering Diagnostics</span>
            </h4>
            {breakdown.aiDiagnostics.rootCause && (
              <p className="text-xs text-slate-300">
                <strong className="text-indigo-300">Probable Root Cause:</strong> {breakdown.aiDiagnostics.rootCause}
              </p>
            )}
            {breakdown.aiDiagnostics.recommendedSteps && breakdown.aiDiagnostics.recommendedSteps.length > 0 && (
              <div>
                <span className="text-[11px] font-bold text-slate-400 block mb-1">Recommended Steps:</span>
                <ul className="list-disc list-inside text-xs text-slate-300 space-y-0.5">
                  {breakdown.aiDiagnostics.recommendedSteps.map((step: string, idx: number) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Clickable Photos with Lightbox Modal */}
        {breakdown.photos && breakdown.photos.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-sky-400" />
                <span>Inspection Photos ({breakdown.photos.length})</span>
              </h4>
              <span className="text-[11px] text-sky-400 font-semibold">Click photo to view full screen &amp; download</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {breakdown.photos.map((photo, idx) => (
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

      {/* Lightbox Photo Preview Modal */}
      {previewPhotoIndex !== null && breakdown.photos && (
        <ImagePreviewModal
          photos={breakdown.photos}
          initialIndex={previewPhotoIndex}
          onClose={() => setPreviewPhotoIndex(null)}
        />
      )}
    </div>
  );
};
