import { handleSchedule } from '@vercel/schedules';
import {
  getDatabaseUrl,
  getSql,
  recordAuditLog,
  runEncryptedDailyBackup,
  safeLogError,
} from '../lib/server/auth-core.js';

/**
 * Private Vercel Scheduled Function (`schedule/v1beta`, daily at 18:00 UTC / 02:00 AM Manila PHT).
 * Has no public route; invoked exclusively by Vercel Schedules to store an AES-256-GCM encrypted,
 * SHA-256 checksummed daily Postgres snapshot with a rolling 30-day retention window.
 */
export const POST = handleSchedule(async metadata => {
  if (!getDatabaseUrl()) {
    return;
  }
  try {
    const sql = getSql();
    const result = await runEncryptedDailyBackup(sql, {
      executionId: metadata?.executionId || `sched_${Date.now()}`,
    });
    await recordAuditLog(sql, {
      actorUserId: 'system:vercel-schedule',
      action: 'daily-db-backup',
      targetId: result.backupDate,
      ipHash: 'internal',
    });
  } catch (error) {
    safeLogError('[api/daily-backup]', error);
    throw new Error('DAILY_BACKUP_FAILED');
  }
});
