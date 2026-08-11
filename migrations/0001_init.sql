-- ============================================================
-- PEMMS D1 Database Schema — Migration 0001
-- ============================================================

-- Users & Auth
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'TECHNICIAN',
  department TEXT NOT NULL DEFAULT '',
  shift TEXT NOT NULL DEFAULT 'Shift A',
  password_hash TEXT NOT NULL,
  avatar TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  deleted_at TEXT
);

-- Plant Settings (single row)
CREATE TABLE IF NOT EXISTS plant_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  plant_name TEXT NOT NULL DEFAULT 'PEMMS Plant',
  plant_code TEXT NOT NULL DEFAULT 'PLT-001',
  address TEXT NOT NULL DEFAULT '',
  currency TEXT NOT NULL DEFAULT 'INR',
  departments_json TEXT NOT NULL DEFAULT '[]',
  shifts_json TEXT NOT NULL DEFAULT '[]',
  failure_modes_json TEXT NOT NULL DEFAULT '[]',
  areas_json TEXT NOT NULL DEFAULT '[]',
  criticalities_json TEXT NOT NULL DEFAULT '[]',
  machine_statuses_json TEXT NOT NULL DEFAULT '[]',
  breakdown_statuses_json TEXT NOT NULL DEFAULT '[]',
  spare_categories_json TEXT NOT NULL DEFAULT '[]',
  trainers_json TEXT NOT NULL DEFAULT '[]',
  competency_ratings_json TEXT NOT NULL DEFAULT '[]',
  issue_severities_json TEXT NOT NULL DEFAULT '[]',
  issue_tag_types_json TEXT NOT NULL DEFAULT '[]',
  issue_statuses_json TEXT NOT NULL DEFAULT '[]',
  safety_statuses_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Machines
CREATE TABLE IF NOT EXISTS machines (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  area TEXT NOT NULL,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  serial_number TEXT NOT NULL,
  installation_date TEXT NOT NULL,
  criticality TEXT NOT NULL DEFAULT 'MEDIUM',
  status TEXT NOT NULL DEFAULT 'RUNNING',
  running_hmr REAL NOT NULL DEFAULT 0,
  last_hmr_update TEXT,
  photo_url TEXT,
  specs_json TEXT DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  deleted_at TEXT
);

