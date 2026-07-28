import {
  Machine,
  HmrLog,
  DailyLog,
  Breakdown,
  PmSchedule,
  PmExecution,
  SparePart,
  SparePartUsedLog,
  PmMasterChecklist,
  TrainingRecord,
  MachineIssue,
  SafetyIssue,
  AuditLog,
  PlantKPIs,
  PlantSettings,
  User
} from '../types';

const STORAGE_KEYS = {
  MACHINES: 'pemms_machines',
  HMR_LOGS: 'pemms_hmr_logs',
  DAILY_LOGS: 'pemms_daily_logs',
  BREAKDOWNS: 'pemms_breakdowns',
  PM_SCHEDULES: 'pemms_pm_schedules',
  PM_EXECUTIONS: 'pemms_pm_executions',
  PM_MASTER_CHECKLISTS: 'pemms_pm_master_checklists',
  SPARE_PARTS: 'pemms_spare_parts',
  SPARE_PARTS_USED: 'pemms_spare_parts_used',
  TRAININGS: 'pemms_trainings',
  MACHINE_ISSUES: 'pemms_machine_issues',
  SAFETY_ISSUES: 'pemms_safety_issues',
  AUDIT_LOGS: 'pemms_audit_logs',
  SETTINGS: 'pemms_settings',
  USERS: 'pemms_users',
  CURRENT_USER: 'pemms_current_user',
  AUTH_SESSION: 'pemms_auth_session'
};

// Initial Seed Data
const INITIAL_USERS: User[] = [
  { id: 'usr-01', name: 'Subhendu Pradhan', email: 'subhendu@plant.engg.co.in', role: 'ADMIN', department: 'Plant Engineering', shift: 'Shift A', password: 'admin' },
  { id: 'usr-02', name: 'Rajesh Kumar', email: 'rajesh.maint@plant.engg.co.in', role: 'MAINTENANCE_MANAGER', department: 'Maintenance', shift: 'Shift A', password: 'manager' },
  { id: 'usr-03', name: 'Amit Sharma', email: 'amit.engg@plant.engg.co.in', role: 'PLANT_ENGINEER', department: 'Machining', shift: 'Shift A', password: 'engineer' },
  { id: 'usr-04', name: 'Suresh Patil', email: 'suresh.tech@plant.engg.co.in', role: 'TECHNICIAN', department: 'Mechanical', shift: 'Shift B', password: 'tech' },
  { id: 'usr-05', name: 'Vikram Singh', email: 'vikram.op@plant.engg.co.in', role: 'OPERATOR', department: 'Press Shop', shift: 'Shift A', password: 'operator' }
];

const INITIAL_MACHINES: Machine[] = [
  {
    id: 'mch-101',
    code: 'MCH-CNC-001',
    name: '5-Axis CNC Milling Center',
    department: 'Machining',
    area: 'Bay 1 - High Precision',
    make: 'Mazak',
    model: 'Variaxis i-700',
    serialNumber: 'MZK-88219-2022',
    installationDate: '2022-03-15',
    criticality: 'HIGH',
    status: 'RUNNING',
    runningHmr: 4280.5,
    lastHmrUpdate: new Date().toISOString().split('T')[0],
    photoUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    documents: [
      { id: 'doc-1', title: 'Operating Manual & Wiring Diagram', url: '#', type: 'MANUAL', uploadedAt: '2022-03-16' },
      { id: 'doc-2', title: 'Spindle Calibration Certificate', url: '#', type: 'CERTIFICATE', uploadedAt: '2025-01-10' }
    ],
    specs: { SpindleSpeed: '18,000 RPM', Power: '30 kW', Controller: 'Mazatrol SmoothX', CoolantPressure: '70 Bar' },
    createdAt: '2022-03-15T08:00:00Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'mch-102',
    code: 'MCH-PRS-002',
    name: '500-Ton Hydraulic Stamping Press',
    department: 'Press Shop',
    area: 'Bay 3 - Heavy Stamping',
    make: 'Komatsu',
    model: 'E2W500',
    serialNumber: 'KMT-44012-2020',
    installationDate: '2020-08-20',
    criticality: 'HIGH',
    status: 'DOWN',
    runningHmr: 8940.0,
    lastHmrUpdate: new Date().toISOString().split('T')[0],
    photoUrl: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80',
    documents: [
      { id: 'doc-3', title: 'Hydraulic Circuit Schematic', url: '#', type: 'DRAWING', uploadedAt: '2020-08-21' }
    ],
    specs: { Capacity: '500 Tons', StrokeLength: '400 mm', SPM: '15-30', MotorPower: '55 kW' },
    createdAt: '2020-08-20T08:00:00Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'mch-103',
    code: 'MCH-CVR-003',
    name: 'Automated Pallet Conveyor System',
    department: 'Assembly',
    area: 'Line 2 Packaging',
    make: 'Bosch Rexroth',
    model: 'TS2plus',
    serialNumber: 'BRX-99102-2023',
    installationDate: '2023-01-10',
    criticality: 'MEDIUM',
    status: 'RUNNING',
    runningHmr: 3120.2,
    lastHmrUpdate: new Date().toISOString().split('T')[0],
    photoUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
    documents: [],
    specs: { Speed: '18 m/min', MaxLoad: '240 kg/pallet', MotorType: 'Servo Drive' },
    createdAt: '2023-01-10T08:00:00Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'mch-104',
    code: 'MCH-CMP-004',
    name: 'Rotary Screw Air Compressor #1',
    department: 'Utilities',
    area: 'Compressor House',
    make: 'Atlas Copco',
    model: 'GA 75 VSD+',
    serialNumber: 'ATC-55210-2021',
    installationDate: '2021-05-12',
    criticality: 'HIGH',
    status: 'RUNNING',
    runningHmr: 12450.8,
    lastHmrUpdate: new Date().toISOString().split('T')[0],
    photoUrl: 'https://images.unsplash.com/photo-1618042164219-62c820f10723?auto=format&fit=crop&w=800&q=80',
    documents: [
      { id: 'doc-4', title: 'Air Dryer & Tank Inspection SOP', url: '#', type: 'SOP', uploadedAt: '2021-05-13' }
    ],
    specs: { FreeAirDelivery: '14.2 m³/min', Pressure: '9.5 Bar', Motor: '75 kW VSD' },
    createdAt: '2021-05-12T08:00:00Z',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'mch-105',
    code: 'MCH-INJ-005',
    name: 'Plastic Injection Molding Unit',
    department: 'Molding',
    area: 'Bay 4 - Polymers',
    make: 'Engel',
    model: 'e-motion 310/110',
    serialNumber: 'ENG-30129-2022',
    installationDate: '2022-11-04',
    criticality: 'MEDIUM',
    status: 'IDLE',
    runningHmr: 5120.0,
    lastHmrUpdate: new Date().toISOString().split('T')[0],
    photoUrl: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
    documents: [],
    specs: { ClampingForce: '1100 kN', ScrewDiameter: '35 mm', InjectionVolume: '154 cm³' },
    createdAt: '2022-11-04T08:00:00Z',
    updatedAt: new Date().toISOString()
  }
];

