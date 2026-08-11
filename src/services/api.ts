/**
 * api.ts — PEMMS Frontend API Service
 * Replaces localStorage-based StorageService with Cloudflare Workers API calls.
 * Automatically transforms snake_case D1 database responses to camelCase domain objects.
 */

import {
  Machine, HmrLog, DailyLog, Breakdown, PmSchedule, PmExecution,
  SparePart, SparePartUsedLog, PmMasterChecklist, TrainingRecord,
  MachineIssue, SafetyIssue, AuditLog, PlantKPIs, PlantSettings, User, HoldRecord
} from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Snake Case -> Camel Case Auto-Transformer
// ─────────────────────────────────────────────────────────────────────────────
function toCamel(s: string): string {
  return s.replace(/_([a-z0-9])/g, (_, letter) => letter.toUpperCase());
}

function mapKeysToCamel<T>(obj: any): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(mapKeysToCamel) as any;
  }
  const result: Record<string, any> = {};
  for (const key of Object.keys(obj)) {
    const camelKey = toCamel(key);
    result[camelKey] = mapKeysToCamel(obj[key]);
  }
  return result as T;
}

// ─────────────────────────────────────────────────────────────────────────────
// Base URL — works both locally (Pages dev server) and deployed
// ─────────────────────────────────────────────────────────────────────────────
const BASE = '/api';

const SESSION_KEY = 'pemms_session';

function getSession(): User | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function setSession(user: User | null): void {
  if (user) sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  else sessionStorage.removeItem(SESSION_KEY);
}

function authHeaders(): Record<string, string> {
  const user = getSession();
  if (!user) return {};
  return {
    'X-User-Id': user.id,
    'X-User-Name': user.name,
    'X-User-Role': user.role,
  };
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...(init.headers as Record<string, string> || {}),
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText })) as any;
    throw new Error(err.error || `Request failed: ${res.status}`);
  }

  const rawJson = await res.json();
  return mapKeysToCamel<T>(rawJson);
}

async function apiGet<T>(path: string, params?: Record<string, string | undefined>): Promise<T> {
  const url = new URL(path, window.location.origin + BASE);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, v);
    }
  }
  return apiFetch<T>(url.pathname + url.search);
}

async function apiPost<T>(path: string, body: unknown): Promise<T> {
  return apiFetch<T>(path, { method: 'POST', body: JSON.stringify(body) });
}

async function apiPut<T>(path: string, body: unknown): Promise<T> {
  return apiFetch<T>(path, { method: 'PUT', body: JSON.stringify(body) });
}

async function apiDelete<T>(path: string): Promise<T> {
  return apiFetch<T>(path, { method: 'DELETE' });
}

// ─────────────────────────────────────────────────────────────────────────────
// File Upload helper
// ─────────────────────────────────────────────────────────────────────────────
export async function uploadFile(file: File, folder = 'uploads'): Promise<{ url: string; fileName: string; key: string }> {
  const form = new FormData();
  form.append('file', file);
  form.append('folder', folder);

  const res = await fetch(`${BASE}/upload`, {
    method: 'POST',
    headers: authHeaders(),
    body: form,
  });

  if (!res.ok) throw new Error('File upload failed');
  return res.json();
}

