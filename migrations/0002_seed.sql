-- ============================================================
-- PEMMS D1 Seed Data — Migration 0002
-- ============================================================

-- Users (passwords stored as plaintext here for seeding, 
-- the Worker will use them directly for demo purposes)
INSERT OR IGNORE INTO users (id, name, email, role, department, shift, password_hash) VALUES
  ('usr-01', 'Subhendu Pradhan', 'subhendu@plant.engg.co.in', 'ADMIN', 'Plant Engineering', 'Shift A', 'admin'),
  ('usr-02', 'Rajesh Kumar', 'rajesh.maint@plant.engg.co.in', 'MAINTENANCE_MANAGER', 'Maintenance', 'Shift A', 'manager'),
  ('usr-03', 'Amit Sharma', 'amit.engg@plant.engg.co.in', 'PLANT_ENGINEER', 'Machining', 'Shift A', 'engineer'),
  ('usr-04', 'Suresh Patil', 'suresh.tech@plant.engg.co.in', 'TECHNICIAN', 'Mechanical', 'Shift B', 'tech'),
  ('usr-05', 'Vikram Singh', 'vikram.op@plant.engg.co.in', 'OPERATOR', 'Press Shop', 'Shift A', 'operator');

-- Plant Settings
INSERT OR IGNORE INTO plant_settings (id, plant_name, plant_code, address, currency,
  departments_json, shifts_json, failure_modes_json, areas_json, criticalities_json,
  machine_statuses_json, breakdown_statuses_json, spare_categories_json,
  trainers_json, competency_ratings_json, issue_severities_json, issue_tag_types_json,
  issue_statuses_json, safety_statuses_json) VALUES (
  'default',
  'Plant Engineering Facility',
  'PLT-ENGG-01',
  'Industrial Area, Sector 5, Maharashtra, India',
  'INR',
  '["Machining","Press Shop","Assembly","Utilities","Maintenance","Quality","Stores"]',
  '[{"name":"Shift A","startTime":"06:00","endTime":"14:00"},{"name":"Shift B","startTime":"14:00","endTime":"22:00"},{"name":"Shift C","startTime":"22:00","endTime":"06:00"},{"name":"General","startTime":"09:00","endTime":"18:00"}]',
  '["Bearing Failure","Hydraulic Leak","Electrical Fault","PLC / Controller Error","Spindle Issue","Belt / Chain Break","Coolant System Failure","Pneumatic Failure","Overheating","Mechanical Jam","Lubrication Failure","Sensor / Limit Switch","Motor Failure","Gear Box Issue","Tool / Chuck Failure","Other"]',
  '["Bay 1 - High Precision","Bay 2 - Standard Machining","Bay 3 - Heavy Stamping","Line 1 - Sub Assembly","Line 2 - Packaging","Utility Block A","Utility Block B","Quality Lab","Stores & Dispatch"]',
  '["HIGH","MEDIUM","LOW"]',
  '["RUNNING","IDLE","DOWN","UNDER_MAINTENANCE"]',
  '["REPORTED","ASSIGNED","IN_PROGRESS","WAITING_PARTS","TESTING","COMPLETED","CLOSED"]',
  '["Bearings","Seals & O-Rings","Belts & Chains","Filters","Electrical Components","Hydraulic Components","Pneumatic Components","Cutting Tools","Lubricants & Oils","Fasteners","Sensors & Switches","Miscellaneous"]',
  '["Subhendu Pradhan","Rajesh Kumar","External Trainer","OEM Representative","Safety Officer"]',
  '["Competent","Partially Competent","Not Yet Competent","Expert"]',
  '["LOW","MEDIUM","HIGH","CRITICAL"]',
  '["Red Tag","Yellow Tag"]',
  '["OPEN","IN_PROGRESS","RESOLVED","CLOSED"]',
  '["OPEN","UNDER_REVIEW","ACTION_TAKEN","CLOSED"]'
);

