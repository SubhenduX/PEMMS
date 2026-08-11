export type UserRole = 
  | 'ADMIN'
  | 'MAINTENANCE_MANAGER'
  | 'PLANT_ENGINEER'
  | 'TECHNICIAN'
  | 'OPERATOR';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  department: string;
  shift: string;
  password?: string;
  approved?: boolean;
}

export type MachineStatus = 'RUNNING' | 'IDLE' | 'DOWN' | 'UNDER_MAINTENANCE';
export type MachineCriticality = 'HIGH' | 'MEDIUM' | 'LOW';

export interface MachineDocument {
  id: string;
  title: string;
  url: string;
  type: 'MANUAL' | 'DRAWING' | 'CERTIFICATE' | 'SOP';
  uploadedAt: string;
}

export interface Machine {
  id: string;
  code: string; // e.g. MCH-CNC-001
  name: string;
  department: string; // e.g. Machining, Assembly, Press Shop, Utilities
  area: string; // e.g. Shop Floor Bay 2
  make: string;
  model: string;
  serialNumber: string;
  installationDate: string;
  criticality: MachineCriticality;
  status: MachineStatus;
  runningHmr: number; // Hour Meter Reading
  lastHmrUpdate: string;
  photoUrl?: string;
  documents: MachineDocument[];
  specs?: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface HmrLog {
  id: string;
  machineId: string;
  machineCode: string;
  machineName: string;
  previousHmr: number;
  currentHmr: number;
  operatingHours: number;
  loggedBy: string;
  loggedAt: string; // ISO date
  shift: string;
  notes?: string;
}

export interface ParameterCheck {
  parameter: string; // e.g. "Oil Temp (°C)", "Vibration (mm/s)", "Pressure (Bar)"
  value: number;
  unit: string;
  minAllowed: number;
  maxAllowed: number;
  status: 'NORMAL' | 'WARNING' | 'CRITICAL';
}

export interface DailyLog {
  id: string;
  machineId: string;
  machineCode: string;
  machineName: string;
  date: string;
  shift: string; // "Shift A (06:00-14:00)"
  operatorName: string;
  linkedBreakdownId?: string;
  linkedBreakdownCode?: string;
  linkedPmTaskId?: string;
  linkedPmTaskCode?: string;
  machineStatus?: MachineStatus;
  hmrValue?: number;
  parameterChecks?: ParameterCheck[];
  anomaliesReported?: string;
  remarks: string; // Shift Remarks / Observations *
  loggedAt: string;
  isDraft?: boolean;
  status?: 'DRAFT' | 'SUBMITTED';
}

export interface SparePartUsedLog {
  id: string;
  partId: string;
  partNumber: string;
  partName: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  dateUsed: string;
  usedForType: 'BREAKDOWN' | 'PM_TASK' | 'ROUTINE_REPAIR' | string;
  linkedRefId?: string; // Breakdown ID or PM ID
  linkedRefCode?: string; // e.g. BD-2026-001 or PM-EXE-2026-001
  machineId?: string;
  machineCode?: string;
  machineName?: string;
  usedBy?: string;
  technicianName?: string;
  remarks?: string;
  createdAt: string;
}

export interface PmMasterChecklist {
  id: string;
  machineId?: string;
  machineCode?: string;
  machineName?: string;
  machineIds?: string[]; // Multiple assigned machines
  machineCodes?: string[];
  machineNames?: string[];
  title: string;
  category: string;
  frequency: PmFrequency;
  items: PmChecklistItem[];
  createdAt: string;
}

export type BreakdownStatus = 
  | 'REPORTED' 
  | 'ASSIGNED' 
  | 'IN_PROGRESS' 
  | 'WAITING_PARTS' 
  | 'TESTING' 
  | 'COMPLETED' 
  | 'CLOSED';

export interface BreakdownPartUsed {
  partId: string;
  partNumber: string;
  partName: string;
  quantity: number;
  unitCost: number;
}

export interface BreakdownPhoto {
  id: string;
  url: string;
  fileName: string;
  tag: 'FAILURE_LOCATION' | 'DAMAGE_INSPECTION' | 'REPAIRED_COMPONENT' | 'TESTING_VERIFICATION' | string;
  uploadedAt: string;
}

export interface Breakdown {
  id: string;
  code: string; // e.g. BD-2026-001
  machineId: string;
  machineCode: string;
  machineName: string;
  area: string;
  reportedBy: string;
  assignedTo?: string; // Comma-separated assigned technician/engineer names
  status: BreakdownStatus | string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  failureMode: string; // e.g. "Bearing Seizure", "Hydraulic Leak", "PLC Error"
  failureDescription: string;
  rootCause?: string;
  actionTaken?: string;
  downtimeStart: string; // ISO String
  downtimeEnd?: string; // ISO String
  durationHours?: number; // Calculated
  partsUsed: BreakdownPartUsed[];
  attachments?: string[];
  photos?: BreakdownPhoto[];
  aiDiagnostics?: {
    rootCause?: string;
    recommendedSteps?: string[];
    recommendedParts?: string[];
    preventativeTips?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export type PmFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'RUNNING_HOURS';

export interface PmChecklistItem {
  id: string;
  task: string;
  type: 'CHECK' | 'MEASURE' | 'LUBRICATE' | 'REPLACE';
  expectedStandard?: string;
}

export interface PmSchedule {
  id: string;
  code: string; // e.g. PM-SCH-101
  machineId: string;
  machineCode: string;
  machineName: string;
  title: string;
  frequency: PmFrequency;
  intervalValue: number; // e.g. 500 hours or 30 days
  intervalUnit: 'DAYS' | 'HOURS';
  lastExecutedAt?: string;
  lastExecutedHmr?: number;
  nextDueAt: string;
  nextDueHmr?: number;
  assignedEngineer: string; // Comma-separated user names or primary engineer
  checklist: PmChecklistItem[];
  masterChecklistId?: string;
  estimatedDurationHours: number;
  status: 'SCHEDULED' | 'DUE' | 'OVERDUE' | 'IN_PROGRESS';
}

export interface PmExecutionPhoto {
  id: string;
  url: string;
  fileName: string;
  tag: string;
  uploadedAt: string;
}

export interface PmExecution {
  id: string;
  code: string; // e.g. PM-EXE-2026-015
  scheduleId: string;
  scheduleTitle?: string;
  title?: string;
  machineId: string;
  machineCode: string;
  machineName: string;
  executedAt: string;
  startedAt?: string;
  completedAt?: string;
  executedHmr: number;
  technicianName: string; // Comma-separated technician / engineer names
  executedBy?: string;
  assignedTo?: string;
  downtimeStart: string;
  downtimeEnd: string;
  durationHours: number;
  checklistResults: Record<string, { status: 'PASS' | 'FAIL' | 'NA'; value?: string; remarks?: string }>;
  checklistTasks?: PmChecklistItem[];
  partsUsed: BreakdownPartUsed[];
  photos?: PmExecutionPhoto[];
  remarks: string; // End general remarks
  generalRemarks?: string;
  technicianRemarks?: string;
  isDraft?: boolean;
  status?: 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  nextDueUpdatedDate: string;
  nextDueUpdatedHmr?: number;
}

export interface SparePart {
  id: string;
  partNumber: string;
  name: string;
  category: string;
  location: string; // e.g. Rack A-04
  minStock: number;
  currentStock: number;
  unitCost: number;
  unitOfMeasure: 'PCS' | 'SET' | 'LTR' | 'METERS' | string;
  compatibleMachines: string[]; // machine Codes or IDs
  supplier?: string;
}

export interface TrainingRecord {
  id: string;
  title: string; // Training Topic / Skill Module *
  trainer: string; // Trainer (Trained From) *
  traineeNames?: string; // Trainee Name(s) *
  trainingDate: string; // Training Date *
  competencyRating?: string; // Competency Rating
  sessionDetails?: string; // Session Details & Content Covered *
  category?: string;
  targetRole?: UserRole | 'ALL' | string;
  expiryDate?: string;
  status?: string;
  participants?: Array<{
    userId: string;
    userName: string;
    passed: boolean;
    score?: number;
  }>;
}

export interface MachineIssue {
  id: string;
  code: string;
  machineId: string;
  machineCode: string;
  machineName: string;
  reporterName?: string;
  severity: string;
  tagType?: string;
  description: string;
  status: string;
  issueType?: string;
  tagColor?: 'RED' | 'YELLOW' | string;
  reportedBy?: string;
  reportedAt: string;
  updatedAt?: string;
  resolvedRefId?: string; // PM ID or Breakdown ID linked when resolved
  resolvedAt?: string;
  resolutionNotes?: string;
}

export interface SafetyIssue {
  id: string;
  code: string;
  location: string;
  department?: string;
  type: string; // Incident Type
  description: string; // Hazard / Concern Description
  reportedBy: string;
  status: string;
  lotoRequired?: boolean;
  immediateActionTaken?: string;
  reportedAt: string;
  updatedAt?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  role: UserRole;
  action: string;
  module: string;
  details: string;
}

export interface HoldRecord {
  id: string;
  code: string; // e.g. HLD-2026-001
  lineNo: string;
  date: string;
  timeFrom: string;
  timeTo: string;
  caseNoFrom: number;
  caseNoTo: number;
  totalCases: number;
  status: 'HOLD' | 'PASS' | string;
  reason: string;
  recheckedDetails?: string;
  recheckedDate?: string;
  brandName: string;
  operatorName: string;
  shiftIncharge: string;
  supervisor: string;
  photos?: Array<{ id: string; url: string; fileName?: string; tag?: string }>;
  isDraft?: boolean;
  linkedBreakdownId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlantKPIs {
  totalMachines: number;
  machinesRunning: number;
  machinesIdle: number;
  machinesDown: number;
  openBreakdowns: number;
  criticalBreakdowns: number;
  pmDueCount: number;
  pmOverdueCount: number;
  mttrHours: number; // Mean Time to Repair
  mtbfHours: number; // Mean Time Between Failures
  plantAvailabilityPct: number;
  lowStockPartsCount: number;
  currentShift: string;
}

export interface PlantSettings {
  plantName: string;
  plantCode: string;
  address: string;
  currency: string; // e.g. "INR (₹)" or "USD ($)"
  departments: string[];
  shifts: Array<{ name: string; startTime: string; endTime: string }>;
  failureModes: string[];
  areas: string[];
  criticalities: string[];
  machineStatuses: string[];
  breakdownStatuses?: string[];
  spareCategories?: string[];
  trainers?: string[];
  competencyRatings?: string[];
  issueSeverities?: string[];
  issueTagTypes?: string[];
  issueStatuses?: string[];
  safetyStatuses?: string[];
  supervisors?: string[];
  brandNames?: string[];
}

