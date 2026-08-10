// functions/api/settings/index.ts
import { Env, json, parseBody, now, logAudit } from '../../_helpers';

function tryParse(s: string | null, fallback: any) {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const settings = await env.DB.prepare('SELECT * FROM plant_settings WHERE id = ?').bind('default').first<any>();
  if (!settings) return json(getDefaults());

  return json({
    plantName: settings.plant_name,
    plantCode: settings.plant_code,
    address: settings.address,
    currency: settings.currency,
    departments: tryParse(settings.departments_json, []),
    shifts: tryParse(settings.shifts_json, []),
    failureModes: tryParse(settings.failure_modes_json, []),
    areas: tryParse(settings.areas_json, []),
    criticalities: tryParse(settings.criticalities_json, []),
    machineStatuses: tryParse(settings.machine_statuses_json, []),
    breakdownStatuses: tryParse(settings.breakdown_statuses_json, []),
    spareCategories: tryParse(settings.spare_categories_json, []),
    trainers: tryParse(settings.trainers_json, []),
    competencyRatings: tryParse(settings.competency_ratings_json, []),
    issueSeverities: tryParse(settings.issue_severities_json, []),
    issueTagTypes: tryParse(settings.issue_tag_types_json, []),
    issueStatuses: tryParse(settings.issue_statuses_json, []),
    safetyStatuses: tryParse(settings.safety_statuses_json, []),
  });
};

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  const body = await parseBody<any>(request);

  await env.DB.prepare(
    `UPDATE plant_settings SET plant_name=?, plant_code=?, address=?, currency=?,
     departments_json=?, shifts_json=?, failure_modes_json=?, areas_json=?,
     criticalities_json=?, machine_statuses_json=?, breakdown_statuses_json=?,
     spare_categories_json=?, trainers_json=?, competency_ratings_json=?,
     issue_severities_json=?, issue_tag_types_json=?, issue_statuses_json=?, safety_statuses_json=?,
     updated_at=? WHERE id=?`
  ).bind(
    body.plantName || 'PEMMS Plant', body.plantCode || 'PLT-001', body.address || '', body.currency || 'INR',
    JSON.stringify(body.departments || []), JSON.stringify(body.shifts || []),
    JSON.stringify(body.failureModes || []), JSON.stringify(body.areas || []),
    JSON.stringify(body.criticalities || []), JSON.stringify(body.machineStatuses || []),
    JSON.stringify(body.breakdownStatuses || []), JSON.stringify(body.spareCategories || []),
    JSON.stringify(body.trainers || []), JSON.stringify(body.competencyRatings || []),
    JSON.stringify(body.issueSeverities || []), JSON.stringify(body.issueTagTypes || []),
    JSON.stringify(body.issueStatuses || []), JSON.stringify(body.safetyStatuses || []),
    now(), 'default'
  ).run();

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'ADMIN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'UPDATE_SETTINGS', 'Settings', 'Updated plant configurations & shift schedules');

  return json({ success: true });
};

function getDefaults() {
  return {
    plantName: 'PEMMS Plant', plantCode: 'PLT-001', address: '', currency: 'INR',
    departments: [], shifts: [], failureModes: [], areas: [], criticalities: [],
    machineStatuses: [], breakdownStatuses: [], spareCategories: [],
    trainers: [], competencyRatings: [], issueSeverities: [], issueTagTypes: [],
    issueStatuses: [], safetyStatuses: [],
  };
}