const INITIAL_SPARE_PARTS: SparePart[] = [
  { id: 'prt-01', partNumber: 'SKF-6208-2RS', name: 'Deep Groove Ball Bearing 6208', category: 'BEARINGS', location: 'Bin A-12', minStock: 10, currentStock: 24, unitCost: 45.0, unitOfMeasure: 'PCS', compatibleMachines: ['MCH-CNC-001', 'MCH-CMP-004'] },
  { id: 'prt-02', partNumber: 'HYD-SEAL-500', name: 'High Pressure Hydraulic Seal Kit', category: 'SEALS_GASKETS', location: 'Rack B-04', minStock: 4, currentStock: 2, unitCost: 320.0, unitOfMeasure: 'SET', compatibleMachines: ['MCH-PRS-002'] },
  { id: 'prt-03', partNumber: 'PLC-MOD-24V', name: '24V DC Digital Input Module', category: 'ELECTRICAL', location: 'Cabinet C-02', minStock: 3, currentStock: 5, unitCost: 280.0, unitOfMeasure: 'PCS', compatibleMachines: ['MCH-CNC-001', 'MCH-CVR-003', 'MCH-INJ-005'] },
  { id: 'prt-04', partNumber: 'ATC-FLT-75', name: 'Oil Separator Filter Element', category: 'FILTERS', location: 'Bin D-01', minStock: 2, currentStock: 1, unitCost: 195.0, unitOfMeasure: 'PCS', compatibleMachines: ['MCH-CMP-004'] },
  { id: 'prt-05', partNumber: 'OPT-BLT-3M', name: 'High Torque Drive Belt 3M-1050', category: 'BELTS', location: 'Rack E-09', minStock: 8, currentStock: 14, unitCost: 35.0, unitOfMeasure: 'PCS', compatibleMachines: ['MCH-CVR-003'] }
];

const INITIAL_BREAKDOWNS: Breakdown[] = [
  {
    id: 'bd-001',
    code: 'BD-2026-001',
    machineId: 'mch-102',
    machineCode: 'MCH-PRS-002',
    machineName: '500-Ton Hydraulic Stamping Press',
    area: 'Press Shop',
    reportedBy: 'Vikram Singh',
    assignedTo: 'Suresh Patil',
    status: 'IN_PROGRESS',
    priority: 'CRITICAL',
    failureMode: 'Hydraulic Leak & Pressure Drop',
    failureDescription: 'Main hydraulic cylinder seal blew during stamping stroke. Sudden drop in pressure to 40 Bar and fluid leaking onto bay tray.',
    rootCause: 'Seal degradation due to fluid thermal breakdown.',
    actionTaken: 'Depressurized cylinder, isolated power. Disassembling cylinder manifold.',
    downtimeStart: '2026-07-28T04:15:00Z',
    partsUsed: [
      { partId: 'prt-02', partNumber: 'HYD-SEAL-500', partName: 'High Pressure Hydraulic Seal Kit', quantity: 1, unitCost: 320.0 }
    ],
    aiDiagnostics: {
      rootCause: 'Severe hydraulic fluid contamination causing accelerated seal abrasion under 500-ton cyclic pressure.',
      recommendedSteps: [
        '1. Lockout Power (LOTO) and depressurize hydraulic accumulator.',
        '2. Inspect cylinder rod for scoring or scratches.',
        '3. Replace main cylinder gland seal with high-temp Polyurethane kit.',
        '4. Flush hydraulic line and replace 10-micron return filter.'
      ],
      recommendedParts: ['HYD-SEAL-500 High Pressure Hydraulic Seal Kit', '10 Micron Return Filter'],
      preventativeTips: 'Schedule monthly hydraulic oil fluid analysis (NAS Class 6 standard).'
    },
    createdAt: '2026-07-28T04:15:00Z',
    updatedAt: '2026-07-28T05:30:00Z'
  },
  {
    id: 'bd-002',
    code: 'BD-2026-002',
    machineId: 'mch-101',
    machineCode: 'MCH-CNC-001',
    machineName: '5-Axis CNC Milling Center',
    area: 'Machining',
    reportedBy: 'Amit Sharma',
    assignedTo: 'Suresh Patil',
    status: 'CLOSED',
    priority: 'HIGH',
    failureMode: 'Spindle Chutter & Excessive Vibration',
    failureDescription: 'High frequency chatter noise detected on spindle tool holder during 12,000 RPM finishing pass.',
    rootCause: 'Front spindle bearing cage wear.',
    actionTaken: 'Replaced SKF-6208 bearing, re-aligned spindle taper, ran 30-min trial run.',
    downtimeStart: '2026-07-25T10:00:00Z',
    downtimeEnd: '2026-07-25T13:30:00Z',
    durationHours: 3.5,
    partsUsed: [
      { partId: 'prt-01', partNumber: 'SKF-6208-2RS', partName: 'Deep Groove Ball Bearing 6208', quantity: 2, unitCost: 45.0 }
    ],
    createdAt: '2026-07-25T10:00:00Z',
    updatedAt: '2026-07-25T13:30:00Z'
  }
];

const INITIAL_PM_SCHEDULES: PmSchedule[] = [
  {
    id: 'pm-sch-01',
    code: 'PM-SCH-101',
    machineId: 'mch-101',
    machineCode: 'MCH-CNC-001',
    machineName: '5-Axis CNC Milling Center',
    title: '500 Hours Spindle & Lubrication PM',
    frequency: 'RUNNING_HOURS',
    intervalValue: 500,
    intervalUnit: 'HOURS',
    lastExecutedAt: '2026-06-10',
    lastExecutedHmr: 3800.0,
    nextDueAt: '2026-08-01',
    nextDueHmr: 4300.0,
    assignedEngineer: 'Amit Sharma',
    checklist: [
      { id: 'c1', task: 'Check Spindle Lubrication Reservoir Level and Top-up ISO VG 32', type: 'LUBRICATE' },
      { id: 'c2', task: 'Clean & Calibrate Way Cover Seals and Telescopic Guard', type: 'CHECK' },
      { id: 'c3', task: 'Measure Spindle Radial & Axial Runout with Dial Gauge (< 0.005mm)', type: 'MEASURE' },
      { id: 'c4', task: 'Inspect Coolant Chiller Pressure & Clean Intake Filter', type: 'CHECK' }
    ],
    estimatedDurationHours: 2.0,
    status: 'DUE'
  },
  {
    id: 'pm-sch-02',
    code: 'PM-SCH-102',
    machineId: 'mch-104',
    machineCode: 'MCH-CMP-004',
    machineName: 'Rotary Screw Air Compressor #1',
    title: 'Monthly Compressed Air System Check',
    frequency: 'MONTHLY',
    intervalValue: 30,
    intervalUnit: 'DAYS',
    lastExecutedAt: '2026-06-25',
    nextDueAt: '2026-07-25',
    assignedEngineer: 'Suresh Patil',
    checklist: [
      { id: 'c5', task: 'Replace Compressor Oil Separator & Air Filter Element', type: 'REPLACE' },
      { id: 'c6', task: 'Test Automatic Condensate Drain Valve Cycle', type: 'CHECK' },
      { id: 'c7', task: 'Record Operating Temperature & Discharge Pressure', type: 'MEASURE' }
    ],
    estimatedDurationHours: 1.5,
    status: 'OVERDUE'
  }
];

const INITIAL_PM_EXECUTIONS: PmExecution[] = [
  {
    id: 'pm-exe-001',
    code: 'PM-EXE-2026-001',
    scheduleId: 'pm-sch-01',
    machineId: 'mch-101',
    machineCode: 'MCH-CNC-001',
    machineName: '5-Axis CNC Milling Center',
    executedAt: '2026-06-10T09:00:00Z',
    executedHmr: 3800.0,
    technicianName: 'Suresh Patil',
    downtimeStart: '2026-06-10T09:00:00Z',
    downtimeEnd: '2026-06-10T11:00:00Z',
    durationHours: 2.0,
    checklistResults: {
      c1: { status: 'PASS', remarks: 'Filled 2.5L ISO VG 32 oil' },
      c2: { status: 'PASS', remarks: 'Cleaned chips' },
      c3: { status: 'PASS', value: '0.003 mm' },
      c4: { status: 'PASS', remarks: 'Filter washed' }
    },
    partsUsed: [],
    remarks: 'Routine 500h PM complete. Machine operating within specifications.',
    nextDueUpdatedDate: '2026-08-01',
    nextDueUpdatedHmr: 4300.0
  }
];

