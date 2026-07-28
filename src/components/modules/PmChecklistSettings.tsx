import React, { useState } from 'react';
import { 
  ClipboardList, 
  Plus, 
  Trash2, 
  Edit, 
  Check, 
  RefreshCw, 
  ListPlus,
  CheckCircle2,
  X,
  Boxes
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { User, PmMasterChecklist, PmChecklistItem, PmFrequency } from '../../types';

interface PmChecklistSettingsProps {
  currentUser: User;
  onDataChanged: () => void;
}

export const PmChecklistSettings: React.FC<PmChecklistSettingsProps> = ({ currentUser, onDataChanged }) => {
  const machines = StorageService.getMachines();
  const masterChecklists = StorageService.getPmMasterChecklists();
  const schedules = StorageService.getPmSchedules();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChecklist, setEditingChecklist] = useState<PmMasterChecklist | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [frequency, setFrequency] = useState<PmFrequency>('MONTHLY');
  const [selectedMachineIds, setSelectedMachineIds] = useState<string[]>([]);
  const [items, setItems] = useState<PmChecklistItem[]>([]);

  // Task Input State
  const [newTask, setNewTask] = useState('');
  const [newType, setNewType] = useState<'CHECK' | 'MEASURE' | 'LUBRICATE' | 'REPLACE'>('CHECK');
  const [newStandard, setNewStandard] = useState('');

  const handleOpenModal = (chk?: PmMasterChecklist) => {
    if (chk) {
      setEditingChecklist(chk);
      setTitle(chk.title);
      setCategory(chk.category);
      setFrequency(chk.frequency);
      
      // Handle legacy single machine vs multi-machine
      if (chk.machineIds && chk.machineIds.length > 0) {
        setSelectedMachineIds(chk.machineIds);
      } else if (chk.machineId) {
        setSelectedMachineIds([chk.machineId]);
      } else {
        setSelectedMachineIds([]);
      }

      setItems(chk.items ? [...chk.items] : []);
    } else {
      setEditingChecklist(null);
      setTitle('');
      setCategory('General Maintenance');
      setFrequency('MONTHLY');
      setSelectedMachineIds(machines.length > 0 ? [machines[0].id] : []);
      setItems([
        { id: `task-${Date.now()}-1`, task: 'Inspect for oil/coolant leakage and loose bolts', type: 'CHECK', expectedStandard: 'Zero leaks' },
        { id: `task-${Date.now()}-2`, task: 'Check safety interlocks and emergency stop', type: 'CHECK', expectedStandard: 'Trips on activation' }
      ]);
    }
    setNewTask('');
    setNewStandard('');
    setIsModalOpen(true);
  };

  const toggleMachineSelection = (mId: string) => {
    setSelectedMachineIds(prev => 
      prev.includes(mId) ? prev.filter(id => id !== mId) : [...prev, mId]
    );
  };

  const handleSelectAllMachines = () => {
    if (selectedMachineIds.length === machines.length) {
      setSelectedMachineIds([]);
    } else {
      setSelectedMachineIds(machines.map(m => m.id));
    }
  };

  const handleAddTask = () => {
    if (!newTask.trim()) return;
    const item: PmChecklistItem = {
      id: `task-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      task: newTask.trim(),
      type: newType,
      expectedStandard: newStandard.trim() || undefined
    };
    setItems([...items, item]);
    setNewTask('');
    setNewStandard('');
  };

  const handleRemoveTask = (taskId: string) => {
    setItems(items.filter(i => i.id !== taskId));
  };

  const handleSaveChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const assignedMachines = machines.filter(m => selectedMachineIds.includes(m.id));
    const firstM = assignedMachines[0];

    const updatedChecklist: PmMasterChecklist = {
      id: editingChecklist ? editingChecklist.id : `mchk-${Date.now()}`,
      title: title.trim(),
      category: category.trim() || 'General Maintenance',
      frequency,
      machineId: firstM?.id,
      machineCode: firstM?.code,
      machineName: firstM?.name,
      machineIds: assignedMachines.map(m => m.id),
      machineCodes: assignedMachines.map(m => m.code),
      machineNames: assignedMachines.map(m => m.name),
      items,
      createdAt: editingChecklist ? editingChecklist.createdAt : new Date().toISOString()
    };

    StorageService.savePmMasterChecklist(updatedChecklist, currentUser);

    // Sync to existing PM schedules that are associated with this checklist or these machines
    schedules.forEach(sch => {
      const matchMaster = sch.masterChecklistId === updatedChecklist.id || 
                          assignedMachines.some(m => m.id === sch.machineId && sch.frequency === frequency);
      if (matchMaster) {
        StorageService.savePmSchedule({
          ...sch,
          masterChecklistId: updatedChecklist.id,
          checklist: items
        }, currentUser);
      }
    });

    setIsModalOpen(false);
    onDataChanged();
  };

  const handleDeleteChecklist = (id: string) => {
    if (confirm('Are you sure you want to delete this master checklist?')) {
      StorageService.deletePmMasterChecklist(id, currentUser);
      onDataChanged();
    }
  };

  const handleSyncToSchedules = (chk: PmMasterChecklist) => {
    let updatedCount = 0;
    schedules.forEach(sch => {
      const isLinked = sch.masterChecklistId === chk.id || 
                       (chk.machineIds && chk.machineIds.includes(sch.machineId) && sch.frequency === chk.frequency);
      if (isLinked) {
        StorageService.savePmSchedule({
          ...sch,
          masterChecklistId: chk.id,
          checklist: chk.items
        }, currentUser);
        updatedCount++;
      }
    });
    alert(`Successfully synced ${chk.items.length} checklist tasks to ${updatedCount} PM schedule(s)!`);
    onDataChanged();
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-sky-400" />
            Master PM Checklist Configuration & Task Settings
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Build standardized maintenance task templates and assign them across single or multiple machines seamlessly.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="bg-sky-600 hover:bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Create Master Checklist</span>
        </button>
      </div>

      {/* Checklist Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {masterChecklists.map(chk => {
          // Resolve machine names array
          const mNames = chk.machineNames && chk.machineNames.length > 0 
            ? chk.machineNames 
            : chk.machineName ? [chk.machineName] : ['All Equipment'];

          return (
            <div key={chk.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
              
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <span className="bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded text-[10px] font-bold">
                      {chk.frequency} • {chk.category}
                    </span>
                    <h4 className="font-bold text-white text-sm mt-1">{chk.title}</h4>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleOpenModal(chk)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded"
                      title="Edit Checklist"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteChecklist(chk.id)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-rose-400 rounded"
                      title="Delete Checklist"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Assigned Machines */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Assigned Equipment ({mNames.length}):
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {mNames.map((mn, idx) => (
                      <span key={idx} className="bg-slate-800 border border-slate-700 text-slate-300 px-2 py-0.5 rounded text-[10px] font-medium flex items-center gap-1">
                        <Boxes className="w-3 h-3 text-amber-400" />
                        <span>{mn}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tasks List */}
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-300 border-b border-slate-800 pb-1.5">
                    <span>Configured Inspection Tasks ({chk.items.length})</span>
                    <button
                      onClick={() => handleSyncToSchedules(chk)}
                      className="text-[10px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-bold"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Sync to Active PMs</span>
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {chk.items.map((item, idx) => (
                      <div key={`${chk.id}-${item.id}-${idx}`} className="text-xs bg-slate-900 p-2 rounded border border-slate-800 flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <span className="bg-slate-800 text-slate-400 font-mono text-[10px] px-1.5 py-0.5 rounded shrink-0">
                            #{idx + 1}
                          </span>
                          <div>
                            <p className="font-medium text-slate-200">{item.task}</p>
                            {item.expectedStandard && (
                              <p className="text-[10px] text-sky-400">Std: {item.expectedStandard}</p>
                            )}
                          </div>
                        </div>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase shrink-0 ${
                          item.type === 'MEASURE' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' :
                          item.type === 'LUBRICATE' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                          item.type === 'REPLACE' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                          'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                        }`}>
                          {item.type}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-500">
                <span>Created {new Date(chk.createdAt).toLocaleDateString()}</span>
                <span className="text-emerald-400 font-semibold">Active Master Checklist Template</span>
              </div>

            </div>
          );
        })}
      </div>

      {/* Edit / Create Master Checklist Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl shadow-2xl p-6 text-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-sky-400" />
                {editingChecklist ? 'Edit Master Checklist Template' : 'Create New Master PM Checklist'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveChecklist} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Checklist Title *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Monthly CNC Spindle & Calibration"
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Category</label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="e.g. Mechanical"
                      className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Frequency *</label>
                    <select
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value as PmFrequency)}
                      className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                    >
                      <option value="DAILY">DAILY</option>
                      <option value="WEEKLY">WEEKLY</option>
                      <option value="MONTHLY">MONTHLY</option>
                      <option value="QUARTERLY">QUARTERLY</option>
                      <option value="RUNNING_HOURS">RUNNING HOURS</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Assign Multiple Machines */}
              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                    <Boxes className="w-3.5 h-3.5" />
                    Assign to Equipment ({selectedMachineIds.length} Selected)
                  </label>
                  <button
                    type="button"
                    onClick={handleSelectAllMachines}
                    className="text-[10px] text-sky-400 hover:underline font-bold"
                  >
                    {selectedMachineIds.length === machines.length ? 'Deselect All' : 'Select All Equipment'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                  {machines.map(m => {
                    const isSel = selectedMachineIds.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMachineSelection(m.id)}
                        className={`p-2 rounded text-left text-xs border flex items-center justify-between transition-all ${
                          isSel
                            ? 'bg-sky-950/80 border-sky-500 text-sky-200 font-semibold'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <div className="truncate">
                          <span className="font-bold">{m.code}</span> - {m.name}
                        </div>
                        {isSel && <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0 ml-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Task Items Builder */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <ListPlus className="w-4 h-4 text-emerald-400" />
                    Inspection Tasks & Expected Standards ({items.length})
                  </h4>
                </div>

                {/* Add New Task Form */}
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Task description (e.g. Inspect hydraulic oil level)..."
                      value={newTask}
                      onChange={(e) => setNewTask(e.target.value)}
                      className="sm:col-span-2 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                    />
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as any)}
                      className="bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                    >
                      <option value="CHECK">CHECK</option>
                      <option value="MEASURE">MEASURE</option>
                      <option value="LUBRICATE">LUBRICATE</option>
                      <option value="REPLACE">REPLACE</option>
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Expected standard or parameter limit (optional)..."
                      value={newStandard}
                      onChange={(e) => setNewStandard(e.target.value)}
                      className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                    />
                    <button
                      type="button"
                      onClick={handleAddTask}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Task</span>
                    </button>
                  </div>
                </div>

                {/* Task Items List */}
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {items.map((it, idx) => (
                    <div key={`${it.id}-${idx}`} className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between text-xs gap-3">
                      <div className="flex items-start gap-2 flex-1">
                        <span className="bg-slate-800 text-slate-400 font-mono text-[10px] px-1.5 py-0.5 rounded">
                          #{idx + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-200">{it.task}</p>
                          {it.expectedStandard && (
                            <p className="text-[10px] text-sky-400">Standard: {it.expectedStandard}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 uppercase border border-slate-700">
                          {it.type}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTask(it.id)}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-800">
                <button
                  type="submit"
                  className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-semibold py-2.5 rounded text-xs flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Master Checklist & Sync PMs</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-slate-800 text-slate-300 font-semibold px-4 py-2 rounded text-xs"
                >
                  Cancel
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
