import React, { useState } from 'react';
import { Settings, Save, RotateCcw, Download, Plus, Trash2, Building, MapPin, AlertTriangle, Activity, Wrench } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { User, PlantSettings } from '../../types';

interface SettingsViewProps {
  currentUser: User;
  onDataChanged: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ currentUser, onDataChanged }) => {
  const currentSettings = StorageService.getSettings();

  const [plantName, setPlantName] = useState(currentSettings.plantName);
  const [plantCode, setPlantCode] = useState(currentSettings.plantCode);
  const [address, setAddress] = useState(currentSettings.address);
  const [currency, setCurrency] = useState(currentSettings.currency);

  // Dynamic Lists State
  const [departments, setDepartments] = useState<string[]>(currentSettings.departments || []);
  const [areas, setAreas] = useState<string[]>(currentSettings.areas || []);
  const [criticalities, setCriticalities] = useState<string[]>(currentSettings.criticalities || []);
  const [machineStatuses, setMachineStatuses] = useState<string[]>(currentSettings.machineStatuses || []);
  const [failureModes, setFailureModes] = useState<string[]>(currentSettings.failureModes || []);
  const [breakdownStatuses, setBreakdownStatuses] = useState<string[]>(
    currentSettings.breakdownStatuses || ['REPORTED', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_PARTS', 'TESTING', 'COMPLETED', 'CLOSED']
  );
  const [spareCategories, setSpareCategories] = useState<string[]>(currentSettings.spareCategories || []);
  const [trainers, setTrainers] = useState<string[]>(currentSettings.trainers || []);
  const [competencyRatings, setCompetencyRatings] = useState<string[]>(currentSettings.competencyRatings || []);
  const [issueSeverities, setIssueSeverities] = useState<string[]>(currentSettings.issueSeverities || []);
  const [issueTagTypes, setIssueTagTypes] = useState<string[]>(currentSettings.issueTagTypes || []);
  const [issueStatuses, setIssueStatuses] = useState<string[]>(currentSettings.issueStatuses || []);
  const [safetyStatuses, setSafetyStatuses] = useState<string[]>(currentSettings.safetyStatuses || []);

  // Plant Shifts State
  const [shifts, setShifts] = useState<{ name: string; startTime: string; endTime: string }[]>(
    currentSettings.shifts || [
      { name: 'Shift A', startTime: '06:00', endTime: '14:00' },
      { name: 'Shift B', startTime: '14:00', endTime: '22:00' },
      { name: 'Shift C', startTime: '22:00', endTime: '06:00' }
    ]
  );
  const [newShiftName, setNewShiftName] = useState('');
  const [newShiftStart, setNewShiftStart] = useState('06:00');
  const [newShiftEnd, setNewShiftEnd] = useState('14:00');

  // Supervisors & Brand Names State
  const [supervisors, setSupervisors] = useState<string[]>(
    currentSettings.supervisors || ['Ramesh Kumar', 'Venkatesh Rao', 'Anil Sharma']
  );
  const [newSupervisor, setNewSupervisor] = useState('');

  const [brandNames, setBrandNames] = useState<string[]>(
    currentSettings.brandNames || ['Amrut Single Malt', 'Amrut Fusion', 'Amrut Amalgam', 'Amrut Two Indies']
  );
  const [newBrandName, setNewBrandName] = useState('');

  // New Item Inputs
  const [newDept, setNewDept] = useState('');
  const [newArea, setNewArea] = useState('');
  const [newCriticality, setNewCriticality] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [newFailureMode, setNewFailureMode] = useState('');
  const [newBreakdownStatus, setNewBreakdownStatus] = useState('');
  const [newSpareCat, setNewSpareCat] = useState('');
  const [newTrainer, setNewTrainer] = useState('');
  const [newCompetency, setNewCompetency] = useState('');
  const [newIssueSev, setNewIssueSev] = useState('');
  const [newIssueTag, setNewIssueTag] = useState('');
  const [newIssueStat, setNewIssueStat] = useState('');
  const [newSafetyStat, setNewSafetyStat] = useState('');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: PlantSettings = {
      ...currentSettings,
      plantName,
      plantCode,
      address,
      currency,
      departments,
      areas,
      criticalities,
      machineStatuses,
      failureModes,
      breakdownStatuses,
      spareCategories,
      trainers,
      competencyRatings,
      issueSeverities,
      issueTagTypes,
      issueStatuses,
      safetyStatuses,
      shifts,
      supervisors,
      brandNames
    };

    StorageService.saveSettings(updated, currentUser);
    alert('Plant settings, shifts & configuration updated successfully!');
    onDataChanged();
  };

  const handleAddDept = () => {
    if (!newDept.trim()) return;
    if (!departments.includes(newDept.trim())) {
      setDepartments([...departments, newDept.trim()]);
    }
    setNewDept('');
  };

  const handleRemoveDept = (index: number) => {
    setDepartments(departments.filter((_, i) => i !== index));
  };

  const handleAddArea = () => {
    if (!newArea.trim()) return;
    if (!areas.includes(newArea.trim())) {
      setAreas([...areas, newArea.trim()]);
    }
    setNewArea('');
  };

  const handleRemoveArea = (index: number) => {
    setAreas(areas.filter((_, i) => i !== index));
  };

  const handleAddCriticality = () => {
    if (!newCriticality.trim()) return;
    if (!criticalities.includes(newCriticality.trim())) {
      setCriticalities([...criticalities, newCriticality.trim()]);
    }
    setNewCriticality('');
  };

  const handleRemoveCriticality = (index: number) => {
    setCriticalities(criticalities.filter((_, i) => i !== index));
  };

  const handleAddStatus = () => {
    if (!newStatus.trim()) return;
    if (!machineStatuses.includes(newStatus.trim())) {
      setMachineStatuses([...machineStatuses, newStatus.trim()]);
    }
    setNewStatus('');
  };

  const handleRemoveStatus = (index: number) => {
    setMachineStatuses(machineStatuses.filter((_, i) => i !== index));
  };

  const handleAddFailureMode = () => {
    if (!newFailureMode.trim()) return;
    if (!failureModes.includes(newFailureMode.trim())) {
      setFailureModes([...failureModes, newFailureMode.trim()]);
    }
    setNewFailureMode('');
  };

  const handleRemoveFailureMode = (index: number) => {
    setFailureModes(failureModes.filter((_, i) => i !== index));
  };

  const handleAddBreakdownStatus = () => {
    if (!newBreakdownStatus.trim()) return;
    const formatted = newBreakdownStatus.trim().toUpperCase().replace(/\s+/g, '_');
    if (!breakdownStatuses.includes(formatted)) {
      setBreakdownStatuses([...breakdownStatuses, formatted]);
    }
    setNewBreakdownStatus('');
  };

  const handleRemoveBreakdownStatus = (index: number) => {
    setBreakdownStatuses(breakdownStatuses.filter((_, i) => i !== index));
  };

  const handleExportFullBackup = () => {
    const backupData = {
      machines: StorageService.getMachines(),
      breakdowns: StorageService.getBreakdowns(),
      pms: StorageService.getPmSchedules(),
      spareParts: StorageService.getSpareParts(),
      settings: StorageService.getSettings(),
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PEMMS_Plant_Database_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleResetData = () => {
    if (confirm('Are you sure you want to reset all plant database tables back to original seed data?')) {
      StorageService.resetToSeed();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-sky-400" />
            Plant Facility Configuration & Option Control Settings
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Customize plant departments, shop floor areas/bays, machine criticality levels, statuses, failure modes, and system database backups.
          </p>
        </div>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Left: General Settings Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Plant Facility Metadata</h3>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Plant Facility Name</label>
              <input
                type="text"
                value={plantName}
                onChange={(e) => setPlantName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Plant Code</label>
                <input
                  type="text"
                  value={plantCode}
                  onChange={(e) => setPlantCode(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Currency Symbol</label>
                <input
                  type="text"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Facility Address</label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={2}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
              />
            </div>
          </div>

          {/* Right: Backup & Recovery */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Database Backup & Disaster Recovery</h3>

            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-slate-200">Export Complete Plant JSON Database</h4>
              <p className="text-xs text-slate-400">
                Download a complete JSON snapshot containing all machine profiles, HMR logs, breakdown histories, PM schedules, and spare parts inventory.
              </p>
              <button
                type="button"
                onClick={handleExportFullBackup}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>Export Full Database Backup</span>
              </button>
            </div>

            <div className="bg-rose-950/20 p-4 rounded-xl border border-rose-900/40 space-y-3">
              <h4 className="text-xs font-bold text-rose-300">Reset System Data to Initial Seed</h4>
              <p className="text-xs text-slate-400">
                Restore the original demo database state with Mazak CNCs, Komatsu Presses, and Atlas Copco Compressors.
              </p>
              <button
                type="button"
                onClick={handleResetData}
                className="bg-rose-600 hover:bg-rose-500 text-white font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Database to Initial Demo State</span>
              </button>
            </div>
          </div>

        </div>

        {/* Master Options Control Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Building className="w-4 h-4 text-sky-400" />
              Master Option Dropdown Control Center (Departments, Areas, Criticalities, Statuses)
            </h3>
            <span className="text-[11px] text-slate-400">Add, edit, or remove options used across equipment forms</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Departments */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" />
                Departments Control ({departments.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New department..."
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={handleAddDept}
                  className="bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1.5 rounded text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {departments.map((dept, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-slate-200 font-medium">{dept}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDept(idx)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Shop Floor Areas / Bays */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                Shop Floor Areas / Bays ({areas.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New bay/area..."
                  value={newArea}
                  onChange={(e) => setNewArea(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={handleAddArea}
                  className="bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1.5 rounded text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {areas.map((area, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-slate-200 font-medium">{area}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveArea(idx)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Criticality Levels */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Criticality Levels ({criticalities.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. CRITICAL-A..."
                  value={newCriticality}
                  onChange={(e) => setNewCriticality(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={handleAddCriticality}
                  className="bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1.5 rounded text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {criticalities.map((crit, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-amber-400 font-bold">{crit}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCriticality(idx)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Machine Statuses */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                Machine Statuses ({machineStatuses.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. STANDBY..."
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={handleAddStatus}
                  className="bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1.5 rounded text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {machineStatuses.map((st, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-emerald-400 font-bold">{st}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveStatus(idx)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Breakdown Failure Modes */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                Breakdown Failure Modes ({failureModes.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New failure mode category..."
                  value={newFailureMode}
                  onChange={(e) => setNewFailureMode(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={handleAddFailureMode}
                  className="bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1.5 rounded text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {failureModes.map((fm, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-slate-200 font-medium">{fm}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFailureMode(idx)}
                      className="text-slate-500 hover:text-rose-400 p-1 ml-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Plant Shifts Configuration */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                Plant Operational Shifts ({shifts.length})
              </h4>

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Shift Name"
                  value={newShiftName}
                  onChange={(e) => setNewShiftName(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <input
                  type="time"
                  value={newShiftStart}
                  onChange={(e) => setNewShiftStart(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <div className="flex gap-1">
                  <input
                    type="time"
                    value={newShiftEnd}
                    onChange={(e) => setNewShiftEnd(e.target.value)}
                    className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newShiftName.trim()) {
                        setShifts([...shifts, { name: newShiftName.trim(), startTime: newShiftStart, endTime: newShiftEnd }]);
                        setNewShiftName('');
                      }
                    }}
                    className="bg-sky-600 hover:bg-sky-500 text-white px-2 py-1 rounded text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {shifts.map((s, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <div>
                      <span className="text-sky-300 font-bold">{s.name}</span>
                      <span className="text-slate-400 text-[11px] ml-2">({s.startTime} - {s.endTime})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShifts(shifts.filter((_, i) => i !== idx))}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Plant Supervisors */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-purple-400 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" />
                Supervisors ({supervisors.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Supervisor Name..."
                  value={newSupervisor}
                  onChange={(e) => setNewSupervisor(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newSupervisor.trim() && !supervisors.includes(newSupervisor.trim())) {
                      setSupervisors([...supervisors, newSupervisor.trim()]);
                      setNewSupervisor('');
                    }
                  }}
                  className="bg-purple-600 hover:bg-purple-500 text-white px-2.5 py-1.5 rounded text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {supervisors.map((sp, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-purple-300 font-medium">{sp}</span>
                    <button
                      type="button"
                      onClick={() => setSupervisors(supervisors.filter((_, i) => i !== idx))}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Brand Names */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                Production Brand Names ({brandNames.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Brand Name..."
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newBrandName.trim() && !brandNames.includes(newBrandName.trim())) {
                      setBrandNames([...brandNames, newBrandName.trim()]);
                      setNewBrandName('');
                    }
                  }}
                  className="bg-amber-600 hover:bg-amber-500 text-white px-2.5 py-1.5 rounded text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {brandNames.map((bn, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-amber-300 font-medium">{bn}</span>
                    <button
                      type="button"
                      onClick={() => setBrandNames(brandNames.filter((_, i) => i !== idx))}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Breakdown Status Types */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                Breakdown Status Types ({breakdownStatuses.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. IN_REVIEW, ON_HOLD..."
                  value={newBreakdownStatus}
                  onChange={(e) => setNewBreakdownStatus(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={handleAddBreakdownStatus}
                  className="bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1.5 rounded text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Status</span>
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {breakdownStatuses.map((st, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-sky-300 font-bold">{st}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveBreakdownStatus(idx)}
                      className="text-slate-500 hover:text-rose-400 p-1 ml-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Spare Part Categories */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                Spare Part Categories ({spareCategories.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New spare category..."
                  value={newSpareCat}
                  onChange={(e) => setNewSpareCat(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newSpareCat.trim() && !spareCategories.includes(newSpareCat.trim())) {
                      setSpareCategories([...spareCategories, newSpareCat.trim()]);
                      setNewSpareCat('');
                    }
                  }}
                  className="bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1.5 rounded text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {spareCategories.map((cat, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-emerald-300 font-medium">{cat}</span>
                    <button
                      type="button"
                      onClick={() => setSpareCategories(spareCategories.filter((_, i) => i !== idx))}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Training Trainers (Trained From) */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" />
                Trainers / Trained From ({trainers.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New trainer option..."
                  value={newTrainer}
                  onChange={(e) => setNewTrainer(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newTrainer.trim() && !trainers.includes(newTrainer.trim())) {
                      setTrainers([...trainers, newTrainer.trim()]);
                      setNewTrainer('');
                    }
                  }}
                  className="bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1.5 rounded text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {trainers.map((tr, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-purple-300 font-medium">{tr}</span>
                    <button
                      type="button"
                      onClick={() => setTrainers(trainers.filter((_, i) => i !== idx))}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Competency Ratings */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                Competency Ratings ({competencyRatings.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New rating level..."
                  value={newCompetency}
                  onChange={(e) => setNewCompetency(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newCompetency.trim() && !competencyRatings.includes(newCompetency.trim())) {
                      setCompetencyRatings([...competencyRatings, newCompetency.trim()]);
                      setNewCompetency('');
                    }
                  }}
                  className="bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1.5 rounded text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {competencyRatings.map((cr, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-amber-300 font-medium">{cr}</span>
                    <button
                      type="button"
                      onClick={() => setCompetencyRatings(competencyRatings.filter((_, i) => i !== idx))}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Machine Issue Severities */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Machine Issue Severities ({issueSeverities.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New severity level..."
                  value={newIssueSev}
                  onChange={(e) => setNewIssueSev(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newIssueSev.trim() && !issueSeverities.includes(newIssueSev.trim())) {
                      setIssueSeverities([...issueSeverities, newIssueSev.trim()]);
                      setNewIssueSev('');
                    }
                  }}
                  className="bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1.5 rounded text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {issueSeverities.map((sev, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-rose-400 font-bold">{sev}</span>
                    <button
                      type="button"
                      onClick={() => setIssueSeverities(issueSeverities.filter((_, i) => i !== idx))}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Machine Issue Tag Types */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                Machine Issue Tag Types ({issueTagTypes.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New tag type..."
                  value={newIssueTag}
                  onChange={(e) => setNewIssueTag(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newIssueTag.trim() && !issueTagTypes.includes(newIssueTag.trim())) {
                      setIssueTagTypes([...issueTagTypes, newIssueTag.trim()]);
                      setNewIssueTag('');
                    }
                  }}
                  className="bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1.5 rounded text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {issueTagTypes.map((tag, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-amber-400 font-bold">{tag}</span>
                    <button
                      type="button"
                      onClick={() => setIssueTagTypes(issueTagTypes.filter((_, i) => i !== idx))}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Issue Statuses */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                Machine Issue Statuses ({issueStatuses.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New status..."
                  value={newIssueStat}
                  onChange={(e) => setNewIssueStat(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newIssueStat.trim() && !issueStatuses.includes(newIssueStat.trim())) {
                      setIssueStatuses([...issueStatuses, newIssueStat.trim()]);
                      setNewIssueStat('');
                    }
                  }}
                  className="bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1.5 rounded text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {issueStatuses.map((st, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-sky-300 font-bold">{st}</span>
                    <button
                      type="button"
                      onClick={() => setIssueStatuses(issueStatuses.filter((_, i) => i !== idx))}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* EHS Safety Statuses */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Safety Incident Statuses ({safetyStatuses.length})
              </h4>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New safety status..."
                  value={newSafetyStat}
                  onChange={(e) => setNewSafetyStat(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newSafetyStat.trim() && !safetyStatuses.includes(newSafetyStat.trim())) {
                      setSafetyStatuses([...safetyStatuses, newSafetyStat.trim()]);
                      setNewSafetyStat('');
                    }
                  }}
                  className="bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1.5 rounded text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {safetyStatuses.map((st, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-800 text-xs">
                    <span className="text-emerald-400 font-bold">{st}</span>
                    <button
                      type="button"
                      onClick={() => setSafetyStatuses(safetyStatuses.filter((_, i) => i !== idx))}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>

          <div className="pt-2 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              className="bg-sky-600 hover:bg-sky-500 text-white font-semibold px-6 py-2.5 rounded-lg text-xs flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              <span>Save All Settings & Options</span>
            </button>
          </div>
        </div>
      </form>

      {/* User Approval & User Management Section (Admin / Manager) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Building className="w-4 h-4 text-sky-400" />
              Registered User Accounts & Access Approvals ({StorageService.getUsers().length})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Review registered users and approve or revoke account access to control who can use the system.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3">User Name</th>
                <th className="p-3">Email Address</th>
                <th className="p-3">Role</th>
                <th className="p-3">Department</th>
                <th className="p-3 text-center">Approval Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {StorageService.getUsers().map((u) => {
                const isApproved = u.approved !== false;
                return (
                  <tr key={u.id} className="hover:bg-slate-800/40">
                    <td className="p-3 font-bold text-white">
                      {u.name}
                      {u.id === currentUser.id && (
                        <span className="ml-2 text-[10px] bg-sky-500/20 text-sky-300 px-1.5 py-0.2 rounded font-mono">You</span>
                      )}
                    </td>
                    <td className="p-3 font-mono text-slate-300">{u.email}</td>
                    <td className="p-3">
                      <select
                        value={u.role}
                        onChange={(e) => {
                          StorageService.updateUser({ ...u, role: e.target.value as any }, currentUser);
                          onDataChanged();
                        }}
                        className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded px-2 py-1"
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="MAINTENANCE_MANAGER">MAINTENANCE_MANAGER</option>
                        <option value="PLANT_ENGINEER">PLANT_ENGINEER</option>
                        <option value="TECHNICIAN">TECHNICIAN</option>
                        <option value="OPERATOR">OPERATOR</option>
                      </select>
                    </td>
                    <td className="p-3 text-slate-400">{u.department || 'General'}</td>
                    <td className="p-3 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-extrabold border ${
                          isApproved
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                            : 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
                        }`}
                      >
                        {isApproved ? 'APPROVED' : 'PENDING APPROVAL'}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {isApproved ? (
                          <button
                            onClick={() => {
                              if (confirm(`Revoke login access for ${u.name}?`)) {
                                StorageService.updateUser({ ...u, approved: false }, currentUser);
                                onDataChanged();
                              }
                            }}
                            className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded text-[11px] font-bold"
                          >
                            Revoke Access
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              StorageService.updateUser({ ...u, approved: true }, currentUser);
                              onDataChanged();
                            }}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-bold shadow-sm"
                          >
                            Approve Account
                          </button>
                        )}
                        {u.id !== currentUser.id && (
                          <button
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete user ${u.name}?`)) {
                                StorageService.deleteUser(u.id, currentUser);
                                onDataChanged();
                              }
                            }}
                            className="p-1 bg-slate-800 hover:bg-slate-700 text-rose-400 rounded"
                            title="Delete User"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