const INITIAL_DAILY_LOGS: DailyLog[] = [
  {
    id: 'log-001',
    machineId: 'mch-101',
    machineCode: 'MCH-CNC-001',
    machineName: '5-Axis CNC Milling Center',
    date: new Date().toISOString().split('T')[0],
    shift: 'Shift A (06:00-14:00)',
    operatorName: 'Vikram Singh',
    machineStatus: 'RUNNING',
    hmrValue: 4280.5,
    parameterChecks: [
      { parameter: 'Spindle Temp', value: 38, unit: '°C', minAllowed: 20, maxAllowed: 65, status: 'NORMAL' },
      { parameter: 'Coolant Pressure', value: 68, unit: 'Bar', minAllowed: 50, maxAllowed: 75, status: 'NORMAL' },
      { parameter: 'Axis Vibration', value: 1.2, unit: 'mm/s', minAllowed: 0, maxAllowed: 3.5, status: 'NORMAL' }
    ],
    remarks: 'Running smooth. Shift target 120 parts achieved.',
    loggedAt: new Date().toISOString()
  }
];

const INITIAL_MACHINE_ISSUES: MachineIssue[] = [
  {
    id: 'iss-01',
    code: 'TAG-YEL-001',
    machineId: 'mch-103',
    machineCode: 'MCH-CVR-003',
    machineName: 'Automated Pallet Conveyor System',
    reportedBy: 'Vikram Singh',
    issueType: 'NOISE_VIBRATION',
    tagColor: 'YELLOW',
    description: 'Minor squeaking noise on Drive Motor pulley belt during pallet transfer.',
    severity: 'MINOR',
    status: 'OPEN',
    reportedAt: new Date().toISOString()
  }
];

const INITIAL_SAFETY_ISSUES: SafetyIssue[] = [
  {
    id: 'sft-01',
    code: 'SAF-2026-001',
    location: 'Press Shop Bay 3',
    department: 'Press Shop',
    type: 'UNSAFE_CONDITION',
    description: 'Oil pool on floor near Hydraulic Press #2 tray creating slip hazard.',
    reportedBy: 'Rajesh Kumar',
    lotoRequired: true,
    immediateActionTaken: 'Placed warning cones and sawdust absorbent.',
    status: 'INVESTIGATING',
    reportedAt: new Date().toISOString()
  }
];

const INITIAL_TRAININGS: TrainingRecord[] = [
  {
    id: 'trn-01',
    title: 'Lockout/Tagout (LOTO) & Arc Flash Safety',
    category: 'SAFETY_LOTO',
    trainer: 'Rajesh Kumar (EHS Lead)',
    targetRole: 'ALL',
    trainingDate: '2026-05-15',
    expiryDate: '2027-05-15',
    status: 'COMPLETED',
    participants: [
      { userId: 'usr-03', userName: 'Amit Sharma', passed: true, score: 95 },
      { userId: 'usr-04', userName: 'Suresh Patil', passed: true, score: 98 },
      { userId: 'usr-05', userName: 'Vikram Singh', passed: true, score: 90 }
    ]
  }
];

const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'aud-001',
    timestamp: new Date().toISOString(),
    userId: 'usr-01',
    userName: 'Subhendu Pradhan',
    role: 'ADMIN',
    action: 'INITIALIZE_SYSTEM',
    module: 'System',
    details: 'PEMMS System initialized with plant database schema.'
  }
];

