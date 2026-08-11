/**
 * DataContext.tsx — Global async data store for PEMMS
 * 
 * Loads all data from the Cloudflare D1 API on mount and after any mutation.
 * All components consume data from this context instead of calling the API directly.
 * This preserves the sync-like component code while adding real async data.
 */

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { ApiService } from '../services/api';
import {
  Machine, HmrLog, DailyLog, Breakdown, PmSchedule, PmExecution,
  SparePart, SparePartUsedLog, PmMasterChecklist, TrainingRecord,
  MachineIssue, SafetyIssue, AuditLog, PlantKPIs, PlantSettings, User, HoldRecord
} from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Context shape
// ─────────────────────────────────────────────────────────────────────────────

interface DataState {
  machines: Machine[];
  hmrLogs: HmrLog[];
  dailyLogs: DailyLog[];
  breakdowns: Breakdown[];
  pmSchedules: PmSchedule[];
  pmExecutions: PmExecution[];
  pmMasterChecklists: PmMasterChecklist[];
  spareParts: SparePart[];
  sparePartsUsed: SparePartUsedLog[];
  holdRecords: HoldRecord[];
  trainings: TrainingRecord[];
  machineIssues: MachineIssue[];
  safetyIssues: SafetyIssue[];
  auditLogs: AuditLog[];
  settings: PlantSettings;
  users: User[];
  kpis: PlantKPIs;
  isLoading: boolean;
  error: string | null;
}

interface DataContextType extends DataState {
  refresh: () => void;
  apiService: typeof ApiService;
}

// ─────────────────────────────────────────────────────────────────────────────
// Default values
// ─────────────────────────────────────────────────────────────────────────────

