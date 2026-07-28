import React from 'react';
import { X, FileCheck2, User, Shield } from 'lucide-react';
import { StorageService } from '../services/storage';

interface AuditLogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuditLogModal: React.FC<AuditLogModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const allLogs = StorageService.getAuditLogs();
  const logs = allLogs.slice(0, 50);

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-3xl shadow-2xl text-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-sky-400" />
            <div>
              <h3 className="text-sm font-bold text-white">System Compliance Audit Trail</h3>
              <p className="text-[10px] text-slate-400">Displaying 50 most recent records (Total: {allLogs.length})</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Audit Log Table */}
        <div className="p-4 overflow-y-auto flex-1">
          <div className="space-y-2">
            {logs.map((log, idx) => (
              <div 
                key={`aud-modal-${log.id}-${idx}`} 
                className="bg-slate-800/60 border border-slate-700/60 rounded-lg p-3 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sky-400">{log.action}</span>
                    <span className="bg-slate-700 text-slate-300 px-2 py-0.5 rounded text-[10px] font-mono">
                      {log.module}
                    </span>
                  </div>
                  <p className="text-slate-300 text-xs">{log.details}</p>
                </div>

                <div className="text-right shrink-0 text-slate-400 text-[11px] flex items-center gap-2 sm:flex-col sm:items-end">
                  <div className="flex items-center gap-1 text-slate-200 font-medium">
                    <User className="w-3 h-3 text-slate-400" />
                    <span>{log.userName}</span>
                    <span className="text-slate-500">({log.role})</span>
                  </div>
                  <span>{new Date(log.timestamp).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/40 text-center text-xs text-slate-500">
          All user actions, PM executions, and breakdown edits are immutably logged for ISO 9001 / IATF 16949 audit compliance.
        </div>

      </div>
    </div>
  );
};
