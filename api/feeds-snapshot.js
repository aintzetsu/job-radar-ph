import { getDatabaseUrl, getSql, jsonResponse } from '../lib/server/auth-core.js';

/**
 * #98 & #105 Fast Edge-Cached Snapshot & System Broadcast Endpoint.
 * Returns any active Architect Admin System Broadcast Banner plus fast-boot metadata.
 */
export async function GET() {
  let broadcast = '';
  let broadcastUpdatedAt = null;
  if (getDatabaseUrl()) {
    try {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS jr_system_meta (
          meta_key TEXT PRIMARY KEY,
          meta_value TEXT NOT NULL DEFAULT '',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      const rows = await sql`
        SELECT meta_value, updated_at
        FROM jr_system_meta
        WHERE meta_key = 'system_broadcast'
        LIMIT 1
      `;
      if (rows.length && rows[0].meta_value) {
        broadcast = String(rows[0].meta_value).slice(0, 280);
        broadcastUpdatedAt = rows[0].updated_at ? new Date(rows[0].updated_at).toISOString() : null;
      }
    } catch {
      // Non-fatal if DB unavailable
    }
  }

  return jsonResponse(
    {
      ok: true,
      broadcast,
      broadcastUpdatedAt,
      cachedAt: new Date().toISOString(),
    },
    200,
    {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    }
  );
}