const INITIAL_SETTINGS: PlantSettings = {
  plantName: 'Plant Engineering & Maintenance Facility',
  plantCode: 'ENGG-PLANT-01',
  address: 'Plot 42, Industrial Zone 4, Subhendu Corp',
  currency: '₹ (INR)',
  departments: ['Machining', 'Press Shop', 'Assembly', 'Utilities', 'Molding', 'Tool Room'],
  shifts: [
    { name: 'Shift A (Morning)', startTime: '06:00', endTime: '14:00' },
    { name: 'Shift B (Evening)', startTime: '14:00', endTime: '22:00' },
    { name: 'Shift C (Night)', startTime: '22:00', endTime: '06:00' }
  ],
  failureModes: [
    'Hydraulic Leak & Pressure Drop',
    'Spindle Chatter & Vibration',
    'Electrical PLC / Sensor Fault',
    'Bearing Seizure / Overheating',
    'Belt / Chain Misalignment',
    'Pneumatic Cylinder Jam',
    'Coolant Flow Failure',
    'Motor Overload Tripped'
  ],
  areas: ['Bay 1 - High Precision', 'Bay 2 - Tooling', 'Bay 3 - Heavy Stamping', 'Bay 4 - Polymers', 'Compressor House', 'Assembly Line'],
  criticalities: ['HIGH', 'MEDIUM', 'LOW'],
  machineStatuses: ['RUNNING', 'IDLE', 'DOWN', 'UNDER_MAINTENANCE'],
  breakdownStatuses: ['REPORTED', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_PARTS', 'TESTING', 'COMPLETED', 'CLOSED'],
  spareCategories: ['BEARINGS', 'SEALS_GASKETS', 'ELECTRICAL', 'HYDRAULIC', 'PNEUMATIC', 'FILTERS', 'BELTS', 'HARDWARE', 'FASTENERS', 'MECHANICAL'],
  trainers: ['Internal Maintenance Team', 'OEM Technical Specialist', 'EHS & Safety Officer', 'External Technical Consultant', 'Plant Engineering Lead'],
  competencyRatings: ['Level 1 - Basic Awareness', 'Level 2 - Supervised Operator', 'Level 3 - Independent Technician', 'Level 4 - Advanced Expert / Master'],
  issueSeverities: ['CRITICAL', 'MAJOR', 'MINOR'],
  issueTagTypes: ['RED TAG - Urgent Intervention', 'YELLOW TAG - Operator Maintenance', 'SAFETY HAZARD TAG'],
  issueStatuses: ['OPEN', 'IN_REVIEW', 'WORK_IN_PROGRESS', 'RESOLVED', 'CLOSED'],
  safetyStatuses: ['OPEN', 'INVESTIGATING', 'CORRECTED', 'CLOSED']
};

const INITIAL_SPARE_PARTS_USED: SparePartUsedLog[] = [
  {
    id: 'used-001',
    partId: 'prt-02',
    partNumber: 'HYD-SEAL-500',
    partName: 'High Pressure Hydraulic Seal Kit',
    quantity: 1,
    unitCost: 320.0,
    totalCost: 320.0,
    dateUsed: new Date().toISOString().split('T')[0],
    usedForType: 'BREAKDOWN',
    linkedRefId: 'bd-001',
    linkedRefCode: 'BD-2026-001',
    machineId: 'mch-102',
    machineCode: 'MCH-PRS-002',
    machineName: '500-Ton Hydraulic Stamping Press',
    technicianName: 'Suresh Patil',
    remarks: 'Replaced damaged main cylinder seal after hydraulic failure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'used-002',
    partId: 'prt-01',
    partNumber: 'SKF-6208-2RS',
    partName: 'Deep Groove Ball Bearing 6208',
    quantity: 2,
    unitCost: 45.0,
    totalCost: 90.0,
    dateUsed: '2026-07-25',
    usedForType: 'BREAKDOWN',
    linkedRefId: 'bd-002',
    linkedRefCode: 'BD-2026-002',
    machineId: 'mch-101',
    machineCode: 'MCH-CNC-001',
    machineName: '5-Axis CNC Milling Center',
    technicianName: 'Suresh Patil',
    remarks: 'Replaced front spindle bearings to stop chatter vibration',
    createdAt: '2026-07-25T13:30:00Z'
  }
];

const INITIAL_PM_MASTER_CHECKLISTS: PmMasterChecklist[] = [
  {
    id: 'mchk-101',
    machineId: 'mch-101',
    machineCode: 'MCH-CNC-001',
    machineName: '5-Axis CNC Milling Center',
    machineIds: ['mch-101', 'mch-103'],
    machineCodes: ['MCH-CNC-001', 'MCH-CNC-002'],
    machineNames: ['5-Axis CNC Milling Center', 'Vertical Machining Center VMC-850'],
    title: '500-Hour CNC Spindle & Calibration Master Checklist',
    category: 'CNC Machining Center',
    frequency: 'RUNNING_HOURS',
    items: [
      { id: 'item-1', task: 'Inspect Spindle Cooling Chiller Pressure (Min 5 Bar)', type: 'MEASURE', expectedStandard: '5.0 - 6.5 Bar' },
      { id: 'item-2', task: 'Check Spindle Lubrication Oil Level & Top-Up ISO VG 32', type: 'LUBRICATE', expectedStandard: 'Above Minimum Line' },
      { id: 'item-3', task: 'Measure Spindle Radial Runout using Dial Gauge (< 0.005mm)', type: 'MEASURE', expectedStandard: '< 0.005 mm' },
      { id: 'item-4', task: 'Inspect Telescopic Way Cover Wipers & Lubricate Guide Rails', type: 'LUBRICATE', expectedStandard: 'Free movement, no chip jam' },
      { id: 'item-5', task: 'Test Axis Limit Switches & Emergency Stop Safety Loops', type: 'CHECK', expectedStandard: 'Trips immediately upon actuation' }
    ],
    createdAt: '2026-01-10T08:00:00Z'
  },
  {
    id: 'mchk-102',
    machineId: 'mch-102',
    machineCode: 'MCH-PRS-002',
    machineName: '500-Ton Hydraulic Stamping Press',
    machineIds: ['mch-102'],
    machineCodes: ['MCH-PRS-002'],
    machineNames: ['500-Ton Hydraulic Stamping Press'],
    title: 'Monthly Hydraulic Press Pressure & Seal Integrity Checklist',
    category: 'Press Shop Hydraulics',
    frequency: 'MONTHLY',
    items: [
      { id: 'item-10', task: 'Measure Main Cylinder Hydraulic Pressure (Max 250 Bar)', type: 'MEASURE', expectedStandard: '210 - 240 Bar' },
      { id: 'item-11', task: 'Check Oil Temperature in Main Reservoir (< 60°C)', type: 'MEASURE', expectedStandard: '35 - 55 °C' },
      { id: 'item-12', task: 'Inspect Hydraulic Pump Flange Seals for Seepage', type: 'CHECK', expectedStandard: 'No leaks or drops' },
      { id: 'item-13', task: 'Replace 10-Micron Hydraulic Return Line Filter Element', type: 'REPLACE', expectedStandard: 'New filter element installed' }
    ],
    createdAt: '2026-01-15T08:00:00Z'
  }
];

export class StorageService {
  // Generic LocalStorage Loader
  private static getItem<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(key);
      if (!data) return defaultValue;
      return JSON.parse(data);
    } catch {
      return defaultValue;
    }
  }

  private static setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('Storage set error:', e);
    }
  }

  // Initialize Seed Data if missing
  public static init(): void {
    if (!localStorage.getItem(STORAGE_KEYS.MACHINES)) {
      this.setItem(STORAGE_KEYS.MACHINES, INITIAL_MACHINES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.SPARE_PARTS)) {
      this.setItem(STORAGE_KEYS.SPARE_PARTS, INITIAL_SPARE_PARTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.SPARE_PARTS_USED)) {
      this.setItem(STORAGE_KEYS.SPARE_PARTS_USED, INITIAL_SPARE_PARTS_USED);
    }
    if (!localStorage.getItem(STORAGE_KEYS.BREAKDOWNS)) {
      this.setItem(STORAGE_KEYS.BREAKDOWNS, INITIAL_BREAKDOWNS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.PM_SCHEDULES)) {
      this.setItem(STORAGE_KEYS.PM_SCHEDULES, INITIAL_PM_SCHEDULES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.PM_EXECUTIONS)) {
      this.setItem(STORAGE_KEYS.PM_EXECUTIONS, INITIAL_PM_EXECUTIONS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.PM_MASTER_CHECKLISTS)) {
      this.setItem(STORAGE_KEYS.PM_MASTER_CHECKLISTS, INITIAL_PM_MASTER_CHECKLISTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.DAILY_LOGS)) {
      this.setItem(STORAGE_KEYS.DAILY_LOGS, INITIAL_DAILY_LOGS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.MACHINE_ISSUES)) {
      this.setItem(STORAGE_KEYS.MACHINE_ISSUES, INITIAL_MACHINE_ISSUES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.SAFETY_ISSUES)) {
      this.setItem(STORAGE_KEYS.SAFETY_ISSUES, INITIAL_SAFETY_ISSUES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.TRAININGS)) {
      this.setItem(STORAGE_KEYS.TRAININGS, INITIAL_TRAININGS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS)) {
      this.setItem(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      this.setItem(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      this.setItem(STORAGE_KEYS.USERS, INITIAL_USERS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.CURRENT_USER)) {
      this.setItem(STORAGE_KEYS.CURRENT_USER, INITIAL_USERS[0]);
    }
  }

  public static resetToSeed(): void {
    localStorage.clear();
    this.init();
  }

  // Current User & Users & Auth Session
  public static getAuthSession(): User | null {
    this.init();
    return this.getItem<User | null>(STORAGE_KEYS.AUTH_SESSION, null);
  }

  public static setAuthSession(user: User | null): void {
    if (user) {
      this.setItem(STORAGE_KEYS.AUTH_SESSION, user);
      this.setItem(STORAGE_KEYS.CURRENT_USER, user);
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
    }
  }

  public static logout(): void {
    localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
  }

  public static getCurrentUser(): User {
    this.init();
    const session = this.getAuthSession();
    if (session) return session;
    return this.getItem<User>(STORAGE_KEYS.CURRENT_USER, INITIAL_USERS[0]);
  }

  public static setCurrentUser(user: User): void {
    this.setItem(STORAGE_KEYS.CURRENT_USER, user);
    this.setAuthSession(user);
  }

  public static getUsers(): User[] {
    this.init();
    return this.getItem<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  }

  public static addUser(user: Omit<User, 'id'>): User {
    const users = this.getUsers();
    const newUser: User = {
      ...user,
      id: `usr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`
    };
    users.push(newUser);
    this.setItem(STORAGE_KEYS.USERS, users);
    return newUser;
  }

  // Machine Management
  public static getMachines(): Machine[] {
    this.init();
    return this.getItem<Machine[]>(STORAGE_KEYS.MACHINES, []);
  }

  public static getMachineById(id: string): Machine | undefined {
    return this.getMachines().find(m => m.id === id || m.code === id);
  }

  public static saveMachine(machine: Machine, user: User): Machine {
    const machines = this.getMachines();
    const existingIndex = machines.findIndex(m => m.id === machine.id);
    let updatedMachine: Machine;

    if (existingIndex >= 0) {
      updatedMachine = { ...machine, updatedAt: new Date().toISOString() };
      machines[existingIndex] = updatedMachine;
      this.logAudit(user, 'UPDATE_MACHINE', 'Machines', `Updated machine ${machine.code} (${machine.name})`);
    } else {
      updatedMachine = {
        ...machine,
        id: machine.id || `mch-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      machines.push(updatedMachine);
      this.logAudit(user, 'CREATE_MACHINE', 'Machines', `Created machine ${updatedMachine.code} (${updatedMachine.name})`);
    }

    this.setItem(STORAGE_KEYS.MACHINES, machines);
    return updatedMachine;
  }

  public static updateMachineStatus(machineId: string, status: Machine['status'], user: User): void {
    const machines = this.getMachines();
    const machine = machines.find(m => m.id === machineId);
    if (machine) {
      const oldStatus = machine.status;
      machine.status = status;
      machine.updatedAt = new Date().toISOString();
      this.setItem(STORAGE_KEYS.MACHINES, machines);
      this.logAudit(user, 'UPDATE_STATUS', 'Machines', `Changed ${machine.code} status from ${oldStatus} to ${status}`);
    }
  }

  public static deleteMachine(id: string, user: User): void {
    const machines = this.getMachines().filter(m => m.id !== id);
    this.setItem(STORAGE_KEYS.MACHINES, machines);
    this.logAudit(user, 'DELETE_MACHINE', 'Machines', `Deleted machine ID ${id}`);
  }

  // HMR Management
  public static getHmrLogs(machineId?: string): HmrLog[] {
    const logs = this.getItem<HmrLog[]>(STORAGE_KEYS.HMR_LOGS, []);
    if (machineId) {
      return logs.filter(l => l.machineId === machineId);
    }
    return logs;
  }

  public static logHmr(machineId: string, newHmr: number, user: User, shift: string = 'Shift A', notes?: string): void {
    const machines = this.getMachines();
    const machine = machines.find(m => m.id === machineId);
    if (!machine) return;

    const previousHmr = machine.runningHmr;
    const hoursAdded = Math.max(0, newHmr - previousHmr);

    machine.runningHmr = newHmr;
    machine.lastHmrUpdate = new Date().toISOString().split('T')[0];
    this.setItem(STORAGE_KEYS.MACHINES, machines);

    const log: HmrLog = {
      id: `hmr-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      machineId,
      machineCode: machine.code,
      machineName: machine.name,
      previousHmr,
      currentHmr: newHmr,
      operatingHours: hoursAdded,
      loggedBy: user.name,
      loggedAt: new Date().toISOString(),
      shift,
      notes
    };

    const logs = this.getHmrLogs();
    logs.unshift(log);
    this.setItem(STORAGE_KEYS.HMR_LOGS, logs);

    this.logAudit(user, 'LOG_HMR', 'Daily HMR', `Logged HMR for ${machine.code}: ${previousHmr} -> ${newHmr} (${hoursAdded} hrs)`);
  }

  // Daily Logs
  public static getDailyLogs(machineId?: string): DailyLog[] {
    this.init();
    const logs = this.getItem<DailyLog[]>(STORAGE_KEYS.DAILY_LOGS, []);
    if (machineId) {
      return logs.filter(l => l.machineId === machineId);
    }
    return logs;
  }

  public static addDailyLog(log: Omit<DailyLog, 'id' | 'loggedAt'>, user: User): DailyLog {
    const logs = this.getDailyLogs();
    const newLog: DailyLog = {
      ...log,
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      loggedAt: new Date().toISOString()
    };
    logs.unshift(newLog);
    this.setItem(STORAGE_KEYS.DAILY_LOGS, logs);

    this.logAudit(user, 'ADD_DAILY_LOG', 'Daily Logs', `Added daily shift log for ${log.machineCode} on ${log.date}`);
    return newLog;
  }

  public static updateDailyLog(updatedLog: DailyLog, user: User): DailyLog {
    const logs = this.getDailyLogs();
    const idx = logs.findIndex(l => l.id === updatedLog.id);
    if (idx >= 0) {
      logs[idx] = updatedLog;
      this.setItem(STORAGE_KEYS.DAILY_LOGS, logs);
      this.logAudit(user, 'UPDATE_DAILY_LOG', 'Daily Logs', `Updated daily log for ${updatedLog.machineCode}`);
    }
    return updatedLog;
  }

  public static deleteDailyLog(id: string, user: User): void {
    const logs = this.getDailyLogs().filter(l => l.id !== id);
    this.setItem(STORAGE_KEYS.DAILY_LOGS, logs);
    this.logAudit(user, 'DELETE_DAILY_LOG', 'Daily Logs', `Deleted daily log ID ${id}`);
  }

  public static updateHmrLog(updatedLog: HmrLog, user: User): HmrLog {
    const logs = this.getHmrLogs();
    const idx = logs.findIndex(l => l.id === updatedLog.id);
    if (idx >= 0) {
      logs[idx] = updatedLog;
      this.setItem(STORAGE_KEYS.HMR_LOGS, logs);
      this.logAudit(user, 'UPDATE_HMR_LOG', 'Daily HMR', `Updated HMR log for ${updatedLog.machineCode}`);
    }
    return updatedLog;
  }

  public static deleteHmrLog(id: string, user: User): void {
    const logs = this.getHmrLogs().filter(l => l.id !== id);
    this.setItem(STORAGE_KEYS.HMR_LOGS, logs);
    this.logAudit(user, 'DELETE_HMR_LOG', 'Daily HMR', `Deleted HMR log ID ${id}`);
  }

  // Breakdowns
  public static getBreakdowns(machineId?: string): Breakdown[] {
    this.init();
    const bds = this.getItem<Breakdown[]>(STORAGE_KEYS.BREAKDOWNS, []);
    if (machineId) {
      return bds.filter(b => b.machineId === machineId);
    }
    return bds;
  }

  public static saveBreakdown(bd: Breakdown, user: User): Breakdown {
    const bds = this.getBreakdowns();
    const index = bds.findIndex(b => b.id === bd.id);
    let updated: Breakdown;

    // Calculate duration if downtimeEnd is present
    let durationHours = bd.durationHours;
    if (bd.downtimeStart && bd.downtimeEnd) {
      const start = new Date(bd.downtimeStart).getTime();
      const end = new Date(bd.downtimeEnd).getTime();
      durationHours = Math.max(0, Number(((end - start) / (1000 * 60 * 60)).toFixed(2)));
    }

    if (index >= 0) {
      updated = {
        ...bd,
        durationHours,
        updatedAt: new Date().toISOString()
      };
      bds[index] = updated;
      this.logAudit(user, 'UPDATE_BREAKDOWN', 'Breakdowns', `Updated breakdown ${bd.code} (${bd.status})`);
    } else {
      const count = bds.length + 1;
      const code = `BD-${new Date().getFullYear()}-${String(count).padStart(3, '0')}`;
      updated = {
        ...bd,
        id: bd.id || `bd-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        code,
        durationHours,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      bds.unshift(updated);
      this.logAudit(user, 'REPORT_BREAKDOWN', 'Breakdowns', `Reported breakdown ${code} on ${bd.machineName}`);
    }

    // Deduct inventory parts and log spare part consumption
    if (updated.partsUsed && updated.partsUsed.length > 0) {
      const existingUsedLogs = this.getSparePartsUsed();
      updated.partsUsed.forEach(part => {
        const alreadyLogged = existingUsedLogs.some(
          u => u.linkedRefId === updated.code && (u.partId === part.partId || u.partNumber === part.partNumber)
        );
        if (!alreadyLogged) {
          this.addSparePartUsed({
            partId: part.partId,
            partNumber: part.partNumber,
            partName: part.partName,
            quantity: part.quantity,
            unitCost: part.unitCost,
            usedForType: 'BREAKDOWN',
            linkedRefId: updated.code,
            machineId: updated.machineId,
            machineCode: updated.machineCode,
            machineName: updated.machineName,
            usedBy: user.name,
            dateUsed: new Date().toISOString().split('T')[0],
            remarks: `Used in Breakdown Ticket ${updated.code} (${updated.failureMode})`
          }, user);
        }
      });
    }

    if (updated.status === 'COMPLETED' || updated.status === 'CLOSED') {
      // Check if machine has any other active open breakdowns
      const remainingOpenBds = bds.filter(b => b.machineId === updated.machineId && b.id !== updated.id && b.status !== 'COMPLETED' && b.status !== 'CLOSED');
      if (remainingOpenBds.length === 0) {
        this.updateMachineStatus(updated.machineId, 'RUNNING', user);
      }
    } else {
      // Mark machine as DOWN when breakdown is reported/open/in-progress
      this.updateMachineStatus(updated.machineId, 'DOWN', user);
    }

    this.setItem(STORAGE_KEYS.BREAKDOWNS, bds);
    return updated;
  }

  public static deleteBreakdown(id: string, user: User): void {
    const bds = this.getBreakdowns().filter(b => b.id !== id);
    this.setItem(STORAGE_KEYS.BREAKDOWNS, bds);
    this.logAudit(user, 'DELETE_BREAKDOWN', 'Breakdowns', `Deleted breakdown ID ${id}`);
  }

  // PM Schedules & Executions
  public static getPmSchedules(machineId?: string): PmSchedule[] {
    this.init();
    const pms = this.getItem<PmSchedule[]>(STORAGE_KEYS.PM_SCHEDULES, []);
    if (machineId) {
      return pms.filter(p => p.machineId === machineId);
    }
    return pms;
  }

  public static savePmSchedule(pm: PmSchedule, user: User): PmSchedule {
    const pms = this.getPmSchedules();
    const idx = pms.findIndex(p => p.id === pm.id);
    let updated: PmSchedule;

    if (idx >= 0) {
      updated = pm;
      pms[idx] = updated;
      this.logAudit(user, 'UPDATE_PM_SCHED', 'PM Planner', `Updated PM schedule ${pm.code}`);
    } else {
      const count = pms.length + 1;
      updated = {
        ...pm,
        id: pm.id || `pm-sch-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        code: `PM-SCH-${100 + count}`
      };
      pms.push(updated);
      this.logAudit(user, 'CREATE_PM_SCHED', 'PM Planner', `Created PM schedule ${updated.code} for ${pm.machineName}`);
    }

    this.setItem(STORAGE_KEYS.PM_SCHEDULES, pms);
    return updated;
  }

  public static getPmExecutions(machineId?: string): PmExecution[] {
    this.init();
    const exes = this.getItem<PmExecution[]>(STORAGE_KEYS.PM_EXECUTIONS, []);
    if (machineId) {
      return exes.filter(e => e.machineId === machineId);
    }
    return exes;
  }

  public static executePm(
    scheduleId: string,
    executionData: Omit<PmExecution, 'id' | 'code' | 'scheduleId'>,
    user: User
  ): PmExecution {
    const pms = this.getPmSchedules();
    const pm = pms.find(p => p.id === scheduleId);
    const exes = this.getPmExecutions();

    const count = exes.length + 1;
    const code = `PM-EXE-${new Date().getFullYear()}-${String(count).padStart(3, '0')}`;

    const execution: PmExecution = {
      ...executionData,
      id: `exe-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      code,
      scheduleId
    };

    exes.unshift(execution);
    this.setItem(STORAGE_KEYS.PM_EXECUTIONS, exes);

    // Update PM schedule next due
    if (pm) {
      pm.lastExecutedAt = execution.executedAt.split('T')[0];
      pm.lastExecutedHmr = execution.executedHmr;
      pm.status = 'SCHEDULED';

      // Auto calculate next due date
      if (pm.intervalUnit === 'DAYS') {
        const nextDate = new Date(execution.executedAt);
        nextDate.setDate(nextDate.getDate() + pm.intervalValue);
        pm.nextDueAt = nextDate.toISOString().split('T')[0];
      } else {
        pm.nextDueHmr = execution.executedHmr + pm.intervalValue;
      }
      this.setItem(STORAGE_KEYS.PM_SCHEDULES, pms);
    }

    // Deduct parts used and log consumption
    if (execution.partsUsed && execution.partsUsed.length > 0) {
      const existingUsedLogs = this.getSparePartsUsed();
      execution.partsUsed.forEach(p => {
        const alreadyLogged = existingUsedLogs.some(
          u => u.linkedRefId === code && (u.partId === p.partId || u.partNumber === p.partNumber)
        );
        if (!alreadyLogged) {
          this.addSparePartUsed({
            partId: p.partId,
            partNumber: p.partNumber,
            partName: p.partName,
            quantity: p.quantity,
            unitCost: p.unitCost,
            usedForType: 'PM_TASK',
            linkedRefId: code,
            machineId: execution.machineId,
            machineCode: execution.machineCode,
            machineName: execution.machineName,
            usedBy: user.name,
            dateUsed: execution.executedAt.split('T')[0],
            remarks: `Used in PM Execution ${code}`
          }, user);
        }
      });
    }

    // Automatically ensure machine status is updated
    const bds = this.getBreakdowns(execution.machineId);
    const activeBds = bds.filter(b => b.status !== 'COMPLETED' && b.status !== 'CLOSED');
    if (activeBds.length === 0) {
      this.updateMachineStatus(execution.machineId, 'RUNNING', user);
    }

    this.logAudit(user, 'EXECUTE_PM', 'PM Execution', `Executed PM ${code} on ${execution.machineName}`);
    return execution;
  }

  public static updatePmExecution(execution: PmExecution, user: User): PmExecution {
    const exes = this.getPmExecutions();
    const idx = exes.findIndex(e => e.id === execution.id);
    if (idx >= 0) {
      exes[idx] = execution;
      this.setItem(STORAGE_KEYS.PM_EXECUTIONS, exes);
      this.logAudit(user, 'UPDATE_PM_EXE', 'PM Execution', `Updated PM execution details for ${execution.code}`);
    }
    return execution;
  }

  public static deletePmSchedule(id: string, user: User): void {
    const pms = this.getPmSchedules().filter(p => p.id !== id);
    this.setItem(STORAGE_KEYS.PM_SCHEDULES, pms);
    this.logAudit(user, 'DELETE_PM_SCHED', 'PM Planner', `Deleted PM schedule ID ${id}`);
  }

  public static deletePmExecution(id: string, user: User): void {
    const exes = this.getPmExecutions().filter(e => e.id !== id);
    this.setItem(STORAGE_KEYS.PM_EXECUTIONS, exes);
    this.logAudit(user, 'DELETE_PM_EXE', 'PM Execution', `Deleted PM execution ID ${id}`);
  }

  // PM Master Checklists
  public static getPmMasterChecklists(): PmMasterChecklist[] {
    this.init();
    return this.getItem<PmMasterChecklist[]>(STORAGE_KEYS.PM_MASTER_CHECKLISTS, []);
  }

  public static savePmMasterChecklist(chk: PmMasterChecklist, user: User): PmMasterChecklist {
    const checklists = this.getPmMasterChecklists();
    const idx = checklists.findIndex(c => c.id === chk.id);
    let updated: PmMasterChecklist;

    if (idx >= 0) {
      updated = chk;
      checklists[idx] = updated;
      this.logAudit(user, 'UPDATE_PM_MASTER_CHK', 'PM Settings', `Updated PM Master Checklist: ${chk.title}`);
    } else {
      updated = {
        ...chk,
        id: chk.id || `mchk-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        createdAt: new Date().toISOString()
      };
      checklists.push(updated);
      this.logAudit(user, 'CREATE_PM_MASTER_CHK', 'PM Settings', `Created PM Master Checklist: ${updated.title}`);
    }

    this.setItem(STORAGE_KEYS.PM_MASTER_CHECKLISTS, checklists);
    return updated;
  }

  public static deletePmMasterChecklist(id: string, user: User): void {
    const checklists = this.getPmMasterChecklists().filter(c => c.id !== id);
    this.setItem(STORAGE_KEYS.PM_MASTER_CHECKLISTS, checklists);
    this.logAudit(user, 'DELETE_PM_MASTER_CHK', 'PM Settings', `Deleted PM Master Checklist ID ${id}`);
  }

  // Spare Parts Used
  public static getSparePartsUsed(): SparePartUsedLog[] {
    this.init();
    return this.getItem<SparePartUsedLog[]>(STORAGE_KEYS.SPARE_PARTS_USED, []);
  }

  public static addSparePartUsed(logData: Omit<SparePartUsedLog, 'id' | 'totalCost' | 'createdAt'>, user: User): SparePartUsedLog {
    const usedLogs = this.getSparePartsUsed();
    const totalCost = Number((logData.quantity * logData.unitCost).toFixed(2));

    const usedBy = logData.usedBy || logData.technicianName || user.name || 'Used By Staff';

    const newLog: SparePartUsedLog = {
      ...logData,
      usedBy,
      technicianName: usedBy,
      id: `used-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      totalCost,
      createdAt: new Date().toISOString()
    };

    usedLogs.unshift(newLog);
    this.setItem(STORAGE_KEYS.SPARE_PARTS_USED, usedLogs);

    // Check if part exists in Master Catalog
    const parts = this.getSpareParts();
    let part = parts.find(p => (logData.partId && p.id === logData.partId) || p.partNumber.trim().toLowerCase() === logData.partNumber.trim().toLowerCase());

    if (!part) {
      // Auto create in Master Catalog with stock = 0
      const newMasterPart: SparePart = {
        id: logData.partId || `prt-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        partNumber: logData.partNumber || 'PART-NEW',
        name: logData.partName || 'Auto-created Spare Part',
        category: 'FASTENERS',
        location: 'Store Rack A',
        minStock: 5,
        currentStock: 0,
        unitCost: logData.unitCost || 0,
        unitOfMeasure: 'PCS',
        compatibleMachines: logData.machineCode ? [logData.machineCode] : []
      };
      parts.push(newMasterPart);
      part = newMasterPart;
      this.setItem(STORAGE_KEYS.SPARE_PARTS, parts);
      this.logAudit(user, 'AUTO_CREATE_PART', 'Spare Parts', `Auto-created ${newMasterPart.partNumber} in Master Catalog with initial stock 0`);
    }

    // Deduct used quantity from stock
    part.currentStock = Math.max(0, part.currentStock - logData.quantity);
    this.setItem(STORAGE_KEYS.SPARE_PARTS, parts);

    this.logAudit(user, 'ADD_SPARE_PART_USED', 'Spare Parts Used', `Logged ${logData.quantity}x ${logData.partNumber} used by ${usedBy}`);
    return newLog;
  }

  public static deleteSparePartUsed(id: string, user: User): void {
    const usedLogs = this.getSparePartsUsed().filter(u => u.id !== id);
    this.setItem(STORAGE_KEYS.SPARE_PARTS_USED, usedLogs);
    this.logAudit(user, 'DELETE_SPARE_PART_USED', 'Spare Parts Used', `Deleted Spare Part Used record ID ${id}`);
  }

  // Spare Parts Inventory
  public static getSpareParts(): SparePart[] {
    this.init();
    return this.getItem<SparePart[]>(STORAGE_KEYS.SPARE_PARTS, []);
  }

  public static saveSparePart(part: SparePart, user: User): SparePart {
    const parts = this.getSpareParts();
    const idx = parts.findIndex(p => p.id === part.id || p.partNumber.trim().toLowerCase() === part.partNumber.trim().toLowerCase());
    let updated: SparePart;

    if (idx >= 0) {
      updated = { ...parts[idx], ...part };
      parts[idx] = updated;
      this.logAudit(user, 'UPDATE_PART', 'Spare Parts', `Updated part ${part.partNumber}`);
    } else {
      updated = { ...part, id: part.id || `prt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}` };
      parts.push(updated);
      this.logAudit(user, 'CREATE_PART', 'Spare Parts', `Added part ${updated.partNumber} (${updated.name})`);
    }

    this.setItem(STORAGE_KEYS.SPARE_PARTS, parts);
    return updated;
  }

  public static deleteSparePart(id: string, user: User): void {
    const parts = this.getSpareParts().filter(p => p.id !== id);
    this.setItem(STORAGE_KEYS.SPARE_PARTS, parts);
    this.logAudit(user, 'DELETE_PART', 'Spare Parts', `Deleted master spare part ID ${id}`);
  }

  public static adjustPartStock(partId: string, quantityChange: number, user: User, reason: string): void {
    const parts = this.getSpareParts();
    const part = parts.find(p => p.id === partId);
    if (part) {
      part.currentStock = Math.max(0, part.currentStock + quantityChange);
      this.setItem(STORAGE_KEYS.SPARE_PARTS, parts);
      this.logAudit(user, 'ADJUST_STOCK', 'Spare Parts', `Adjusted stock for ${part.partNumber} by ${quantityChange} (${reason})`);
    }
  }

  // Machine Issues
  public static getMachineIssues(): MachineIssue[] {
    this.init();
    return this.getItem<MachineIssue[]>(STORAGE_KEYS.MACHINE_ISSUES, []);
  }

  public static addMachineIssue(issue: Omit<MachineIssue, 'id' | 'code' | 'reportedAt'>, user: User): MachineIssue {
    const issues = this.getMachineIssues();
    const count = issues.length + 1;
    const tagPrefix = issue.tagType && issue.tagType.toLowerCase().includes('red') ? 'TAG-RED' : 'TAG-YEL';
    const code = `${tagPrefix}-${String(count).padStart(3, '0')}`;

    const newIssue: MachineIssue = {
      ...issue,
      id: `iss-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      code,
      reportedAt: new Date().toISOString()
    };

    issues.unshift(newIssue);
    this.setItem(STORAGE_KEYS.MACHINE_ISSUES, issues);
    this.logAudit(user, 'LOG_ISSUE', 'Machine Issues', `Logged issue ${code} on ${issue.machineName}`);
    return newIssue;
  }

  public static updateMachineIssue(issue: MachineIssue, user: User): MachineIssue {
    const issues = this.getMachineIssues();
    const idx = issues.findIndex(i => i.id === issue.id);
    if (idx >= 0) {
      issues[idx] = { ...issue, updatedAt: new Date().toISOString() };
      this.setItem(STORAGE_KEYS.MACHINE_ISSUES, issues);
      this.logAudit(user, 'UPDATE_ISSUE', 'Machine Issues', `Updated issue ${issue.code}`);
    }
    return issue;
  }

  public static deleteMachineIssue(id: string, user: User): void {
    const issues = this.getMachineIssues().filter(i => i.id !== id);
    this.setItem(STORAGE_KEYS.MACHINE_ISSUES, issues);
    this.logAudit(user, 'DELETE_ISSUE', 'Machine Issues', `Deleted machine issue ID ${id}`);
  }

  // Safety Issues
  public static getSafetyIssues(): SafetyIssue[] {
    this.init();
    return this.getItem<SafetyIssue[]>(STORAGE_KEYS.SAFETY_ISSUES, []);
  }

  public static addSafetyIssue(issue: Omit<SafetyIssue, 'id' | 'code' | 'reportedAt'>, user: User): SafetyIssue {
    const issues = this.getSafetyIssues();
    const count = issues.length + 1;
    const code = `SAF-${new Date().getFullYear()}-${String(count).padStart(3, '0')}`;

    const newIssue: SafetyIssue = {
      ...issue,
      id: `sft-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      code,
      reportedAt: new Date().toISOString()
    };

    issues.unshift(newIssue);
    this.setItem(STORAGE_KEYS.SAFETY_ISSUES, issues);
    this.logAudit(user, 'REPORT_SAFETY', 'EHS Safety', `Reported safety issue ${code} in ${issue.location}`);
    return newIssue;
  }

  public static updateSafetyIssue(issue: SafetyIssue, user: User): SafetyIssue {
    const issues = this.getSafetyIssues();
    const idx = issues.findIndex(s => s.id === issue.id);
    if (idx >= 0) {
      issues[idx] = { ...issue, updatedAt: new Date().toISOString() };
      this.setItem(STORAGE_KEYS.SAFETY_ISSUES, issues);
      this.logAudit(user, 'UPDATE_SAFETY', 'EHS Safety', `Updated safety issue ${issue.code}`);
    }
    return issue;
  }

  public static deleteSafetyIssue(id: string, user: User): void {
    const issues = this.getSafetyIssues().filter(s => s.id !== id);
    this.setItem(STORAGE_KEYS.SAFETY_ISSUES, issues);
    this.logAudit(user, 'DELETE_SAFETY', 'EHS Safety', `Deleted safety issue ID ${id}`);
  }

  // Trainings
  public static getTrainings(): TrainingRecord[] {
    this.init();
    return this.getItem<TrainingRecord[]>(STORAGE_KEYS.TRAININGS, []);
  }

  public static addTraining(training: Omit<TrainingRecord, 'id'>, user: User): TrainingRecord {
    const trainings = this.getTrainings();
    const newTrn: TrainingRecord = {
      ...training,
      id: `trn-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`
    };
    trainings.unshift(newTrn);
    this.setItem(STORAGE_KEYS.TRAININGS, trainings);
    this.logAudit(user, 'ADD_TRAINING', 'Training', `Created training session ${training.title}`);
    return newTrn;
  }

  public static updateTraining(training: TrainingRecord, user: User): TrainingRecord {
    const trainings = this.getTrainings();
    const idx = trainings.findIndex(t => t.id === training.id);
    if (idx >= 0) {
      trainings[idx] = training;
      this.setItem(STORAGE_KEYS.TRAININGS, trainings);
      this.logAudit(user, 'UPDATE_TRAINING', 'Training', `Updated training ${training.title}`);
    }
    return training;
  }

  public static deleteTraining(id: string, user: User): void {
    const trainings = this.getTrainings().filter(t => t.id !== id);
    this.setItem(STORAGE_KEYS.TRAININGS, trainings);
    this.logAudit(user, 'DELETE_TRAINING', 'Training', `Deleted training ID ${id}`);
  }

  // Audit Logs
  public static getAuditLogs(): AuditLog[] {
    this.init();
    return this.getItem<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
  }

  public static logAudit(user: User, action: string, module: string, details: string): void {
    const logs = this.getAuditLogs();
    const newAudit: AuditLog = {
      id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      timestamp: new Date().toISOString(),
      userId: user.id,
      userName: user.name,
      role: user.role,
      action,
      module,
      details
    };
    logs.unshift(newAudit);
    // Keep max 200 audit entries
    if (logs.length > 200) logs.pop();
    this.setItem(STORAGE_KEYS.AUDIT_LOGS, logs);
  }

  // Settings
  public static getPlantSettings(): PlantSettings {
    return this.getSettings();
  }

  public static getSettings(): PlantSettings {
    this.init();
    const settings = this.getItem<PlantSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
    return {
      ...INITIAL_SETTINGS,
      ...settings,
      departments: settings.departments && settings.departments.length > 0 ? settings.departments : INITIAL_SETTINGS.departments,
      areas: settings.areas && settings.areas.length > 0 ? settings.areas : INITIAL_SETTINGS.areas,
      criticalities: settings.criticalities && settings.criticalities.length > 0 ? settings.criticalities : INITIAL_SETTINGS.criticalities,
      machineStatuses: settings.machineStatuses && settings.machineStatuses.length > 0 ? settings.machineStatuses : INITIAL_SETTINGS.machineStatuses,
      failureModes: settings.failureModes && settings.failureModes.length > 0 ? settings.failureModes : INITIAL_SETTINGS.failureModes,
      breakdownStatuses: settings.breakdownStatuses && settings.breakdownStatuses.length > 0 ? settings.breakdownStatuses : INITIAL_SETTINGS.breakdownStatuses,
      spareCategories: settings.spareCategories && settings.spareCategories.length > 0 ? settings.spareCategories : INITIAL_SETTINGS.spareCategories,
      trainers: settings.trainers && settings.trainers.length > 0 ? settings.trainers : INITIAL_SETTINGS.trainers,
      competencyRatings: settings.competencyRatings && settings.competencyRatings.length > 0 ? settings.competencyRatings : INITIAL_SETTINGS.competencyRatings,
      issueSeverities: settings.issueSeverities && settings.issueSeverities.length > 0 ? settings.issueSeverities : INITIAL_SETTINGS.issueSeverities,
      issueTagTypes: settings.issueTagTypes && settings.issueTagTypes.length > 0 ? settings.issueTagTypes : INITIAL_SETTINGS.issueTagTypes,
      issueStatuses: settings.issueStatuses && settings.issueStatuses.length > 0 ? settings.issueStatuses : INITIAL_SETTINGS.issueStatuses,
      safetyStatuses: settings.safetyStatuses && settings.safetyStatuses.length > 0 ? settings.safetyStatuses : INITIAL_SETTINGS.safetyStatuses,
    };
  }

  public static saveSettings(settings: PlantSettings, user: User): void {
    this.setItem(STORAGE_KEYS.SETTINGS, settings);
    this.logAudit(user, 'UPDATE_SETTINGS', 'Settings', 'Updated plant configurations & shift schedules');
  }

  // Dynamic KPI Calculator
  public static getKPIs(): PlantKPIs {
    const machines = this.getMachines();
    const breakdowns = this.getBreakdowns();
    const pms = this.getPmSchedules();
    const parts = this.getSpareParts();

    const totalMachines = machines.length;
    const machinesRunning = machines.filter(m => m.status === 'RUNNING').length;
    const machinesIdle = machines.filter(m => m.status === 'IDLE').length;
    const machinesDown = machines.filter(m => m.status === 'DOWN' || m.status === 'UNDER_MAINTENANCE').length;

    const openBreakdowns = breakdowns.filter(b => b.status !== 'COMPLETED' && b.status !== 'CLOSED').length;
    const criticalBreakdowns = breakdowns.filter(b => b.priority === 'CRITICAL' && b.status !== 'CLOSED').length;

    const pmDueCount = pms.filter(p => p.status === 'DUE').length;
    const pmOverdueCount = pms.filter(p => p.status === 'OVERDUE').length;

    const lowStockPartsCount = parts.filter(p => p.currentStock <= p.minStock).length;

    // MTTR Calculation: Total Downtime Hours of completed / closed breakdowns
    const completedBds = breakdowns.filter(b => (b.status === 'COMPLETED' || b.status === 'CLOSED') && b.durationHours);
    const totalDowntimeHours = completedBds.reduce((sum, b) => sum + (b.durationHours || 0), 0);
    const mttrHours = completedBds.length > 0 ? Number((totalDowntimeHours / completedBds.length).toFixed(1)) : 2.5;

    // MTBF Calculation: Total running HMR across all machines / total breakdowns count
    const totalOperatingHours = machines.reduce((sum, m) => sum + m.runningHmr, 0);
    const totalBdsCount = Math.max(1, breakdowns.length);
    const mtbfHours = Number((totalOperatingHours / totalBdsCount).toFixed(1));

    // Availability % Calculation = (Total Operating Hours / (Total Operating Hours + Total Downtime Hours)) * 100
    const availabilityDenominator = totalOperatingHours + totalDowntimeHours;
    const plantAvailabilityPct = availabilityDenominator > 0 
      ? Number(((totalOperatingHours / availabilityDenominator) * 100).toFixed(1)) 
      : 96.5;

    return {
      totalMachines,
      machinesRunning,
      machinesIdle,
      machinesDown,
      openBreakdowns,
      criticalBreakdowns,
      pmDueCount,
      pmOverdueCount,
      mttrHours,
      mtbfHours,
      plantAvailabilityPct,
      lowStockPartsCount,
      currentShift: 'Shift A (06:00-14:00)'
    };
  }
}
