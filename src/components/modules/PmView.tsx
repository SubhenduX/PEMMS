import React, { useState, useEffect } from 'react';
import { 
  CalendarRange, 
  Plus, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Play, 
  Check, 
  X, 
  Boxes, 
  Edit, 
  Trash2, 
  Camera, 
  FileText, 
  Wrench, 
  ClipboardList, 
  Save, 
  RefreshCw, 
  Tag, 
  UserCheck,
  CheckSquare
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { 
  User, 
  PmSchedule, 
  PmExecution, 
  PmFrequency, 
  PmChecklistItem, 
  PmExecutionPhoto, 
  BreakdownPartUsed 
} from '../../types';
import { Pagination } from '../common/Pagination';
import { PmChecklistSettings } from './PmChecklistSettings';

interface PmViewProps {
  currentUser: User;
  onDataChanged: () => void;
  onViewPmDetail?: (id: string) => void;
}

export const PmView: React.FC<PmViewProps> = ({ currentUser, onDataChanged, onViewPmDetail }) => {
  const machines = StorageService.getMachines();
  const schedules = StorageService.getPmSchedules();
  const executions = StorageService.getPmExecutions();
  const spareParts = StorageService.getSpareParts();
  const masterChecklists = StorageService.getPmMasterChecklists();
  const systemUsers = StorageService.getUsers();

  const [activeSubTab, setActiveSubTab] = useState<'planner' | 'executions' | 'checklists'>('planner');
  
  // Pagination States
  const [plannerPage, setPlannerPage] = useState(1);
  const [plannerPageSize, setPlannerPageSize] = useState(6);

  const [execPage, setExecPage] = useState(1);
  const [execPageSize, setExecPageSize] = useState(6);

  const paginatedSchedules = schedules.slice(
    (plannerPage - 1) * plannerPageSize,
    plannerPage * plannerPageSize
  );

  const paginatedExecutions = executions.slice(
    (execPage - 1) * execPageSize,
    execPage * execPageSize
  );

  // PM Schedule Modal State
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<PmSchedule | null>(null);
  const [schMachineId, setSchMachineId] = useState(machines[0]?.id || '');
  const [schTitle, setSchTitle] = useState('');
  const [schFrequency, setSchFrequency] = useState<PmFrequency>('MONTHLY');
  const [schInterval, setSchInterval] = useState(30);
  const [schAssignedUsers, setSchAssignedUsers] = useState<string[]>([currentUser.name]);
  const [schMasterChecklistId, setSchMasterChecklistId] = useState('');
  const [schChecklist, setSchChecklist] = useState<PmChecklistItem[]>([]);

  // Execution Modal State
  const [isExecutionModalOpen, setIsExecutionModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<PmSchedule | null>(null);
  const [editingExecution, setEditingExecution] = useState<PmExecution | null>(null);
  
  const [execHmr, setExecHmr] = useState(0);
  const [execStartedAt, setExecStartedAt] = useState('');
  const [execCompletedAt, setExecCompletedAt] = useState('');
  const [execDurationHours, setExecDurationHours] = useState(1.5);
  const [execAssignedUsers, setExecAssignedUsers] = useState<string[]>([currentUser.name]);
  const [execChecklistTasks, setExecChecklistTasks] = useState<PmChecklistItem[]>([]);
  const [execChecklistResults, setExecChecklistResults] = useState<Record<string, { status: 'PASS' | 'FAIL' | 'NA'; value?: string; remarks?: string }>>({});
  const [execPartsUsed, setExecPartsUsed] = useState<BreakdownPartUsed[]>([]);
  const [execPhotos, setExecPhotos] = useState<PmExecutionPhoto[]>([]);
  const [execGeneralRemarks, setExecGeneralRemarks] = useState('');
  const [execTechnicianRemarks, setExecTechnicianRemarks] = useState('');

  // Parts Used Form State in Execution
  const [selectedPartId, setSelectedPartId] = useState(spareParts[0]?.id || '');
  const [partQuantity, setPartQuantity] = useState(1);

  // Photo Tag State
  const [photoTag, setPhotoTag] = useState<'BEFORE_PM' | 'INSPECTION' | 'FAIL_DEFECT' | 'AFTER_PM'>('INSPECTION');

  // Non-Scheduled / Custom Task Input State
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskType, setNewTaskType] = useState<'CHECK' | 'MEASURE' | 'CLEAN' | 'LUBRICATE' | 'REPLACE'>('CHECK');
  const [newTaskStandard, setNewTaskStandard] = useState('');

  // Handle Start Non-Scheduled PM Execution
  const handleStartNonScheduledPm = () => {
    const m = machines[0];
    const adHocSchedule: PmSchedule = {
      id: `adhoc-${Date.now()}`,
      code: `PM-ADHOC-${Math.floor(100 + Math.random() * 900)}`,
      machineId: m?.id || '',
      machineCode: m?.code || 'EQUIP-01',
      machineName: m?.name || 'Equipment',
      title: 'Non-Scheduled / Ad-Hoc Fix PM',
      frequency: 'MONTHLY',
      intervalValue: 0,
      intervalUnit: 'DAYS',
      assignedEngineer: currentUser.name,
      estimatedDurationHours: 1.5,
      nextDueAt: new Date().toISOString().split('T')[0],
      checklist: [
        { id: `c-${Date.now()}-1`, task: 'Inspect & Correct Identified Equipment Issue', type: 'CHECK', expectedStandard: 'Normal Operation' }
      ],
      status: 'DUE'
    };
    setSelectedSchedule(adHocSchedule);
    setEditingExecution(null);
    setExecHmr(m ? m.runningHmr : 0);
    const nowStr = new Date().toISOString().slice(0, 16);
    setExecStartedAt(nowStr);
    setExecCompletedAt(nowStr);
    setExecDurationHours(1.5);
    setExecAssignedUsers([currentUser.name]);
    setExecChecklistTasks(adHocSchedule.checklist);
    setExecChecklistResults({ [`c-${Date.now()}-1`]: { status: 'PASS' } });
    setExecPartsUsed([]);
    setExecPhotos([]);
    setExecGeneralRemarks('Non-Scheduled PM performed post-production / ad-hoc fix.');
    setExecTechnicianRemarks('');
    setIsExecutionModalOpen(true);
  };

  // Add Custom Task Manually to Execution Checklist
  const handleAddNewTaskToExecution = () => {
    if (!newTaskText.trim()) return;
    const newTaskId = `custom-task-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const newTaskItem: PmChecklistItem = {
      id: newTaskId,
      task: newTaskText.trim(),
      type: newTaskType,
      expectedStandard: newTaskStandard.trim() || undefined
    };
    setExecChecklistTasks(prev => [...prev, newTaskItem]);
    setExecChecklistResults(prev => ({ ...prev, [newTaskId]: { status: 'PASS' } }));
    setNewTaskText('');
    setNewTaskStandard('');
  };
  useEffect(() => {
    if (execStartedAt && execCompletedAt) {
      const start = new Date(execStartedAt).getTime();
      const end = new Date(execCompletedAt).getTime();
      if (!isNaN(start) && !isNaN(end) && end >= start) {
        const hrs = Number(((end - start) / (1000 * 60 * 60)).toFixed(2));
        setExecDurationHours(hrs);
      }
    }
  }, [execStartedAt, execCompletedAt]);

  // Handle Schedule Modal Open
  const handleOpenScheduleModal = (sch?: PmSchedule) => {
    if (sch) {
      setEditingSchedule(sch);
      setSchMachineId(sch.machineId);
      setSchTitle(sch.title);
      setSchFrequency(sch.frequency);
      setSchInterval(sch.intervalValue);
      setSchAssignedUsers(sch.assignedEngineer ? sch.assignedEngineer.split(', ').filter(Boolean) : [currentUser.name]);
      setSchMasterChecklistId(sch.masterChecklistId || '');
      setSchChecklist(sch.checklist || []);
    } else {
      setEditingSchedule(null);
      const m = machines[0];
      setSchMachineId(m?.id || '');
      setSchTitle('');
      setSchFrequency('MONTHLY');
      setSchInterval(30);
      setSchAssignedUsers([currentUser.name]);
      
      // Auto pick master checklist if matching
      const matchMaster = masterChecklists.find(c => m && c.machineIds?.includes(m.id));
      if (matchMaster) {
        setSchMasterChecklistId(matchMaster.id);
        setSchChecklist(matchMaster.items);
        setSchTitle(matchMaster.title);
      } else {
        setSchMasterChecklistId('');
        setSchChecklist([
          { id: 'c1', task: 'Inspect Lubrication & Clear Debris', type: 'CHECK', expectedStandard: 'Clean' },
          { id: 'c2', task: 'Measure Shaft/Spindle Alignment', type: 'MEASURE', expectedStandard: '< 0.01mm' },
          { id: 'c3', task: 'Verify Safety Switches & Emergency Stop', type: 'CHECK', expectedStandard: 'Trips on test' }
        ]);
      }
    }
    setIsScheduleModalOpen(true);
  };

  // On Master Checklist Selection Change in Schedule Form
  const handleMasterChecklistChange = (mchkId: string) => {
    setSchMasterChecklistId(mchkId);
    const mchk = masterChecklists.find(c => c.id === mchkId);
    if (mchk) {
      setSchChecklist([...mchk.items]);
      if (!schTitle.trim()) {
        setSchTitle(mchk.title);
      }
      setSchFrequency(mchk.frequency);
    }
  };

  const toggleSchUser = (userName: string) => {
    setSchAssignedUsers(prev => 
      prev.includes(userName) ? prev.filter(u => u !== userName) : [...prev, userName]
    );
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const machine = machines.find(m => m.id === schMachineId);
    if (!machine) return;

    const nextDue = new Date();
    nextDue.setDate(nextDue.getDate() + Number(schInterval));

    const assignedStr = schAssignedUsers.length > 0 ? schAssignedUsers.join(', ') : currentUser.name;

    StorageService.savePmSchedule(
      {
        id: editingSchedule ? editingSchedule.id : `pm-sch-${Date.now()}`,
        code: editingSchedule ? editingSchedule.code : '',
        machineId: machine.id,
        machineCode: machine.code,
        machineName: machine.name,
        title: schTitle,
        frequency: schFrequency,
        intervalValue: Number(schInterval),
        intervalUnit: schFrequency === 'RUNNING_HOURS' ? 'HOURS' : 'DAYS',
        nextDueAt: nextDue.toISOString().split('T')[0],
        nextDueHmr: schFrequency === 'RUNNING_HOURS' ? machine.runningHmr + Number(schInterval) : undefined,
        assignedEngineer: assignedStr,
        checklist: schChecklist,
        masterChecklistId: schMasterChecklistId || undefined,
        estimatedDurationHours: 1.5,
        status: editingSchedule ? editingSchedule.status : 'SCHEDULED'
      },
      currentUser
    );

    setIsScheduleModalOpen(false);
    onDataChanged();
  };

  const handleDeleteSchedule = (id: string) => {
    if (confirm('Are you sure you want to delete this PM Schedule?')) {
      StorageService.deletePmSchedule(id, currentUser);
      onDataChanged();
    }
  };

  // Start PM Execution (or Edit Execution Draft)
  const handleStartExecution = (pm: PmSchedule, exeDraft?: PmExecution) => {
    setSelectedSchedule(pm);
    const m = machines.find(x => x.id === pm.machineId);
    
    if (exeDraft) {
      setEditingExecution(exeDraft);
      setExecHmr(exeDraft.executedHmr);
      setExecStartedAt(exeDraft.startedAt || new Date().toISOString().slice(0, 16));
      setExecCompletedAt(exeDraft.completedAt || new Date().toISOString().slice(0, 16));
      setExecDurationHours(exeDraft.durationHours || 1.5);
      setExecAssignedUsers(exeDraft.technicianName ? exeDraft.technicianName.split(', ').filter(Boolean) : [currentUser.name]);
      
      // Auto sync checklist tasks if master checklist updated or tasks exist
      const tasksToUse = exeDraft.checklistTasks && exeDraft.checklistTasks.length > 0
        ? exeDraft.checklistTasks
        : pm.checklist;
      setExecChecklistTasks(tasksToUse);
      setExecChecklistResults(exeDraft.checklistResults || {});
      setExecPartsUsed(exeDraft.partsUsed || []);
      setExecPhotos(exeDraft.photos || []);
      setExecGeneralRemarks(exeDraft.remarks || '');
      setExecTechnicianRemarks(exeDraft.technicianRemarks || '');
    } else {
      setEditingExecution(null);
      setExecHmr(m ? m.runningHmr : 0);
      const nowStr = new Date().toISOString().slice(0, 16);
      setExecStartedAt(nowStr);
      setExecCompletedAt(nowStr);
      setExecDurationHours(1.5);
      setExecAssignedUsers(pm.assignedEngineer ? pm.assignedEngineer.split(', ').filter(Boolean) : [currentUser.name]);

      // Pull latest master checklist tasks if masterChecklistId exists or schedule checklist
      let latestTasks = pm.checklist;
      if (pm.masterChecklistId) {
        const mchk = masterChecklists.find(c => c.id === pm.masterChecklistId);
        if (mchk && mchk.items) {
          latestTasks = mchk.items;
        }
      }
      setExecChecklistTasks(latestTasks);

      const initialResults: Record<string, { status: 'PASS' | 'FAIL' | 'NA'; remarks?: string }> = {};
      latestTasks.forEach(item => {
        initialResults[item.id] = { status: 'PASS' };
      });
      setExecChecklistResults(initialResults);
      setExecPartsUsed([]);
      setExecPhotos([]);
      setExecGeneralRemarks('Preventive maintenance performed as per master checklist instructions.');
      setExecTechnicianRemarks('');
    }

    setIsExecutionModalOpen(true);
  };

  const toggleExecUser = (userName: string) => {
    setExecAssignedUsers(prev => 
      prev.includes(userName) ? prev.filter(u => u !== userName) : [...prev, userName]
    );
  };

  // Add Part Used in Execution
  const handleAddPartUsed = () => {
    const part = spareParts.find(p => p.id === selectedPartId);
    if (!part || partQuantity <= 0) return;

    const existingIdx = execPartsUsed.findIndex(p => p.partId === part.id);
    if (existingIdx >= 0) {
      const updated = [...execPartsUsed];
      updated[existingIdx].quantity += Number(partQuantity);
      setExecPartsUsed(updated);
    } else {
      setExecPartsUsed([
        ...execPartsUsed,
        {
          partId: part.id,
          partNumber: part.partNumber,
          partName: part.name,
          quantity: Number(partQuantity),
          unitCost: part.unitCost
        }
      ]);
    }
  };

  const handleRemovePartUsed = (partId: string) => {
    setExecPartsUsed(execPartsUsed.filter(p => p.partId !== partId));
  };

  // Upload or Add Photo with Auto-renaming
  const handleAddPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const pmCode = selectedSchedule ? selectedSchedule.code : 'PM-EXE';
    
    Array.from(files).forEach((file: File, idx) => {
      const reader = new FileReader();
      reader.onload = () => {
        const url = reader.result as string;
        const photoIndex = execPhotos.length + idx + 1;
        const autoName = `${pmCode}_PHOTO_${photoIndex}_${photoTag}`;

        const newPhoto: PmExecutionPhoto = {
          id: `img-${Date.now()}-${idx}`,
          url,
          fileName: `${autoName}.jpg`,
          tag: photoTag,
          uploadedAt: new Date().toISOString()
        };

        setExecPhotos(prev => [...prev, newPhoto]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemovePhoto = (id: string) => {
    setExecPhotos(execPhotos.filter(p => p.id !== id));
  };

  // Save Execution (Draft or Final)
  const handleSaveExecution = (isDraft: boolean) => {
    if (!selectedSchedule) return;

    const techStr = execAssignedUsers.length > 0 ? execAssignedUsers.join(', ') : currentUser.name;

    const pmData: PmExecution = {
      id: editingExecution ? editingExecution.id : `exe-${Date.now()}`,
      code: editingExecution ? editingExecution.code : '',
      scheduleId: selectedSchedule.id,
      machineId: selectedSchedule.machineId,
      machineCode: selectedSchedule.machineCode,
      machineName: selectedSchedule.machineName,
      executedAt: execCompletedAt ? new Date(execCompletedAt).toISOString() : new Date().toISOString(),
      startedAt: execStartedAt ? new Date(execStartedAt).toISOString() : undefined,
      completedAt: execCompletedAt ? new Date(execCompletedAt).toISOString() : undefined,
      executedHmr: Number(execHmr),
      technicianName: techStr,
      assignedTo: techStr,
      downtimeStart: execStartedAt ? new Date(execStartedAt).toISOString() : new Date().toISOString(),
      downtimeEnd: execCompletedAt ? new Date(execCompletedAt).toISOString() : new Date().toISOString(),
      durationHours: Number(execDurationHours) || 1.5,
      checklistTasks: execChecklistTasks,
      checklistResults: execChecklistResults,
      partsUsed: execPartsUsed,
      photos: execPhotos,
      remarks: execGeneralRemarks,
      technicianRemarks: execTechnicianRemarks,
      isDraft,
      status: isDraft ? 'DRAFT' : 'COMPLETED',
      nextDueUpdatedDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };

    if (editingExecution) {
      StorageService.updatePmExecution(pmData, currentUser);
    } else {
      StorageService.executePm(selectedSchedule.id, pmData, currentUser);
    }

    setIsExecutionModalOpen(false);
    onDataChanged();
  };

  const handleDeleteExecution = (id: string) => {
    if (confirm('Are you sure you want to delete this PM Execution record?')) {
      StorageService.deletePmExecution(id, currentUser);
      onDataChanged();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Sub-Tabs Navigation */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <CalendarRange className="w-5 h-5 text-amber-400" />
            Preventive Maintenance Planner, Checklist Settings & Execution Runner
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Standardize maintenance checklists across multiple machines, execute PM step-by-step with pass/fail remarks, parts used, photos, and duration tracking.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto flex-wrap">
          <div className="bg-slate-800 p-1 rounded-lg border border-slate-700 flex text-xs">
            <button
              onClick={() => setActiveSubTab('planner')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                activeSubTab === 'planner' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              PM Planner
            </button>
            <button
              onClick={() => setActiveSubTab('executions')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                activeSubTab === 'executions' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Execution History & Drafts
            </button>
            <button
              onClick={() => setActiveSubTab('checklists')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                activeSubTab === 'checklists' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Master Checklist Settings
            </button>
          </div>

          {activeSubTab === 'planner' && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleStartNonScheduledPm}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-3.5 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-sm"
              >
                <Wrench className="w-4 h-4" />
                <span>Execute Non-Scheduled PM</span>
              </button>
              <button
                onClick={() => handleOpenScheduleModal()}
                className="bg-amber-600 hover:bg-amber-500 text-white font-semibold px-3.5 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Create PM Schedule</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* SUB TAB 1: PM Planner */}
      {activeSubTab === 'planner' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedSchedules.map(pm => {
              // Get linked master checklist if any
              const mchk = masterChecklists.find(c => c.id === pm.masterChecklistId);
              const activeTasks = mchk ? mchk.items : pm.checklist;

              return (
                <div key={pm.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col justify-between space-y-4">
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-amber-400 text-xs">{pm.code}</span>
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          pm.status === 'OVERDUE' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                          pm.status === 'DUE' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                          'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}>
                          {pm.status}
                        </span>
                        <button
                          onClick={() => handleOpenScheduleModal(pm)}
                          className="p-1 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded"
                          title="Edit Schedule"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteSchedule(pm.id)}
                          className="p-1 bg-slate-800 hover:bg-slate-700 text-rose-400 rounded"
                          title="Delete Schedule"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-bold text-white text-sm">{pm.title}</h3>
                      <p className="text-xs text-sky-400 mt-0.5">{pm.machineCode} - {pm.machineName}</p>
                    </div>

                    <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 text-xs space-y-1">
                      <p className="text-slate-400">Frequency: <strong className="text-slate-200">{pm.frequency}</strong> ({pm.intervalValue} {pm.intervalUnit})</p>
                      <p className="text-slate-400">Next Due Date: <strong className="text-amber-400 font-bold">{pm.nextDueAt}</strong></p>
                      {pm.nextDueHmr && <p className="text-slate-400">Next Due HMR: <strong className="text-sky-400 font-bold">{pm.nextDueHmr} hrs</strong></p>}
                      <p className="text-slate-400">Assigned To: <strong className="text-emerald-300">{pm.assignedEngineer || 'Unassigned'}</strong></p>
                    </div>

                    {/* Master Checklist Preview */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                        <span>Checklist Tasks ({activeTasks.length}):</span>
                        {mchk && <span className="text-[9px] text-sky-400 bg-sky-950 px-1.5 py-0.5 rounded border border-sky-800">Master Checklist Linked</span>}
                      </div>

                      <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                        {activeTasks.map((c, idx) => (
                          <div key={`${pm.id}-${c.id}-${idx}`} className="text-[11px] bg-slate-950/40 p-1.5 rounded border border-slate-800/80 text-slate-300 flex items-start justify-between gap-1.5">
                            <div className="flex items-start gap-1.5">
                              <Check className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                              <span className="line-clamp-2">{c.task}</span>
                            </div>
                            <span className="text-[9px] text-slate-500 font-mono uppercase shrink-0">{c.type}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleStartExecution(pm)}
                    className="w-full bg-amber-600 hover:bg-amber-500 text-white font-semibold py-2 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Execute PM Checklist Runner</span>
                  </button>

                </div>
              );
            })}
          </div>

          <Pagination
            totalItems={schedules.length}
            currentPage={plannerPage}
            pageSize={plannerPageSize}
            onPageChange={setPlannerPage}
            onPageSizeChange={setPlannerPageSize}
          />
        </div>
      )}

      {/* SUB TAB 2: Execution History & Drafts */}
      {activeSubTab === 'executions' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm space-y-4">
          <div className="p-4 border-b border-slate-800 flex justify-between items-center">
            <span className="font-bold text-sm text-white flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-amber-400" />
              PM Executions & In-Progress Drafts ({executions.length})
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/60 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3.5">Execution #</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Equipment</th>
                  <th className="p-3.5">Assigned / Executed By</th>
                  <th className="p-3.5">Start & End Time</th>
                  <th className="p-3.5">Duration</th>
                  <th className="p-3.5">Parts Used</th>
                  <th className="p-3.5">Photos</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {paginatedExecutions.map(e => {
                  const pmSch = schedules.find(s => s.id === e.scheduleId);
                  const isDraft = e.isDraft || e.status === 'DRAFT';

                  return (
                    <tr
                      key={e.id}
                      onClick={() => handleStartExecution(pmSch || {
                        id: e.scheduleId,
                        code: 'PM-SCH',
                        machineId: e.machineId,
                        machineCode: e.machineCode,
                        machineName: e.machineName,
                        title: 'PM Execution',
                        frequency: 'MONTHLY',
                        intervalValue: 30,
                        intervalUnit: 'DAYS',
                        nextDueAt: '',
                        assignedEngineer: e.technicianName,
                        checklist: e.checklistTasks || [],
                        estimatedDurationHours: 1.5,
                        status: 'SCHEDULED'
                      })}
                      className="hover:bg-slate-800/60 cursor-pointer transition-all"
                    >
                      <td className="p-3.5 font-extrabold text-amber-400">{e.code}</td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isDraft 
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' 
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        }`}>
                          {isDraft ? 'DRAFT / IN PROGRESS' : 'COMPLETED'}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-200">{e.machineCode}</div>
                        <div className="text-slate-400 text-[11px]">{e.machineName}</div>
                      </td>
                      <td className="p-3.5 font-medium text-slate-200">{e.technicianName || e.assignedTo}</td>
                      <td className="p-3.5 text-[11px] text-slate-400">
                        <div>S: {e.startedAt ? new Date(e.startedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'N/A'}</div>
                        <div>E: {e.completedAt ? new Date(e.completedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : new Date(e.executedAt).toLocaleDateString()}</div>
                      </td>
                      <td className="p-3.5 font-bold text-sky-400">{e.durationHours || 1.5} hrs</td>
                      <td className="p-3.5">
                        {e.partsUsed && e.partsUsed.length > 0 ? (
                          <span className="bg-purple-950/80 text-purple-300 border border-purple-800 px-2 py-0.5 rounded text-[10px] font-bold">
                            {e.partsUsed.length} Part(s)
                          </span>
                        ) : (
                          <span className="text-slate-600">None</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        {e.photos && e.photos.length > 0 ? (
                          <span className="bg-sky-950/80 text-sky-300 border border-sky-800 px-2 py-0.5 rounded text-[10px] font-bold">
                            📷 {e.photos.length}
                          </span>
                        ) : (
                          <span className="text-slate-600">None</span>
                        )}
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          {onViewPmDetail && (
                            <button
                              onClick={() => onViewPmDetail(e.id)}
                              className="bg-amber-600/20 text-amber-300 hover:bg-amber-600 hover:text-white font-bold px-2.5 py-1 rounded text-[11px] flex items-center gap-1 transition-all shadow-sm"
                              title="Open Printable PM Report Page"
                            >
                              <span>Print Page</span>
                            </button>
                          )}

                          <button
                            onClick={() => handleStartExecution(pmSch || {
                              id: e.scheduleId,
                              code: 'PM-SCH',
                              machineId: e.machineId,
                              machineCode: e.machineCode,
                              machineName: e.machineName,
                              title: 'PM Execution',
                              frequency: 'MONTHLY',
                              intervalValue: 30,
                              intervalUnit: 'DAYS',
                              nextDueAt: '',
                              assignedEngineer: e.technicianName,
                              checklist: e.checklistTasks || [],
                              estimatedDurationHours: 1.5,
                              status: 'SCHEDULED'
                            }, e)}
                            className="bg-sky-600 hover:bg-sky-500 text-white font-semibold px-2.5 py-1 rounded text-[11px] flex items-center gap-1"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>{isDraft ? 'Continue PM' : 'Edit Execution'}</span>
                          </button>

                          <button
                            onClick={() => handleDeleteExecution(e.id)}
                            className="p-1 bg-slate-800 hover:bg-rose-600 text-rose-400 hover:text-white rounded transition-all"
                            title="Delete Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t border-slate-800">
            <Pagination
              totalItems={executions.length}
              currentPage={execPage}
              pageSize={execPageSize}
              onPageChange={setExecPage}
              onPageSizeChange={setExecPageSize}
            />
          </div>
        </div>
      )}

      {/* SUB TAB 3: PM Master Checklist Settings */}
      {activeSubTab === 'checklists' && (
        <PmChecklistSettings currentUser={currentUser} onDataChanged={onDataChanged} />
      )}

      {/* MODAL 1: Create / Edit PM Schedule Modal */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg shadow-2xl p-6 text-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CalendarRange className="w-4 h-4 text-amber-400" />
                {editingSchedule ? 'Edit PM Schedule' : 'Create New PM Schedule'}
              </h3>
              <button
                type="button"
                onClick={() => setIsScheduleModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Equipment *</label>
                <select
                  value={schMachineId}
                  onChange={(e) => setSchMachineId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                >
                  {machines.map(m => <option key={m.id} value={m.id}>{m.code} - {m.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Link Master Checklist Template</label>
                <select
                  value={schMasterChecklistId}
                  onChange={(e) => handleMasterChecklistChange(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-amber-300 font-semibold"
                >
                  <option value="">-- None (Custom Checklist) --</option>
                  {masterChecklists.map(c => (
                    <option key={c.id} value={c.id}>{c.title} ({c.frequency} - {c.items.length} Tasks)</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Schedule Title *</label>
                <input
                  type="text"
                  value={schTitle}
                  onChange={(e) => setSchTitle(e.target.value)}
                  placeholder="e.g. 500 Hours Spindle & Gearbox PM"
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Frequency *</label>
                  <select
                    value={schFrequency}
                    onChange={(e) => setSchFrequency(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  >
                    <option value="DAILY">DAILY</option>
                    <option value="WEEKLY">WEEKLY</option>
                    <option value="MONTHLY">MONTHLY</option>
                    <option value="QUARTERLY">QUARTERLY</option>
                    <option value="RUNNING_HOURS">RUNNING HOURS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Interval Value</label>
                  <input
                    type="number"
                    value={schInterval}
                    onChange={(e) => setSchInterval(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                    required
                  />
                </div>
              </div>

              {/* Assign Multiple Users */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Assigned Personnel ({schAssignedUsers.length} Selected)
                </label>
                <div className="bg-slate-800/80 border border-slate-700 rounded p-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {systemUsers.map(u => {
                      const isSelected = schAssignedUsers.includes(u.name);
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => toggleSchUser(u.name)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1.5 transition-all ${
                            isSelected
                              ? 'bg-amber-600 text-white border border-amber-400 shadow-sm'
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

              <div className="flex gap-2 pt-2 border-t border-slate-800">
                <button
                  type="submit"
                  className="flex-1 bg-amber-600 hover:bg-amber-500 text-white font-semibold py-2.5 rounded text-xs"
                >
                  Save Schedule
                </button>
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="bg-slate-800 text-slate-300 font-semibold px-4 py-2 rounded text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Interactive PM Execution & Draft Runner Modal */}
      {isExecutionModalOpen && selectedSchedule && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-3xl shadow-2xl p-6 text-slate-200 space-y-5 max-h-[92vh] overflow-y-auto">
            
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-amber-400 uppercase">{selectedSchedule.code}</span>
                  {editingExecution?.isDraft && (
                    <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] px-2 py-0.5 rounded-full font-bold">
                      SAVED DRAFT MODE
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-white mt-1">{selectedSchedule.title}</h3>
                <p className="text-xs text-sky-400">{selectedSchedule.machineCode} - {selectedSchedule.machineName}</p>
              </div>
              <div className="flex items-center gap-2">
                {editingExecution && (
                  <button
                    type="button"
                    onClick={() => {
                      handleDeleteExecution(editingExecution.id);
                      setIsExecutionModalOpen(false);
                    }}
                    className="px-2.5 py-1 bg-rose-600/20 text-rose-400 hover:bg-rose-600 hover:text-white rounded text-xs font-semibold flex items-center gap-1 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Record</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsExecutionModalOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="space-y-5">
              
              {/* Timing & Equipment Details */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  PM Timing, Equipment & Personnel Assignment
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Equipment / Machine *</label>
                    <select
                      value={selectedSchedule.machineId}
                      onChange={(e) => {
                        const m = machines.find(x => x.id === e.target.value);
                        if (m) {
                          setSelectedSchedule(prev => prev ? {
                            ...prev,
                            machineId: m.id,
                            machineCode: m.code,
                            machineName: m.name
                          } : null);
                          setExecHmr(m.runningHmr);
                        }
                      }}
                      className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 font-semibold"
                    >
                      {machines.map(m => (
                        <option key={m.id} value={m.id}>{m.code} - {m.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">PM Start Date & Time *</label>
                    <input
                      type="datetime-local"
                      value={execStartedAt}
                      onChange={(e) => setExecStartedAt(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">PM Completion Date & Time *</label>
                    <input
                      type="datetime-local"
                      value={execCompletedAt}
                      onChange={(e) => setExecCompletedAt(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Actual Machine HMR at PM *</label>
                    <input
                      type="number"
                      value={execHmr}
                      onChange={(e) => setExecHmr(Number(e.target.value))}
                      className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 font-bold text-sky-300"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Assigned Technicians / Engineers ({execAssignedUsers.length})
                    </label>
                    <div className="flex flex-wrap gap-1 bg-slate-800/80 p-2 rounded border border-slate-700 max-h-24 overflow-y-auto">
                      {systemUsers.map(u => {
                        const isSel = execAssignedUsers.includes(u.name);
                        return (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => toggleExecUser(u.name)}
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all ${
                              isSel ? 'bg-amber-600 text-white' : 'bg-slate-900 text-slate-400'
                            }`}
                          >
                            {u.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Checklist Validation Runner */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-emerald-400" />
                    Interactive Checklist Validation ({execChecklistTasks.length} Tasks)
                  </h4>
                  <span className="text-[10px] text-slate-400">Mark Pass / Fail / NA & record defect remarks</span>
                </div>

                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {execChecklistTasks.map((item, idx) => {
                    const currentRes = execChecklistResults[item.id] || { status: 'PASS' };

                    return (
                      <div key={`${item.id}-${idx}`} className="bg-slate-800 p-3 rounded-lg border border-slate-700 space-y-2">
                        <div className="flex items-start justify-between text-xs gap-3">
                          <div className="flex items-start gap-2 flex-1">
                            <span className="bg-slate-900 text-slate-400 font-mono text-[10px] px-1.5 py-0.5 rounded mt-0.5">
                              #{idx + 1}
                            </span>
                            <div>
                              <p className="font-bold text-slate-200">{item.task}</p>
                              {item.expectedStandard && (
                                <p className="text-[10px] text-sky-400 mt-0.5">Standard: {item.expectedStandard}</p>
                              )}
                            </div>
                          </div>

                          {/* Pass / Fail / NA Status Toggle */}
                          <div className="flex gap-1 shrink-0">
                            {(['PASS', 'FAIL', 'NA'] as const).map(st => (
                              <button
                                type="button"
                                key={st}
                                onClick={() => setExecChecklistResults(prev => ({
                                  ...prev,
                                  [item.id]: { ...prev[item.id], status: st }
                                }))}
                                className={`px-2.5 py-1 rounded text-[10px] font-extrabold transition-all ${
                                  currentRes.status === st
                                    ? st === 'PASS' ? 'bg-emerald-600 text-white shadow-sm' : st === 'FAIL' ? 'bg-rose-600 text-white shadow-sm' : 'bg-slate-600 text-white shadow-sm'
                                    : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Defect Remarks Input when FAIL is selected */}
                        {currentRes.status === 'FAIL' && (
                          <div className="bg-rose-950/40 p-2 rounded border border-rose-800/80 space-y-1">
                            <label className="block text-[10px] font-bold text-rose-300">
                              Task Defect / Failure Remark *
                            </label>
                            <input
                              type="text"
                              placeholder="Describe defect found during PM inspection..."
                              value={currentRes.remarks || ''}
                              onChange={(e) => setExecChecklistResults(prev => ({
                                ...prev,
                                [item.id]: { ...prev[item.id], remarks: e.target.value }
                              }))}
                              className="w-full bg-slate-900 border border-rose-700 rounded p-1.5 text-xs text-rose-200"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Add Manual Task Form */}
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-700/80 space-y-2">
                  <div className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Custom / Ad-hoc PM Task Manually</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Check hydraulic pump pressure or clean filter..."
                      value={newTaskText}
                      onChange={(e) => setNewTaskText(e.target.value)}
                      className="sm:col-span-5 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                    />
                    <select
                      value={newTaskType}
                      onChange={(e) => setNewTaskType(e.target.value as any)}
                      className="sm:col-span-3 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                    >
                      <option value="CHECK">CHECK</option>
                      <option value="MEASURE">MEASURE</option>
                      <option value="CLEAN">CLEAN</option>
                      <option value="LUBRICATE">LUBRICATE</option>
                      <option value="REPLACE">REPLACE</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Expected standard..."
                      value={newTaskStandard}
                      onChange={(e) => setNewTaskStandard(e.target.value)}
                      className="sm:col-span-2 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                    />
                    <button
                      type="button"
                      onClick={handleAddNewTaskToExecution}
                      className="sm:col-span-2 bg-amber-600 hover:bg-amber-500 text-white font-bold py-1.5 px-2 rounded text-xs"
                    >
                      Add Task
                    </button>
                  </div>
                </div>
              </div>

              {/* Spare Parts Used in PM */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5" />
                  Spare Parts Used during Maintenance
                </h4>

                <div className="flex gap-2">
                  <select
                    value={selectedPartId}
                    onChange={(e) => setSelectedPartId(e.target.value)}
                    className="flex-1 bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  >
                    {spareParts.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.partNumber} - {p.name} (Stock: {p.currentStock}) - ₹{p.unitCost}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min={1}
                    value={partQuantity}
                    onChange={(e) => setPartQuantity(Number(e.target.value))}
                    className="w-20 bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 text-center font-bold"
                  />

                  <button
                    type="button"
                    onClick={handleAddPartUsed}
                    className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-3 py-2 rounded text-xs flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Part</span>
                  </button>
                </div>

                {execPartsUsed.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {execPartsUsed.map((p, idx) => (
                      <div key={`${p.partId}-${idx}`} className="flex justify-between items-center bg-slate-900 px-3 py-2 rounded border border-slate-800 text-xs">
                        <div>
                          <span className="font-bold text-slate-200">{p.partNumber}</span> - {p.partName} x <strong className="text-amber-400">{p.quantity}</strong>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-amber-400">₹{(p.quantity * p.unitCost).toFixed(2)}</span>
                          <button
                            type="button"
                            onClick={() => handleRemovePartUsed(p.partId)}
                            className="text-slate-500 hover:text-rose-400 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Photos Attachment & Tagging */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5" />
                    Inspection & Equipment Photos ({execPhotos.length})
                  </h4>
                  <span className="text-[10px] text-slate-400">Photos auto-renamed as per PM code & tag</span>
                </div>

                <div className="flex gap-2 items-center">
                  <select
                    value={photoTag}
                    onChange={(e) => setPhotoTag(e.target.value as any)}
                    className="bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  >
                    <option value="BEFORE_PM">Tag: BEFORE_PM</option>
                    <option value="INSPECTION">Tag: INSPECTION</option>
                    <option value="FAIL_DEFECT">Tag: FAIL_DEFECT</option>
                    <option value="AFTER_PM">Tag: AFTER_PM</option>
                  </select>

                  <label className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-3 py-2 rounded text-xs flex items-center gap-1.5 cursor-pointer">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Upload Photo(s)</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleAddPhoto}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Photo Previews Grid */}
                {execPhotos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                    {execPhotos.map((p, idx) => (
                      <div key={`${p.id}-${idx}`} className="relative group bg-slate-900 border border-slate-800 rounded-lg p-2 space-y-1">
                        <img
                          src={p.url}
                          alt={p.fileName}
                          className="w-full h-24 object-cover rounded border border-slate-800"
                        />
                        <p className="text-[10px] text-sky-300 font-mono truncate" title={p.fileName}>
                          {p.fileName}
                        </p>
                        <span className="bg-slate-800 text-amber-400 border border-slate-700 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase block text-center">
                          {p.tag}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(p.id)}
                          className="absolute top-3 right-3 bg-rose-600 text-white p-1 rounded-full opacity-90 hover:opacity-100"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* End Remarks Box */}
              <div>
                <label className="block text-xs font-bold text-white mb-1">
                  General PM Remarks, Observations & Recommendations
                </label>
                <textarea
                  value={execGeneralRemarks}
                  onChange={(e) => setExecGeneralRemarks(e.target.value)}
                  rows={2}
                  placeholder="Enter overall maintenance observations or future recommendations..."
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2.5 text-xs text-slate-200"
                />
              </div>

              {/* Action Buttons: Draft vs Complete */}
              <div className="flex gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => handleSaveExecution(true)}
                  className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2.5 rounded text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>Save as Draft</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveExecution(false)}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded text-xs flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Complete & Submit PM Execution</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsExecutionModalOpen(false)}
                  className="bg-slate-800 text-slate-300 font-semibold px-4 py-2 rounded text-xs"
                >
                  Cancel
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};