// ─────────────────────────────────────────────────────────────────────────────
// ApiService — mirrors domain interface, backed by Cloudflare D1/R2
// ─────────────────────────────────────────────────────────────────────────────
export const ApiService = {
  getAuthSession: (): User | null => getSession(),
  setCurrentUser: (user: User): void => setSession(user),
  logout: (): void => setSession(null),

  login: async (email: string, password: string): Promise<User> => {
    const res = await apiPost<{ success: boolean; user: User }>('/auth/login', { email, password });
    if (!res.success) throw new Error('Login failed');
    setSession(res.user);
    return res.user;
  },

  getUsers: (): Promise<User[]> => apiGet<User[]>('/users'),
  saveUser: (user: Partial<User> & { id?: string }): Promise<{ success: boolean; id: string }> => {
    if (user.id) return apiPut(`/users/${user.id}`, user);
    return apiPost('/users', user);
  },
  deleteUser: (id: string): Promise<{ success: boolean }> => apiDelete(`/users/${id}`),

  getMachines: (): Promise<Machine[]> => apiGet<Machine[]>('/machines'),
  getMachine: (id: string): Promise<Machine> => apiGet<Machine>(`/machines/${id}`),
  saveMachine: (machine: Partial<Machine> & { id?: string }): Promise<{ success: boolean; id: string }> => {
    if (machine.id) return apiPut(`/machines/${machine.id}`, machine);
    return apiPost('/machines', machine);
  },
  deleteMachine: (id: string): Promise<{ success: boolean }> => apiDelete(`/machines/${id}`),

  getHmrLogs: (machineId?: string): Promise<HmrLog[]> =>
    apiGet<HmrLog[]>('/hmr', machineId ? { machineId } : undefined),
  logHmr: (data: Omit<HmrLog, 'id' | 'operatingHours'>): Promise<{ success: boolean; id: string; operatingHours: number }> =>
    apiPost('/hmr', data),
  updateHmrLog: (log: Partial<HmrLog> & { id: string }): Promise<{ success: boolean }> =>
    apiPut(`/hmr/${log.id}`, log),
  deleteHmrLog: (id: string): Promise<{ success: boolean }> =>
    apiDelete(`/hmr/${id}`),

  getDailyLogs: (machineId?: string, date?: string): Promise<DailyLog[]> =>
    apiGet<DailyLog[]>('/daily-logs', { machineId, date }),
  saveDailyLog: (log: Partial<DailyLog> & { id?: string }): Promise<{ success: boolean; id: string }> => {
    if (log.id) return apiPut(`/daily-logs/${log.id}`, log);
    return apiPost('/daily-logs', log);
  },
  deleteDailyLog: (id: string): Promise<{ success: boolean }> => apiDelete(`/daily-logs/${id}`),

  getBreakdowns: (machineId?: string, status?: string): Promise<Breakdown[]> =>
    apiGet<Breakdown[]>('/breakdowns', { machineId, status }),
  getBreakdown: (id: string): Promise<Breakdown> => apiGet<Breakdown>(`/breakdowns/${id}`),
  saveBreakdown: (bd: Partial<Breakdown> & { id?: string }): Promise<{ success: boolean; id: string; code?: string }> => {
    if (bd.id) return apiPut(`/breakdowns/${bd.id}`, bd);
    return apiPost('/breakdowns', bd);
  },
  deleteBreakdown: (id: string): Promise<{ success: boolean }> => apiDelete(`/breakdowns/${id}`),

  getPmSchedules: (machineId?: string, status?: string): Promise<PmSchedule[]> =>
    apiGet<PmSchedule[]>('/pm/schedules', { machineId, status }),
  savePmSchedule: (sch: Partial<PmSchedule> & { id?: string }): Promise<{ success: boolean; id: string }> => {
    if (sch.id) return apiPut(`/pm/schedules/${sch.id}`, sch);
    return apiPost('/pm/schedules', sch);
  },
  deletePmSchedule: (id: string): Promise<{ success: boolean }> => apiDelete(`/pm/schedules/${id}`),

  getPmExecutions: (scheduleId?: string, machineId?: string): Promise<PmExecution[]> =>
    apiGet<PmExecution[]>('/pm/executions', { scheduleId, machineId }),
  getPmExecution: (id: string): Promise<PmExecution> => apiGet<PmExecution>(`/pm/executions/${id}`),
  savePmExecution: (exe: Partial<PmExecution> & { id?: string }): Promise<{ success: boolean; id: string; code?: string }> => {
    if (exe.id) return apiPut(`/pm/executions/${exe.id}`, exe);
    return apiPost('/pm/executions', exe);
  },
  deletePmExecution: (id: string): Promise<{ success: boolean }> => apiDelete(`/pm/executions/${id}`),

  getPmMasterChecklists: (): Promise<PmMasterChecklist[]> => apiGet<PmMasterChecklist[]>('/pm/checklists'),
  savePmMasterChecklist: (cl: Partial<PmMasterChecklist> & { id?: string }): Promise<{ success: boolean; id: string }> => {
    if (cl.id) return apiPut(`/pm/checklists/${cl.id}`, cl);
    return apiPost('/pm/checklists', cl);
  },
  deletePmMasterChecklist: (id: string): Promise<{ success: boolean }> => apiDelete(`/pm/checklists/${id}`),

  getSpareParts: (lowStock = false): Promise<SparePart[]> =>
    apiGet<SparePart[]>('/spare-parts', lowStock ? { lowStock: 'true' } : undefined),
  saveSparePart: (part: Partial<SparePart> & { id?: string }): Promise<{ success: boolean; id: string }> => {
    if (part.id) return apiPut(`/spare-parts/${part.id}`, part);
    return apiPost('/spare-parts', part);
  },
  deleteSparePart: (id: string): Promise<{ success: boolean }> => apiDelete(`/spare-parts/${id}`),

  getSparePartsUsed: (partId?: string): Promise<SparePartUsedLog[]> =>
    apiGet<SparePartUsedLog[]>('/spare-parts/usage', { partId }),
  logSparePartUsage: (usage: Omit<SparePartUsedLog, 'id' | 'totalCost' | 'createdAt'>): Promise<{ success: boolean; id: string; totalCost: number }> =>
    apiPost('/spare-parts/usage', usage),
  deleteSparePartUsed: (id: string): Promise<{ success: boolean }> => apiDelete(`/spare-parts/usage/${id}`),

  getHoldRecords: (status?: string): Promise<HoldRecord[]> =>
    apiGet<HoldRecord[]>('/hold', { status }),
  getHoldRecord: (id: string): Promise<HoldRecord> => apiGet<HoldRecord>(`/hold/${id}`),
  saveHoldRecord: (rec: Partial<HoldRecord> & { id?: string }): Promise<{ success: boolean; id: string; code?: string }> => {
    if (rec.id) return apiPut(`/hold/${rec.id}`, rec);
    return apiPost('/hold', rec);
  },
  deleteHoldRecord: (id: string): Promise<{ success: boolean }> => apiDelete(`/hold/${id}`),


  getTrainingRecords: (): Promise<TrainingRecord[]> => apiGet<TrainingRecord[]>('/training'),
  saveTrainingRecord: (tr: Partial<TrainingRecord> & { id?: string }): Promise<{ success: boolean; id: string }> => {
    if (tr.id) return apiPut(`/training/${tr.id}`, tr);
    return apiPost('/training', tr);
  },
  deleteTrainingRecord: (id: string): Promise<{ success: boolean }> => apiDelete(`/training/${id}`),

  getMachineIssues: (machineId?: string, status?: string): Promise<MachineIssue[]> =>
    apiGet<MachineIssue[]>('/machine-issues', { machineId, status }),
  saveMachineIssue: (issue: Partial<MachineIssue> & { id?: string }): Promise<{ success: boolean; id: string; code?: string }> => {
    if (issue.id) return apiPut(`/machine-issues/${issue.id}`, issue);
    return apiPost('/machine-issues', issue);
  },
  deleteMachineIssue: (id: string): Promise<{ success: boolean }> => apiDelete(`/machine-issues/${id}`),

  getSafetyIssues: (status?: string): Promise<SafetyIssue[]> =>
    apiGet<SafetyIssue[]>('/safety', { status }),
  saveSafetyIssue: (issue: Partial<SafetyIssue> & { id?: string }): Promise<{ success: boolean; id: string; code?: string }> => {
    if (issue.id) return apiPut(`/safety/${issue.id}`, issue);
    return apiPost('/safety', issue);
  },
  deleteSafetyIssue: (id: string): Promise<{ success: boolean }> => apiDelete(`/safety/${id}`),

  getAuditLogs: (module?: string, userId?: string, limit = 100): Promise<AuditLog[]> =>
    apiGet<AuditLog[]>('/audit-logs', { module, userId, limit: String(limit) }),

  getSettings: (): Promise<PlantSettings> => apiGet<PlantSettings>('/settings'),
  saveSettings: (settings: PlantSettings): Promise<{ success: boolean }> => apiPut('/settings', settings),

  getKPIs: (): Promise<PlantKPIs> => apiGet<PlantKPIs>('/kpis'),

  uploadFile,
};

export default ApiService;
