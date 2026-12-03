import {randomUUID} from 'node:crypto';
import type {pool} from '@workspace/db';
type Pool = typeof pool;
import {canonicalUrl} from '../seo/metadata-engine';

/** The public key file must already be hosted at /<key>.txt on SITE_ORIGIN. */
export async function deliverIndexNow(pool:Pool,siteOrigin:string,key:string,fetcher:typeof fetch=fetch):Promise<boolean>{
 if(!/^[a-zA-Z0-9-]{8,128}$/.test(key))throw new Error('Invalid IndexNow key');
 const host=new URL(canonicalUrl(siteOrigin,'/')).host;
 const token=randomUUID();
 const claim=await pool.query(`WITH next AS (SELECT id FROM esports_index_queue WHERE delivered_at IS NULL AND available_at<=now() AND (claimed_until IS NULL OR claimed_until<now()) ORDER BY id FOR UPDATE SKIP LOCKED LIMIT 1) UPDATE esports_index_queue q SET claimed_until=now()+interval '2 minutes',claim_token=$1,attempts=q.attempts+1 FROM next WHERE q.id=next.id RETURNING q.id,q.entity_id,q.attempts`,[token]);
 if(!claim.rows.length)return false;
 const {id,entity_id:entityId,attempts}=claim.rows[0] as {id:string;entity_id:string;attempts:number};
 try {
  const entity=await pool.query(`SELECT slug FROM esports_tournaments WHERE id=$1 AND verified_at IS NOT NULL AND status IN ('published','completed','cancelled')`,[entityId]);
  const slug=entity.rows[0]?.slug as string|undefined;
  if(!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw new Error('Published tournament is unavailable');
  const url=canonicalUrl(siteOrigin,`/en-IN/tournaments/${slug}`);
  const response=await fetcher('https://api.indexnow.org/indexnow',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({host,key,keyLocation:canonicalUrl(siteOrigin,`/${key}.txt`),urlList:[url]}),signal:AbortSignal.timeout(10000)});
  if(!response.ok && response.status!==202)throw new Error(`IndexNow returned ${response.status}`);
  await pool.query(`UPDATE esports_index_queue SET delivered_at=now(),claimed_until=NULL,last_error=NULL WHERE id=$1 AND claim_token=$2`,[id,token]);
 } catch(error) {
  const message=error instanceof Error?error.message:'Delivery failed';
  await pool.query(`UPDATE esports_index_queue SET claimed_until=NULL,available_at=now()+($3::int * interval '1 second'),last_error=$4 WHERE id=$1 AND claim_token=$2`,[id,token,Math.min(86400,60*2**Math.min(attempts,10)),message.slice(0,500)]);
 }
 return true;
}
