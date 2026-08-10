import React, { useState } from 'react';
import { ShieldAlert, Plus, Trash2, Search, Filter, AlertCircle } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { User, SafetyIssue } from '../../types';
import { Pagination } from '../common/Pagination';

interface SafetyViewProps {
  currentUser: User;
  onDataChanged: () => void;
}

export const SafetyView: React.FC<SafetyViewProps> = ({ currentUser, onDataChanged }) => {
  const safetyList = StorageService.getSafetyIssues();
  const settings = StorageService.getPlantSettings();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSafety, setEditingSafety] = useState<SafetyIssue | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const safetyStatuses = settings.safetyStatuses || ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
  const plantAreas = settings.areas || ['Shopfloor Area A', 'Shopfloor Area B'];

  // Form State
  const [location, setLocation] = useState(plantAreas[0] || 'Shopfloor Area A');
  const [reportedBy, setReportedBy] = useState(currentUser.name);
  const [type, setType] = useState('UNSAFE_CONDITION');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState(safetyStatuses[0] || 'OPEN');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const handleOpenModal = (s?: SafetyIssue) => {
    if (s) {
      setEditingSafety(s);
      setLocation(s.location);
      setReportedBy(s.reportedBy);
      setType(s.type);
      setDescription(s.description);
      setStatus(s.status);
    } else {
      setEditingSafety(null);
      setLocation(plantAreas[0] || 'Shopfloor Area A');
      setReportedBy(currentUser.name);
      setType('UNSAFE_CONDITION');
      setDescription('');
      setStatus(safetyStatuses[0] || 'OPEN');
    }
    setIsModalOpen(true);
  };

  const handleSaveSafety = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim() || !reportedBy.trim() || !description.trim()) {
      alert('Please fill all required fields marked with *');
      return;
    }

    const safetyData: SafetyIssue = {
      id: editingSafety?.id ?? '',
      code: editingSafety ? editingSafety.code : `SAF-${Math.floor(100 + Math.random() * 900)}`,
      location: location.trim(),
      reportedBy: reportedBy.trim(),
      type,
      description: description.trim(),
      status,
      reportedAt: editingSafety ? editingSafety.reportedAt : new Date().toISOString()
    };

    if (editingSafety) {
      StorageService.updateSafetyIssue(safetyData, currentUser);
    } else {
      StorageService.addSafetyIssue(safetyData, currentUser);
    }

    setIsModalOpen(false);
    onDataChanged();
  };

  const handleDeleteSafety = (id: string) => {
    if (confirm('Are you sure you want to delete this safety incident record?')) {
      StorageService.deleteSafetyIssue(id, currentUser);
      onDataChanged();
    }
  };

  const filteredList = safetyList.filter(s => {
    const matchesSearch =
      s.location.toLowerCase().includes(search.toLowerCase()) ||
      s.reportedBy.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase()) ||
      (s.code && s.code.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const paginatedList = filteredList.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-emerald-400" />
            EHS Plant Safety Incident & Hazard Log ({safetyList.length})
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Zero Harm policy &bull; Document near-misses, unsafe oil leaks, missing safety guards, and EHS resolution status.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Report Safety Incident</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex flex-col md:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search plant area, reported by, hazard description, code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs pl-9 pr-3 py-2 rounded-lg focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs px-3 py-2 rounded-lg font-semibold"
          >
            <option value="ALL">All Statuses</option>
            {safetyStatuses.map((st, idx) => (
              <option key={idx} value={st}>{st}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Safety Incident Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedList.map(s => (
          <div
            key={s.id}
            onClick={() => handleOpenModal(s)}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col justify-between space-y-3 cursor-pointer hover:border-emerald-500/50 transition-all"
          >
            
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-emerald-400 text-xs">{s.code || 'SAF'}</span>
                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <span className="bg-slate-800 text-emerald-300 border border-slate-700 px-2 py-0.5 rounded text-[10px] font-bold">
                    {s.status}
                  </span>
                  <button
                    onClick={() => handleOpenModal(s)}
                    className="px-2 py-0.5 bg-sky-600/20 text-sky-400 hover:bg-sky-600 hover:text-white rounded text-[10px] font-bold transition-all"
                    title="Edit Details"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteSafety(s.id)}
                    className="p-1 bg-slate-800 hover:bg-rose-600 text-rose-400 hover:text-white rounded transition-all shrink-0"
                    title="Delete Incident Record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-white text-sm">{s.location}</h3>
                <span className="bg-sky-500/20 text-sky-300 border border-sky-500/30 text-[10px] px-2 py-0.5 rounded font-bold uppercase inline-block mt-1">
                  {s.type}
                </span>
              </div>

              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 text-xs space-y-1">
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">Reported By:</span>
                  <strong className="text-slate-200">{s.reportedBy}</strong>
                </div>

                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">Date Logged:</span>
                  <span className="text-slate-400">{new Date(s.reportedAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80 text-xs space-y-1">
                <span className="text-[10px] font-bold text-slate-400">Hazard / Concern Description:</span>
                <p className="text-slate-300 text-[11px] leading-relaxed whitespace-pre-line">{s.description}</p>
              </div>
            </div>

          </div>
        ))}
      </div>

      <Pagination
        totalItems={filteredList.length}
        currentPage={currentPage}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md shadow-2xl p-6 text-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Report EHS Safety Incident / Hazard</h3>

            <form onSubmit={handleSaveSafety} className="space-y-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Plant Location / Area *</label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 font-semibold"
                >
                  {settings.areas.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Reported by *</label>
                <input
                  type="text"
                  value={reportedBy}
                  onChange={(e) => setReportedBy(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Incident Type *</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 font-semibold"
                  >
                    <option value="UNSAFE_CONDITION">UNSAFE_CONDITION</option>
                    <option value="NEAR_MISS">NEAR_MISS</option>
                    <option value="UNSAFE_ACT">UNSAFE_ACT</option>
                    <option value="HAZARD_CONCERN">HAZARD_CONCERN</option>
                    <option value="FIRE_SAFETY">FIRE_SAFETY</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Status *</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 font-semibold text-emerald-400"
                  >
                    {safetyStatuses.map((st, idx) => (
                      <option key={idx} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Hazard / Concern Description *</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe observed safety risk, tripping hazard, ungrounded wire, oil leak..."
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
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2 rounded text-xs"
                >
                  Report Incident
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