const DEFAULT_SETTINGS: PlantSettings = {
  plantName: 'PEMMS Plant', plantCode: 'PLT-001', address: '', currency: 'INR',
  departments: ['Machining', 'Press Shop', 'Assembly', 'Utilities', 'Maintenance', 'Quality'],
  shifts: [
    { name: 'Shift A', startTime: '06:00', endTime: '14:00' },
    { name: 'Shift B', startTime: '14:00', endTime: '22:00' },
    { name: 'Shift C', startTime: '22:00', endTime: '06:00' },
  ],
  failureModes: ['Bearing Failure', 'Hydraulic Leak', 'Electrical Fault', 'PLC Error', 'Spindle Issue', 'Other'],
  areas: ['Bay 1', 'Bay 2', 'Bay 3', 'Line 1', 'Line 2', 'Utility Block A'],
  criticalities: ['HIGH', 'MEDIUM', 'LOW'],
  machineStatuses: ['RUNNING', 'IDLE', 'DOWN', 'UNDER_MAINTENANCE'],
  breakdownStatuses: ['REPORTED', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_PARTS', 'TESTING', 'COMPLETED', 'CLOSED'],
  spareCategories: ['Bearings', 'Seals & O-Rings', 'Electrical Components', 'Lubricants & Oils', 'Filters', 'Miscellaneous'],
  trainers: ['Subhendu Pradhan', 'Rajesh Kumar', 'External Trainer'],
  competencyRatings: ['Competent', 'Partially Competent', 'Not Yet Competent', 'Expert'],
  issueSeverities: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
  issueTagTypes: ['Red Tag', 'Yellow Tag'],
  issueStatuses: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
  safetyStatuses: ['OPEN', 'UNDER_REVIEW', 'ACTION_TAKEN', 'CLOSED'],
};

const DEFAULT_KPIS: PlantKPIs = {
  totalMachines: 0, machinesRunning: 0, machinesIdle: 0, machinesDown: 0,
  openBreakdowns: 0, criticalBreakdowns: 0, pmDueCount: 0, pmOverdueCount: 0,
  mttrHours: 0, mtbfHours: 0, plantAvailabilityPct: 0, lowStockPartsCount: 0,
  currentShift: 'Shift A (06:00-14:00)'
};

// ─────────────────────────────────────────────────────────────────────────────
// Context + Provider
// ─────────────────────────────────────────────────────────────────────────────

const DataContext = createContext<DataContextType | null>(null);

export function DataProvider({ children, enabled }: { children: ReactNode; enabled: boolean }) {
  const [data, setData] = useState<DataState>({
    machines: [], hmrLogs: [], dailyLogs: [], breakdowns: [],
    pmSchedules: [], pmExecutions: [], pmMasterChecklists: [],
    spareParts: [], sparePartsUsed: [], holdRecords: [], trainings: [],
    machineIssues: [], safetyIssues: [], auditLogs: [],
    settings: DEFAULT_SETTINGS, users: [], kpis: DEFAULT_KPIS,
    isLoading: false, error: null,
  });

  const [refreshTick, setRefreshTick] = useState(0);

  const refresh = useCallback(() => {
    setRefreshTick(t => t + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    async function loadAll() {
      setData(prev => ({ ...prev, isLoading: true, error: null }));

      try {
        const [
          machines, hmrLogs, dailyLogs, breakdowns,
          pmSchedules, pmExecutions, pmMasterChecklists,
          spareParts, sparePartsUsed, holdRecords, trainings,
          machineIssues, safetyIssues, auditLogs,
          settings, users, kpis
        ] = await Promise.allSettled([
          ApiService.getMachines(),
          ApiService.getHmrLogs(),
          ApiService.getDailyLogs(),
          ApiService.getBreakdowns(),
          ApiService.getPmSchedules(),
          ApiService.getPmExecutions(),
          ApiService.getPmMasterChecklists(),
          ApiService.getSpareParts(),
          ApiService.getSparePartsUsed(),
          ApiService.getHoldRecords(),
          ApiService.getTrainingRecords(),
          ApiService.getMachineIssues(),
          ApiService.getSafetyIssues(),
          ApiService.getAuditLogs(undefined, undefined, 200),
          ApiService.getSettings(),
          ApiService.getUsers(),
          ApiService.getKPIs(),
        ]);

        if (cancelled) return;

        const resolve = <T,>(r: PromiseSettledResult<T>, fallback: T): T =>
          r.status === 'fulfilled' ? r.value : fallback;

        setData({
          machines: resolve(machines, []),
          hmrLogs: resolve(hmrLogs, []),
          dailyLogs: resolve(dailyLogs, []),
          breakdowns: resolve(breakdowns, []),
          pmSchedules: resolve(pmSchedules, []),
          pmExecutions: resolve(pmExecutions, []),
          pmMasterChecklists: resolve(pmMasterChecklists, []),
          spareParts: resolve(spareParts, []),
          sparePartsUsed: resolve(sparePartsUsed, []),
          holdRecords: resolve(holdRecords, []),
          trainings: resolve(trainings, []),
          machineIssues: resolve(machineIssues, []),
          safetyIssues: resolve(safetyIssues, []),
          auditLogs: resolve(auditLogs, []),
          settings: resolve(settings, DEFAULT_SETTINGS),
          users: resolve(users, []),
          kpis: resolve(kpis, DEFAULT_KPIS),
          isLoading: false,
          error: null,
        });
      } catch (err: any) {
        if (cancelled) return;
        setData(prev => ({ ...prev, isLoading: false, error: err.message || 'Failed to load data' }));
      }
    }

    loadAll();
    return () => { cancelled = true; };
  }, [enabled, refreshTick]);

  return (
    <DataContext.Provider value={{ ...data, refresh, apiService: ApiService }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextType {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside <DataProvider>');
  return ctx;
}

// ─────────────────────────────────────────────────────────────────────────────
// StorageService compatibility shim
// Allows existing components to call StorageService.* without changes.
// All mutations are async and call refresh() when done.
// ─────────────────────────────────────────────────────────────────────────────

export function createStorageServiceShim(data: DataContextType) {
  const { apiService: api, refresh } = data;

  const withRefresh = <T,>(promise: Promise<T>): T => {
    (promise as any).then(refresh).catch(console.error);
    return undefined as any; // sync return for compatibility
  };

  return {
    // Sync getters (from cached context data)
    init: () => {},
    getMachines: () => data.machines,
    getMachineById: (id: string) => data.machines.find(m => m.id === id) ?? null,
    getHmrLogs: () => data.hmrLogs,
    getDailyLogs: () => data.dailyLogs,
    getBreakdowns: () => data.breakdowns,
    getPmSchedules: () => data.pmSchedules,
    getPmExecutions: () => data.pmExecutions,
    getPmMasterChecklists: () => data.pmMasterChecklists,
    getSpareParts: () => data.spareParts,
    getSparePartsUsed: () => data.sparePartsUsed,
    getHoldRecords: () => data.holdRecords,
    getTrainings: () => data.trainings,
    getTrainingRecords: () => data.trainings,
    getMachineIssues: () => data.machineIssues,
    getSafetyIssues: () => data.safetyIssues,
    getAuditLogs: () => data.auditLogs,
    getSettings: () => data.settings,
    getPlantSettings: () => data.settings,
    getUsers: () => data.users,
    getKPIs: () => data.kpis,
    getCurrentUser: () => api.getAuthSession(),
    getAuthSession: () => api.getAuthSession(),

    // Auth
    setCurrentUser: (user: User) => api.setCurrentUser(user),
    setAuthSession: (user: User) => api.setCurrentUser(user),
    logout: () => api.logout(),

    // Machines — fire-and-forget async with refresh
    saveMachine: (machine: any, _user?: any) => withRefresh(api.saveMachine(machine)),
    addMachine: (machine: any, _user?: any) => withRefresh(api.saveMachine(machine)),
    updateMachine: (machine: any, _user?: any) => withRefresh(api.saveMachine(machine)),
    updateMachineStatus: (id: string, status: any, _user?: any) => {
      const machine = data.machines.find(m => m.id === id);
      if (machine) withRefresh(api.saveMachine({ ...machine, status }));
    },
    deleteMachine: (id: string, _user?: any) => withRefresh(api.deleteMachine(id)),

    // HMR
    logHmr: (machineId: string, currentHmr: number, user: User, shift?: string, notes?: string) => {
      const machine = data.machines.find(m => m.id === machineId);
      const prev = machine?.runningHmr || 0;
      withRefresh(api.logHmr({
        machineId, machineCode: machine?.code || '', machineName: machine?.name || '',
        previousHmr: prev, currentHmr, loggedBy: user?.name || '',
        loggedAt: new Date().toISOString(), shift: shift || user?.shift || 'Shift A', notes: notes || undefined
      }));
    },
    updateHmrLog: (log: any, _user?: any) => withRefresh(api.updateHmrLog(log)),
    deleteHmrLog: (id: string, _user?: any) => withRefresh(api.deleteHmrLog(id)),

    // Daily Logs
    addDailyLog: (log: any, _user?: any) => withRefresh(api.saveDailyLog(log)),
    updateDailyLog: (log: any, _user?: any) => withRefresh(api.saveDailyLog(log)),
    saveDailyLog: (log: any, _user?: any) => withRefresh(api.saveDailyLog(log)),
    deleteDailyLog: (id: string, _user?: any) => withRefresh(api.deleteDailyLog(id)),

    // Breakdowns
    saveBreakdown: (bd: any, _user?: any) => withRefresh(api.saveBreakdown(bd)),
    addBreakdown: (bd: any, _user?: any) => withRefresh(api.saveBreakdown(bd)),
    updateBreakdown: (bd: any, _user?: any) => withRefresh(api.saveBreakdown(bd)),
    deleteBreakdown: (id: string, _user?: any) => withRefresh(api.deleteBreakdown(id)),

    // PM Schedules
    savePmSchedule: (s: any, _user?: any) => withRefresh(api.savePmSchedule(s)),
    addPmSchedule: (s: any, _user?: any) => withRefresh(api.savePmSchedule(s)),
    updatePmSchedule: (s: any, _user?: any) => withRefresh(api.savePmSchedule(s)),
    deletePmSchedule: (id: string, _user?: any) => withRefresh(api.deletePmSchedule(id)),

    // PM Executions
    savePmExecution: (e: any, _user?: any) => withRefresh(api.savePmExecution(e)),
    addPmExecution: (e: any, _user?: any) => withRefresh(api.savePmExecution(e)),
    deletePmExecution: (id: string, _user?: any) => withRefresh(api.deletePmExecution(id)),

    // PM Checklists
    savePmMasterChecklist: (cl: any, _user?: any) => withRefresh(api.savePmMasterChecklist(cl)),
    addPmMasterChecklist: (cl: any, _user?: any) => withRefresh(api.savePmMasterChecklist(cl)),
    updatePmMasterChecklist: (cl: any, _user?: any) => withRefresh(api.savePmMasterChecklist(cl)),
    deletePmMasterChecklist: (id: string, _user?: any) => withRefresh(api.deletePmMasterChecklist(id)),

    // Spare Parts
    saveSparePart: (p: any, _user?: any) => withRefresh(api.saveSparePart(p)),
    addSparePart: (p: any, _user?: any) => withRefresh(api.saveSparePart(p)),
    updateSparePart: (p: any, _user?: any) => withRefresh(api.saveSparePart(p)),
    deleteSparePart: (id: string, _user?: any) => withRefresh(api.deleteSparePart(id)),
    addSparePartUsed: (u: any, _user?: any) => withRefresh(api.logSparePartUsage(u)),
    deleteSparePartUsed: (id: string, _user?: any) => withRefresh(api.deleteSparePartUsed(id)),

    // Hold Records
    getHoldRecordById: (id: string) => data.holdRecords.find(r => r.id === id) ?? null,
    saveHoldRecord: (rec: any, _user?: any) => withRefresh(api.saveHoldRecord(rec)),
    addHoldRecord: (rec: any, _user?: any) => withRefresh(api.saveHoldRecord(rec)),
    updateHoldRecord: (rec: any, _user?: any) => withRefresh(api.saveHoldRecord(rec)),
    deleteHoldRecord: (id: string, _user?: any) => withRefresh(api.deleteHoldRecord(id)),


    // Training
    addTraining: (t: any, _user?: any) => withRefresh(api.saveTrainingRecord(t)),
    updateTraining: (t: any, _user?: any) => withRefresh(api.saveTrainingRecord(t)),
    saveTraining: (t: any, _user?: any) => withRefresh(api.saveTrainingRecord(t)),
    deleteTraining: (id: string, _user?: any) => withRefresh(api.deleteTrainingRecord(id)),

    // Machine Issues
    addMachineIssue: (i: any, _user?: any) => withRefresh(api.saveMachineIssue(i)),
    updateMachineIssue: (i: any, _user?: any) => withRefresh(api.saveMachineIssue(i)),
    saveMachineIssue: (i: any, _user?: any) => withRefresh(api.saveMachineIssue(i)),
    deleteMachineIssue: (id: string, _user?: any) => withRefresh(api.deleteMachineIssue(id)),

    // Safety
    addSafetyIssue: (i: any, _user?: any) => withRefresh(api.saveSafetyIssue(i)),
    updateSafetyIssue: (i: any, _user?: any) => withRefresh(api.saveSafetyIssue(i)),
    saveSafetyIssue: (i: any, _user?: any) => withRefresh(api.saveSafetyIssue(i)),
    deleteSafetyIssue: (id: string, _user?: any) => withRefresh(api.deleteSafetyIssue(id)),

    // Settings
    saveSettings: (settings: PlantSettings, _user?: any) => withRefresh(api.saveSettings(settings)),

    // Users
    addUser: (u: any) => { withRefresh(api.saveUser(u)); return u; },
    updateUser: (u: any, _user?: any) => withRefresh(api.saveUser(u)),
    deleteUser: (id: string, _user?: any) => withRefresh(api.deleteUser(id)),

    // Reset (admin only — just refresh to reload seed data from D1)
    resetToSeed: () => refresh(),

    // Audit logging
    logAudit: () => {},
  };
}
