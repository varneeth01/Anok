import { randomUUID } from 'node:crypto';
import type {pool} from '@workspace/db';
type Pool = typeof pool;

/** Only call from a trusted operator process with a dedicated database role. */
export async function publishTournament(pool: Pool, id:number, actor:string):Promise<void> {
 if (!Number.isSafeInteger(id) || id<1 || !actor.trim() || actor.length>200) throw new Error('Invalid publication request');
 const client=await pool.connect();
 try {
  await client.query('BEGIN');
  const updated=await client.query(`UPDATE esports_tournaments SET status='published',verified_at=now(),updated_at=now() WHERE id=$1 AND name<>'' AND source_url ~ '^https://' AND starts_at IS NOT NULL AND organizer IS NOT NULL AND length(trim(organizer))>0 AND (format='online' OR venue_id IS NOT NULL) RETURNING id`,[id]);
  if(updated.rowCount!==1)throw new Error('Tournament not found or missing verified publication fields');
  await client.query(`INSERT INTO esports_publication_audit(entity_type,entity_id,action,actor) VALUES('tournament',$1,'publish',$2)`,[id,actor.trim()]);
  await client.query(`INSERT INTO esports_index_queue(entity_type,entity_id,claim_token) VALUES('tournament',$1,$2)`,[id,randomUUID()]);
  await client.query('COMMIT');
 } catch(error) {await client.query('ROLLBACK');throw error;} finally {client.release();}
}
