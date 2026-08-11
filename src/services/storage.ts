/**
 * storage.ts — Compatibility shim
 * 
 * StorageService is now backed by the DataContext (D1 database via Workers API).
 * This module exports a StorageService object that the DataContext populates at runtime.
 * All existing component imports of StorageService continue to work unchanged.
 */

import type {
  Machine, HmrLog, DailyLog, Breakdown, PmSchedule, PmExecution,
  SparePart, SparePartUsedLog, PmMasterChecklist, TrainingRecord,
  MachineIssue, SafetyIssue, AuditLog, PlantKPIs, PlantSettings, User, HoldRecord
} from '../types';

// This object is populated by DataContext when it renders.
// Before that, all methods return empty/defaults.
let _shim: Record<string, any> = {};

export function __setStorageShim(shim: Record<string, any>) {
  _shim = shim;
}

// Proxy factory — calls the shim method if available, or returns a safe default
function proxy<T>(method: string, fallback: T): T {
  if (typeof _shim[method] === 'function') {
    return _shim[method]() as T;
  }
  return fallback;
}

function mutate(method: string, ...args: any[]): any {
  if (typeof _shim[method] === 'function') {
    return _shim[method](...args);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// StorageService — all components import this and call methods on it.
// ─────────────────────────────────────────────────────────────────────────────
export const StorageService = {
  // Initialization (no-op — data loaded in DataContext)
  init: () => mutate('init'),

  // Auth
  getAuthSession: (): User | null => proxy('getAuthSession', null),
  setAuthSession: (user: User) => mutate('setAuthSession', user),
  getCurrentUser: (): User => proxy('getCurrentUser', {} as User),
  setCurrentUser: (user: User) => mutate('setCurrentUser', user),
  logout: () => mutate('logout'),

  // Machines
  getMachines: (): Machine[] => proxy('getMachines', []),
  getMachineById: (id: string): Machine | null => mutate('getMachineById', id) ?? null,
  saveMachine: (machine: Machine, user: User) => mutate('saveMachine', machine, user),
  addMachine: (machine: Partial<Machine>, user: User) => mutate('addMachine', machine, user),
  updateMachine: (machine: Machine, user: User) => mutate('updateMachine', machine, user),
  updateMachineStatus: (id: string, status: any, user: User) => mutate('updateMachineStatus', id, status, user),
  deleteMachine: (id: string, user: User) => mutate('deleteMachine', id, user),

  // HMR
  getHmrLogs: (): HmrLog[] => proxy('getHmrLogs', []),
  logHmr: (machineId: string, currentHmr: number, user: User, shift?: string, notes?: string) => mutate('logHmr', machineId, currentHmr, user, shift, notes),
  updateHmrLog: (log: HmrLog, user: User) => mutate('updateHmrLog', log, user),
  deleteHmrLog: (id: string, user: User) => mutate('deleteHmrLog', id, user),

  // Daily Logs
  getDailyLogs: (): DailyLog[] => proxy('getDailyLogs', []),
  addDailyLog: (log: Partial<DailyLog>, user: User) => mutate('addDailyLog', log, user),
  updateDailyLog: (log: DailyLog, user: User) => mutate('updateDailyLog', log, user),
  saveDailyLog: (log: DailyLog, user: User) => mutate('saveDailyLog', log, user),
  deleteDailyLog: (id: string, user: User) => mutate('deleteDailyLog', id, user),

  // Breakdowns
  getBreakdowns: (): Breakdown[] => proxy('getBreakdowns', []),
  saveBreakdown: (bd: Breakdown, user: User) => mutate('saveBreakdown', bd, user),
  addBreakdown: (bd: Partial<Breakdown>, user: User) => mutate('addBreakdown', bd, user),
  updateBreakdown: (bd: Breakdown, user: User) => mutate('updateBreakdown', bd, user),
  deleteBreakdown: (id: string, user: User) => mutate('deleteBreakdown', id, user),

  // PM Schedules
  getPmSchedules: (): PmSchedule[] => proxy('getPmSchedules', []),
  savePmSchedule: (s: PmSchedule, user: User) => mutate('savePmSchedule', s, user),
  addPmSchedule: (s: Partial<PmSchedule>, user: User) => mutate('addPmSchedule', s, user),
  updatePmSchedule: (s: PmSchedule, user: User) => mutate('updatePmSchedule', s, user),
  deletePmSchedule: (id: string, user: User) => mutate('deletePmSchedule', id, user),

  // PM Executions
  getPmExecutions: (): PmExecution[] => proxy('getPmExecutions', []),
  savePmExecution: (e: PmExecution, user: User) => mutate('savePmExecution', e, user),
  addPmExecution: (e: Partial<PmExecution>, user: User) => mutate('addPmExecution', e, user),
  deletePmExecution: (id: string, user: User) => mutate('deletePmExecution', id, user),

  // PM Checklists
  getPmMasterChecklists: (): PmMasterChecklist[] => proxy('getPmMasterChecklists', []),
  savePmMasterChecklist: (cl: PmMasterChecklist, user: User) => mutate('savePmMasterChecklist', cl, user),
  addPmMasterChecklist: (cl: Partial<PmMasterChecklist>, user: User) => mutate('addPmMasterChecklist', cl, user),
  updatePmMasterChecklist: (cl: PmMasterChecklist, user: User) => mutate('updatePmMasterChecklist', cl, user),
  deletePmMasterChecklist: (id: string, user: User) => mutate('deletePmMasterChecklist', id, user),

  // Spare Parts
  getSpareParts: (): SparePart[] => proxy('getSpareParts', []),
  saveSparePart: (p: SparePart, user: User) => mutate('saveSparePart', p, user),
  addSparePart: (p: Partial<SparePart>, user: User) => mutate('addSparePart', p, user),
  updateSparePart: (p: SparePart, user: User) => mutate('updateSparePart', p, user),
  deleteSparePart: (id: string, user: User) => mutate('deleteSparePart', id, user),
  getSparePartsUsed: (): SparePartUsedLog[] => proxy('getSparePartsUsed', []),
  addSparePartUsed: (u: Partial<SparePartUsedLog>, user: User) => mutate('addSparePartUsed', u, user),
  deleteSparePartUsed: (id: string, user: User) => mutate('deleteSparePartUsed', id, user),

  // Hold Records
  getHoldRecords: (): HoldRecord[] => proxy('getHoldRecords', []),
  getHoldRecordById: (id: string): HoldRecord | null => mutate('getHoldRecordById', id) ?? null,
  saveHoldRecord: (rec: HoldRecord, user: User) => mutate('saveHoldRecord', rec, user),
  addHoldRecord: (rec: Partial<HoldRecord>, user: User) => mutate('addHoldRecord', rec, user),
  updateHoldRecord: (rec: HoldRecord, user: User) => mutate('updateHoldRecord', rec, user),
  deleteHoldRecord: (id: string, user: User) => mutate('deleteHoldRecord', id, user),


  // Training
  getTrainings: (): TrainingRecord[] => proxy('getTrainings', []),
  getTrainingRecords: (): TrainingRecord[] => proxy('getTrainings', []),
  addTraining: (t: Partial<TrainingRecord>, user: User) => mutate('addTraining', t, user),
  updateTraining: (t: TrainingRecord, user: User) => mutate('updateTraining', t, user),
  saveTraining: (t: TrainingRecord, user: User) => mutate('saveTraining', t, user),
  deleteTraining: (id: string, user: User) => mutate('deleteTraining', id, user),

  // Machine Issues
  getMachineIssues: (): MachineIssue[] => proxy('getMachineIssues', []),
  addMachineIssue: (i: Partial<MachineIssue>, user: User) => mutate('addMachineIssue', i, user),
  updateMachineIssue: (i: MachineIssue, user: User) => mutate('updateMachineIssue', i, user),
  saveMachineIssue: (i: MachineIssue, user: User) => mutate('saveMachineIssue', i, user),
  deleteMachineIssue: (id: string, user: User) => mutate('deleteMachineIssue', id, user),

  // Safety
  getSafetyIssues: (): SafetyIssue[] => proxy('getSafetyIssues', []),
  addSafetyIssue: (i: Partial<SafetyIssue>, user: User) => mutate('addSafetyIssue', i, user),
  updateSafetyIssue: (i: SafetyIssue, user: User) => mutate('updateSafetyIssue', i, user),
  saveSafetyIssue: (i: SafetyIssue, user: User) => mutate('saveSafetyIssue', i, user),
  deleteSafetyIssue: (id: string, user: User) => mutate('deleteSafetyIssue', id, user),

  // Audit Logs
  getAuditLogs: (): AuditLog[] => proxy('getAuditLogs', []),
  logAudit: (_user: User, _action: string, _module: string, _details: string) => {},

  // Settings
  getSettings: (): PlantSettings => proxy('getSettings', {} as PlantSettings),
  getPlantSettings: (): PlantSettings => proxy('getPlantSettings', {} as PlantSettings),
  saveSettings: (settings: PlantSettings, user: User) => mutate('saveSettings', settings, user),

  // KPIs
  getKPIs: (): PlantKPIs => proxy('getKPIs', {} as PlantKPIs),

  // Users
  getUsers: (): User[] => proxy('getUsers', []),
  addUser: (u: Partial<User>) => mutate('addUser', u),
  updateUser: (u: User, user: User) => mutate('updateUser', u, user),
  deleteUser: (id: string, user: User) => mutate('deleteUser', id, user),

  // Reset
  resetToSeed: () => mutate('resetToSeed'),
};