-- Machines
INSERT OR IGNORE INTO machines (id, code, name, department, area, make, model, serial_number, installation_date, criticality, status, running_hmr, last_hmr_update, photo_url, specs_json, created_at, updated_at) VALUES
  ('mch-101','MCH-CNC-001','5-Axis CNC Milling Center','Machining','Bay 1 - High Precision','Mazak','Variaxis i-700','MZK-88219-2022','2022-03-15','HIGH','RUNNING',4280.5, date('now'),
   'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
   '{"SpindleSpeed":"18,000 RPM","Power":"30 kW","Controller":"Mazatrol SmoothX","CoolantPressure":"70 Bar"}',
   '2022-03-15T08:00:00Z', datetime('now')),
  ('mch-102','MCH-PRS-002','500-Ton Hydraulic Stamping Press','Press Shop','Bay 3 - Heavy Stamping','Komatsu','E2W500','KMT-44012-2020','2020-08-20','HIGH','DOWN',8940.0, date('now'),
   'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80',
   '{"Capacity":"500 Tons","StrokeLength":"400 mm","SPM":"15-30","MotorPower":"55 kW"}',
   '2020-08-20T08:00:00Z', datetime('now')),
  ('mch-103','MCH-CVR-003','Automated Pallet Conveyor System','Assembly','Line 2 Packaging','Bosch Rexroth','FTS-600','BRT-20100-2021','2021-05-10','MEDIUM','RUNNING',3120.0, date('now'),
   'https://images.unsplash.com/photo-1563770660941-10c22c3fd06d?auto=format&fit=crop&w=800&q=80',
   '{"Speed":"0.5-2 m/s","LoadCapacity":"600 kg","Drive":"Servo Motor 7.5 kW"}',
   '2021-05-10T08:00:00Z', datetime('now')),
  ('mch-104','MCH-WLD-004','Robotic MIG Welding Cell','Assembly','Line 1 - Sub Assembly','FANUC','ARC Mate 100iD','FNC-55301-2023','2023-01-20','HIGH','RUNNING',1840.0, date('now'),
   'https://images.unsplash.com/photo-1565043589221-1a6fd9ae45c7?auto=format&fit=crop&w=800&q=80',
   '{"Reach":"1635 mm","Payload":"12 kg","WireFeedSpeed":"1-20 m/min","Controller":"R-30iB Plus"}',
   '2023-01-20T08:00:00Z', datetime('now')),
  ('mch-105','UTL-ACM-005','Air Compressor - 200 CFM','Utilities','Utility Block A','Atlas Copco','GA 110 VSD+','ATC-31820-2019','2019-11-05','HIGH','RUNNING',12540.0, date('now'),
   'https://images.unsplash.com/photo-1596451190630-186aff535bf2?auto=format&fit=crop&w=800&q=80',
   '{"FlowRate":"200 CFM","Pressure":"8 Bar","MotorPower":"110 kW","Type":"Variable Speed Drive"}',
   '2019-11-05T08:00:00Z', datetime('now')),
  ('mch-106','MCH-LTH-006','CNC Lathe - Heavy Duty','Machining','Bay 2 - Standard Machining','Haas','ST-40','HAS-66712-2021','2021-09-12','MEDIUM','IDLE',5620.0, date('now'),
   'https://images.unsplash.com/photo-1565443935559-6c7ae0c69ade?auto=format&fit=crop&w=800&q=80',
   '{"MaxSwing":"540 mm","BetweenCentres":"1524 mm","SpindleSpeed":"4000 RPM","Controller":"Haas Control"}',
   '2021-09-12T08:00:00Z', datetime('now'));

-- Machine Documents
INSERT OR IGNORE INTO machine_documents (id, machine_id, title, url, type, uploaded_at) VALUES
  ('doc-1','mch-101','Operating Manual & Wiring Diagram','#','MANUAL','2022-03-16'),
  ('doc-2','mch-101','Spindle Calibration Certificate','#','CERTIFICATE','2025-01-10'),
  ('doc-3','mch-102','Hydraulic Circuit Schematic','#','DRAWING','2020-08-21'),
  ('doc-4','mch-105','Air Compressor Service Manual','#','MANUAL','2019-11-06'),
  ('doc-5','mch-106','CNC Lathe Programming Guide','#','SOP','2021-09-15');

-- Breakdowns (a few seed examples)
INSERT OR IGNORE INTO breakdowns (id, code, machine_id, machine_code, machine_name, area, reported_by, assigned_to, status, priority, failure_mode, failure_description, root_cause, action_taken, downtime_start, downtime_end, duration_hours, created_at, updated_at) VALUES
  ('bd-001','BD-2026-001','mch-102','MCH-PRS-002','500-Ton Hydraulic Stamping Press','Bay 3 - Heavy Stamping','Vikram Singh','Suresh Patil','IN_PROGRESS','CRITICAL','Hydraulic Leak','Severe hydraulic fluid leak from main cylinder seal. Press halted due to safety concern. Oil pooling on floor.','Seal degradation due to high cycle operation beyond replacement interval.','Isolated press, applied LOTO. Ordered replacement seal kit from Atlas Hydraulics.', datetime('now', '-8 hours'), NULL, NULL, datetime('now', '-8 hours'), datetime('now')),
  ('bd-002','BD-2026-002','mch-101','MCH-CNC-001','5-Axis CNC Milling Center','Bay 1 - High Precision','Amit Sharma','Suresh Patil, Rajesh Kumar','CLOSED','HIGH','Spindle Issue','Spindle vibration alarm triggered at 12,000 RPM. Chatter marks on workpiece.','Worn spindle bearing (SKF 7010 CD/P4A). Overdue for replacement per 4000 HMR schedule.','Replaced spindle bearing. Rebalanced spindle. Test cut passed.', datetime('now', '-72 hours'), datetime('now', '-66 hours'), 6.0, datetime('now', '-72 hours'), datetime('now', '-66 hours'));

