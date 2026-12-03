import {pool} from '@workspace/db';
import {publishTournament} from './publish-tournament';
import {deliverIndexNow} from './indexnow';

async function main():Promise<void>{
 const action=process.argv[2];
 if(action==='publish'){
  const id=Number(process.argv[3]);const actor=process.env.PUBLICATION_ACTOR || '';
  await publishTournament(pool,id,actor);console.log('Tournament published and queued.');
 }else if(action==='indexnow'){
  const origin=process.env.SITE_ORIGIN;const key=process.env.INDEXNOW_KEY;
  if(!origin||!key)throw new Error('SITE_ORIGIN and INDEXNOW_KEY are required');
  const processed=await deliverIndexNow(pool,origin,key);console.log(processed?'Queue item processed.':'Queue is empty.');
 }else throw new Error('Usage: node dist/cli.mjs publish <id> | indexnow');
}
main().catch(error=>{console.error(error instanceof Error?error.message:'Operation failed');process.exitCode=1}).finally(()=>pool.end());
