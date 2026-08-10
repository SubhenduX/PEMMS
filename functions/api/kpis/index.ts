// functions/api/kpis/index.ts
import { Env, json } from '../../_helpers';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const db = env.DB;

  // All queries in parallel
  const [
    machinesRes, breakdownsRes, pmSchedulesRes, partsRes
  ] = await Promise.all([
    db.prepare('SELECT id, status, running_hmr FROM machines WHERE deleted_at IS NULL').all(),
    db.prepare('SELECT status, priority, duration_hours FROM breakdowns WHERE deleted_at IS NULL').all(),
    db.prepare('SELECT status FROM pm_schedules').all(),
    db.prepare('SELECT current_stock, min_stock FROM spare_parts WHERE deleted_at IS NULL').all(),
  ]);

  const machines = machinesRes.results as any[];
  const breakdowns = breakdownsRes.results as any[];
  const pmSchedules = pmSchedulesRes.results as any[];
  const parts = partsRes.results as any[];

  const totalMachines = machines.length;
  const machinesRunning = machines.filter(m => m.status === 'RUNNING').length;
  const machinesIdle = machines.filter(m => m.status === 'IDLE').length;
  const machinesDown = machines.filter(m => m.status === 'DOWN' || m.status === 'UNDER_MAINTENANCE').length;

  const openBreakdowns = breakdowns.filter(b => b.status !== 'COMPLETED' && b.status !== 'CLOSED').length;
  const criticalBreakdowns = breakdowns.filter(b => b.priority === 'CRITICAL' && b.status !== 'CLOSED').length;

  const pmDueCount = pmSchedules.filter(p => p.status === 'DUE').length;
  const pmOverdueCount = pmSchedules.filter(p => p.status === 'OVERDUE').length;

  const lowStockPartsCount = parts.filter(p => p.current_stock <= p.min_stock).length;

  // MTTR
  const completedBds = breakdowns.filter(b => (b.status === 'COMPLETED' || b.status === 'CLOSED') && b.duration_hours);
  const totalDowntime = completedBds.reduce((s, b) => s + (b.duration_hours || 0), 0);
  const mttrHours = completedBds.length > 0 ? Number((totalDowntime / completedBds.length).toFixed(1)) : 2.5;

  // MTBF
  const totalOperatingHours = machines.reduce((s, m) => s + (m.running_hmr || 0), 0);
  const totalBds = Math.max(1, breakdowns.length);
  const mtbfHours = Number((totalOperatingHours / totalBds).toFixed(1));

  // Availability
  const denom = totalOperatingHours + totalDowntime;
  const plantAvailabilityPct = denom > 0 ? Number(((totalOperatingHours / denom) * 100).toFixed(1)) : 96.5;

  // Determine current shift
  const hour = new Date().getUTCHours() + 5; // IST offset approximation
  let currentShift = 'Shift A (06:00-14:00)';
  const h = hour % 24;
  if (h >= 6 && h < 14) currentShift = 'Shift A (06:00-14:00)';
  else if (h >= 14 && h < 22) currentShift = 'Shift B (14:00-22:00)';
  else currentShift = 'Shift C (22:00-06:00)';

  return json({
    totalMachines, machinesRunning, machinesIdle, machinesDown,
    openBreakdowns, criticalBreakdowns, pmDueCount, pmOverdueCount,
    mttrHours, mtbfHours, plantAvailabilityPct, lowStockPartsCount, currentShift
  });
};

