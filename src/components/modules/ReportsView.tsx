import React, { useState } from 'react';
import { FileText, Download, Printer, Filter, Calendar, Search } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { exportToCsv, exportToExcel, printFormattedReport } from '../../utils/exportUtils';
import { User } from '../../types';

interface ReportsViewProps {
  currentUser: User;
}

export type ReportType = 
  | 'daily_log'
  | 'breakdown'
  | 'pm_executed'
  | 'spare_used'
  | 'training'
  | 'machine_issue'
  | 'safety';

export const ReportsView: React.FC<ReportsViewProps> = ({ currentUser }) => {
  const machines = StorageService.getMachines();
  const dailyLogs = StorageService.getDailyLogs();
  const breakdowns = StorageService.getBreakdowns();
  const pmExecutions = StorageService.getPmExecutions();
  const sparesUsed = StorageService.getSparePartsUsed();
  const trainings = StorageService.getTrainings();
  const machineIssues = StorageService.getMachineIssues();
  const safetyIssues = StorageService.getSafetyIssues();

  const [reportType, setReportType] = useState<ReportType>('breakdown');
  const [selectedMachineId, setSelectedMachineId] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Helper date filter
  const isWithinDateRange = (dateStr?: string) => {
    if (!dateStr) return true;
    const d = new Date(dateStr).getTime();
    if (isNaN(d)) return true;

    if (startDate) {
      const start = new Date(startDate).getTime();
      if (!isNaN(start) && d < start) return false;
    }
    if (endDate) {
      const end = new Date(endDate).setHours(23, 59, 59, 999);
      if (!isNaN(end) && d > end) return false;
    }
    return true;
  };

  // Get filtered records based on active report type, machine, and date range
  const getFilteredData = () => {
    switch (reportType) {
      case 'daily_log':
        return dailyLogs.filter(d => {
          const matchMch = selectedMachineId === 'ALL' || d.machineId === selectedMachineId;
          const matchDate = isWithinDateRange(d.date);
          return matchMch && matchDate;
        });

      case 'breakdown':
        return breakdowns.filter(b => {
          const matchMch = selectedMachineId === 'ALL' || b.machineId === selectedMachineId;
          const matchDate = isWithinDateRange(b.createdAt || b.downtimeStart);
          return matchMch && matchDate;
        });

      case 'pm_executed':
        return pmExecutions.filter(p => {
          const matchMch = selectedMachineId === 'ALL' || p.machineId === selectedMachineId;
          const matchDate = isWithinDateRange(p.executedAt);
          return matchMch && matchDate;
        });

      case 'spare_used':
        return sparesUsed.filter(s => {
          const matchMch = selectedMachineId === 'ALL' || s.machineId === selectedMachineId;
          const matchDate = isWithinDateRange(s.dateUsed);
          return matchMch && matchDate;
        });

      case 'training':
        return trainings.filter(t => {
          const matchDate = isWithinDateRange(t.trainingDate);
          return matchDate;
        });

      case 'machine_issue':
        return machineIssues.filter(i => {
          const matchMch = selectedMachineId === 'ALL' || i.machineId === selectedMachineId;
          const matchDate = isWithinDateRange(i.reportedAt);
          return matchMch && matchDate;
        });

      case 'safety':
        return safetyIssues.filter(s => {
          const matchDate = isWithinDateRange(s.reportedAt);
          return matchDate;
        });

      default:
        return [];
    }
  };

  const filteredRecords = getFilteredData();

  // Handle Export CSV
  const handleExportCsv = () => {
    if (filteredRecords.length === 0) {
      alert('No records available to export for the selected filter.');
      return;
    }
    exportToCsv(`PEMMS_${reportType.toUpperCase()}_Report`, filteredRecords);
  };

  // Handle Export Excel
  const handleExportExcel = () => {
    if (filteredRecords.length === 0) {
      alert('No records available to export for the selected filter.');
      return;
    }
    exportToExcel(`PEMMS_${reportType.toUpperCase()}_Report`, reportType, filteredRecords);
  };

  // Handle Printable PDF Report
  const handlePrintPdf = () => {
    if (filteredRecords.length === 0) {
      alert('No records available to print.');
      return;
    }

    let title = '';
    let headers: string[] = [];
    let rows: (string | number)[][] = [];

    if (reportType === 'daily_log') {
      title = 'Plant Daily Log Operations Report';
      headers = ['Date', 'Machine Code', 'Machine Name', 'Operator', 'Running Hours', 'Shift', 'Remarks'];
      rows = (filteredRecords as any[]).map(r => [
        r.date, r.machineCode, r.machineName, r.operatorName, r.runningHours, r.shift || 'General', r.remarks || '-'
      ]);
    } else if (reportType === 'breakdown') {
      title = 'Breakdown Lifecycle & Maintenance Report';
      headers = ['BD Code', 'Equipment', 'Failure Mode', 'Priority', 'Status', 'Downtime (hrs)', 'Technician'];
      rows = (filteredRecords as any[]).map(b => [
        b.code, `${b.machineCode} (${b.machineName})`, b.failureMode, b.priority, b.status, b.durationHours || 'Active', b.technicianName || b.assignedTo || '-'
      ]);
    } else if (reportType === 'pm_executed') {
      title = 'PM Executed & Maintenance History Report';
      headers = ['PM Code', 'Equipment', 'Executed At', 'Executed HMR', 'Technician(s)', 'Duration', 'Status'];
      rows = (filteredRecords as any[]).map(p => [
        p.code, `${p.machineCode} (${p.machineName})`, new Date(p.executedAt).toLocaleDateString(), `${p.executedHmr} hrs`, p.technicianName || '-', `${p.durationHours || 1.5} hrs`, p.status || 'COMPLETED'
      ]);
    } else if (reportType === 'spare_used') {
      title = 'Spare Parts Consumption & Usage Log Report';
      headers = ['Part #', 'Part Name', 'Qty Used', 'Unit Cost (₹)', 'Total Cost (₹)', 'Used For', 'Used By', 'Date Used'];
      rows = (filteredRecords as any[]).map(s => [
        s.partNumber, s.partName, s.quantity, s.unitCost, s.totalCost, `${s.usedForType} (${s.linkedRefCode || ''})`, s.usedBy || s.technicianName || '-', s.dateUsed
      ]);
    } else if (reportType === 'training') {
      title = 'Engineering Technical Training Conducted Report';
      headers = ['Topic / Module', 'Trainer (Trained From)', 'Trainee Name(s)', 'Training Date', 'Competency Rating', 'Details'];
      rows = (filteredRecords as any[]).map(t => [
        t.title, t.trainer, t.traineeNames, t.trainingDate, t.competencyRating || 'Level 3', t.sessionDetails || '-'
      ]);
    } else if (reportType === 'machine_issue') {
      title = 'Machine Defect & Autonomous Tagging Report';
      headers = ['Tag Code', 'Equipment', 'Tag Type', 'Severity', 'Reporter Name', 'Status', 'Description'];
      rows = (filteredRecords as any[]).map(i => [
        i.code || 'TAG', `${i.machineCode} (${i.machineName})`, i.tagType, i.severity, i.reporterName, i.status, i.description
      ]);
    } else if (reportType === 'safety') {
      title = 'EHS Safety Incident & Hazard Concern Report';
      headers = ['Safety #', 'Plant Location / Area', 'Incident Type', 'Reported By', 'Status', 'Hazard Description'];
      rows = (filteredRecords as any[]).map(s => [
        s.code || 'SAF', s.location, s.type, s.reportedBy, s.status, s.description
      ]);
    }

    printFormattedReport(title, headers, rows);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-sky-400" />
            ISO Compliance & Plant Operations Analytics Report Hub
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Generate, preview, filter, and export formal reports for ISO 9001, IATF 16949, and EHS safety audits.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            onClick={handleExportCsv}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={handlePrintPdf}
            className="bg-sky-600 hover:bg-sky-500 text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report PDF</span>
          </button>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
          <Filter className="w-4 h-4" />
          <span>Report Configuration & Parameters</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          
          <div>
            <label className="block text-slate-400 font-semibold mb-1">Select Report Module *</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as ReportType)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 p-2 rounded-lg font-bold text-sky-300"
            >
              <option value="daily_log">Daily Operating Log Report</option>
              <option value="breakdown">Breakdown Lifecycle Log Report</option>
              <option value="pm_executed">PM Executed Log Report</option>
              <option value="spare_used">Spare Part Used Log Report</option>
              <option value="training">Training Conducted Log Report</option>
              <option value="machine_issue">Machine Issue / Tag Log Report</option>
              <option value="safety">EHS Safety Incident Log Report</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1">Machine / Equipment Filter</label>
            <select
              value={selectedMachineId}
              onChange={(e) => setSelectedMachineId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 p-2 rounded-lg font-semibold"
            >
              <option value="ALL">All Equipment / Machines</option>
              {machines.map(m => (
                <option key={m.id} value={m.id}>{m.code} - {m.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1">Start Date Filter</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 p-2 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1">End Date Filter</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 p-2 rounded-lg"
            />
          </div>

        </div>
      </div>

      {/* Live Formatted Table Preview */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm space-y-3">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
          <span className="font-bold text-sm text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            Live Formatted Report Data Preview ({filteredRecords.length} Records)
          </span>
          {(startDate || endDate || selectedMachineId !== 'ALL') && (
            <button
              onClick={() => { setSelectedMachineId('ALL'); setStartDate(''); setEndDate(''); }}
              className="text-[11px] text-amber-400 hover:underline font-semibold"
            >
              Clear Filters
            </button>
          )}
        </div>

        <div className="overflow-x-auto p-4">
          {filteredRecords.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">
              No matching records found for the selected module and filters.
            </div>
          ) : (
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800">
                {reportType === 'daily_log' && (
                  <tr>
                    <th className="p-3">Date</th>
                    <th className="p-3">Equipment</th>
                    <th className="p-3">Operator</th>
                    <th className="p-3">Shift</th>
                    <th className="p-3">Running HMR</th>
                    <th className="p-3">Remarks</th>
                  </tr>
                )}
                {reportType === 'breakdown' && (
                  <tr>
                    <th className="p-3">BD #</th>
                    <th className="p-3">Equipment</th>
                    <th className="p-3">Failure Mode</th>
                    <th className="p-3">Priority</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Downtime</th>
                    <th className="p-3">Technician</th>
                  </tr>
                )}
                {reportType === 'pm_executed' && (
                  <tr>
                    <th className="p-3">PM Code</th>
                    <th className="p-3">Equipment</th>
                    <th className="p-3">Executed Date</th>
                    <th className="p-3">HMR</th>
                    <th className="p-3">Technician(s)</th>
                    <th className="p-3">Duration</th>
                    <th className="p-3">Status</th>
                  </tr>
                )}
                {reportType === 'spare_used' && (
                  <tr>
                    <th className="p-3">Part #</th>
                    <th className="p-3">Part Name</th>
                    <th className="p-3">Qty Used</th>
                    <th className="p-3">Unit Cost</th>
                    <th className="p-3">Total Cost</th>
                    <th className="p-3">Used For</th>
                    <th className="p-3">Used By</th>
                    <th className="p-3">Date</th>
                  </tr>
                )}
                {reportType === 'training' && (
                  <tr>
                    <th className="p-3">Topic / Module</th>
                    <th className="p-3">Trainer (Trained From)</th>
                    <th className="p-3">Trainee Name(s)</th>
                    <th className="p-3">Training Date</th>
                    <th className="p-3">Competency Rating</th>
                  </tr>
                )}
                {reportType === 'machine_issue' && (
                  <tr>
                    <th className="p-3">Tag Code</th>
                    <th className="p-3">Equipment</th>
                    <th className="p-3">Tag Type</th>
                    <th className="p-3">Severity</th>
                    <th className="p-3">Reporter</th>
                    <th className="p-3">Status</th>
                  </tr>
                )}
                {reportType === 'safety' && (
                  <tr>
                    <th className="p-3">Safety Code</th>
                    <th className="p-3">Plant Location</th>
                    <th className="p-3">Incident Type</th>
                    <th className="p-3">Reported By</th>
                    <th className="p-3">Status</th>
                  </tr>
                )}
              </thead>

              <tbody className="divide-y divide-slate-800/80">
                {filteredRecords.slice(0, 20).map((r: any, idx) => (
                  <tr key={`rep-row-${r.id || 'rec'}-${idx}`} className="hover:bg-slate-800/50 transition-all">
                    {reportType === 'daily_log' && (
                      <>
                        <td className="p-3 font-bold text-amber-400">{r.date}</td>
                        <td className="p-3 font-bold text-slate-200">{r.machineCode} - {r.machineName}</td>
                        <td className="p-3 text-slate-300">{r.operatorName}</td>
                        <td className="p-3 text-slate-400">{r.shift || 'General'}</td>
                        <td className="p-3 font-bold text-sky-400">{r.runningHours} hrs</td>
                        <td className="p-3 text-slate-400 truncate max-w-xs">{r.remarks || '-'}</td>
                      </>
                    )}
                    {reportType === 'breakdown' && (
                      <>
                        <td className="p-3 font-extrabold text-amber-400">{r.code}</td>
                        <td className="p-3 font-bold text-slate-200">{r.machineCode}</td>
                        <td className="p-3 text-slate-300">{r.failureMode}</td>
                        <td className="p-3"><span className="bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded text-[10px] font-bold">{r.priority}</span></td>
                        <td className="p-3"><span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold">{r.status}</span></td>
                        <td className="p-3 font-bold text-sky-400">{r.durationHours || 'Active'} hrs</td>
                        <td className="p-3 text-slate-300">{r.technicianName || r.assignedTo || '-'}</td>
                      </>
                    )}
                    {reportType === 'pm_executed' && (
                      <>
                        <td className="p-3 font-extrabold text-amber-400">{r.code}</td>
                        <td className="p-3 font-bold text-slate-200">{r.machineCode} - {r.machineName}</td>
                        <td className="p-3 text-slate-400">{new Date(r.executedAt).toLocaleDateString()}</td>
                        <td className="p-3 font-bold text-sky-400">{r.executedHmr} hrs</td>
                        <td className="p-3 text-slate-300">{r.technicianName || '-'}</td>
                        <td className="p-3 font-bold text-amber-400">{r.durationHours || 1.5} hrs</td>
                        <td className="p-3"><span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold">{r.status || 'COMPLETED'}</span></td>
                      </>
                    )}
                    {reportType === 'spare_used' && (
                      <>
                        <td className="p-3 font-bold text-amber-400">{r.partNumber}</td>
                        <td className="p-3 text-slate-200">{r.partName}</td>
                        <td className="p-3 font-bold text-sky-400">{r.quantity}</td>
                        <td className="p-3 text-slate-400">₹{r.unitCost}</td>
                        <td className="p-3 font-bold text-amber-400">₹{r.totalCost}</td>
                        <td className="p-3 text-slate-400">{r.usedForType}</td>
                        <td className="p-3 font-bold text-emerald-400">{r.usedBy || r.technicianName || '-'}</td>
                        <td className="p-3 text-slate-400">{r.dateUsed}</td>
                      </>
                    )}
                    {reportType === 'training' && (
                      <>
                        <td className="p-3 font-bold text-white">{r.title}</td>
                        <td className="p-3 text-sky-300 font-semibold">{r.trainer}</td>
                        <td className="p-3 text-slate-300">{r.traineeNames}</td>
                        <td className="p-3 text-amber-400 font-bold">{r.trainingDate}</td>
                        <td className="p-3"><span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded text-[10px] font-bold">{r.competencyRating || 'Level 3'}</span></td>
                      </>
                    )}
                    {reportType === 'machine_issue' && (
                      <>
                        <td className="p-3 font-extrabold text-amber-400">{r.code || 'TAG'}</td>
                        <td className="p-3 font-bold text-slate-200">{r.machineCode} - {r.machineName}</td>
                        <td className="p-3 text-amber-300 font-semibold">{r.tagType}</td>
                        <td className="p-3 font-bold text-rose-400">{r.severity}</td>
                        <td className="p-3 text-slate-300">{r.reporterName}</td>
                        <td className="p-3"><span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold">{r.status}</span></td>
                      </>
                    )}
                    {reportType === 'safety' && (
                      <>
                        <td className="p-3 font-extrabold text-emerald-400">{r.code || 'SAF'}</td>
                        <td className="p-3 font-bold text-slate-200">{r.location}</td>
                        <td className="p-3 text-sky-300 font-semibold">{r.type}</td>
                        <td className="p-3 text-slate-300">{r.reportedBy}</td>
                        <td className="p-3"><span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold">{r.status}</span></td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  );
};
