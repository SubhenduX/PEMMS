import React, { useState } from 'react';
import { 
  Wrench, 
  Plus, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  User, 
  Boxes, 
  ChevronRight,
  Loader2,
  FileText,
  X,
  Camera,
  Trash2,
  Tag
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { ApiService } from '../../services/api';
import { User as UserType, Breakdown, BreakdownStatus, BreakdownPartUsed, BreakdownPhoto } from '../../types';
import { Pagination } from '../common/Pagination';
import { generateNextCode } from '../../utils/sequenceUtils';

interface BreakdownsViewProps {
  currentUser: UserType;
  onDataChanged: () => void;
  onViewBreakdownDetail?: (id: string) => void;
}

export const BreakdownsView: React.FC<BreakdownsViewProps> = ({ currentUser, onDataChanged, onViewBreakdownDetail }) => {
  const machines = StorageService.getMachines();
  const breakdowns = StorageService.getBreakdowns();
  const spareParts = StorageService.getSpareParts();
  const settings = StorageService.getSettings();
  const systemUsers = StorageService.getUsers();

  const [activeView, setActiveView] = useState<'table' | 'kanban'>('table');
  const [editingBreakdown, setEditingBreakdown] = useState<Breakdown | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const totalPages = Math.ceil(breakdowns.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, breakdowns.length);
  const paginatedBreakdowns = breakdowns.slice(startIndex, endIndex);

  // Form State
  const [machineId, setMachineId] = useState(machines[0]?.id || '');
  const [failureMode, setFailureMode] = useState('');
  const [failureDescription, setFailureDescription] = useState('');
  const [priority, setPriority] = useState<'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'>('HIGH');
  const [assignedToUsers, setAssignedToUsers] = useState<string[]>(['Suresh Patil']);
  const [status, setStatus] = useState<string>('REPORTED');
  const [rootCause, setRootCause] = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const [downtimeStart, setDowntimeStart] = useState(new Date().toISOString().slice(0, 16));
  const [downtimeEnd, setDowntimeEnd] = useState('');

  // Hold Section in Breakdown Form
  const [isOnHold, setIsOnHold] = useState(false);
  const [holdLineNo, setHoldLineNo] = useState('Line 1');
  const [holdCaseFrom, setHoldCaseFrom] = useState<number>(1);
  const [holdCaseTo, setHoldCaseTo] = useState<number>(100);
  const [holdReason, setHoldReason] = useState('');
  const [holdBrand, setHoldBrand] = useState('Amrut Standard');
  const [holdSupervisor, setHoldSupervisor] = useState('Plant Supervisor');
  
  // Breakdown Photos State
  const [bdPhotos, setBdPhotos] = useState<BreakdownPhoto[]>([]);
  const [photoTag, setPhotoTag] = useState<'FAILURE_LOCATION' | 'DAMAGE_INSPECTION' | 'REPAIRED_COMPONENT' | 'TESTING_VERIFICATION'>('FAILURE_LOCATION');

  // Spare Parts Used in Breakdown Form
  const [partsUsedList, setPartsUsedList] = useState<BreakdownPartUsed[]>([]);
  const [selectedPartId, setSelectedPartId] = useState(spareParts[0]?.id || '');
  const [partQty, setPartQty] = useState(1);

  // AI Diagnostic State
  const [aiDiagnosis, setAiDiagnosis] = useState<any>(null);

  const breakdownStatuses = settings.breakdownStatuses && settings.breakdownStatuses.length > 0 
    ? settings.breakdownStatuses 
    : ['REPORTED', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_PARTS', 'TESTING', 'COMPLETED', 'CLOSED'];

  const STAGES = breakdownStatuses.map(st => ({
    status: st,
    label: st.replace(/_/g, ' '),
    color: st === 'COMPLETED' || st === 'CLOSED' ? 'border-emerald-500 text-emerald-400' 
           : st === 'IN_PROGRESS' || st === 'ASSIGNED' ? 'border-indigo-500 text-indigo-400' 
           : st === 'WAITING_PARTS' ? 'border-purple-500 text-purple-400'
           : st === 'REPORTED' ? 'border-amber-500 text-amber-400'
           : 'border-sky-500 text-sky-400'
  }));

  const handleOpenModal = (bd?: Breakdown) => {
    if (bd) {
      setEditingBreakdown(bd);
      setMachineId(bd.machineId);
      setFailureMode(bd.failureMode);
      setFailureDescription(bd.failureDescription);
      setPriority(bd.priority);
      setAssignedToUsers(bd.assignedTo ? bd.assignedTo.split(', ').filter(Boolean) : ['Suresh Patil']);
      setStatus(bd.status);
      setRootCause(bd.rootCause || '');
      setActionTaken(bd.actionTaken || '');
      setDowntimeStart(bd.downtimeStart ? bd.downtimeStart.slice(0, 16) : new Date().toISOString().slice(0, 16));
      setDowntimeEnd(bd.downtimeEnd ? bd.downtimeEnd.slice(0, 16) : '');
      setPartsUsedList(bd.partsUsed || []);
      setBdPhotos(bd.photos || []);
      setAiDiagnosis(bd.aiDiagnostics || null);
      setIsOnHold(bd.status === 'WAITING_PARTS' || bd.status === 'ON_HOLD');
    } else {
      setEditingBreakdown(null);
      setMachineId(machines[0]?.id || '');
      setFailureMode(''); // Blank form start
      setFailureDescription('');
      setPriority('HIGH');
      setAssignedToUsers(['Suresh Patil']);
      setStatus(breakdownStatuses[0] || 'REPORTED');
      setRootCause('');
      setActionTaken('');
      setDowntimeStart(new Date().toISOString().slice(0, 16));
      setDowntimeEnd('');
      setPartsUsedList([]);
      setBdPhotos([]);
      setAiDiagnosis(null);
      setIsOnHold(false);
    }
    setPhotoTag('FAILURE_LOCATION');
    setIsModalOpen(true);
  };

  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const handleAddPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const bdCode = editingBreakdown ? editingBreakdown.code : 'BD-REPORT';
    setIsUploadingPhoto(true);

    try {
      const uploadPromises = Array.from(files).map(async (file: File, idx) => {
        const res = await ApiService.uploadFile(file, 'breakdowns');
        const photoIndex = bdPhotos.length + idx + 1;
        const autoName = `${bdCode}_PHOTO_${photoIndex}_${photoTag}`;

        const newPhoto: BreakdownPhoto = {
          id: `bd-img-${Date.now()}-${idx}`,
          url: res.url,
          fileName: `${autoName}.${file.name.split('.').pop() || 'jpg'}`,
          tag: photoTag,
          uploadedAt: new Date().toISOString()
        };
        return newPhoto;
      });

      const uploadedPhotos = await Promise.all(uploadPromises);
      setBdPhotos(prev => [...prev, ...uploadedPhotos]);
    } catch (err) {
      console.error('Failed to upload photo to R2:', err);
      alert('Photo upload to R2 failed. Please try again.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = (id: string) => {
    setBdPhotos(prev => prev.filter(p => p.id !== id));
  };

  const toggleAssignedUser = (userName: string) => {
    setAssignedToUsers(prev => 
      prev.includes(userName) ? prev.filter(u => u !== userName) : [...prev, userName]
    );
  };

  const handleAddPartUsed = () => {
    const part = spareParts.find(p => p.id === selectedPartId);
    if (!part) return;

    setPartsUsedList(prev => [
      ...prev,
      {
        partId: part.id,
        partNumber: part.partNumber,
        partName: part.name,
        quantity: Number(partQty),
        unitCost: part.unitCost
      }
    ]);
  };

  const handleRemovePartUsed = (partId: string) => {
    setPartsUsedList(prev => prev.filter(p => p.partId !== partId));
  };

  const handleRunAiDiagnosis = async () => {
    const machine = machines.find(m => m.id === machineId);
    setAiLoading(true);

    try {
      const res = await fetch('/api/ai/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          machineName: machine?.name || 'Industrial Equipment',
          makeModel: `${machine?.make || ''} ${machine?.model || ''}`,
          failureMode,
          description: failureDescription
        })
      });

      const data = (await res.json()) as any;
      if (data.success) {
        setAiDiagnosis(data);
        if (data.rootCause && !rootCause) setRootCause(data.rootCause);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveBreakdown = (e: React.FormEvent) => {
    e.preventDefault();
    const machine = machines.find(m => m.id === machineId);
    if (!machine) return;

    const assignedToString = assignedToUsers.length > 0 ? assignedToUsers.join(', ') : 'Unassigned';
    const generatedCode = editingBreakdown ? editingBreakdown.code : generateNextCode('BD', breakdowns.map(b => b.code));

    const bdData: Breakdown = {
      id: editingBreakdown?.id ?? '',
      code: generatedCode,
      machineId: machine.id,
      machineCode: machine.code,
      machineName: machine.name,
      area: machine.area,
      reportedBy: editingBreakdown ? editingBreakdown.reportedBy : currentUser.name,
      assignedTo: assignedToString,
      status: isOnHold && status !== 'ON_HOLD' ? 'WAITING_PARTS' : status,
      priority,
      failureMode: failureMode || 'General Breakdown',
      failureDescription,
      rootCause,
      actionTaken,
      downtimeStart: new Date(downtimeStart).toISOString(),
      downtimeEnd: downtimeEnd ? new Date(downtimeEnd).toISOString() : undefined,
      partsUsed: partsUsedList,
      photos: bdPhotos,
      aiDiagnostics: aiDiagnosis,
      createdAt: editingBreakdown ? editingBreakdown.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    StorageService.saveBreakdown(bdData, currentUser);

    if (isOnHold) {
      StorageService.addHoldRecord({
        lineNo: holdLineNo || machine.area || 'Line 1',
        date: new Date().toISOString().split('T')[0],
        timeFrom: downtimeStart ? downtimeStart.slice(11, 16) : '08:00',
        timeTo: downtimeEnd ? downtimeEnd.slice(11, 16) : '17:00',
        caseNoFrom: Number(holdCaseFrom || 1),
        caseNoTo: Number(holdCaseTo || 100),
        totalCases: Math.max(1, Number(holdCaseTo || 100) - Number(holdCaseFrom || 1) + 1),
        status: 'HOLD',
        reason: holdReason || failureDescription || `Breakdown Hold: ${bdData.code}`,
        brandName: holdBrand || 'Amrut Standard',
        operatorName: currentUser.name,
        shiftIncharge: currentUser.name,
        supervisor: holdSupervisor || 'Plant Supervisor',
        linkedBreakdownId: bdData.id || generatedCode,
        photos: bdPhotos
      }, currentUser);
    }

    setIsModalOpen(false);
    onDataChanged();
  };

  const handleDeleteBreakdown = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (confirm('Are you sure you want to delete this breakdown ticket?')) {
      StorageService.deleteBreakdown(id, currentUser);
      if (isModalOpen && editingBreakdown?.id === id) setIsModalOpen(false);
      onDataChanged();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Wrench className="w-5 h-5 text-rose-400" />
            Breakdown Log
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Track equipment downtime from report to resolution with root-cause analysis, parts usage, and Gemini AI diagnosis.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="bg-slate-800 p-1 rounded-lg border border-slate-700 flex text-xs">
            <button
              onClick={() => setActiveView('table')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                activeView === 'table' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              List View
            </button>
            <button
              onClick={() => setActiveView('kanban')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                activeView === 'kanban' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Kanban Board
            </button>
          </div>

          <button
            onClick={() => handleOpenModal()}
            className="bg-rose-600 hover:bg-rose-500 text-white font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Report Breakdown</span>
          </button>
        </div>
      </div>

      {/* Kanban Board View */}
      {activeView === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-3 overflow-x-auto pb-4">
          {STAGES.map((stage) => {
            const stageBreakdowns = breakdowns.filter(b => b.status === stage.status);

            return (
              <div key={stage.status} className="bg-slate-900 border border-slate-800 rounded-xl p-3 min-w-[200px] flex flex-col space-y-3">
                <div className={`border-b-2 pb-2 flex items-center justify-between font-bold text-xs ${stage.color}`}>
                  <span>{stage.label}</span>
                  <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full text-[10px]">
                    {stageBreakdowns.length}
                  </span>
                </div>

                <div className="space-y-2 flex-1 overflow-y-auto max-h-[600px]">
                  {stageBreakdowns.map((bd) => (
                    <div
                      key={bd.id}
                      onClick={() => onViewBreakdownDetail?.(bd.id)}
                      className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 p-3 rounded-lg text-xs space-y-2 cursor-pointer transition-all hover:border-sky-500 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sky-400">{bd.code}</span>
                        <div className="flex items-center gap-1">
                          {bd.photos && bd.photos.length > 0 && (
                            <span className="bg-rose-950/80 text-rose-300 border border-rose-800/80 px-1.5 py-0.5 rounded text-[9px] font-bold flex items-center gap-0.5">
                              <Camera className="w-2.5 h-2.5" />
                              <span>{bd.photos.length}</span>
                            </span>
                          )}
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            bd.priority === 'CRITICAL' ? 'bg-rose-500/30 text-rose-300' : 'bg-amber-500/30 text-amber-300'
                          }`}>
                            {bd.priority}
                          </span>
                        </div>
                      </div>

                      <p className="font-bold text-slate-200">{bd.machineName}</p>
                      <p className="text-[11px] text-slate-400 line-clamp-2">{bd.failureDescription}</p>

                      <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-700/60 flex items-center justify-between">
                        <span className="truncate max-w-[150px]">
                          Assigned: <strong className="text-sky-300">{bd.assignedTo || 'Unassigned'}</strong>
                        </span>
                        {bd.durationHours && <span className="text-amber-400 font-bold">{bd.durationHours}h</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Table View */}
      {activeView === 'table' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-800 font-bold text-sm text-white flex items-center justify-between">
            <span>All Breakdown Records ({breakdowns.length})</span>
            <span className="text-xs text-slate-400 font-normal">
              Showing {breakdowns.length > 0 ? startIndex + 1 : 0}-{endIndex} of {breakdowns.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/60 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3.5">Breakdown #</th>
                  <th className="p-3.5">Machine</th>
                  <th className="p-3.5">Failure Mode</th>
                  <th className="p-3.5">Priority</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Photos</th>
                  <th className="p-3.5">Downtime Duration</th>
                  <th className="p-3.5">Assigned To</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {paginatedBreakdowns.map(bd => (
                  <tr key={bd.id} onClick={() => onViewBreakdownDetail?.(bd.id)} className="hover:bg-slate-800/60 cursor-pointer">
                    <td className="p-3.5 font-bold text-sky-400">{bd.code}</td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-200">{bd.machineCode}</div>
                      <div className="text-slate-500 text-[11px]">{bd.machineName}</div>
                    </td>
                    <td className="p-3.5 font-semibold text-slate-300">{bd.failureMode}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        bd.priority === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        {bd.priority}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        bd.status === 'COMPLETED' || bd.status === 'CLOSED'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : bd.status === 'IN_PROGRESS' || bd.status === 'TESTING' || bd.status === 'ASSIGNED'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}>
                        {bd.status}
                      </span>
                    </td>
                    <td className="p-3.5">
                      {bd.photos && bd.photos.length > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950/80 text-rose-300 border border-rose-800/80">
                          <Camera className="w-3 h-3" />
                          <span>{bd.photos.length} Photo{bd.photos.length !== 1 ? 's' : ''}</span>
                        </span>
                      ) : (
                        <span className="text-slate-600 text-[10px] italic">No photos</span>
                      )}
                    </td>
                    <td className="p-3.5 font-bold text-amber-400">
                      {bd.durationHours ? `${bd.durationHours} hrs` : 'In Progress'}
                    </td>
                    <td className="p-3.5 text-slate-200">
                      {bd.assignedTo ? (
                        <div className="flex flex-wrap gap-1">
                          {bd.assignedTo.split(', ').map((u, i) => (
                            <span key={i} className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-[10px] font-medium text-sky-300">
                              {u}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-500 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                        {onViewBreakdownDetail && (
                          <button
                            onClick={() => onViewBreakdownDetail(bd.id)}
                            className="px-2.5 py-1 bg-amber-600/20 text-amber-300 hover:bg-amber-600 hover:text-white rounded text-[11px] font-bold transition-all shadow-sm flex items-center gap-1"
                            title="Open Printable Breakdown Report Page"
                          >
                            <span>Print Page</span>
                          </button>
                        )}
                        <button
                          onClick={() => onViewBreakdownDetail?.(bd.id)}
                          className="px-2.5 py-1 bg-sky-600/20 text-sky-400 hover:bg-sky-600 hover:text-white rounded text-[11px] font-semibold transition-all"
                        >
                          Details / Edit
                        </button>
                        <button
                          onClick={(e) => handleDeleteBreakdown(bd.id, e)}
                          className="p-1.5 bg-rose-500/10 text-rose-400 hover:bg-rose-600 hover:text-white rounded transition-all"
                          title="Delete Breakdown Ticket"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            totalItems={breakdowns.length}
            currentPage={currentPage}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      )}

      {/* Edit / Progress Breakdown Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-3xl shadow-2xl p-6 text-slate-200 max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Wrench className="w-4 h-4 text-rose-400" />
                {editingBreakdown ? `Breakdown Workflow: ${editingBreakdown.code}` : 'Report Equipment Breakdown'}
              </h3>
              <div className="flex items-center gap-2">
                {editingBreakdown && (
                  <button
                    type="button"
                    onClick={() => handleDeleteBreakdown(editingBreakdown.id)}
                    className="px-2.5 py-1 bg-rose-600/20 text-rose-400 hover:bg-rose-600 hover:text-white rounded text-xs font-semibold flex items-center gap-1 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Ticket</span>
                  </button>
                )}
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveBreakdown} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Equipment *</label>
                  <select
                    value={machineId}
                    onChange={(e) => setMachineId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  >
                    {machines.map(m => <option key={m.id} value={m.id}>{m.code} - {m.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Status *</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-rose-400 font-bold"
                  >
                    {STAGES.map(s => <option key={s.status} value={s.status}>{s.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Failure Mode *</label>
                  <input
                    type="text"
                    value={failureMode}
                    onChange={(e) => setFailureMode(e.target.value)}
                    placeholder="e.g. Hydraulic Leak, Bearing Seizure"
                    list="failureModeSuggestions"
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                    required
                  />
                  <datalist id="failureModeSuggestions">
                    {settings.failureModes.map(fm => <option key={fm} value={fm} />)}
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  >
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="LOW">LOW</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Assigned To ({assignedToUsers.length} Person{assignedToUsers.length !== 1 ? 's' : ''} Selected)
                </label>
                <div className="bg-slate-800/80 border border-slate-700 rounded p-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {systemUsers.map(u => {
                      const isSelected = assignedToUsers.includes(u.name);
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => toggleAssignedUser(u.name)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1.5 transition-all ${
                            isSelected
                              ? 'bg-sky-600 text-white border border-sky-400 shadow-sm'
                              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-700'
                          }`}
                        >
                          <span>{u.name}</span>
                          <span className="text-[9px] opacity-75">({u.role.replace('_', ' ')})</span>
                          {isSelected && <CheckCircle2 className="w-3 h-3 text-emerald-300" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Failure Description *</label>
                <textarea
                  value={failureDescription}
                  onChange={(e) => setFailureDescription(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  required
                />
              </div>

              {/* AI Diagnostic Trigger Box */}
              <div className="bg-purple-950/30 border border-purple-800/40 p-3 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-300">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <span>Gemini AI Root Cause & Remediation Generator</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRunAiDiagnosis}
                    disabled={aiLoading}
                    className="bg-purple-600 hover:bg-purple-500 text-white px-3 py-1 rounded text-xs font-semibold flex items-center gap-1"
                  >
                    {aiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    <span>Run AI Diagnostic</span>
                  </button>
                </div>

                {aiDiagnosis && (
                  <div className="text-xs space-y-2 pt-2 border-t border-purple-800/40">
                    <p><strong className="text-purple-300">Hypothesized Root Cause:</strong> {aiDiagnosis.rootCause}</p>
                    {aiDiagnosis.recommendedSteps && (
                      <div>
                        <strong className="text-purple-300">Step-by-Step Remediation:</strong>
                        <ul className="list-disc list-inside text-[11px] text-slate-300 mt-1 space-y-0.5">
                          {aiDiagnosis.recommendedSteps.map((step: string, idx: number) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Downtime Start</label>
                  <input
                    type="datetime-local"
                    value={downtimeStart}
                    onChange={(e) => setDowntimeStart(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Downtime End (If Resolved)</label>
                  <input
                    type="datetime-local"
                    value={downtimeEnd}
                    onChange={(e) => setDowntimeEnd(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  />
                </div>
              </div>

              {/* Hold Section */}
              <div className="bg-purple-950/20 border border-purple-800/40 p-3.5 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isOnHold}
                      onChange={(e) => setIsOnHold(e.target.checked)}
                      className="w-4 h-4 rounded border-purple-700 text-purple-600 focus:ring-purple-500 bg-slate-900"
                    />
                    <span className="text-xs font-bold text-purple-300">Create Quality / Production On-Hold Record for this Breakdown</span>
                  </label>
                </div>

                {isOnHold && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-purple-800/30 text-xs">
                    <div>
                      <label className="block text-[11px] font-semibold text-purple-300 mb-1">Production Line No *</label>
                      <input
                        type="text"
                        value={holdLineNo}
                        onChange={(e) => setHoldLineNo(e.target.value)}
                        placeholder="e.g. Line 1"
                        className="w-full bg-slate-900 border border-purple-700/60 rounded p-2 text-xs text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-purple-300 mb-1">Case No From *</label>
                      <input
                        type="number"
                        value={holdCaseFrom}
                        onChange={(e) => setHoldCaseFrom(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-purple-700/60 rounded p-2 text-xs text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-purple-300 mb-1">Case No To *</label>
                      <input
                        type="number"
                        value={holdCaseTo}
                        onChange={(e) => setHoldCaseTo(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-purple-700/60 rounded p-2 text-xs text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-purple-300 mb-1">Brand Name *</label>
                      <input
                        type="text"
                        value={holdBrand}
                        onChange={(e) => setHoldBrand(e.target.value)}
                        placeholder="e.g. Amrut Single Malt"
                        className="w-full bg-slate-900 border border-purple-700/60 rounded p-2 text-xs text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-purple-300 mb-1">Reason for Hold *</label>
                      <input
                        type="text"
                        value={holdReason}
                        onChange={(e) => setHoldReason(e.target.value)}
                        placeholder="e.g. Seal Leakage / Torque Inspection"
                        className="w-full bg-slate-900 border border-purple-700/60 rounded p-2 text-xs text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-purple-300 mb-1">Supervisor *</label>
                      <input
                        type="text"
                        value={holdSupervisor}
                        onChange={(e) => setHoldSupervisor(e.target.value)}
                        placeholder="Supervisor Name"
                        className="w-full bg-slate-900 border border-purple-700/60 rounded p-2 text-xs text-slate-200"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Confirmed Root Cause</label>
                  <textarea
                    value={rootCause}
                    onChange={(e) => setRootCause(e.target.value)}
                    rows={2}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Corrective Action Taken</label>
                  <textarea
                    value={actionTaken}
                    onChange={(e) => setActionTaken(e.target.value)}
                    rows={2}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  />
                </div>
              </div>

              {/* Spare Parts Used Box */}
              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-2">
                <p className="text-xs font-bold text-slate-300">Spare Parts Used in Breakdown</p>

                <div className="flex gap-2">
                  <select
                    value={selectedPartId}
                    onChange={(e) => setSelectedPartId(e.target.value)}
                    className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                  >
                    {spareParts.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.partNumber} - {p.name} (Stock: {p.currentStock})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={partQty}
                    onChange={(e) => setPartQty(Number(e.target.value))}
                    className="w-16 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                  />
                  <button
                    type="button"
                    onClick={handleAddPartUsed}
                    className="bg-sky-600 hover:bg-sky-500 text-white px-3 py-1.5 rounded text-xs font-semibold"
                  >
                    Add Part
                  </button>
                </div>

                {partsUsedList.length > 0 && (
                  <div className="space-y-1 pt-2">
                    {partsUsedList.map((p, idx) => (
                      <div key={`${p.partId}-${idx}`} className="flex justify-between items-center bg-slate-800 px-2.5 py-1 rounded text-xs">
                        <span>{p.partNumber} - {p.partName} x {p.quantity}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-amber-400">₹{(p.quantity * p.unitCost).toFixed(2)}</span>
                          <button
                            type="button"
                            onClick={() => handleRemovePartUsed(p.partId)}
                            className="text-rose-400 font-bold hover:underline"
                          >
                            &times;
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Photo Attachments & Tagging Section */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-rose-400" />
                    Breakdown Inspection & Repair Photos ({bdPhotos.length})
                  </h4>
                  <span className="text-[10px] text-slate-400">Auto-renamed as per breakdown code & stage tag</span>
                </div>

                <div className="flex gap-2 items-center flex-wrap">
                  <select
                    value={photoTag}
                    onChange={(e) => setPhotoTag(e.target.value as any)}
                    className="bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 flex-1 min-w-[200px]"
                  >
                    <option value="FAILURE_LOCATION">Location of Breakdown / Machine Area</option>
                    <option value="DAMAGE_INSPECTION">Part / Damage Inspection Photo</option>
                    <option value="REPAIRED_COMPONENT">Repaired / Replaced Component</option>
                    <option value="TESTING_VERIFICATION">Final Post-Repair Verification</option>
                  </select>

                  <label className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-3 py-2 rounded text-xs cursor-pointer flex items-center gap-1.5 shadow-sm">
                    <Camera className="w-4 h-4" />
                    <span>Upload Photos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleAddPhotos}
                      className="hidden"
                    />
                  </label>
                </div>

                {bdPhotos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
                    {bdPhotos.map((p, idx) => (
                      <div key={`${p.id}-${idx}`} className="relative bg-slate-900 border border-slate-800 rounded-lg overflow-hidden group">
                        <img src={p.url} alt={p.fileName} className="w-full h-24 object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(p.id)}
                          className="absolute top-1 right-1 bg-slate-950/80 hover:bg-rose-600 text-slate-300 hover:text-white p-1 rounded-full transition-all"
                          title="Remove Photo"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>

                        <div className="p-1.5 bg-slate-950/90 text-[9px] space-y-0.5">
                          <p className="font-mono text-sky-300 truncate" title={p.fileName}>{p.fileName}</p>
                          <div className="flex justify-between items-center text-slate-400">
                            <span className="font-bold text-amber-400">{p.tag.replace(/_/g, ' ')}</span>
                            <span>{new Date(p.uploadedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-rose-600 hover:bg-rose-500 text-white font-semibold py-2.5 rounded text-xs shadow-sm"
              >
                Save Breakdown Progress
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
