import React, { useState } from 'react';
import { X, Wrench, Clock, Tag, ShieldAlert } from 'lucide-react';
import { StorageService } from '../services/storage';
import { User, BreakdownStatus } from '../types';

interface QuickActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onDataChanged: () => void;
}

export const QuickActionModal: React.FC<QuickActionModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onDataChanged
}) => {
  if (!isOpen) return null;

  const machines = StorageService.getMachines();
  const settings = StorageService.getSettings();
  const [activeTab, setActiveTab] = useState<'breakdown' | 'hmr' | 'issue' | 'safety'>('breakdown');

  // Breakdown Form State
  const [bdMachineId, setBdMachineId] = useState(machines[0]?.id || '');
  const [bdFailureMode, setBdFailureMode] = useState(settings.failureModes[0] || '');
  const [bdDescription, setBdDescription] = useState('');
  const [bdPriority, setBdPriority] = useState<'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'>('HIGH');

  // HMR Form State
  const [hmrMachineId, setHmrMachineId] = useState(machines[0]?.id || '');
  const [hmrValue, setHmrValue] = useState<number>(machines[0]?.runningHmr || 0);

  // Issue Form State
  const [issMachineId, setIssMachineId] = useState(machines[0]?.id || '');
  const [issTagColor, setIssTagColor] = useState<'RED' | 'YELLOW'>('YELLOW');
  const [issDescription, setIssDescription] = useState('');
  const [issSeverity, setIssSeverity] = useState<'CRITICAL' | 'MAJOR' | 'MINOR'>('MINOR');

  // Safety Form State
  const [safLocation, setSafLocation] = useState(settings.areas[0] || 'Bay 1');
  const [safType, setSafType] = useState<'NEAR_MISS' | 'UNSAFE_CONDITION' | 'UNSAFE_ACT' | 'HAZARD'>('UNSAFE_CONDITION');
  const [safDescription, setSafDescription] = useState('');
  const [safLoto, setSafLoto] = useState(false);

  const handleReportBreakdown = (e: React.FormEvent) => {
    e.preventDefault();
    const machine = machines.find(m => m.id === bdMachineId);
    if (!machine) return;

    StorageService.saveBreakdown(
      {
        id: '',
        code: '',
        machineId: machine.id,
        machineCode: machine.code,
        machineName: machine.name,
        area: machine.area,
        reportedBy: currentUser.name,
        status: 'REPORTED',
        priority: bdPriority,
        failureMode: bdFailureMode,
        failureDescription: bdDescription,
        downtimeStart: new Date().toISOString(),
        partsUsed: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      currentUser
    );

    onDataChanged();
    onClose();
  };

  const handleLogHmr = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.logHmr(hmrMachineId, Number(hmrValue), currentUser);
    onDataChanged();
    onClose();
  };

  const handleReportIssue = (e: React.FormEvent) => {
    e.preventDefault();
    const machine = machines.find(m => m.id === issMachineId);
    if (!machine) return;

    StorageService.addMachineIssue(
      {
        machineId: machine.id,
        machineCode: machine.code,
        machineName: machine.name,
        reporterName: currentUser.name,
        reportedBy: currentUser.name,
        issueType: 'MECHANICAL',
        tagColor: issTagColor,
        tagType: issTagColor === 'RED' ? 'RED TAG - Engineering' : 'YELLOW TAG - Operator',
        description: issDescription,
        severity: issSeverity,
        status: 'OPEN'
      },
      currentUser
    );

    onDataChanged();
    onClose();
  };

  const handleReportSafety = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.addSafetyIssue(
      {
        location: safLocation,
        department: currentUser.department,
        type: safType,
        description: safDescription,
        reportedBy: currentUser.name,
        lotoRequired: safLoto,
        status: 'OPEN'
      },
      currentUser
    );

    onDataChanged();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg shadow-2xl text-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-sky-500"></span>
            Quick Plant Action
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-4 p-2 bg-slate-950/60 border-b border-slate-800 text-xs font-semibold text-slate-400">
          <button
            onClick={() => setActiveTab('breakdown')}
            className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'breakdown' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'hover:text-slate-200'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Breakdown</span>
          </button>

          <button
            onClick={() => setActiveTab('hmr')}
            className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'hmr' ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30' : 'hover:text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Log HMR</span>
          </button>

          <button
            onClick={() => setActiveTab('issue')}
            className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'issue' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'hover:text-slate-200'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Tag Issue</span>
          </button>

          <button
            onClick={() => setActiveTab('safety')}
            className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'safety' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>EHS Safety</span>
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5">
          {activeTab === 'breakdown' && (
            <form onSubmit={handleReportBreakdown} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Select Machine *</label>
                <select
                  value={bdMachineId}
                  onChange={(e) => setBdMachineId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
                  required
                >
                  {machines.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.code} - {m.name} ({m.area})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Failure Mode *</label>
                  <select
                    value={bdFailureMode}
                    onChange={(e) => setBdFailureMode(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
                  >
                    {settings.failureModes.map(fm => (
                      <option key={fm} value={fm}>{fm}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Priority *</label>
                  <select
                    value={bdPriority}
                    onChange={(e) => setBdPriority(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
                  >
                    <option value="CRITICAL">CRITICAL (Line Stop)</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="LOW">LOW</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Problem Description *</label>
                <textarea
                  value={bdDescription}
                  onChange={(e) => setBdDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe abnormal noise, leaks, alarm codes, or symptoms..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-rose-600 hover:bg-rose-500 text-white font-semibold py-2.5 rounded-lg text-xs transition-colors shadow-sm"
              >
                Submit Breakdown Alert
              </button>
            </form>
          )}

          {activeTab === 'hmr' && (
            <form onSubmit={handleLogHmr} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Select Machine *</label>
                <select
                  value={hmrMachineId}
                  onChange={(e) => {
                    setHmrMachineId(e.target.value);
                    const m = machines.find(x => x.id === e.target.value);
                    if (m) setHmrValue(m.runningHmr);
                  }}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                >
                  {machines.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.code} - {m.name} (Current HMR: {m.runningHmr})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">New Hour Meter Reading (HMR) *</label>
                <input
                  type="number"
                  step="0.1"
                  value={hmrValue}
                  onChange={(e) => setHmrValue(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-sky-600 hover:bg-sky-500 text-white font-semibold py-2.5 rounded-lg text-xs transition-colors shadow-sm"
              >
                Update Running HMR
              </button>
            </form>
          )}

          {activeTab === 'issue' && (
            <form onSubmit={handleReportIssue} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Select Machine *</label>
                <select
                  value={issMachineId}
                  onChange={(e) => setIssMachineId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none"
                >
                  {machines.map(m => (
                    <option key={m.id} value={m.id}>{m.code} - {m.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Tag Type *</label>
                  <select
                    value={issTagColor}
                    onChange={(e) => setIssTagColor(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-xs text-slate-200"
                  >
                    <option value="YELLOW">Yellow Tag (Operator AM Task)</option>
                    <option value="RED">Red Tag (Engineering Tech Required)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Severity *</label>
                  <select
                    value={issSeverity}
                    onChange={(e) => setIssSeverity(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-xs text-slate-200"
                  >
                    <option value="MINOR">Minor</option>
                    <option value="MAJOR">Major</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Defect Description *</label>
                <textarea
                  value={issDescription}
                  onChange={(e) => setIssDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-amber-600 hover:bg-amber-500 text-white font-semibold py-2.5 rounded-lg text-xs"
              >
                Log Defect Tag
              </button>
            </form>
          )}

          {activeTab === 'safety' && (
            <form onSubmit={handleReportSafety} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Location / Area *</label>
                  <select
                    value={safLocation}
                    onChange={(e) => setSafLocation(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-xs text-slate-200"
                  >
                    {settings.areas.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Incident Type *</label>
                  <select
                    value={safType}
                    onChange={(e) => setSafType(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-xs text-slate-200"
                  >
                    <option value="UNSAFE_CONDITION">Unsafe Condition</option>
                    <option value="NEAR_MISS">Near Miss</option>
                    <option value="UNSAFE_ACT">Unsafe Act</option>
                    <option value="HAZARD">Hazardous Material / Oil Leak</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Hazard / Incident Details *</label>
                <textarea
                  value={safDescription}
                  onChange={(e) => setSafDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200"
                  required
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="loto"
                  checked={safLoto}
                  onChange={(e) => setSafLoto(e.target.checked)}
                  className="rounded border-slate-700 text-sky-600 focus:ring-0"
                />
                <label htmlFor="loto" className="text-xs text-slate-300 font-medium cursor-pointer">
                  Requires Lockout / Tagout (LOTO) Isolation
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-lg text-xs"
              >
                Report Safety Incident
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};
