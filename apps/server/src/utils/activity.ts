import { ActivityLog, type ActivityAction, type ActivityEntity } from '../models/ActivityLog.js';
import { logger } from '../config/logger.js';

export async function logActivity(
  action: ActivityAction,
  entity: ActivityEntity,
  label: string,
  actorId?: string,
): Promise<void> {
  try {
    await ActivityLog.create({
      action,
      entity,
      label: label.slice(0, 200),
      actorId: actorId ?? null,
    });
  } catch (err) {
    logger.warn({ err }, 'Failed to record activity log');
  }
}
