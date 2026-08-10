import React, { useState } from 'react';
import { GraduationCap, Plus, Trash2, Search, Calendar, UserCheck, BookOpen, Star } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { User, TrainingRecord } from '../../types';
import { Pagination } from '../common/Pagination';

interface TrainingViewProps {
  currentUser: User;
  onDataChanged: () => void;
}

export const TrainingView: React.FC<TrainingViewProps> = ({ currentUser, onDataChanged }) => {
  const trainings = StorageService.getTrainings();
  const settings = StorageService.getPlantSettings();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTraining, setEditingTraining] = useState<TrainingRecord | null>(null);
  const [search, setSearch] = useState('');

  const trainers = settings.trainers || ['Internal OEM Trainer', 'External OEM Specialist'];
  const competencyRatings = settings.competencyRatings || ['Level 1 - Trainee', 'Level 2 - Supervised', 'Level 3 - Independent'];

  // Form Fields
  const [title, setTitle] = useState('');
  const [trainer, setTrainer] = useState(trainers[0] || 'Internal OEM Trainer');
  const [traineeNames, setTraineeNames] = useState('');
  const [trainingDate, setTrainingDate] = useState(new Date().toISOString().split('T')[0]);
  const [competencyRating, setCompetencyRating] = useState(competencyRatings[0] || 'Level 3 - Independent');
  const [sessionDetails, setSessionDetails] = useState('');

  // Pagination State
  const [trainingsPage, setTrainingsPage] = useState(1);
  const [trainingsPageSize, setTrainingsPageSize] = useState(6);

  const handleOpenModal = (record?: TrainingRecord) => {
    if (record) {
      setEditingTraining(record);
      setTitle(record.title);
      setTrainer(record.trainer);
      setTraineeNames(record.traineeNames || (record as any).trainees || '');
      setTrainingDate(record.trainingDate);
      setCompetencyRating(record.competencyRating || (record as any).rating || competencyRatings[0]);
      setSessionDetails(record.sessionDetails || (record as any).syllabus || '');
    } else {
      setEditingTraining(null);
      setTitle('');
      setTrainer(trainers[0] || 'Internal OEM Trainer');
      setTraineeNames('');
      setTrainingDate(new Date().toISOString().split('T')[0]);
      setCompetencyRating(competencyRatings[0] || 'Level 3 - Independent');
      setSessionDetails('');
    }
    setIsModalOpen(true);
  };

  const handleSaveTraining = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !trainer.trim() || !traineeNames.trim() || !sessionDetails.trim()) {
      alert('Please fill all required fields marked with *');
      return;
    }

    const newRecord: TrainingRecord = {
      id: editingTraining?.id ?? '',
      title: title.trim(),
      trainer: trainer.trim(),
      traineeNames: traineeNames.trim(),
      trainingDate,
      competencyRating,
      sessionDetails: sessionDetails.trim()
    };

    if (editingTraining) {
      StorageService.updateTraining(newRecord, currentUser);
    } else {
      StorageService.addTraining(newRecord, currentUser);
    }

    setIsModalOpen(false);
    onDataChanged();
  };

  const handleDeleteTraining = (id: string) => {
    if (confirm('Are you sure you want to delete this training record?')) {
      StorageService.deleteTraining(id, currentUser);
      onDataChanged();
    }
  };

  const filteredTrainings = trainings.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.trainer.toLowerCase().includes(search.toLowerCase()) ||
    (t.traineeNames && t.traineeNames.toLowerCase().includes(search.toLowerCase())) ||
    (t.sessionDetails && t.sessionDetails.toLowerCase().includes(search.toLowerCase()))
  );

  const paginatedTrainings = filteredTrainings.slice(
    (trainingsPage - 1) * trainingsPageSize,
    trainingsPage * trainingsPageSize
  );

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-sky-400" />
            Training Conducted Log ({trainings.length})
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Track and document technical training modules, OEM instructors, trainee attendance, competency ratings, and session syllabus details.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="bg-sky-600 hover:bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Record Conducted Training</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search training topic, trainer, trainee name, or content covered..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs pl-9 pr-3 py-2 rounded-lg focus:outline-none"
          />
        </div>
      </div>

      {/* Training Sessions Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedTrainings.map(t => (
          <div
            key={t.id}
            onClick={() => handleOpenModal(t)}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col justify-between space-y-3 cursor-pointer hover:border-sky-500/50 transition-all"
          >
            
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-white text-sm leading-snug">{t.title}</h3>
                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => handleOpenModal(t)}
                    className="px-2 py-1 bg-sky-600/20 text-sky-400 hover:bg-sky-600 hover:text-white rounded text-xs font-semibold transition-all"
                    title="View & Edit Details"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteTraining(t.id)}
                    className="p-1 bg-slate-800 hover:bg-rose-600 text-rose-400 hover:text-white rounded transition-all"
                    title="Delete Training Record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 text-xs space-y-1.5">
                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">Trainer (Trained From):</span>
                  <strong className="text-sky-300">{t.trainer}</strong>
                </div>

                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">Training Date:</span>
                  <strong className="text-amber-400">{t.trainingDate}</strong>
                </div>

                <div className="flex justify-between items-center text-slate-300">
                  <span className="text-slate-400">Competency Rating:</span>
                  <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] px-2 py-0.5 rounded font-bold">
                    {t.competencyRating || 'Certified'}
                  </span>
                </div>
              </div>

              <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80 space-y-1 text-xs">
                <p className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Trainee Name(s):
                </p>
                <p className="text-slate-200 font-medium">{t.traineeNames}</p>
              </div>

              <div className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/80 space-y-1 text-xs">
                <p className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                  Session Details & Content Covered:
                </p>
                <p className="text-slate-300 text-[11px] leading-relaxed whitespace-pre-line">{t.sessionDetails}</p>
              </div>
            </div>

          </div>
        ))}
      </div>

      <Pagination
        totalItems={filteredTrainings.length}
        currentPage={trainingsPage}
        pageSize={trainingsPageSize}
        onPageChange={setTrainingsPage}
        onPageSizeChange={setTrainingsPageSize}
      />

      {/* Record Conducted Training Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg shadow-2xl p-6 text-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Record Conducted Training Session</h3>

            <form onSubmit={handleSaveTraining} className="space-y-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Training Topic / Skill Module *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. CNC Spindle Servicing & Hydraulic Valve Calibration"
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Trainer (Trained From) *</label>
                  <select
                    value={trainer}
                    onChange={(e) => setTrainer(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 font-semibold"
                  >
                    {trainers.map((tr, idx) => (
                      <option key={idx} value={tr}>{tr}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Training Date *</label>
                  <input
                    type="date"
                    value={trainingDate}
                    onChange={(e) => setTrainingDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Trainee Name(s) *</label>
                <input
                  type="text"
                  value={traineeNames}
                  onChange={(e) => setTraineeNames(e.target.value)}
                  placeholder="e.g. Rahul Sharma, Amit Kumar, Vikas Patil"
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Competency Rating</label>
                <select
                  value={competencyRating}
                  onChange={(e) => setCompetencyRating(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200 font-semibold text-emerald-300"
                >
                  {competencyRatings.map((cr, idx) => (
                    <option key={idx} value={cr}>{cr}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Session Details & Content Covered *</label>
                <textarea
                  value={sessionDetails}
                  onChange={(e) => setSessionDetails(e.target.value)}
                  rows={3}
                  placeholder="Describe main topics covered, practical hands-on exercises, assessment results..."
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-slate-200"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-800">
                <button
                  type="submit"
                  className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-semibold py-2.5 rounded text-xs"
                >
                  Save Training Record
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-slate-800 text-slate-300 font-semibold px-4 py-2 rounded text-xs"
                >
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