-- Machine Documents (linked to R2)
CREATE TABLE IF NOT EXISTS machine_documents (
  id TEXT PRIMARY KEY,
  machine_id TEXT NOT NULL REFERENCES machines(id),
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'MANUAL',
  uploaded_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- HMR Logs
CREATE TABLE IF NOT EXISTS hmr_logs (
  id TEXT PRIMARY KEY,
  machine_id TEXT NOT NULL REFERENCES machines(id),
  machine_code TEXT NOT NULL,
  machine_name TEXT NOT NULL,
  previous_hmr REAL NOT NULL,
  current_hmr REAL NOT NULL,
  operating_hours REAL NOT NULL,
  logged_by TEXT NOT NULL,
  logged_at TEXT NOT NULL DEFAULT (datetime('now')),
  shift TEXT NOT NULL DEFAULT 'Shift A',
  notes TEXT
);

-- Daily Logs
CREATE TABLE IF NOT EXISTS daily_logs (
  id TEXT PRIMARY KEY,
  machine_id TEXT NOT NULL REFERENCES machines(id),
  machine_code TEXT NOT NULL,
  machine_name TEXT NOT NULL,
  date TEXT NOT NULL,
  shift TEXT NOT NULL,
  operator_name TEXT NOT NULL,
  machine_status TEXT,
  hmr_value REAL,
  parameter_checks_json TEXT DEFAULT '[]',
  anomalies_reported TEXT,
  remarks TEXT NOT NULL,
  linked_breakdown_id TEXT,
  linked_breakdown_code TEXT,
  linked_pm_task_id TEXT,
  linked_pm_task_code TEXT,
  logged_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Breakdowns
CREATE TABLE IF NOT EXISTS breakdowns (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  machine_id TEXT NOT NULL REFERENCES machines(id),
  machine_code TEXT NOT NULL,
  machine_name TEXT NOT NULL,
  area TEXT NOT NULL,
  reported_by TEXT NOT NULL,
  assigned_to TEXT,
  status TEXT NOT NULL DEFAULT 'REPORTED',
  priority TEXT NOT NULL DEFAULT 'HIGH',
  failure_mode TEXT NOT NULL,
  failure_description TEXT NOT NULL,
  root_cause TEXT,
  action_taken TEXT,
  downtime_start TEXT NOT NULL,
  downtime_end TEXT,
  duration_hours REAL,
  ai_diagnostics_json TEXT DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  deleted_at TEXT
);

-- Breakdown Parts Used
CREATE TABLE IF NOT EXISTS breakdown_parts (
  id TEXT PRIMARY KEY,
  breakdown_id TEXT NOT NULL REFERENCES breakdowns(id),
  part_id TEXT,
  part_number TEXT NOT NULL,
  part_name TEXT NOT NULL,
  quantity REAL NOT NULL,
  unit_cost REAL NOT NULL
);

-- Breakdown Photos (linked to R2)
CREATE TABLE IF NOT EXISTS breakdown_photos (
  id TEXT PRIMARY KEY,
  breakdown_id TEXT NOT NULL REFERENCES breakdowns(id),
  url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  tag TEXT NOT NULL DEFAULT 'FAILURE_LOCATION',
  uploaded_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- PM Master Checklists
CREATE TABLE IF NOT EXISTS pm_master_checklists (
  id TEXT PRIMARY KEY,
  machine_id TEXT,
  machine_code TEXT,
  machine_name TEXT,
  machine_ids_json TEXT DEFAULT '[]',
  machine_codes_json TEXT DEFAULT '[]',
  machine_names_json TEXT DEFAULT '[]',
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  frequency TEXT NOT NULL,
  items_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- PM Schedules
CREATE TABLE IF NOT EXISTS pm_schedules (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  machine_id TEXT NOT NULL REFERENCES machines(id),
  machine_code TEXT NOT NULL,
  machine_name TEXT NOT NULL,
  title TEXT NOT NULL,
  frequency TEXT NOT NULL,
  interval_value INTEGER NOT NULL DEFAULT 30,
  interval_unit TEXT NOT NULL DEFAULT 'DAYS',
  last_executed_at TEXT,
  last_executed_hmr REAL,
  next_due_at TEXT NOT NULL,
  next_due_hmr REAL,
  assigned_engineer TEXT NOT NULL,
  checklist_json TEXT NOT NULL DEFAULT '[]',
  master_checklist_id TEXT,
  estimated_duration_hours REAL NOT NULL DEFAULT 4,
  status TEXT NOT NULL DEFAULT 'SCHEDULED',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- PM Executions
CREATE TABLE IF NOT EXISTS pm_executions (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  schedule_id TEXT NOT NULL REFERENCES pm_schedules(id),
  schedule_title TEXT,
  machine_id TEXT NOT NULL REFERENCES machines(id),
  machine_code TEXT NOT NULL,
  machine_name TEXT NOT NULL,
  executed_at TEXT NOT NULL,
  started_at TEXT,
  completed_at TEXT,
  executed_hmr REAL NOT NULL DEFAULT 0,
  technician_name TEXT NOT NULL,
  executed_by TEXT,
  assigned_to TEXT,
  downtime_start TEXT NOT NULL,
  downtime_end TEXT NOT NULL,
  duration_hours REAL NOT NULL DEFAULT 0,
  checklist_results_json TEXT NOT NULL DEFAULT '{}',
  checklist_tasks_json TEXT DEFAULT '[]',
  parts_used_json TEXT NOT NULL DEFAULT '[]',
  remarks TEXT NOT NULL DEFAULT '',
  general_remarks TEXT,
  technician_remarks TEXT,
  is_draft INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'COMPLETED',
  next_due_updated_date TEXT NOT NULL,
  next_due_updated_hmr REAL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- PM Execution Photos (linked to R2)
CREATE TABLE IF NOT EXISTS pm_execution_photos (
  id TEXT PRIMARY KEY,
  execution_id TEXT NOT NULL REFERENCES pm_executions(id),
  url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  tag TEXT NOT NULL DEFAULT '',
  uploaded_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Spare Parts
CREATE TABLE IF NOT EXISTS spare_parts (
  id TEXT PRIMARY KEY,
  part_number TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  location TEXT NOT NULL,
  min_stock REAL NOT NULL DEFAULT 5,
  current_stock REAL NOT NULL DEFAULT 0,
  unit_cost REAL NOT NULL DEFAULT 0,
  unit_of_measure TEXT NOT NULL DEFAULT 'PCS',
  compatible_machines_json TEXT NOT NULL DEFAULT '[]',
  supplier TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  deleted_at TEXT
);

-- Spare Parts Used Log
CREATE TABLE IF NOT EXISTS spare_parts_used (
  id TEXT PRIMARY KEY,
  part_id TEXT NOT NULL REFERENCES spare_parts(id),
  part_number TEXT NOT NULL,
  part_name TEXT NOT NULL,
  quantity REAL NOT NULL,
  unit_cost REAL NOT NULL,
  total_cost REAL NOT NULL,
  date_used TEXT NOT NULL,
  used_for_type TEXT NOT NULL DEFAULT 'ROUTINE_REPAIR',
  linked_ref_id TEXT,
  linked_ref_code TEXT,
  machine_id TEXT,
  machine_code TEXT,
  machine_name TEXT,
  used_by TEXT,
  technician_name TEXT,
  remarks TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Training Records
CREATE TABLE IF NOT EXISTS training_records (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  trainer TEXT NOT NULL,
  trainee_names TEXT,
  training_date TEXT NOT NULL,
  competency_rating TEXT,
  session_details TEXT,
  category TEXT,
  target_role TEXT,
  expiry_date TEXT,
  status TEXT DEFAULT 'COMPLETED',
  participants_json TEXT DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Machine Issues (Red/Yellow Tags)
CREATE TABLE IF NOT EXISTS machine_issues (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  machine_id TEXT NOT NULL REFERENCES machines(id),
  machine_code TEXT NOT NULL,
  machine_name TEXT NOT NULL,
  reporter_name TEXT,
  severity TEXT NOT NULL,
  tag_type TEXT,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'OPEN',
  issue_type TEXT,
  tag_color TEXT,
  reported_by TEXT,
  reported_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  resolved_ref_id TEXT,
  resolved_at TEXT,
  resolution_notes TEXT
);

-- Safety Issues
CREATE TABLE IF NOT EXISTS safety_issues (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  location TEXT NOT NULL,
  department TEXT,
  type TEXT NOT NULL,
  description TEXT NOT NULL,
  reported_by TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'OPEN',
  loto_required INTEGER NOT NULL DEFAULT 0,
  immediate_action_taken TEXT,
  reported_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL DEFAULT (datetime('now')),
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  role TEXT NOT NULL,
  action TEXT NOT NULL,
  module TEXT NOT NULL,
  details TEXT NOT NULL
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_machines_status ON machines(status);
CREATE INDEX IF NOT EXISTS idx_machines_department ON machines(department);
CREATE INDEX IF NOT EXISTS idx_breakdowns_status ON breakdowns(status);
CREATE INDEX IF NOT EXISTS idx_breakdowns_machine ON breakdowns(machine_id);
CREATE INDEX IF NOT EXISTS idx_pm_schedules_status ON pm_schedules(status);
CREATE INDEX IF NOT EXISTS idx_pm_schedules_machine ON pm_schedules(machine_id);
CREATE INDEX IF NOT EXISTS idx_hmr_logs_machine ON hmr_logs(machine_id);
CREATE INDEX IF NOT EXISTS idx_spare_parts_stock ON spare_parts(current_stock, min_stock);
CREATE INDEX IF NOT EXISTS idx_audit_logs_ts ON audit_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_machine_issues_status ON machine_issues(status);
CREATE INDEX IF NOT EXISTS idx_safety_issues_status ON safety_issues(status);

-- Hold Records
CREATE TABLE IF NOT EXISTS hold_records (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  line_no TEXT NOT NULL,
  date TEXT NOT NULL,
  time_from TEXT NOT NULL,
  time_to TEXT NOT NULL,
  case_no_from REAL NOT NULL,
  case_no_to REAL NOT NULL,
  total_cases REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'HOLD',
  reason TEXT NOT NULL,
  rechecked_details TEXT,
  rechecked_date TEXT,
  brand_name TEXT NOT NULL,
  operator_name TEXT NOT NULL,
  shift_incharge TEXT NOT NULL,
  supervisor TEXT NOT NULL,
  photos_json TEXT DEFAULT '[]',
  is_draft INTEGER NOT NULL DEFAULT 0,
  linked_breakdown_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  deleted_at TEXT
);

