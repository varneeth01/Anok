import {Router,type IRouter} from 'express';
import {canonicalUrl,escapeHtml,safeJsonLd} from './metadata-engine';
const router:IRouter=Router();
router.get('/:locale/:kind/:slug',async(req,res)=>{
 const {locale,kind,slug}=req.params;
 if(locale!=='en-IN' || !['venues','teams','players'].includes(kind) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)){res.status(404).send('Not found');return;}
 if(!process.env.DATABASE_URL||!process.env.SITE_ORIGIN){res.status(503).set('Cache-Control','no-store').send('Page temporarily unavailable');return;}
 try{
  const {pool}=await import('@workspace/db');
  const query=kind==='venues'?`SELECT name,address FROM esports_venues WHERE slug=$1 AND verified_at IS NOT NULL`:kind==='teams'?`SELECT name,NULL::text AS address FROM esports_teams WHERE slug=$1 AND verified_at IS NOT NULL`:`SELECT display_name AS name,NULL::text AS address FROM esports_players WHERE slug=$1 AND public_profile=true`;
  const result=await pool.query(query,[slug]);if(!result.rows.length){res.status(404).send('Not found');return;}
  const row=result.rows[0] as {name:string;address:string|null};const url=canonicalUrl(process.env.SITE_ORIGIN,`/${locale}/${kind}/${slug}`);
  const type=kind==='teams'?'SportsTeam':kind==='players'?'Person':'LocalBusiness';
  const schema={'@context':'https://schema.org','@type':type,'@id':`${url}#entity`,name:row.name,url,...(row.address?{address:{'@type':'PostalAddress',streetAddress:row.address}}:{})};
  res.type('html').set('Cache-Control','public, max-age=0, s-maxage=300').send(`<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>${escapeHtml(row.name)} | ANOK Esports</title><link rel="canonical" href="${escapeHtml(url)}"><link rel="stylesheet" href="/guides/guides.css"><script type="application/ld+json">${safeJsonLd(schema)}</script></head><body><header><a href="/">ANOK Esports</a></header><main><article><h1>${escapeHtml(row.name)}</h1>${row.address?`<p>${escapeHtml(row.address)}</p>`:''}<p><a href="/">Explore ANOK Esports</a></p></article></main></body></html>`);
 }catch(error){req.log.error({err:error},'Entity page failed');res.status(503).set('Cache-Control','no-store').send('Page temporarily unavailable');}
});
export default router;
