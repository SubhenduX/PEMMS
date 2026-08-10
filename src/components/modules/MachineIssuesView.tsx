import React, { useState } from 'react';
import { Tag, Plus, Trash2, Search, Filter, AlertTriangle, CheckCircle2, User } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { User as SystemUser, MachineIssue } from '../../types';
import { Pagination } from '../common/Pagination';

interface MachineIssuesViewProps {
  currentUser: SystemUser;
  onDataChanged: () => void;
}

export const MachineIssuesView: React.FC<MachineIssuesViewProps> = ({ currentUser, onDataChanged }) => {
  const issues = StorageService.getMachineIssues();
  const machines = StorageService.getMachines();
  const settings = StorageService.getPlantSettings();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIssue, setEditingIssue] = useState<MachineIssue | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const severities = settings.issueSeverities || ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
  const tagTypes = settings.issueTagTypes || ['Red Tag', 'Yellow Tag'];
  const issueStatuses = settings.issueStatuses || ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

  // Form State
  const [machineId, setMachineId] = useState(machines[0]?.id || '');
  const [reporterName, setReporterName] = useState(currentUser.name);
  const [severity, setSeverity] = useState(severities[0] || 'CRITICAL');
  const [tagType, setTagType] = useState(tagTypes[0] || 'Red Tag');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState(issueStatuses[0] || 'OPEN');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const handleOpenModal = (iss?: MachineIssue) => {
    if (iss) {
      setEditingIssue(iss);
      setMachineId(iss.machineId);
      setReporterName(iss.reporterName || currentUser.name);
      setSeverity(iss.severity);
      setTagType(iss.tagType || tagTypes[0]);
      setDescription(iss.description);
      setStatus(iss.status);
    } else {
      setEditingIssue(null);
      setMachineId(machines[0]?.id || '');
      setReporterName(currentUser.name);
      setSeverity(severities[0] || 'CRITICAL');
      setTagType(tagTypes[0] || 'Red Tag');
      setDescription('');
      setStatus(issueStatuses[0] || 'OPEN');
    }
    setIsModalOpen(true);
  };

  const handleSaveIssue = (e: React.FormEvent) => {
    e.preventDefault();
    const machine = machines.find(m => m.id === machineId);
    if (!machine || !reporterName.trim() || !description.trim()) {
      alert('Please fill all required fields marked with *');
      return;
    }

    const issueData: MachineIssue = {
      id: editingIssue?.id ?? '',
      code: editingIssue ? editingIssue.code : `TAG-${Math.floor(100 + Math.random() * 900)}`,
      machineId: machine.id,
      machineCode: machine.code,
      machineName: machine.name,
      reporterName: reporterName.trim(),
      severity,
      tagType,
      description: description.trim(),
      status,
      reportedAt: editingIssue ? editingIssue.reportedAt : new Date().toISOString()
    };

    if (editingIssue) {
      StorageService.updateMachineIssue(issueData, currentUser);
    } else {
      StorageService.addMachineIssue(issueData, currentUser);
    }

    setIsModalOpen(false);
    onDataChanged();
  };

  const handleDeleteIssue = (id: string) => {
    if (confirm('Are you sure you want to delete this machine issue / tag record?')) {
      StorageService.deleteMachineIssue(id, currentUser);
      onDataChanged();
    }
  };

  const filteredIssues = issues.filter(i => {
    const matchesSearch = 
      i.machineName.toLowerCase().includes(search.toLowerCase()) ||
      i.machineCode.toLowerCase().includes(search.toLowerCase()) ||
      (i.reporterName || '').toLowerCase().includes(search.toLowerCase()) ||
      i.description.toLowerCase().includes(search.toLowerCase()) ||
      (i.code && i.code.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || i.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const paginatedIssues = filteredIssues.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Tag className="w-5 h-5 text-amber-400" />
            Machine Issues &amp; Defect Tagging ({issues.length})
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Log equipment defects, operator autonomous maintenance tags, severity levels, and track resolution status.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="bg-amber-600 hover:bg-amber-500 text-white font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Log Machine Issue / Tag</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search issues by equipment, reporter, or defect tag description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs px-3 py-2 rounded-lg font-semibold"
          >
            <option value="ALL">All Statuses</option>
            {issueStatuses.map((st, idx) => (
              <option key={idx} value={st}>{st}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Issues Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedIssues.map(iss => (
          <div
            key={iss.id}
            onClick={() => handleOpenModal(iss)}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col justify-between space-y-3 cursor-pointer hover:border-amber-500/50 transition-all"
          >
            
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {iss.code || 'TAG'} &bull; {iss.tagType}
                </span>

                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-[10px] text-emerald-400 font-bold">
                    {iss.status}
                  </span>
                  <button
                    onClick={() => handleOpenModal(iss)}
                    className="px-2 py-0.5 bg-sky-600/20 text-sky-400 hover:bg-sky-600 hover:text-white rounded text-[10px] font-bold transition-all"
                    title="Edit Details"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteIssue(iss.id)}
                    className="p-1 bg-slate-800 hover:bg-rose-600 text-rose-400 hover:text-white rounded transition-all shrink-0"
                    title="Delete Issue Record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-white text-sm">{iss.machineName}</h3>
                <p className="text-xs text-sky-400 mt-0.5">{iss.machineCode}</p>
              </div>

              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 text-xs space-y-1">
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">Severity:</span>
                  <strong className={`font-bold ${
                    iss.severity?.includes('CRITICAL') ? 'text-rose-400' :
                    iss.severity?.includes('MAJOR') ? 'text-amber-400' : 'text-sky-400'
                  }`}>{iss.severity}</strong>
                </div>

                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">Reporter Name:</span>
                  <strong className="text-slate-200">{iss.reporterName}</strong>
                </div>

                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">Date Logged:</span>
                  <span className="text-slate-400">{new Date(iss.reportedAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80 text-xs space-y-1">
                <span className="text-[10px] font-bold text-slate-400">Issue Description:</span>
                <p className="text-slate-300 text-[11px] leading-relaxed whitespace-pre-line">{iss.description}</p>
              </div>
            </div>

          </div>
        ))}
      </div>

      <Pagination
        totalItems={filteredIssues.length}
        currentPage={currentPage}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />

      {/* Log Defect Tag Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md shadow-2xl p-6 text-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Log Machine Defect / Issue Tag</h3>

            <form onSubmit={handleSaveIssue} className="space-y-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Equipment *</label>
                <select
                  value={machineId}
                  onChange={(e) => setMachineId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 font-semibold"
                >
                  {machines.map(m => (
                    <option key={m.id} value={m.id}>{m.code} - {m.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Reporter Name *</label>
                <input
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Severity *</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 font-semibold"
                  >
                    {severities.map((sev, idx) => (
                      <option key={idx} value={sev}>{sev}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Tag Type *</label>
                  <select
                    value={tagType}
                    onChange={(e) => setTagType(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 font-semibold text-amber-300"
                  >
                    {tagTypes.map((tag, idx) => (
                      <option key={idx} value={tag}>{tag}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Status *</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 font-semibold text-emerald-400"
                >
                  {issueStatuses.map((st, idx) => (
                    <option key={idx} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Issue Description *</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe observed defect, strange noise, oil leak, loose bolts..."
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-4 py-2 rounded text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-amber-600 hover:bg-amber-500 text-white font-semibold px-4 py-2 rounded text-xs"
                >
                  Save Issue Tag
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