-- PM Schedules
INSERT OR IGNORE INTO pm_schedules (id, code, machine_id, machine_code, machine_name, title, frequency, interval_value, interval_unit, next_due_at, next_due_hmr, assigned_engineer, checklist_json, estimated_duration_hours, status, created_at, updated_at) VALUES
  ('pm-sch-101','PM-SCH-101','mch-101','MCH-CNC-001','5-Axis CNC Milling Center','Monthly PM - CNC Milling Center','MONTHLY',30,'DAYS', date('now', '+3 days'), 4300, 'Amit Sharma',
   '[{"id":"ci-1","task":"Check spindle oil level and top up","type":"CHECK","expectedStandard":"Full level"},{"id":"ci-2","task":"Clean spindle taper and check runout","type":"MEASURE","expectedStandard":"< 0.005 mm"},{"id":"ci-3","task":"Lubricate all guideways (Vactra No.2)","type":"LUBRICATE"},{"id":"ci-4","task":"Check coolant concentration (8-10%)","type":"MEASURE"},{"id":"ci-5","task":"Verify all axis home positions","type":"CHECK"},{"id":"ci-6","task":"Inspect chip conveyor operation","type":"CHECK"},{"id":"ci-7","task":"Check hydraulic pressure (65-70 Bar)","type":"MEASURE"}]',
   4, 'DUE', datetime('now'), datetime('now')),
  ('pm-sch-102','PM-SCH-102','mch-102','MCH-PRS-002','500-Ton Hydraulic Stamping Press','Weekly PM - Hydraulic Stamping Press','WEEKLY',7,'DAYS', date('now', '-2 days'), 8950, 'Suresh Patil',
   '[{"id":"ci-8","task":"Check hydraulic oil level","type":"CHECK","expectedStandard":"Full level in sight glass"},{"id":"ci-9","task":"Inspect all hydraulic hoses for leaks","type":"CHECK"},{"id":"ci-10","task":"Check and record press pressure gauge","type":"MEASURE","expectedStandard":"480-510 Bar"},{"id":"ci-11","task":"Lubricate slide guides","type":"LUBRICATE"},{"id":"ci-12","task":"Test all safety guards and interlocks","type":"CHECK"}]',
   2, 'OVERDUE', datetime('now'), datetime('now')),
  ('pm-sch-103','PM-SCH-103','mch-105','UTL-ACM-005','Air Compressor - 200 CFM','Quarterly PM - Air Compressor','QUARTERLY',90,'DAYS', date('now', '+45 days'), 12700, 'Rajesh Kumar',
   '[{"id":"ci-13","task":"Replace air/oil separator element","type":"REPLACE"},{"id":"ci-14","task":"Change compressor oil (Atlas Copco Roto-Inject Fluid)","type":"REPLACE"},{"id":"ci-15","task":"Clean air intake filter","type":"CHECK"},{"id":"ci-16","task":"Check all belts and tensioners","type":"CHECK"},{"id":"ci-17","task":"Test safety valve operation","type":"CHECK"},{"id":"ci-18","task":"Check condensate drain operation","type":"CHECK"}]',
   6, 'SCHEDULED', datetime('now'), datetime('now'));

-- Spare Parts
INSERT OR IGNORE INTO spare_parts (id, part_number, name, category, location, min_stock, current_stock, unit_cost, unit_of_measure, compatible_machines_json, supplier) VALUES
  ('sp-001','BRG-SKF-7010','SKF 7010 CD/P4A Spindle Bearing','Bearings','Rack A-01',2,3,8500,'PCS','["MCH-CNC-001"]','SKF India Ltd'),
  ('sp-002','SEAL-HTD-P200','Hydraulic Cylinder Seal Kit 200mm','Seals & O-Rings','Rack B-03',3,1,4200,'SET','["MCH-PRS-002"]','Parker Hannifin India'),
  ('sp-003','FILT-HYD-HF10','Hydraulic Return Filter HF-10','Filters','Rack B-05',4,8,650,'PCS','["MCH-PRS-002","UTL-ACM-005"]','Pall India'),
  ('sp-004','OIL-VAC-20L','Vactra No.2 Way Oil - 20L Can','Lubricants & Oils','Store Room',5,12,1800,'LTR','["MCH-CNC-001","MCH-LTH-006"]','Castrol India'),
  ('sp-005','BLT-VBX-B82','V-Belt Section B82','Belts & Chains','Rack C-02',4,2,320,'PCS','["UTL-ACM-005"]','Gates India'),
  ('sp-006','FUSE-32A-400V','Control Fuse 32A / 400V','Electrical Components','Elec Store-A',10,25,85,'PCS','["MCH-CNC-001","MCH-WLD-004","MCH-LTH-006"]','L&T Electrical'),
  ('sp-007','COOL-EMU-200L','Cutting Fluid Emulsion - 200L Drum','Lubricants & Oils','Coolant Bay',1,1,9800,'LTR','["MCH-CNC-001","MCH-LTH-006"]','Blaser Swisslube India');

