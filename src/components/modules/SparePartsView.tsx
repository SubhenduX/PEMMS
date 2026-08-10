import React, { useState, useRef } from 'react';
import { Boxes, Plus, AlertTriangle, Search, Filter, Wrench, CalendarRange, Trash2, DollarSign, Edit, Download, Upload, FileSpreadsheet } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { User, SparePart, SparePartUsedLog } from '../../types';
import { Pagination } from '../common/Pagination';

interface SparePartsViewProps {
  currentUser: User;
  onDataChanged: () => void;
  onNavigateTab?: (tab: string) => void;
  onViewBreakdownDetail?: (id: string) => void;
  onViewPmDetail?: (id: string) => void;
}

export const SparePartsView: React.FC<SparePartsViewProps> = ({
  currentUser,
  onDataChanged,
  onNavigateTab,
  onViewBreakdownDetail,
  onViewPmDetail
}) => {
  const parts = StorageService.getSpareParts();
  const usedLogs = StorageService.getSparePartsUsed();
  const breakdowns = StorageService.getBreakdowns();
  const pmSchedules = StorageService.getPmSchedules();
  const machines = StorageService.getMachines();
  const settings = StorageService.getSettings();

  // 1st Tab: Master Catalog, 2nd Tab: Used Spare Parts
  const [activeSubTab, setActiveSubTab] = useState<'master-inventory' | 'used-log'>('master-inventory');
  
  const [searchMaster, setSearchMaster] = useState('');
  const [searchUsed, setSearchUsed] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const [isUsedModalOpen, setIsUsedModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Used Part Form State
  const [selectedPartId, setSelectedPartId] = useState(parts[0]?.id || 'custom');
  const [customPartNumber, setCustomPartNumber] = useState('');
  const [customPartName, setCustomPartName] = useState('');
  const [customUnitCost, setCustomUnitCost] = useState<number>(0);
  const [usedQty, setUsedQty] = useState(1);
  const [usedForType, setUsedForType] = useState<'BREAKDOWN' | 'PM_TASK' | 'ROUTINE_REPAIR'>('BREAKDOWN');
  const [linkedRefId, setLinkedRefId] = useState('');
  const [selectedMachineId, setSelectedMachineId] = useState(machines[0]?.id || '');
  const [usedBy, setUsedBy] = useState(currentUser.name);
  const [dateUsed, setDateUsed] = useState(new Date().toISOString().split('T')[0]);
  const [usedRemarks, setUsedRemarks] = useState('');

  const spareCategories = settings.spareCategories || ['BEARINGS', 'BELTS', 'VALVES', 'SENSORS', 'PUMPS', 'ELECTRICAL', 'GENERAL'];

  // Master Part Modal State
  const [isMasterModalOpen, setIsMasterModalOpen] = useState(false);
  const [editingPart, setEditingPart] = useState<SparePart | null>(null);
  const [partNo, setPartNo] = useState('');
  const [partName, setPartName] = useState('');
  const [category, setCategory] = useState<string>(spareCategories[0] || 'BEARINGS');
  const [location, setLocation] = useState('Bin A-01');
  const [minStock, setMinStock] = useState(5);
  const [currentStock, setCurrentStock] = useState(10);
  const [unitCost, setUnitCost] = useState(50);

  // Pagination States
  const [usedLogPage, setUsedLogPage] = useState(1);
  const [usedLogPageSize, setUsedLogPageSize] = useState(6);

  const [masterPage, setMasterPage] = useState(1);
  const [masterPageSize, setMasterPageSize] = useState(6);

  // Filter Master Parts
  const filteredMasterParts = parts.filter(p => {
    const matchesSearch =
      p.partNumber.toLowerCase().includes(searchMaster.toLowerCase()) ||
      p.name.toLowerCase().includes(searchMaster.toLowerCase()) ||
      p.category.toLowerCase().includes(searchMaster.toLowerCase()) ||
      p.location.toLowerCase().includes(searchMaster.toLowerCase());
    const matchesCat = categoryFilter === 'ALL' || p.category.toLowerCase() === categoryFilter.toLowerCase();
    return matchesSearch && matchesCat;
  });

  const paginatedMasterParts = filteredMasterParts.slice(
    (masterPage - 1) * masterPageSize,
    masterPage * masterPageSize
  );

  // Filter Used Logs
  const filteredUsedLogs = usedLogs.filter(u => {
    return (
      u.partNumber.toLowerCase().includes(searchUsed.toLowerCase()) ||
      u.partName.toLowerCase().includes(searchUsed.toLowerCase()) ||
      (u.linkedRefCode && u.linkedRefCode.toLowerCase().includes(searchUsed.toLowerCase())) ||
      (u.machineName && u.machineName.toLowerCase().includes(searchUsed.toLowerCase())) ||
      (u.usedBy && u.usedBy.toLowerCase().includes(searchUsed.toLowerCase()))
    );
  });

  const paginatedUsedLogs = filteredUsedLogs.slice(
    (usedLogPage - 1) * usedLogPageSize,
    usedLogPage * usedLogPageSize
  );

  const totalSpareExpense = usedLogs.reduce((acc, item) => acc + item.totalCost, 0);

  // Download Sample CSV Format with Available Data
  const handleDownloadCsvSample = () => {
    const headers = ['Part Number', 'Part Name', 'Category', 'Location', 'Current Stock', 'Min Stock', 'Unit Cost (INR)', 'Unit of Measure'];
    const rows = parts.map(p => [
      `"${p.partNumber}"`,
      `"${p.name}"`,
      `"${p.category}"`,
      `"${p.location}"`,
      p.currentStock,
      p.minStock,
      p.unitCost,
      `"${p.unitOfMeasure}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Master_Spare_Parts_Catalog_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Upload CSV to Server / Master Catalog
  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      if (lines.length <= 1) {
        alert('CSV file is empty or missing data rows.');
        return;
      }

      let importedCount = 0;
      // Skip header row
      for (let i = 1; i < lines.length; i++) {
        // Regex to split CSV with quotes
        const cols = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || lines[i].split(',');
        if (cols.length >= 2) {
          const cleanCols = cols.map(c => c.replace(/^"|"$/g, '').trim());
          const partNumber = cleanCols[0] || `PRT-${Date.now()}`;
          const name = cleanCols[1] || 'Spare Part';
          const category = cleanCols[2] || spareCategories[0] || 'FASTENERS';
          const location = cleanCols[3] || 'Bin Store';
          const currentStock = Number(cleanCols[4]) || 0;
          const minStock = Number(cleanCols[5]) || 5;
          const unitCost = Number(cleanCols[6]) || 0;
          const unitOfMeasure = cleanCols[7] || 'PCS';

          StorageService.saveSparePart(
            {
              id: `prt-${Date.now()}-${i}`,
              partNumber,
              name,
              category,
              location,
              minStock,
              currentStock,
              unitCost,
              unitOfMeasure,
              compatibleMachines: []
            },
            currentUser
          );
          importedCount++;
        }
      }

      alert(`Successfully uploaded and updated ${importedCount} spare parts in the Master Catalog!`);
      onDataChanged();
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleOpenUsedModal = () => {
    if (parts.length > 0) {
      setSelectedPartId(parts[0].id);
      setCustomPartNumber(parts[0].partNumber);
      setCustomPartName(parts[0].name);
      setCustomUnitCost(parts[0].unitCost);
    } else {
      setSelectedPartId('custom');
      setCustomPartNumber('PRT-001');
      setCustomPartName('');
      setCustomUnitCost(0);
    }
    setUsedQty(1);
    setUsedForType('BREAKDOWN');
    setLinkedRefId('');
    setSelectedMachineId(machines[0]?.id || '');
    setUsedBy(currentUser.name);
    setDateUsed(new Date().toISOString().split('T')[0]);
    setUsedRemarks('');
    setIsUsedModalOpen(true);
  };

  const handleSelectPartChange = (val: string) => {
    setSelectedPartId(val);
    if (val === 'custom') {
      setCustomPartNumber('');
      setCustomPartName('');
      setCustomUnitCost(0);
    } else {
      const p = parts.find(item => item.id === val);
      if (p) {
        setCustomPartNumber(p.partNumber);
        setCustomPartName(p.name);
        setCustomUnitCost(p.unitCost);
      }
    }
  };

  const handleSaveUsedLog = (e: React.FormEvent) => {
    e.preventDefault();
    const machine = machines.find(m => m.id === selectedMachineId);

    let partId = selectedPartId;
    let partNumber = customPartNumber;
    let partName = customPartName;
    let unitCost = customUnitCost;

    if (selectedPartId !== 'custom') {
      const part = parts.find(p => p.id === selectedPartId);
      if (part) {
        partId = part.id;
        partNumber = part.partNumber;
        partName = part.name;
        unitCost = part.unitCost;
      }
    }

    let linkedRefCode = '';
    if (usedForType === 'BREAKDOWN') {
      const bd = breakdowns.find(b => b.id === linkedRefId);
      linkedRefCode = bd ? bd.code : 'BD-LOG';
    } else if (usedForType === 'PM_TASK') {
      const pm = pmSchedules.find(p => p.id === linkedRefId);
      linkedRefCode = pm ? pm.code : 'PM-LOG';
    } else {
      linkedRefCode = 'ROUTINE';
    }

    StorageService.addSparePartUsed(
      {
        partId,
        partNumber,
        partName,
        quantity: Number(usedQty),
        unitCost,
        dateUsed,
        usedForType,
        linkedRefId: linkedRefId || undefined,
        linkedRefCode,
        machineId: machine?.id,
        machineCode: machine?.code,
        machineName: machine?.name,
        usedBy,
        technicianName: usedBy,
        remarks: usedRemarks
      },
      currentUser
    );

    setIsUsedModalOpen(false);
    onDataChanged();
  };

  const handleDeleteUsedLog = (id: string) => {
    if (confirm('Delete this Spare Part Used record?')) {
      StorageService.deleteSparePartUsed(id, currentUser);
      onDataChanged();
    }
  };

  const handleDeleteMasterPart = (id: string) => {
    if (confirm('Delete this Master Catalog spare part item?')) {
      StorageService.deleteSparePart(id, currentUser);
      onDataChanged();
    }
  };

  // Master Parts Handlers
  const handleOpenMasterModal = (p?: SparePart) => {
    if (p) {
      setEditingPart(p);
      setPartNo(p.partNumber);
      setPartName(p.name);
      setCategory(p.category);
      setLocation(p.location);
      setMinStock(p.minStock);
      setCurrentStock(p.currentStock);
      setUnitCost(p.unitCost);
    } else {
      setEditingPart(null);
      setPartNo(`PRT-${Math.floor(1000 + Math.random() * 9000)}`);
      setPartName('');
      setCategory(spareCategories[0] || 'FASTENERS');
      setLocation('Bin Store A');
      setMinStock(5);
      setCurrentStock(10);
      setUnitCost(50);
    }
    setIsMasterModalOpen(true);
  };

  const handleSaveMasterPart = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.saveSparePart(
      {
        id: editingPart?.id ?? '',
        partNumber: partNo,
        name: partName,
        category,
        location,
        minStock: Number(minStock),
        currentStock: Number(currentStock),
        unitCost: Number(unitCost),
        unitOfMeasure: 'PCS',
        compatibleMachines: []
      },
      currentUser
    );

    setIsMasterModalOpen(false);
    onDataChanged();
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Boxes className="w-5 h-5 text-amber-400" />
            Spare Parts
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage spare parts inventory, master catalog stock levels, and consumption logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-slate-800 p-1 rounded-lg border border-slate-700 flex text-xs">
            <button
              onClick={() => setActiveSubTab('master-inventory')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                activeSubTab === 'master-inventory' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Master Catalog ({parts.length})
            </button>
            <button
              onClick={() => setActiveSubTab('used-log')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                activeSubTab === 'used-log' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Used Spare Parts ({usedLogs.length})
            </button>
          </div>

          {activeSubTab === 'master-inventory' ? (
            <button
              onClick={() => handleOpenMasterModal()}
              className="bg-sky-600 hover:bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Master Part</span>
            </button>
          ) : (
            <button
              onClick={handleOpenUsedModal}
              className="bg-amber-600 hover:bg-amber-500 text-white font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Record Part Used</span>
            </button>
          )}
        </div>
      </div>

      {/* 1ST TAB: MASTER CATALOG */}
      {activeSubTab === 'master-inventory' && (
        <div className="space-y-4">
          
          {/* Master Header Actions & CSV Tools */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
            
            {/* Search & Category Filter */}
            <div className="flex flex-1 flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search master stock by part #, name, category, or location..."
                  value={searchMaster}
                  onChange={(e) => setSearchMaster(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs pl-9 pr-3 py-2 rounded-lg focus:outline-none"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-slate-200 text-xs px-3 py-2 rounded-lg focus:outline-none w-full sm:w-auto"
              >
                <option value="ALL">All Categories</option>
                {spareCategories.map((cat, idx) => (
                  <option key={idx} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* CSV Download & Upload Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadCsvSample}
                className="bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                title="Download CSV format populated with available Master Catalog stock data"
              >
                <Download className="w-4 h-4" />
                <span>Download Sample CSV</span>
              </button>

              <input
                type="file"
                ref={fileInputRef}
                accept=".csv"
                onChange={handleCsvFileUpload}
                className="hidden"
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                title="Upload updated CSV to update available stock on server"
              >
                <Upload className="w-4 h-4" />
                <span>Upload CSV to Master</span>
              </button>
            </div>

          </div>

          {/* Cards Grid View of Master Stock */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedMasterParts.map(p => {
              const isLow = p.currentStock <= p.minStock;

              return (
                <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm space-y-3 relative group">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-amber-400 text-xs">{p.partNumber}</span>
                    {isLow ? (
                      <span className="bg-rose-500/20 text-rose-400 border border-rose-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        LOW STOCK
                      </span>
                    ) : (
                      <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold">
                        IN STOCK
                      </span>
                    )}
                  </div>

                  <h4 className="font-bold text-white text-sm">{p.name}</h4>
                  <p className="text-slate-400 text-xs">Category: <span className="text-slate-200">{p.category}</span> &bull; Location: <span className="text-slate-200">{p.location}</span></p>

                  <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 flex justify-between text-xs">
                    <div>
                      <p className="text-[10px] text-slate-400">Available Stock</p>
                      <p className={`font-extrabold text-base ${isLow ? 'text-rose-400' : 'text-emerald-400'}`}>{p.currentStock} {p.unitOfMeasure}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Min Reorder Level</p>
                      <p className="font-bold text-slate-300 text-base">{p.minStock} {p.unitOfMeasure}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Unit Price</p>
                      <p className="font-bold text-amber-400 text-base">₹{(p.unitCost ?? 0).toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => handleOpenMasterModal(p)}
                      className="flex-1 bg-slate-800 hover:bg-slate-700 text-sky-400 text-xs font-semibold py-1.5 rounded flex items-center justify-center gap-1"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => handleDeleteMasterPart(p.id)}
                      className="bg-slate-800 hover:bg-rose-950/50 text-rose-400 p-1.5 rounded border border-slate-700 hover:border-rose-800"
                      title="Delete Master Part"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <Pagination
            totalItems={filteredMasterParts.length}
            currentPage={masterPage}
            pageSize={masterPageSize}
            onPageChange={setMasterPage}
            onPageSizeChange={setMasterPageSize}
          />
        </div>
      )}

      {/* 2ND TAB: USED SPARE PARTS */}
      {activeSubTab === 'used-log' && (
        <div className="space-y-4">
          
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Total Part Usage Entries</span>
              <p className="text-2xl font-extrabold text-amber-400">{usedLogs.length} Records</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Total Items Consumed</span>
              <p className="text-2xl font-extrabold text-sky-400">
                {usedLogs.reduce((sum, item) => sum + item.quantity, 0)} Items
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Total Parts Usage Expense</span>
              <p className="text-2xl font-extrabold text-emerald-400">₹{(totalSpareExpense ?? 0).toFixed(2)}</p>
            </div>
          </div>

          {/* Search bar */}
          <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex items-center">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search used parts log by Part #, Name, Breakdown ID, Used By, or Equipment..."
                value={searchUsed}
                onChange={(e) => setSearchUsed(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs pl-9 pr-3 py-2 rounded-lg focus:outline-none"
              />
            </div>
          </div>

          {/* Table View of Spare Parts Used */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/60 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-3.5">Part # & Name</th>
                    <th className="p-3.5">Used For (PM / BD Ticket)</th>
                    <th className="p-3.5">Equipment</th>
                    <th className="p-3.5">Qty Used</th>
                    <th className="p-3.5">Unit Cost</th>
                    <th className="p-3.5">Total Cost</th>
                    <th className="p-3.5">Date Used</th>
                    <th className="p-3.5">Used By</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {paginatedUsedLogs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-800/60">
                      <td className="p-3.5">
                        <span className="font-extrabold text-amber-400 block">{log.partNumber}</span>
                        <span className="font-bold text-slate-200">{log.partName}</span>
                      </td>

                      <td className="p-3.5">
                        {log.usedForType === 'BREAKDOWN' ? (
                          <button
                            onClick={() => {
                              const targetId = log.linkedRefId || log.linkedRefCode;
                              if (targetId && onViewBreakdownDetail) {
                                onViewBreakdownDetail(targetId);
                              } else if (onNavigateTab) {
                                onNavigateTab('breakdowns');
                              }
                            }}
                            className="bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-600 hover:text-white px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 w-max transition-all shadow-sm"
                            title="View Printable Breakdown Details"
                          >
                            <Wrench className="w-3 h-3 text-rose-400" />
                            <span>{log.linkedRefCode || 'BD Details'}</span>
                            <span>&rarr;</span>
                          </button>
                        ) : log.usedForType === 'PM_TASK' ? (
                          <button
                            onClick={() => {
                              const targetId = log.linkedRefId || log.linkedRefCode;
                              if (targetId && onViewPmDetail) {
                                onViewPmDetail(targetId);
                              } else if (onNavigateTab) {
                                onNavigateTab('pm');
                              }
                            }}
                            className="bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-600 hover:text-white px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 w-max transition-all shadow-sm"
                            title="View Printable PM Details"
                          >
                            <CalendarRange className="w-3 h-3 text-amber-400" />
                            <span>{log.linkedRefCode || 'PM Details'}</span>
                            <span>&rarr;</span>
                          </button>
                        ) : (
                          <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-[10px] font-semibold text-slate-300">
                            Routine Repair
                          </span>
                        )}
                      </td>

                      <td className="p-3.5 font-semibold text-slate-300">{log.machineName || 'N/A'}</td>
                      <td className="p-3.5 font-extrabold text-sky-400 text-sm">{log.quantity}</td>
                      <td className="p-3.5 text-slate-300">₹{(log.unitCost ?? 0).toFixed(2)}</td>
                      <td className="p-3.5 font-bold text-emerald-400 text-sm">₹{(log.totalCost ?? 0).toFixed(2)}</td>
                      <td className="p-3.5 text-slate-400">{log.dateUsed}</td>
                      <td className="p-3.5 text-slate-200 font-medium">{log.usedBy || log.technicianName}</td>
                      
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => handleDeleteUsedLog(log.id)}
                          className="text-rose-400 hover:text-rose-300 p-1"
                          title="Delete Used Log"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              totalItems={filteredUsedLogs.length}
              currentPage={usedLogPage}
              pageSize={usedLogPageSize}
              onPageChange={setUsedLogPage}
              onPageSizeChange={setUsedLogPageSize}
            />
          </div>
        </div>
      )}

      {/* Modal to Record Spare Part Used */}
      {isUsedModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg shadow-2xl p-6 text-slate-200 space-y-4">
            
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Record Spare Part Used</h3>

            <form onSubmit={handleSaveUsedLog} className="space-y-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Select Spare Part From Master Catalog *</label>
                <select
                  value={selectedPartId}
                  onChange={(e) => handleSelectPartChange(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  required
                >
                  <option value="custom">+ Create New Part (Not in Master Catalog - Auto Creates with Stock 0)</option>
                  {parts.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.partNumber} - {p.name} (Stock: {p.currentStock}, Unit Price: ₹{p.unitCost})
                    </option>
                  ))}
                </select>
              </div>

              {selectedPartId === 'custom' && (
                <div className="p-3 bg-slate-950/60 border border-amber-500/30 rounded-lg space-y-3">
                  <p className="text-[11px] text-amber-400 font-medium">
                    Note: If part is not available in the Master Catalog, entering details below will automatically create it in Master Catalog with initial quantity 0 and update stock accordingly.
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Part Number *</label>
                      <input
                        type="text"
                        value={customPartNumber}
                        onChange={(e) => setCustomPartNumber(e.target.value)}
                        placeholder="e.g. PRT-NEW-01"
                        className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Part Name *</label>
                      <input
                        type="text"
                        value={customPartName}
                        onChange={(e) => setCustomPartName(e.target.value)}
                        placeholder="e.g. O-Ring Seal 25mm"
                        className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Unit Cost (₹)</label>
                    <input
                      type="number"
                      value={customUnitCost}
                      onChange={(e) => setCustomUnitCost(Number(e.target.value))}
                      className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Quantity Used *</label>
                  <input
                    type="number"
                    min="1"
                    value={usedQty}
                    onChange={(e) => setUsedQty(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Used For Category *</label>
                  <select
                    value={usedForType}
                    onChange={(e) => setUsedForType(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  >
                    <option value="BREAKDOWN">Breakdown Ticket</option>
                    <option value="PM_TASK">PM Task</option>
                    <option value="ROUTINE_REPAIR">Routine / Autonomous Maintenance</option>
                  </select>
                </div>
              </div>

              {usedForType === 'BREAKDOWN' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Link Breakdown Ticket</label>
                  <select
                    value={linkedRefId}
                    onChange={(e) => setLinkedRefId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  >
                    <option value="">Select Breakdown Ticket...</option>
                    {breakdowns.map(b => (
                      <option key={b.id} value={b.id}>{b.code} - {b.machineName} ({b.failureMode})</option>
                    ))}
                  </select>
                </div>
              )}

              {usedForType === 'PM_TASK' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Link PM Task Schedule</label>
                  <select
                    value={linkedRefId}
                    onChange={(e) => setLinkedRefId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  >
                    <option value="">Select PM Task...</option>
                    {pmSchedules.map(p => (
                      <option key={p.id} value={p.id}>{p.code} - {p.title} ({p.machineName})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Equipment *</label>
                  <select
                    value={selectedMachineId}
                    onChange={(e) => setSelectedMachineId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  >
                    {machines.map(m => (
                      <option key={m.id} value={m.id}>{m.name} ({m.code})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Date Used *</label>
                  <input
                    type="date"
                    value={dateUsed}
                    onChange={(e) => setDateUsed(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Used By *</label>
                <input
                  type="text"
                  value={usedBy}
                  onChange={(e) => setUsedBy(e.target.value)}
                  placeholder="Person / Staff who used the spare part"
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Details / Replacement Reason</label>
                <textarea
                  value={usedRemarks}
                  onChange={(e) => setUsedRemarks(e.target.value)}
                  rows={2}
                  placeholder="e.g. Replaced worn-out bearing during maintenance check"
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-amber-600 hover:bg-amber-500 text-white font-semibold py-2 rounded text-xs"
                >
                  Save Part Used Log
                </button>
                <button
                  type="button"
                  onClick={() => setIsUsedModalOpen(false)}
                  className="bg-slate-800 text-slate-300 font-semibold px-4 py-2 rounded text-xs"
                >
                  Cancel
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Master Part Modal */}
      {isMasterModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md shadow-2xl p-6 text-slate-200 space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
              {editingPart ? `Edit Master Part: ${editingPart.partNumber}` : 'Add Master Spare Part'}
            </h3>

            <form onSubmit={handleSaveMasterPart} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Part Number *</label>
                  <input
                    type="text"
                    value={partNo}
                    onChange={(e) => setPartNo(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Part Name *</label>
                  <input
                    type="text"
                    value={partName}
                    onChange={(e) => setPartName(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Category (From Settings)</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  >
                    {spareCategories.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Current Stock</label>
                  <input
                    type="number"
                    value={currentStock}
                    onChange={(e) => setCurrentStock(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Min Stock</label>
                  <input
                    type="number"
                    value={minStock}
                    onChange={(e) => setMinStock(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Unit Cost (₹)</label>
                  <input
                    type="number"
                    value={unitCost}
                    onChange={(e) => setUnitCost(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-semibold py-2 rounded text-xs">
                  Save Catalog Item
                </button>
                <button type="button" onClick={() => setIsMasterModalOpen(false)} className="bg-slate-800 text-slate-300 font-semibold px-4 py-2 rounded text-xs">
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
