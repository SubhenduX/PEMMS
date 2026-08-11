import React, { useState } from 'react';
import { 
  PackageX, Plus, Search, Edit, Trash2, ArrowLeft, Printer, 
  Save, Camera, CheckCircle2, AlertOctagon, Building2, User, Clock, Calendar, FileText
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { ApiService } from '../../services/api';
import { User as UserType, HoldRecord } from '../../types';
import { Pagination } from '../common/Pagination';
import { generateNextCode } from '../../utils/sequenceUtils';
import { ImagePreviewModal } from '../common/ImagePreviewModal';

interface HoldViewProps {
  currentUser: UserType;
  onDataChanged: () => void;
}

export const HoldView: React.FC<HoldViewProps> = ({ currentUser, onDataChanged }) => {
  const holdRecords = StorageService.getHoldRecords();
  const settings = StorageService.getSettings();
  const users = StorageService.getUsers();

  const [viewMode, setViewMode] = useState<'LIST' | 'DETAIL' | 'FORM'>('LIST');
  const [selectedRecord, setSelectedRecord] = useState<HoldRecord | null>(null);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'HOLD' | 'PASS' | 'DRAFT'>('ALL');

  // Form State
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [lineNo, setLineNo] = useState('Line 1');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeFrom, setTimeFrom] = useState('08:00');
  const [timeTo, setTimeTo] = useState('17:00');
  const [caseNoFrom, setCaseNoFrom] = useState<number>(1);
  const [caseNoTo, setCaseNoTo] = useState<number>(100);
  const [totalCasesOverride, setTotalCasesOverride] = useState<number | null>(null);
  const [status, setStatus] = useState<'HOLD' | 'PASS'>('HOLD');
  const [reason, setReason] = useState('');
  const [recheckedDetails, setRecheckedDetails] = useState('');
  const [recheckedDate, setRecheckedDate] = useState('');
  const [brandName, setBrandName] = useState(settings.brandNames?.[0] || 'Amrut Single Malt');
  const [operatorName, setOperatorName] = useState(currentUser.name);
  const [shiftIncharge, setShiftIncharge] = useState(currentUser.name);
  const [supervisor, setSupervisor] = useState(settings.supervisors?.[0] || 'Plant Supervisor');
  const [photos, setPhotos] = useState<Array<{ id: string; url: string; fileName?: string; tag?: string }>>([]);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [previewPhotoIndex, setPreviewPhotoIndex] = useState<number | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const filteredRecords = holdRecords.filter(r => {
    const matchesSearch =
      r.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.brandName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.lineNo.toLowerCase().includes(searchTerm.toLowerCase());

    const isDraft = r.isDraft;
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'DRAFT' && isDraft) ||
      (statusFilter === 'HOLD' && !isDraft && r.status === 'HOLD') ||
      (statusFilter === 'PASS' && !isDraft && r.status === 'PASS');

    return matchesSearch && matchesStatus;
  });

  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const calculatedCases = totalCasesOverride !== null 
    ? totalCasesOverride 
    : Math.max(1, (Number(caseNoTo) - Number(caseNoFrom) + 1));

  const handleOpenAddForm = () => {
    setEditingRecordId(null);
    setLineNo('Line 1');
    setDate(new Date().toISOString().split('T')[0]);
    setTimeFrom('08:00');
    setTimeTo('17:00');
    setCaseNoFrom(1);
    setCaseNoTo(100);
    setTotalCasesOverride(null);
    setStatus('HOLD');
    setReason('');
    setRecheckedDetails('');
    setRecheckedDate('');
    setBrandName(settings.brandNames?.[0] || 'Amrut Single Malt');
    setOperatorName(currentUser.name);
    setShiftIncharge(currentUser.name);
    setSupervisor(settings.supervisors?.[0] || 'Plant Supervisor');
    setPhotos([]);
    setViewMode('FORM');
  };

  const handleOpenEditForm = (rec: HoldRecord) => {
    setEditingRecordId(rec.id);
    setLineNo(rec.lineNo);
    setDate(rec.date);
    setTimeFrom(rec.timeFrom);
    setTimeTo(rec.timeTo);
    setCaseNoFrom(rec.caseNoFrom);
    setCaseNoTo(rec.caseNoTo);
    setTotalCasesOverride(rec.totalCases);
    setStatus((rec.status as any) || 'HOLD');
    setReason(rec.reason || '');
    setRecheckedDetails(rec.recheckedDetails || '');
    setRecheckedDate(rec.recheckedDate || '');
    setBrandName(rec.brandName || '');
    setOperatorName(rec.operatorName || currentUser.name);
    setShiftIncharge(rec.shiftIncharge || currentUser.name);
    setSupervisor(rec.supervisor || '');
    setPhotos(rec.photos || []);
    setViewMode('FORM');
  };

  const handleOpenDetail = (rec: HoldRecord) => {
    setSelectedRecord(rec);
    setViewMode('DETAIL');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploadingPhoto(true);

    try {
      const uploadPromises = Array.from(files).map(async (file, idx) => {
        const res = await ApiService.uploadFile(file, 'hold');
        return {
          id: `hld-img-${Date.now()}-${idx}`,
          url: res.url,
          fileName: file.name,
          tag: 'ON_HOLD_INSPECTION'
        };
      });
      const newUploaded = await Promise.all(uploadPromises);
      setPhotos(prev => [...prev, ...newUploaded]);
    } catch (err) {
      console.error('Photo upload failed:', err);
      alert('Photo upload failed. Please try again.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleDeletePhoto = (photoId: string) => {
    setPhotos(photos.filter(p => p.id !== photoId));
  };

  const handleSaveRecord = (isDraft: boolean) => {
    if (!reason.trim()) {
      alert('Please enter a Reason for Hold.');
      return;
    }

    const existingCodes = holdRecords.map(r => r.code);
    const code = editingRecordId 
      ? (selectedRecord?.code || 'HLD-2026-001') 
      : generateNextCode('HLD', existingCodes);

    const recordData: HoldRecord = {
      id: editingRecordId || '',
      code,
      lineNo: lineNo.trim() || 'Line 1',
      date,
      timeFrom,
      timeTo,
      caseNoFrom: Number(caseNoFrom),
      caseNoTo: Number(caseNoTo),
      totalCases: calculatedCases,
      status,
      reason: reason.trim(),
      recheckedDetails: recheckedDetails.trim() || undefined,
      recheckedDate: recheckedDate || undefined,
      brandName: brandName.trim() || 'Amrut Standard',
      operatorName: operatorName.trim() || currentUser.name,
      shiftIncharge: shiftIncharge.trim() || currentUser.name,
      supervisor: supervisor.trim() || 'Supervisor',
      photos,
      isDraft,
      createdAt: editingRecordId ? (selectedRecord?.createdAt || new Date().toISOString()) : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    StorageService.saveHoldRecord(recordData, currentUser);
    onDataChanged();
    setViewMode('LIST');
  };

  const handleDeleteRecord = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (confirm('Are you sure you want to delete this Hold record?')) {
      StorageService.deleteHoldRecord(id, currentUser);
      onDataChanged();
      if (viewMode === 'DETAIL') setViewMode('LIST');
    }
  };

  // ── VIEW 1: DETAIL VIEW (PRINTABLE) ──────────────────────────────────────────
  if (viewMode === 'DETAIL' && selectedRecord) {
    const isDraft = selectedRecord.isDraft;
    return (
      <div className="space-y-6 max-w-5xl mx-auto print:max-w-none print:p-0">
        
        {/* Top Action Bar */}
        <div className="flex items-center justify-between print:hidden bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm">
          <button
            onClick={() => setViewMode('LIST')}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to On Hold Records</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleOpenEditForm(selectedRecord)}
              className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold inline-flex items-center gap-2 shadow-lg shadow-sky-600/20 transition-all"
            >
              <Edit className="w-4 h-4" />
              <span>Edit Record</span>
            </button>

            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs font-bold inline-flex items-center gap-2 transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print PDF</span>
            </button>

            <button
              onClick={() => handleDeleteRecord(selectedRecord.id)}
              className="px-3 py-2 bg-rose-600/20 text-rose-400 hover:bg-rose-600 hover:text-white rounded-lg text-xs font-semibold transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Hold Record Document */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl print:bg-white print:text-black print:border-none print:shadow-none print:p-0">
          
          {/* Header Branding */}
          <div className="border-b border-slate-800 print:border-black pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 text-purple-400 print:text-black font-black text-xl">
                <Building2 className="w-6 h-6 print:hidden" />
                <span>Amrut Distilleries</span>
              </div>
              <p className="text-xs text-slate-400 print:text-gray-700 mt-0.5 font-semibold">
                Quality &amp; Production On-Hold Record &bull; Quality Control &amp; Maintenance
              </p>
            </div>

            <div className="text-right w-full sm:w-auto">
              <span className="text-2xl font-black font-mono text-purple-400 print:text-purple-900 block">{selectedRecord.code}</span>
              <span className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-bold uppercase mt-1 ${
                isDraft ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                selectedRecord.status === 'PASS' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                'bg-purple-500/20 text-purple-300 border border-purple-500/30'
              }`}>
                {isDraft ? 'DRAFT RECORD' : selectedRecord.status === 'PASS' ? 'RELEASED / PASSED' : 'CURRENTLY ON HOLD'}
              </span>
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/60 print:bg-gray-100 p-4 rounded-xl border border-slate-800 print:border-gray-300">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Production Line</span>
              <span className="text-xs font-extrabold text-sky-400 font-mono block">{selectedRecord.lineNo}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Hold Date &amp; Time</span>
              <span className="text-xs font-bold text-slate-200 print:text-black block">{selectedRecord.date} ({selectedRecord.timeFrom} - {selectedRecord.timeTo})</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Case Number Range</span>
              <span className="text-xs font-bold text-purple-300 print:text-black block">Case #{selectedRecord.caseNoFrom} to #{selectedRecord.caseNoTo}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Total Cases Affected</span>
              <span className="text-xs font-black text-amber-400 print:text-black block">{selectedRecord.totalCases} Cases</span>
            </div>
          </div>

          {/* Details & Personnel */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Hold Details &amp; Product Info</h4>
              <div className="space-y-1.5 text-xs">
                <p><strong className="text-slate-400">Brand Name:</strong> <span className="text-slate-100 font-semibold">{selectedRecord.brandName}</span></p>
                <p><strong className="text-slate-400">Reason for Hold:</strong> <span className="text-rose-300 font-semibold">{selectedRecord.reason}</span></p>
              </div>
            </div>

            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Responsible Personnel</h4>
              <div className="space-y-1 text-xs">
                <p><strong className="text-slate-400">Operator Name:</strong> {selectedRecord.operatorName}</p>
                <p><strong className="text-slate-400">Shift In-charge:</strong> {selectedRecord.shiftIncharge}</p>
                <p><strong className="text-slate-400">Supervisor:</strong> {selectedRecord.supervisor}</p>
              </div>
            </div>
          </div>

          {/* Rechecked Details */}
          {selectedRecord.recheckedDetails && (
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 space-y-1 text-xs">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Rechecked Inspection Details</h4>
              <p className="text-slate-200">{selectedRecord.recheckedDetails}</p>
              {selectedRecord.recheckedDate && (
                <p className="text-[11px] text-slate-400">Rechecked Date: {selectedRecord.recheckedDate}</p>
              )}
            </div>
          )}

          {/* Photos Section */}
          {selectedRecord.photos && selectedRecord.photos.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Inspection Photos ({selectedRecord.photos.length})</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {selectedRecord.photos.map((ph, idx) => (
                  <div
                    key={ph.id}
                    onClick={() => setPreviewPhotoIndex(idx)}
                    className="bg-slate-950 p-2 rounded-xl border border-slate-800 cursor-pointer group hover:border-purple-500 transition-all"
                  >
                    <img src={ph.url} alt={ph.fileName || 'Hold photo'} className="w-full h-28 object-cover rounded-lg" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Signatures Footer */}
          <div className="pt-8 border-t border-slate-800 print:border-gray-400 grid grid-cols-3 gap-6 text-center text-xs">
            <div className="space-y-8">
              <div className="border-b border-slate-700 print:border-gray-400 h-10"></div>
              <p className="font-bold text-slate-300 print:text-black">Operator ({selectedRecord.operatorName})</p>
            </div>
            <div className="space-y-8">
              <div className="border-b border-slate-700 print:border-gray-400 h-10"></div>
              <p className="font-bold text-slate-300 print:text-black">Shift In-charge ({selectedRecord.shiftIncharge})</p>
            </div>
            <div className="space-y-8">
              <div className="border-b border-slate-700 print:border-gray-400 h-10"></div>
              <p className="font-bold text-slate-300 print:text-black">Quality Supervisor ({selectedRecord.supervisor})</p>
            </div>
          </div>

        </div>

        {/* Lightbox Preview */}
        {previewPhotoIndex !== null && selectedRecord.photos && (
          <ImagePreviewModal
            photos={selectedRecord.photos}
            initialIndex={previewPhotoIndex}
            onClose={() => setPreviewPhotoIndex(null)}
          />
        )}
      </div>
    );
  }

  // ── VIEW 2: FORM VIEW (ADD / EDIT) ───────────────────────────────────────────
  if (viewMode === 'FORM') {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm">
          <button
            onClick={() => setViewMode('LIST')}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Cancel &amp; Back to Records</span>
          </button>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <PackageX className="w-4 h-4 text-purple-400" />
            <span>{editingRecordId ? 'Edit On-Hold Record' : 'Create New Quality / Production On-Hold Record'}</span>
          </h2>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
          <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); handleSaveRecord(false); }}>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Production Line No *</label>
                <input
                  type="text"
                  value={lineNo}
                  onChange={(e) => setLineNo(e.target.value)}
                  placeholder="e.g. Line 1"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-purple-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Hold Date *</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-purple-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Status *</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-purple-400 font-bold focus:border-purple-500 focus:outline-none"
                >
                  <option value="HOLD">ON HOLD</option>
                  <option value="PASS">PASS / RELEASED</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Time From *</label>
                <input
                  type="time"
                  value={timeFrom}
                  onChange={(e) => setTimeFrom(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-purple-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Time To *</label>
                <input
                  type="time"
                  value={timeTo}
                  onChange={(e) => setTimeTo(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-purple-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
              <div>
                <label className="block text-xs font-semibold text-purple-300 mb-1.5">Case No From *</label>
                <input
                  type="number"
                  value={caseNoFrom}
                  onChange={(e) => setCaseNoFrom(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-purple-500 focus:outline-none font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-purple-300 mb-1.5">Case No To *</label>
                <input
                  type="number"
                  value={caseNoTo}
                  onChange={(e) => setCaseNoTo(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-purple-500 focus:outline-none font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-400 mb-1.5">Total Cases (Auto / Editable)</label>
                <input
                  type="number"
                  value={calculatedCases}
                  onChange={(e) => setTotalCasesOverride(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-amber-500/50 rounded-lg p-2.5 text-xs text-amber-300 font-extrabold focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Brand Name *</label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g. Amrut Fusion / Single Malt"
                  list="brandSuggestions"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-purple-500 focus:outline-none"
                  required
                />
                <datalist id="brandSuggestions">
                  {(settings.brandNames || ['Amrut Single Malt', 'Amrut Fusion', 'Amrut Two Indies']).map(b => (
                    <option key={b} value={b} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Reason for Hold *</label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Seal Leakage / Label Misalignment"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-purple-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Operator Name *</label>
                <input
                  type="text"
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-purple-500 focus:outline-none font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Shift In-charge *</label>
                <input
                  type="text"
                  value={shiftIncharge}
                  onChange={(e) => setShiftIncharge(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-purple-500 focus:outline-none font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Supervisor *</label>
                <input
                  type="text"
                  value={supervisor}
                  onChange={(e) => setSupervisor(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-purple-500 focus:outline-none font-semibold"
                  required
                />
              </div>
            </div>

            {/* Rechecked Inspection Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Rechecked Details / Inspection Findings</label>
                <input
                  type="text"
                  value={recheckedDetails}
                  onChange={(e) => setRecheckedDetails(e.target.value)}
                  placeholder="Notes from rechecking / QA clearance..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Rechecked Date</label>
                <input
                  type="date"
                  value={recheckedDate}
                  onChange={(e) => setRecheckedDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-purple-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Photos Upload & List */}
            <div className="space-y-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-300">Inspection &amp; Defect Photos ({photos.length})</label>
                <label className="cursor-pointer px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5" />
                  <span>{isUploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
                  <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" disabled={isUploadingPhoto} />
                </label>
              </div>

              {photos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {photos.map(ph => (
                    <div key={ph.id} className="relative group rounded-lg overflow-hidden border border-slate-700 bg-slate-900 p-1">
                      <img src={ph.url} alt={ph.fileName || 'Photo'} className="w-full h-24 object-cover rounded" />
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(ph.id)}
                        className="absolute top-2 right-2 p-1 bg-rose-600 text-white rounded-full opacity-80 hover:opacity-100 transition-opacity"
                        title="Delete photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setViewMode('LIST')}
                className="w-full sm:w-auto px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => handleSaveRecord(true)}
                className="w-full sm:w-auto px-6 py-2.5 bg-amber-600/30 hover:bg-amber-600/40 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all"
              >
                <Save className="w-4 h-4" />
                <span>Save as Draft</span>
              </button>

              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-purple-600/20 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Finalize &amp; Submit Hold Record</span>
              </button>
            </div>

          </form>
        </div>
      </div>
    );
  }

  // ── VIEW 3: LIST VIEW ────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <PackageX className="w-5 h-5 text-purple-400" />
            <span>Quality &amp; Production On-Hold Logbook</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Track and manage product cases placed on quality or maintenance hold across production lines.
          </p>
        </div>

        <button
          onClick={handleOpenAddForm}
          className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-lg shadow-purple-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Hold Entry</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm">
        <div className="relative flex-1 w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search hold code, reason, brand, line..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {(['ALL', 'HOLD', 'PASS', 'DRAFT'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === st
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* List Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        {paginatedRecords.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            <PackageX className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p>No On-Hold records found matching your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3.5">Code</th>
                  <th className="p-3.5">Line</th>
                  <th className="p-3.5">Date &amp; Time</th>
                  <th className="p-3.5">Case Range</th>
                  <th className="p-3.5">Total Cases</th>
                  <th className="p-3.5">Brand</th>
                  <th className="p-3.5">Reason</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {paginatedRecords.map((rec) => {
                  const isDraft = rec.isDraft;
                  return (
                    <tr
                      key={rec.id}
                      onClick={() => handleOpenDetail(rec)}
                      className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                    >
                      <td className="p-3.5 font-mono font-bold text-purple-400">{rec.code}</td>
                      <td className="p-3.5 font-semibold text-slate-200">{rec.lineNo}</td>
                      <td className="p-3.5 text-slate-300">{rec.date} ({rec.timeFrom})</td>
                      <td className="p-3.5 font-mono text-slate-300">#{rec.caseNoFrom} - #{rec.caseNoTo}</td>
                      <td className="p-3.5 font-extrabold text-amber-400">{rec.totalCases}</td>
                      <td className="p-3.5 text-slate-200">{rec.brandName}</td>
                      <td className="p-3.5 text-slate-300 max-w-xs truncate">{rec.reason}</td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isDraft ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                          rec.status === 'PASS' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                          'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                        }`}>
                          {isDraft ? 'DRAFT' : rec.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenDetail(rec)}
                            className="px-2.5 py-1 bg-purple-600/20 text-purple-300 hover:bg-purple-600 hover:text-white rounded text-[11px] font-semibold transition-all"
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleOpenEditForm(rec)}
                            className="p-1 text-slate-400 hover:text-white"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteRecord(rec.id, e)}
                            className="p-1 text-rose-400 hover:text-rose-300"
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
        )}

        {filteredRecords.length > pageSize && (
          <div className="p-4 border-t border-slate-800">
            <Pagination
              currentPage={currentPage}
              totalPages={Math.ceil(filteredRecords.length / pageSize)}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

    </div>
  );
};
