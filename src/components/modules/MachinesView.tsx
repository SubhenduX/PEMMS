import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Cpu, 
  QrCode, 
  Edit, 
  Trash2, 
  FileText, 
  History, 
  Wrench, 
  Calendar, 
  Boxes, 
  Clock, 
  ArrowLeft, 
  CheckCircle2, 
  AlertTriangle,
  X,
  Printer,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { StorageService } from '../../services/storage';
import { ApiService } from '../../services/api';
import { Machine, User, MachineStatus, MachineCriticality } from '../../types';
import { Pagination } from '../common/Pagination';

interface MachinesViewProps {
  currentUser: User;
  selectedMachineId?: string | null;
  onSelectMachine: (id: string | null) => void;
  onDataChanged: () => void;
}

export const MachinesView: React.FC<MachinesViewProps> = ({
  currentUser,
  selectedMachineId,
  onSelectMachine,
  onDataChanged
}) => {
  const machines = StorageService.getMachines();
  const settings = StorageService.getSettings();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [active360Tab, setActive360Tab] = useState<'hmr' | 'breakdowns' | 'pm' | 'parts' | 'logs' | 'docs'>('hmr');

  // Add/Edit Machine Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingMachine, setEditingMachine] = useState<Machine | null>(null);

  // QR Modal State
  const [qrModalMachine, setQrModalMachine] = useState<Machine | null>(null);

  // Add Equipment Document Modal State
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState('MANUAL');
  const [docUrl, setDocUrl] = useState('');

  // Form State
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formDepartment, setFormDepartment] = useState(settings.departments[0] || 'Machining');
  const [formArea, setFormArea] = useState(settings.areas[0] || 'Bay 1');
  const [formMake, setFormMake] = useState('');
  const [formModel, setFormModel] = useState('');
  const [formSerial, setFormSerial] = useState('');
  const [formCriticality, setFormCriticality] = useState<MachineCriticality>('MEDIUM');
  const [formStatus, setFormStatus] = useState<MachineStatus>('RUNNING');
  const [formHmr, setFormHmr] = useState(0);
  const [formPhotoUrl, setFormPhotoUrl] = useState('');

  const activeMachine = selectedMachineId ? StorageService.getMachineById(selectedMachineId) : null;

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const filteredMachines = machines.filter(m => {
    const matchesSearch = 
      m.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.make.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = filterDept === 'ALL' || m.department === filterDept;
    const matchesStatus = filterStatus === 'ALL' || m.status === filterStatus;
    return matchesSearch && matchesDept && matchesStatus;
  });

  const paginatedMachines = filteredMachines.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleOpenAddModal = (m?: Machine) => {
    if (m) {
      setEditingMachine(m);
      setFormCode(m.code);
      setFormName(m.name);
      setFormDepartment(m.department);
      setFormArea(m.area);
      setFormMake(m.make);
      setFormModel(m.model);
      setFormSerial(m.serialNumber);
      setFormCriticality(m.criticality);
      setFormStatus(m.status);
      setFormHmr(m.runningHmr);
      setFormPhotoUrl(m.photoUrl || '');
    } else {
      setEditingMachine(null);
      setFormCode(`MCH-${Math.floor(100 + Math.random() * 900)}`);
      setFormName('');
      setFormDepartment(settings.departments[0] || 'Machining');
      setFormArea(settings.areas[0] || 'Bay 1');
      setFormMake('');
      setFormModel('');
      setFormSerial('');
      setFormCriticality('MEDIUM');
      setFormStatus('RUNNING');
      setFormHmr(0);
      setFormPhotoUrl('');
    }
    setIsAddModalOpen(true);
  };

  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPhoto(true);
    try {
      const res = await ApiService.uploadFile(file, 'machines');
      setFormPhotoUrl(res.url);
    } catch (err) {
      console.error('Failed to upload machine photo to R2:', err);
      alert('Machine photo upload to R2 failed. Please try again.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSaveMachine = (e: React.FormEvent) => {
    e.preventDefault();
    const machineData: Machine = {
      id: editingMachine?.id ?? '',
      code: formCode || `MCH-${Math.floor(100 + Math.random() * 900)}`,
      name: formName || 'Unnamed Machine',
      department: formDepartment,
      area: formArea,
      make: formMake,
      model: formModel,
      serialNumber: formSerial,
      installationDate: editingMachine?.installationDate || new Date().toISOString().split('T')[0],
      criticality: formCriticality,
      status: formStatus,
      runningHmr: Number(formHmr),
      lastHmrUpdate: new Date().toISOString().split('T')[0],
      photoUrl: formPhotoUrl || editingMachine?.photoUrl || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
      documents: editingMachine?.documents || [],
      specs: editingMachine?.specs || { Power: '25 kW', Voltage: '415V' },
      createdAt: editingMachine?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    StorageService.saveMachine(machineData, currentUser);
    setIsAddModalOpen(false);
    onDataChanged();
  };

  const handleDeleteMachine = (m: Machine, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete Machine ${m.code}?`)) {
      StorageService.deleteMachine(m.id, currentUser);
      if (selectedMachineId === m.id) onSelectMachine(null);
      onDataChanged();
    }
  };

  const handleToggleStatus = (m: Machine, newStatus: MachineStatus, e: React.MouseEvent) => {
    e.stopPropagation();
    StorageService.updateMachineStatus(m.id, newStatus, currentUser);
    onDataChanged();
  };

  const handleSaveDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMachine || !docTitle.trim()) return;

    const newDoc = {
      id: `doc-${Date.now()}`,
      title: docTitle.trim(),
      type: docType as any,
      uploadedAt: new Date().toISOString().split('T')[0],
      url: docUrl || '#'
    };

    const updatedMachine: Machine = {
      ...activeMachine,
      documents: [...(activeMachine.documents || []), newDoc],
      updatedAt: new Date().toISOString()
    };

    StorageService.saveMachine(updatedMachine, currentUser);
    setIsDocModalOpen(false);
    setDocTitle('');
    setDocUrl('');
    onDataChanged();
  };

  // If a Machine 360 view is active
  if (activeMachine) {
    const hmrLogs = StorageService.getHmrLogs().filter(h => h.machineId === activeMachine.id || h.machineCode === activeMachine.code);
    const bds = StorageService.getBreakdowns().filter(b => b.machineId === activeMachine.id || b.machineCode === activeMachine.code);
    const pms = StorageService.getPmSchedules().filter(p => p.machineId === activeMachine.id || p.machineCode === activeMachine.code);
    const pmExecutions = StorageService.getPmExecutions().filter(p => p.machineId === activeMachine.id || p.machineCode === activeMachine.code);
    const dailyLogs = StorageService.getDailyLogs().filter(l => l.machineId === activeMachine.id || l.machineCode === activeMachine.code);
    const machinePartsUsed = StorageService.getSparePartsUsed().filter(u => u.machineId === activeMachine.id || u.machineCode === activeMachine.code);

    return (
      <div className="space-y-6">
        
        {/* Back Button & 360 Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 print:hidden">
          <button
            onClick={() => onSelectMachine(null)}
            className="flex items-center gap-2 text-xs font-semibold text-sky-400 hover:text-sky-300 bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Machine Roster</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-lg text-xs font-semibold"
            >
              <Printer className="w-4 h-4 text-sky-400" />
              <span>Print PDF Report</span>
            </button>

            <button
              onClick={() => setQrModalMachine(activeMachine)}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-lg text-xs font-semibold"
            >
              <QrCode className="w-4 h-4 text-sky-400" />
              <span>Print QR Label</span>
            </button>

            <button
              onClick={() => handleOpenAddModal(activeMachine)}
              className="flex items-center gap-1.5 bg-sky-600 hover:bg-sky-500 text-white px-3 py-2 rounded-lg text-xs font-semibold"
            >
              <Edit className="w-4 h-4" />
              <span>Edit Specs</span>
            </button>
          </div>
        </div>

        {/* PRINT ONLY: 2-Page Machine Report */}
        <div className="hidden print:block space-y-6 bg-white text-black p-4">
          {/* PAGE 1: Machine Profile & Specs */}
          <div className="page-break-after space-y-4">
            <div className="border-b-2 border-black pb-3 flex justify-between items-center">
              <div>
                <h1 className="text-xl font-black uppercase tracking-wide text-black">Amrut Distilleries</h1>
                <p className="text-xs font-semibold text-gray-700">Machine Equipment Master Specification Record • Maintenance Dept</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-black font-mono">{activeMachine.code}</span>
                <p className="text-[10px] text-gray-500">Report Date: {new Date().toLocaleDateString()}</p>
              </div>
            </div>

            <div className="flex gap-4 items-start border p-3 rounded border-gray-300">
              <img
                src={activeMachine.photoUrl || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'}
                alt={activeMachine.name}
                className="w-32 h-32 object-cover border border-gray-400 rounded"
              />
              <div className="space-y-1 text-xs">
                <h2 className="text-lg font-black text-black">{activeMachine.name}</h2>
                <p><strong>Department:</strong> {activeMachine.department} &bull; <strong>Area:</strong> {activeMachine.area}</p>
                <p><strong>Status:</strong> {activeMachine.status} &bull; <strong>Criticality:</strong> {activeMachine.criticality}</p>
                <p><strong>Running HMR:</strong> {activeMachine.runningHmr.toFixed(1)} hrs (Last log: {activeMachine.lastHmrUpdate})</p>
                <p><strong>Make:</strong> {activeMachine.make} &bull; <strong>Model:</strong> {activeMachine.model}</p>
                <p><strong>Serial No:</strong> {activeMachine.serialNumber} &bull; <strong>Installed:</strong> {activeMachine.installationDate}</p>
              </div>
            </div>

            <div className="border p-3 rounded border-gray-300 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-black border-b pb-1">Technical Specifications</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {Object.entries(activeMachine.specs || {}).map(([k, v]) => (
                  <div key={k}><strong className="text-gray-700">{k}:</strong> {v}</div>
                ))}
              </div>
            </div>
          </div>

          {/* PAGE 2: Historical Logs (Last 25) */}
          <div className="space-y-4">
            <div className="border-b-2 border-black pb-2 flex justify-between items-center">
              <h2 className="text-sm font-bold uppercase tracking-wider">Page 2: Recent Logs & Maintenance Records (Last 25)</h2>
              <span className="text-xs font-mono">{activeMachine.code} - {activeMachine.name}</span>
            </div>

            {/* Daily HMR Logs */}
            <div className="space-y-1">
              <h3 className="text-xs font-bold uppercase text-gray-800 border-b border-gray-300 pb-0.5">Daily HMR Log Entries (Last 25)</h3>
              <table className="w-full text-[10px] text-left border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-100 border-b border-gray-300">
                    <th className="p-1 border-r">Date / Time</th>
                    <th className="p-1 border-r">Current HMR</th>
                    <th className="p-1 border-r">Operating Hours</th>
                    <th className="p-1 border-r">Shift</th>
                    <th className="p-1">Logged By</th>
                  </tr>
                </thead>
                <tbody>
                  {hmrLogs.slice(0, 25).map((l, i) => (
                    <tr key={`prt-hmr-${l.id}-${i}`} className="border-b border-gray-200">
                      <td className="p-1 border-r">{new Date(l.loggedAt).toLocaleString()}</td>
                      <td className="p-1 border-r font-bold">{l.currentHmr} hrs</td>
                      <td className="p-1 border-r">+{l.operatingHours} hrs</td>
                      <td className="p-1 border-r">{l.shift}</td>
                      <td className="p-1">{l.loggedBy}</td>
                    </tr>
                  ))}
                  {hmrLogs.length === 0 && <tr><td colSpan={5} className="p-1 text-gray-500 italic">No HMR logs recorded</td></tr>}
                </tbody>
              </table>
            </div>

            {/* Breakdowns */}
            <div className="space-y-1">
              <h3 className="text-xs font-bold uppercase text-gray-800 border-b border-gray-300 pb-0.5">Breakdowns & Maintenance Repairs (Last 25)</h3>
              <table className="w-full text-[10px] text-left border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-100 border-b border-gray-300">
                    <th className="p-1 border-r">BD Code</th>
                    <th className="p-1 border-r">Failure Mode</th>
                    <th className="p-1 border-r">Status</th>
                    <th className="p-1 border-r">Start Time</th>
                    <th className="p-1 border-r">Reported By</th>
                    <th className="p-1">Assigned Technician</th>
                  </tr>
                </thead>
                <tbody>
                  {bds.slice(0, 25).map((b, i) => (
                    <tr key={`prt-bd-${b.id}-${i}`} className="border-b border-gray-200">
                      <td className="p-1 border-r font-bold">{b.code}</td>
                      <td className="p-1 border-r">{b.failureMode}</td>
                      <td className="p-1 border-r font-bold">{b.status}</td>
                      <td className="p-1 border-r">{new Date(b.downtimeStart).toLocaleString()}</td>
                      <td className="p-1 border-r">{b.reportedBy}</td>
                      <td className="p-1">{b.assignedTo || 'Unassigned'}</td>
                    </tr>
                  ))}
                  {bds.length === 0 && <tr><td colSpan={6} className="p-1 text-gray-500 italic">No breakdowns recorded</td></tr>}
                </tbody>
              </table>
            </div>

            {/* PM History */}
            <div className="space-y-1">
              <h3 className="text-xs font-bold uppercase text-gray-800 border-b border-gray-300 pb-0.5">PM Execution History (Last 25)</h3>
              <table className="w-full text-[10px] text-left border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-100 border-b border-gray-300">
                    <th className="p-1 border-r">PM Code</th>
                    <th className="p-1 border-r">Title</th>
                    <th className="p-1 border-r">Executed Date</th>
                    <th className="p-1 border-r">Executed HMR</th>
                    <th className="p-1">Executed By</th>
                  </tr>
                </thead>
                <tbody>
                  {pmExecutions.slice(0, 25).map((pe, i) => (
                    <tr key={`prt-pe-${pe.id}-${i}`} className="border-b border-gray-200">
                      <td className="p-1 border-r font-bold">{pe.code}</td>
                      <td className="p-1 border-r">{pe.scheduleTitle || pe.title}</td>
                      <td className="p-1 border-r">{new Date(pe.executedAt).toLocaleString()}</td>
                      <td className="p-1 border-r">{pe.executedHmr} hrs</td>
                      <td className="p-1">{pe.executedBy || pe.technicianName}</td>
                    </tr>
                  ))}
                  {pmExecutions.length === 0 && <tr><td colSpan={5} className="p-1 text-gray-500 italic">No PM executions recorded</td></tr>}
                </tbody>
              </table>
            </div>

            {/* Shift Activity Logs */}
            <div className="space-y-1">
              <h3 className="text-xs font-bold uppercase text-gray-800 border-b border-gray-300 pb-0.5">Shift Activity Logs (Last 25)</h3>
              <table className="w-full text-[10px] text-left border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-100 border-b border-gray-300">
                    <th className="p-1 border-r">Date</th>
                    <th className="p-1 border-r">Shift</th>
                    <th className="p-1 border-r">Operator</th>
                    <th className="p-1">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {dailyLogs.slice(0, 25).map((dl, i) => (
                    <tr key={`prt-dl-${dl.id}-${i}`} className="border-b border-gray-200">
                      <td className="p-1 border-r">{dl.date}</td>
                      <td className="p-1 border-r">{dl.shift}</td>
                      <td className="p-1 border-r">{dl.operatorName}</td>
                      <td className="p-1 truncate max-w-xs">{dl.remarks}</td>
                    </tr>
                  ))}
                  {dailyLogs.length === 0 && <tr><td colSpan={4} className="p-1 text-gray-500 italic">No shift logs recorded</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Machine 360 Overview Header Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg grid grid-cols-1 md:grid-cols-3 gap-6 print:hidden">
          
          <div className="flex items-center gap-4">
            <img
              src={activeMachine.photoUrl || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'}
              alt={activeMachine.name}
              className="w-24 h-24 rounded-lg object-cover border border-slate-700"
            />
            <div>
              <span className="text-xs font-extrabold text-sky-400 tracking-wider uppercase">{activeMachine.code}</span>
              <h2 className="text-lg font-bold text-white">{activeMachine.name}</h2>
              <p className="text-xs text-slate-400">{activeMachine.department} &bull; {activeMachine.area}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  activeMachine.status === 'RUNNING' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                  activeMachine.status === 'DOWN' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-amber-500/20 text-amber-400'
                }`}>
                  {activeMachine.status}
                </span>
                <span className="text-xs text-slate-400 font-medium">Criticality: <strong className="text-slate-200">{activeMachine.criticality}</strong></span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-2">
            <p className="text-xs font-semibold text-slate-400">Technical Attributes</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div><span className="text-slate-500">Make:</span> <strong className="text-slate-200">{activeMachine.make}</strong></div>
              <div><span className="text-slate-500">Model:</span> <strong className="text-slate-200">{activeMachine.model}</strong></div>
              <div><span className="text-slate-500">Serial #:</span> <strong className="text-slate-200">{activeMachine.serialNumber}</strong></div>
              <div><span className="text-slate-500">Installed:</span> <strong className="text-slate-200">{activeMachine.installationDate}</strong></div>
            </div>
          </div>

          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400">Hour Meter Reading (HMR)</p>
              <p className="text-2xl font-extrabold text-sky-400 mt-1">{(activeMachine.runningHmr ?? 0).toFixed(1)} <span className="text-xs font-medium text-slate-400">Hours</span></p>
            </div>
            <p className="text-[11px] text-slate-500">Last HMR Logged: {activeMachine.lastHmrUpdate}</p>
          </div>

        </div>

        {/* 360 Tabs Navigation */}
        <div className="flex border-b border-slate-800 gap-2 text-xs font-semibold overflow-x-auto print:hidden">
          {[
            { id: 'hmr', label: 'HMR History', icon: Clock, count: hmrLogs.length },
            { id: 'breakdowns', label: 'Breakdowns', icon: Wrench, count: bds.length },
            { id: 'pm', label: 'PM History', icon: Calendar, count: pmExecutions.length + pms.length },
            { id: 'parts', label: 'Parts Used', icon: Boxes, count: machinePartsUsed.length },
            { id: 'logs', label: 'Shift Logs', icon: FileText, count: dailyLogs.length },
            { id: 'docs', label: 'Documents', icon: FileText, count: (activeMachine.documents || []).length },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActive360Tab(tab.id as any);
                  setCurrentPage(1);
                }}
                className={`py-2.5 px-4 flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
                  active360Tab === tab.id
                    ? 'border-sky-500 text-sky-400 bg-sky-500/10'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span className="bg-slate-800 text-slate-300 px-1.5 py-0.2 text-[10px] rounded-full">{tab.count}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* 360 Tab Content */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm min-h-[250px] print:hidden">
          {active360Tab === 'hmr' && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Historical Hour Meter Logs</h4>
              {hmrLogs.length === 0 ? (
                <p className="text-xs text-slate-500">No HMR logs recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {hmrLogs.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((l, idx) => (
                    <div key={`mch-hmr-${l.id}-${idx}`} className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-sky-400">{l.currentHmr} hrs</span>
                        <span className="text-slate-400 ml-2">(+{l.operatingHours} operating hrs)</span>
                      </div>
                      <div className="text-slate-400 text-[11px]">
                        Logged by <strong className="text-slate-200">{l.loggedBy}</strong> &bull; {new Date(l.loggedAt).toLocaleString()}
                      </div>
                    </div>
                  ))}
                  {hmrLogs.length > pageSize && (
                    <Pagination
                      currentPage={currentPage}
                      totalPages={Math.ceil(hmrLogs.length / pageSize)}
                      onPageChange={setCurrentPage}
                    />
                  )}
                </div>
              )}
            </div>
          )}

          {active360Tab === 'breakdowns' && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Breakdown History</h4>
              {bds.length === 0 ? (
                <p className="text-xs text-slate-500">No breakdowns logged for this machine.</p>
              ) : (
                <div className="space-y-2">
                  {bds.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((b, idx) => (
                    <div key={`mch-bd-${b.id}-${idx}`} className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60 text-xs space-y-1">
                      <div className="flex items-center justify-between font-bold">
                        <span className={b.status === 'COMPLETED' || b.status === 'CLOSED' ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                          {b.code} - {b.failureMode}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          b.status === 'COMPLETED' || b.status === 'CLOSED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                          b.status === 'IN_PROGRESS' || b.status === 'TESTING' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                          'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        }`}>
                          {b.status}
                        </span>
                      </div>
                      <p className="text-slate-300">{b.failureDescription}</p>
                      {b.rootCause && <p className="text-slate-400 text-[11px]"><strong className="text-slate-200">Root Cause:</strong> {b.rootCause}</p>}
                    </div>
                  ))}
                  {bds.length > pageSize && (
                    <Pagination
                      currentPage={currentPage}
                      totalPages={Math.ceil(bds.length / pageSize)}
                      onPageChange={setCurrentPage}
                    />
                  )}
                </div>
              )}
            </div>
          )}

          {active360Tab === 'pm' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">Executed PM History ({pmExecutions.length})</h4>
                {pmExecutions.length === 0 ? (
                  <p className="text-xs text-slate-500">No PM executions logged for this machine yet.</p>
                ) : (
                  <div className="space-y-2">
                    {pmExecutions.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((pe, idx) => (
                      <div key={`mch-pm-exe-${pe.id}-${idx}`} className="bg-slate-800/80 p-3.5 rounded-lg border border-slate-700/80 text-xs space-y-2">
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-emerald-400">{pe.code} - {pe.scheduleTitle || pe.title || 'Executed PM'}</span>
                          <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded text-[10px]">COMPLETED</span>
                        </div>
                        <p className="text-slate-300 text-[11px]">
                          Executed by <strong className="text-slate-100">{pe.executedBy || pe.technicianName}</strong> &bull; Date: {new Date(pe.executedAt).toLocaleString()} &bull; HMR: {pe.executedHmr} hrs
                        </p>
                        {pe.generalRemarks && <p className="text-slate-400 text-[11px] italic">"{pe.generalRemarks}"</p>}
                      </div>
                    ))}
                    {pmExecutions.length > pageSize && (
                      <Pagination
                        currentPage={currentPage}
                        totalPages={Math.ceil(pmExecutions.length / pageSize)}
                        onPageChange={setCurrentPage}
                      />
                    )}
                  </div>
                )}
              </div>

              <div className="border-t border-slate-800 pt-3">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">Configured PM Schedules ({pms.length})</h4>
                {pms.length === 0 ? (
                  <p className="text-xs text-slate-500">No PM schedules configured.</p>
                ) : (
                  <div className="space-y-2">
                    {pms.map((p, idx) => (
                      <div key={`mch-pm-${p.id}-${idx}`} className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60 text-xs flex justify-between items-center">
                        <div>
                          <p className="font-bold text-amber-400">{p.code} - {p.title}</p>
                          <p className="text-slate-400 text-[11px]">Frequency: {p.frequency} &bull; Next Due: {p.nextDueAt}</p>
                        </div>
                        <span className="bg-amber-500/20 text-amber-300 px-2.5 py-1 rounded-full text-[10px] font-bold border border-amber-500/30">
                          {p.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {active360Tab === 'parts' && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Spare Parts Used Log ({machinePartsUsed.length})</h4>
              {machinePartsUsed.length === 0 ? (
                <p className="text-xs text-slate-500">No spare parts recorded for this machine.</p>
              ) : (
                <div className="space-y-2">
                  {machinePartsUsed.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((pu, idx) => (
                    <div key={`mch-part-${pu.id}-${idx}`} className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60 text-xs flex items-center justify-between">
                      <div>
                        <p className="font-bold text-sky-400">{pu.partNumber} - {pu.partName}</p>
                        <p className="text-slate-400 text-[11px]">Used By: {pu.usedBy || pu.technicianName} &bull; Date: {pu.dateUsed}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-slate-200">{pu.quantity} Units</p>
                        <p className="text-emerald-400 font-bold text-[11px]">₹{pu.totalCost}</p>
                      </div>
                    </div>
                  ))}
                  {machinePartsUsed.length > pageSize && (
                    <Pagination
                      currentPage={currentPage}
                      totalPages={Math.ceil(machinePartsUsed.length / pageSize)}
                      onPageChange={setCurrentPage}
                    />
                  )}
                </div>
              )}
            </div>
          )}

          {active360Tab === 'logs' && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Shift Activity Logs ({dailyLogs.length})</h4>
              {dailyLogs.length === 0 ? (
                <p className="text-xs text-slate-500">No shift log entries recorded for this machine.</p>
              ) : (
                <div className="space-y-2">
                  {dailyLogs.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((log, idx) => (
                    <div key={`mch-log-${log.id}-${idx}`} className="bg-slate-800/60 p-3 rounded-lg border border-slate-700/60 text-xs space-y-1">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-sky-400">{log.date} &bull; {log.shift}</span>
                        <span className="text-slate-400">Operator: <strong className="text-slate-200">{log.operatorName}</strong></span>
                      </div>
                      <p className="text-slate-300">{log.remarks}</p>
                      {(log.linkedBreakdownCode || log.linkedPmTaskCode) && (
                        <div className="flex gap-2 text-[10px] mt-1">
                          {log.linkedBreakdownCode && <span className="bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded border border-rose-500/30">Linked BD: {log.linkedBreakdownCode}</span>}
                          {log.linkedPmTaskCode && <span className="bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">Linked PM: {log.linkedPmTaskCode}</span>}
                        </div>
                      )}
                    </div>
                  ))}
                  {dailyLogs.length > pageSize && (
                    <Pagination
                      currentPage={currentPage}
                      totalPages={Math.ceil(dailyLogs.length / pageSize)}
                      onPageChange={setCurrentPage}
                    />
                  )}
                </div>
              )}
            </div>
          )}

          {active360Tab === 'docs' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Equipment Documents & Manuals</h4>
                <button
                  onClick={() => setIsDocModalOpen(true)}
                  className="bg-sky-600 hover:bg-sky-500 text-white font-semibold px-3 py-1.5 rounded text-xs flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Document</span>
                </button>
              </div>

              {(activeMachine.documents || []).length === 0 ? (
                <p className="text-xs text-slate-500">No documents attached yet. Click "Add Document" to upload manual or electrical drawings.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(activeMachine.documents || []).map((d, idx) => (
                    <div key={`mch-doc-${d.id}-${idx}`} className="bg-slate-800 p-3 rounded-lg border border-slate-700 text-xs flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-200">{d.title}</p>
                        <p className="text-slate-400 text-[10px]">{d.type} &bull; Uploaded {d.uploadedAt}</p>
                      </div>
                      <a href={d.url || '#'} target="_blank" rel="noreferrer" className="text-sky-400 hover:underline font-semibold text-[11px]">View / Download</a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Add Document Modal */}
        {isDocModalOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-white">Add Equipment Document / Manual</h3>
                <button onClick={() => setIsDocModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveDocument} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Document Title *</label>
                  <input
                    type="text"
                    placeholder="e.g. Spindle Assembly Maintenance Manual v2"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Document Type</label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                  >
                    <option value="MANUAL">OEM User Manual</option>
                    <option value="ELECTRICAL_DIAGRAM">Electrical & Hydraulic Diagram</option>
                    <option value="SOP">Standard Operating Procedure (SOP)</option>
                    <option value="CALIBRATION_CERT">Calibration Certificate</option>
                    <option value="WARRANTY">Warranty & Invoice</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Document File URL / Drive Link</label>
                  <input
                    type="text"
                    placeholder="https://drive.google.com/..."
                    value={docUrl}
                    onChange={(e) => setDocUrl(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsDocModalOpen(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold rounded-lg text-xs"
                  >
                    Save Document
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    );
  }

  // Standard Machine Roster View
  return (
    <div className="space-y-6">
      
      {/* Top Filter & Add Machine Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm">
        
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Filter machine name, ID, make..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs pl-9 pr-3 py-2 rounded-lg focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Department Filter */}
          <select
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs py-2 px-3 rounded-lg focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            {settings.departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs py-2 px-3 rounded-lg focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="RUNNING">RUNNING</option>
            <option value="IDLE">IDLE</option>
            <option value="DOWN">DOWN</option>
            <option value="UNDER_MAINTENANCE">UNDER_MAINTENANCE</option>
          </select>
        </div>

        <button
          onClick={() => handleOpenAddModal()}
          className="w-full sm:w-auto bg-sky-600 hover:bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Machine</span>
        </button>

      </div>

      {/* Machine Roster Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-sky-400" />
            Machine Equipment Directory ({filteredMachines.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/60 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-3.5">Machine ID & Name</th>
                <th className="p-3.5">Area / Dept</th>
                <th className="p-3.5">Make & Model</th>
                <th className="p-3.5">Running HMR</th>
                <th className="p-3.5">Criticality</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {paginatedMachines.map(m => (
                <tr
                  key={m.id}
                  onClick={() => onSelectMachine(m.id)}
                  className="hover:bg-slate-800/60 cursor-pointer transition-colors"
                >
                  <td className="p-3.5">
                    <div className="font-bold text-sky-400">{m.code}</div>
                    <div className="text-slate-200 font-medium">{m.name}</div>
                  </td>

                  <td className="p-3.5">
                    <div className="text-slate-300">{m.department}</div>
                    <div className="text-slate-500 text-[11px]">{m.area}</div>
                  </td>

                  <td className="p-3.5">
                    <div className="text-slate-200">{m.make}</div>
                    <div className="text-slate-500 text-[11px]">{m.model}</div>
                  </td>

                  <td className="p-3.5 font-bold text-slate-200">
                    {(m.runningHmr ?? 0).toFixed(1)} hrs
                  </td>

                  <td className="p-3.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      m.criticality === 'HIGH' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {m.criticality}
                    </span>
                  </td>

                  <td className="p-3.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      m.status === 'RUNNING' ? 'bg-emerald-500/20 text-emerald-400' :
                      m.status === 'DOWN' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {m.status}
                    </span>
                  </td>

                  <td className="p-3.5 text-right space-x-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setQrModalMachine(m);
                      }}
                      className="p-1.5 hover:bg-slate-700 text-slate-300 rounded"
                      title="Print QR Tag"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleOpenAddModal(m)}
                      className="p-1.5 hover:bg-slate-700 text-sky-400 rounded"
                      title="Edit"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={(e) => handleDeleteMachine(m, e)}
                      className="p-1.5 hover:bg-slate-700 text-rose-400 rounded"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination
          totalItems={filteredMachines.length}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Add / Edit Machine Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-xl shadow-2xl p-6 text-slate-200">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-sm font-bold text-white">
                {editingMachine ? `Edit Equipment Specs: ${editingMachine.code}` : 'Register New Machine Equipment'}
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMachine} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Machine Code</label>
                  <input
                    type="text"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="e.g. MCH-101"
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Machine Name</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Tetra Pak A3 Flex"
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Department</label>
                  <select
                    value={formDepartment}
                    onChange={(e) => setFormDepartment(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  >
                    {settings.departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Area / Bay</label>
                  <select
                    value={formArea}
                    onChange={(e) => setFormArea(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  >
                    {settings.areas.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Make</label>
                  <input
                    type="text"
                    value={formMake}
                    onChange={(e) => setFormMake(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Model</label>
                  <input
                    type="text"
                    value={formModel}
                    onChange={(e) => setFormModel(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Serial Number</label>
                  <input
                    type="text"
                    value={formSerial}
                    onChange={(e) => setFormSerial(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Criticality</label>
                  <select
                    value={formCriticality}
                    onChange={(e) => setFormCriticality(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  >
                    {settings.criticalities.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Initial Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  >
                    {settings.machineStatuses.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Running HMR</label>
                  <input
                    type="number"
                    value={formHmr}
                    onChange={(e) => setFormHmr(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  />
                </div>
              </div>

              {/* Machine Photo Upload Section */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 space-y-2">
                <label className="block text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-sky-400" />
                  Upload Machine Equipment Photo
                </label>
                
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-sky-400" />
                    <span>Choose Image File...</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>

                  <input
                    type="text"
                    placeholder="Or paste photo URL..."
                    value={formPhotoUrl}
                    onChange={(e) => setFormPhotoUrl(e.target.value)}
                    className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                  />
                </div>

                {formPhotoUrl && (
                  <div className="flex items-center gap-3 pt-1">
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-700 bg-slate-900">
                      <img src={formPhotoUrl} alt="Machine preview" className="w-full h-full object-cover" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormPhotoUrl('')}
                      className="text-xs text-rose-400 hover:underline"
                    >
                      Remove photo
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-sky-600 hover:bg-sky-500 text-white font-semibold py-2.5 rounded text-xs"
              >
                Save Machine Equipment
              </button>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Printable Label Modal */}
      {qrModalMachine && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 border border-slate-300 rounded-xl w-full max-w-sm p-6 shadow-2xl text-center space-y-4">
            <div className="border-b border-slate-200 pb-2">
              <h3 className="text-sm font-extrabold uppercase text-slate-800">PLANT EQUIPMENT QR LABEL</h3>
              <p className="text-[10px] text-slate-500">PEMMS Plant Operations &bull; ISO 9001 CMMS</p>
            </div>

            <div className="flex justify-center py-2">
              <QRCodeSVG value={qrModalMachine.code} size={160} level="H" />
            </div>

            <div className="bg-slate-100 p-3 rounded-lg border border-slate-200 text-xs text-left space-y-1">
              <p className="font-extrabold text-sky-700 text-sm">{qrModalMachine.code}</p>
              <p className="font-bold text-slate-800">{qrModalMachine.name}</p>
              <p className="text-[11px] text-slate-600">Location: {qrModalMachine.area}</p>
              <p className="text-[11px] text-slate-600">Serial: {qrModalMachine.serialNumber}</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2 rounded text-xs flex items-center justify-center gap-1"
              >
                <Printer className="w-4 h-4" />
                <span>Print Tag</span>
              </button>
              <button
                onClick={() => setQrModalMachine(null)}
                className="bg-slate-200 text-slate-800 font-semibold px-4 py-2 rounded text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
