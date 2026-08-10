import React, { useState } from 'react';
import { X, Download, ZoomIn, ZoomOut, RotateCcw, ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';

export interface PhotoItem {
  id: string;
  url: string;
  fileName?: string;
  tag?: string;
  uploadedAt?: string;
}

interface ImagePreviewModalProps {
  photos: PhotoItem[];
  initialIndex?: number;
  onClose: () => void;
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({
  photos,
  initialIndex = 0,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(
    initialIndex >= 0 && initialIndex < photos.length ? initialIndex : 0
  );
  const [zoomLevel, setZoomLevel] = useState(1);

  if (!photos || photos.length === 0) return null;

  const currentPhoto = photos[currentIndex];

  const handlePrev = () => {
    setZoomLevel(1);
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const handleNext = () => {
    setZoomLevel(1);
    setCurrentIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
  };

  const handleZoomIn = () => setZoomLevel((z) => Math.min(z + 0.5, 3));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(z - 0.5, 0.5));
  const handleResetZoom = () => setZoomLevel(1);

  const handleDownload = async () => {
    try {
      const response = await fetch(currentPhoto.url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = currentPhoto.fileName || `PEMMS_Inspection_Photo_${currentPhoto.id}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      // Fallback if CORS prevents blob fetch
      const link = document.createElement('a');
      link.href = currentPhoto.url;
      link.target = '_blank';
      link.download = currentPhoto.fileName || 'inspection_photo.jpg';
      link.click();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-md z-50 flex flex-col justify-between p-4 sm:p-6 select-none animate-fadeIn">
      
      {/* Top Toolbar */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-white">
        <div className="flex items-center gap-3">
          <ImageIcon className="w-5 h-5 text-sky-400" />
          <div>
            <h3 className="text-sm font-bold truncate max-w-xs sm:max-w-md">
              {currentPhoto.fileName || `Photo ${currentIndex + 1} of ${photos.length}`}
            </h3>
            {currentPhoto.tag && (
              <p className="text-[11px] text-amber-400 font-semibold">
                Tag: {currentPhoto.tag} {currentPhoto.uploadedAt && `• ${new Date(currentPhoto.uploadedAt).toLocaleDateString()}`}
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Zoom Controls */}
          <div className="hidden sm:flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-1 text-xs">
            <button
              onClick={handleZoomOut}
              className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-2 font-mono font-bold text-sky-400">{Math.round(zoomLevel * 100)}%</span>
            <button
              onClick={handleZoomIn}
              className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleResetZoom}
              className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded"
              title="Reset Zoom"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Download Button */}
          <button
            onClick={handleDownload}
            className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-lg shadow-sky-600/20"
          >
            <Download className="w-4 h-4" />
            <span>Download</span>
          </button>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-colors ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image View Container */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden my-4">
        
        {/* Previous Button */}
        {photos.length > 1 && (
          <button
            onClick={handlePrev}
            className="absolute left-2 sm:left-4 z-10 p-3 bg-slate-900/80 hover:bg-sky-600 text-white rounded-full border border-slate-700 transition-all shadow-xl"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {/* Displayed Image */}
        <div className="max-w-full max-h-full overflow-auto flex items-center justify-center p-2">
          <img
            src={currentPhoto.url}
            alt={currentPhoto.fileName || 'Inspection Photo'}
            style={{ transform: `scale(${zoomLevel})`, transition: 'transform 0.2s ease-out' }}
            className="max-h-[75vh] max-w-full object-contain rounded-xl shadow-2xl border border-slate-800"
          />
        </div>

        {/* Next Button */}
        {photos.length > 1 && (
          <button
            onClick={handleNext}
            className="absolute right-2 sm:right-4 z-10 p-3 bg-slate-900/80 hover:bg-sky-600 text-white rounded-full border border-slate-700 transition-all shadow-xl"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}

      </div>

      {/* Bottom Photo Carousel Bar */}
      {photos.length > 1 && (
        <div className="flex items-center justify-center gap-2 border-t border-slate-800 pt-3 overflow-x-auto">
          {photos.map((p, idx) => (
            <button
              key={p.id || idx}
              onClick={() => { setZoomLevel(1); setCurrentIndex(idx); }}
              className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${
                idx === currentIndex
                  ? 'border-sky-500 ring-2 ring-sky-500/50 scale-105'
                  : 'border-slate-800 opacity-60 hover:opacity-100'
              }`}
            >
              <img src={p.url} alt={p.fileName || `Thumb ${idx}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

    </div>
  );
};
