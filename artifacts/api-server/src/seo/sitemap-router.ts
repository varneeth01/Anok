import { Router, type IRouter } from 'express';
import { canonicalUrl, escapeHtml } from './metadata-engine';
const router:IRouter=Router();
const shardCount=64;
const header='<?xml version="1.0" encoding="UTF-8"?>';
router.get('/sitemaps/index.xml',(req,res)=>{
 if(!process.env.SITE_ORIGIN){res.status(503).send('Sitemap unavailable');return;}
 try {const indexes=Array.from({length:shardCount},(_,n)=>`<sitemap><loc>${escapeHtml(canonicalUrl(process.env.SITE_ORIGIN!,`/sitemaps/en-IN-city-${n}.xml`))}</loc></sitemap>`).join('');res.type('application/xml').set('Cache-Control','public, max-age=300, s-maxage=3600').send(`${header}<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${indexes}</sitemapindex>`);}catch(error){req.log.error({err:error},'Sitemap configuration invalid');res.status(503).send('Sitemap unavailable');}
});
router.get('/sitemaps/:file',async(req,res)=>{
 const match=/^en-IN-city-(\d+)\.xml$/.exec(req.params.file);if(!match || Number(match[1])>=shardCount || String(Number(match[1]))!==match[1]){res.status(404).send('Not found');return;}
 if(!process.env.DATABASE_URL || !process.env.SITE_ORIGIN){res.status(503).send('Sitemap unavailable');return;}
 try {
  const {pool}=await import('@workspace/db');
  const result=await pool.query(`SELECT g.id AS game,l.id AS city,lower(l.country_code) AS country,max(t.updated_at) AS modified FROM esports_tournaments t JOIN esports_games g ON g.id=t.game_id JOIN esports_locations l ON l.id=t.geo_id WHERE t.status='published' AND t.verified_at IS NOT NULL AND COALESCE(t.ends_at,t.starts_at)>=now() AND l.kind='city' AND l.editorial_approved AND l.country_code IS NOT NULL AND g.id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND l.id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND l.country_code ~ '^[A-Z]{2}$' AND ((hashtext(g.id || ':' || l.id)::bigint & 2147483647) % 64)=$1 GROUP BY g.id,l.id,l.country_code ORDER BY g.id,l.id LIMIT 25001`,[Number(match[1])]);
  if(result.rowCount && result.rowCount>25000){req.log.error('Sitemap shard exceeds capacity');res.status(503).send('Sitemap shard exceeds capacity');return;}
  const entries=result.rows.map((row:{game:string;city:string;country:string;modified:Date})=>`<url><loc>${escapeHtml(canonicalUrl(process.env.SITE_ORIGIN!,`/en-IN/esports/${row.game}/${row.country}/${row.city}/tournaments`))}</loc><lastmod>${new Date(row.modified).toISOString()}</lastmod></url>`).join('');
  res.type('application/xml').set('Cache-Control','public, max-age=300, s-maxage=3600').send(`${header}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`);
 }catch(error){req.log.error({err:error},'Sitemap failed');res.status(503).send('Sitemap unavailable');}
});
export default router;
