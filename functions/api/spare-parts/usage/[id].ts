// functions/api/spare-parts/usage/[id].ts
import { Env, json, err, now, logAudit } from '../../../_helpers';

export const onRequestDelete: PagesFunction<Env> = async ({ params, request, env }) => {
  const log = await env.DB.prepare('SELECT * FROM spare_parts_used WHERE id = ?').bind(params.id).first<any>();
  if (!log) return err('Spare part usage record not found', 404);

  await env.DB.prepare('DELETE FROM spare_parts_used WHERE id = ?').bind(params.id).run();

  // Restore stock if part_id and quantity exist
  if (log.part_id && log.quantity) {
    await env.DB.prepare('UPDATE spare_parts SET current_stock = current_stock + ?, updated_at=? WHERE id=?')
      .bind(log.quantity, now(), log.part_id).run();
  }

  const actorId = request.headers.get('X-User-Id') || 'system';
  const actorName = request.headers.get('X-User-Name') || 'System';
  const actorRole = request.headers.get('X-User-Role') || 'TECHNICIAN';
  await logAudit(env.DB, actorId, actorName, actorRole, 'DELETE_SPARE_PART_USAGE', 'Spare Parts', `Deleted usage log for ${log.part_number || params.id}`);

  return json({ success: true });
};