-- Machine Issues (Red/Yellow Tags)
INSERT OR IGNORE INTO machine_issues (id, code, machine_id, machine_code, machine_name, reporter_name, severity, tag_type, description, status, tag_color, reported_by, reported_at, updated_at) VALUES
  ('mi-001','TAG-2026-001','mch-106','MCH-LTH-006','CNC Lathe - Heavy Duty','Vikram Singh','MEDIUM','Yellow Tag','Coolant nozzle position bracket cracked. Coolant not reaching cutting zone properly. Workpiece surface finish affected.','OPEN','YELLOW','Vikram Singh', datetime('now', '-1 day'), datetime('now', '-1 day')),
  ('mi-002','TAG-2026-002','mch-103','MCH-CVR-003','Automated Pallet Conveyor System','Amit Sharma','LOW','Yellow Tag','Belt tracking slightly off on return section. Minor deviation, not causing jams yet. Needs adjustment during next PM.','OPEN','YELLOW','Amit Sharma', datetime('now', '-2 days'), datetime('now', '-2 days'));

-- Safety Issues
INSERT OR IGNORE INTO safety_issues (id, code, location, department, type, description, reported_by, status, loto_required, immediate_action_taken, reported_at, updated_at) VALUES
  ('si-001','SAFE-2026-001','Bay 3 - Heavy Stamping','Press Shop','Unsafe Condition','Hydraulic oil spill from BD-2026-001. Oil on floor creates slip hazard (approx 2 sq meter area).','Vikram Singh','UNDER_REVIEW',1,'Area cordoned off with warning tape. Oil absorbent deployed. LOTO applied on press.', datetime('now', '-8 hours'), datetime('now', '-6 hours')),
  ('si-002','SAFE-2026-002','Bay 1 - High Precision','Machining','Near Miss','Operator nearly slipped on coolant drip near CNC-001. No injury. Coolant drain blocked.','Amit Sharma','ACTION_TAKEN',0,'Drain cleared. Warning sign placed. Housekeeping notified.', datetime('now', '-3 days'), datetime('now', '-3 days'));

-- Training Records
INSERT OR IGNORE INTO training_records (id, title, trainer, trainee_names, training_date, competency_rating, session_details, category, target_role, status) VALUES
  ('tr-001','LOTO Procedure & Safety Standards','Subhendu Pradhan','Suresh Patil, Vikram Singh, Amit Sharma','2026-07-01','Competent','Covered full lockout/tagout procedures per IS:5216 standards. Practical demonstration on CNC and Press machines. Written assessment completed.','Safety','ALL','COMPLETED'),
  ('tr-002','Hydraulic System Fundamentals','Rajesh Kumar','Suresh Patil','2026-06-15','Competent','Training on hydraulic principles, circuit reading, seal replacement and pressure testing. Covered Parker and Bosch Rexroth systems.','Technical','TECHNICIAN','COMPLETED'),
  ('tr-003','CNC Machine Operation - Advanced','External Trainer','Amit Sharma','2026-07-10','Expert','Advanced Mazatrol programming, 5-axis setup procedures, tool offset calibration. Certification from Mazak India.','Technical','PLANT_ENGINEER','COMPLETED');

-- Audit Logs
INSERT OR IGNORE INTO audit_logs (id, timestamp, user_id, user_name, role, action, module, details) VALUES
  ('al-001', datetime('now', '-8 hours'), 'usr-05', 'Vikram Singh', 'OPERATOR', 'CREATE_BREAKDOWN', 'Breakdowns', 'Raised BD-2026-001: Hydraulic Leak on MCH-PRS-002'),
  ('al-002', datetime('now', '-8 hours'), 'usr-05', 'Vikram Singh', 'OPERATOR', 'CREATE_SAFETY_ISSUE', 'Safety', 'Raised SAFE-2026-001: Oil spill in Bay 3'),
  ('al-003', datetime('now', '-72 hours'), 'usr-03', 'Amit Sharma', 'PLANT_ENGINEER', 'CREATE_BREAKDOWN', 'Breakdowns', 'Raised BD-2026-002: Spindle vibration on MCH-CNC-001'),
  ('al-004', datetime('now', '-66 hours'), 'usr-02', 'Rajesh Kumar', 'MAINTENANCE_MANAGER', 'UPDATE_BREAKDOWN', 'Breakdowns', 'Closed BD-2026-002: Spindle bearing replaced');
