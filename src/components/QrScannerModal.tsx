import React, { useState } from 'react';
import { X, QrCode, Search, ArrowRight, Camera } from 'lucide-react';
import { StorageService } from '../services/storage';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMachine: (machineId: string) => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  onSelectMachine
}) => {
  if (!isOpen) return null;

  const machines = StorageService.getMachines();
  const [scannedCode, setScannedCode] = useState('');
  const [simulatingCamera, setSimulatingCamera] = useState(false);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = machines.find(
      m => m.code.toLowerCase() === scannedCode.trim().toLowerCase() || m.id === scannedCode.trim()
    );
    if (found) {
      onSelectMachine(found.id);
      onClose();
    } else {
      alert(`No machine found with Tag ID: "${scannedCode}"`);
    }
  };

  const handleQuickSelect = (machineId: string) => {
    onSelectMachine(machineId);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md shadow-2xl text-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-sky-400" />
            <h3 className="text-sm font-bold text-white">Machine QR / NFC Scanner</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Camera Simulation Box */}
        <div className="p-5 space-y-4">
          <div className="relative bg-slate-950 border-2 border-dashed border-sky-500/50 rounded-xl p-6 text-center flex flex-col items-center justify-center min-h-[160px] overflow-hidden">
            <div className="w-12 h-12 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center mb-2 animate-pulse">
              <Camera className="w-6 h-6" />
            </div>
            <p className="text-xs font-semibold text-slate-200">Point Camera at Machine QR Label</p>
            <p className="text-[11px] text-slate-400 mt-1">Or enter machine code below</p>

            <div className="absolute inset-x-8 top-1/2 border-b-2 border-sky-400/80 animate-bounce"></div>
          </div>

          {/* Manual Input Form */}
          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. MCH-CNC-001"
              value={scannedCode}
              onChange={(e) => setScannedCode(e.target.value)}
              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              className="bg-sky-600 hover:bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1"
            >
              <span>Scan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Quick Tap Buttons */}
          <div>
            <p className="text-[11px] font-semibold text-slate-400 mb-2">Simulated Floor QR Tags:</p>
            <div className="grid grid-cols-2 gap-2">
              {machines.map(m => (
                <button
                  key={m.id}
                  onClick={() => handleQuickSelect(m.id)}
                  className="bg-slate-800 hover:bg-slate-700 border border-slate-700 p-2 rounded-lg text-left transition-colors"
                >
                  <p className="text-xs font-bold text-sky-400">{m.code}</p>
                  <p className="text-[10px] text-slate-400 truncate">{m.name}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
