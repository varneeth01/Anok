import { Router, type IRouter } from 'express';
import { isIntent, isLocale } from './global-taxonomy';
import { isIndexable } from './quality-gate';
import { canonicalUrl, escapeHtml } from './metadata-engine';
import { breadcrumbSchema } from './schema-factory';
import { safeJsonLd } from './metadata-engine';

const router:IRouter=Router();
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
router.get('/:locale/esports/:game/:country/:city/:intent',async(req,res)=>{
 const {locale,game,country,city,intent}=req.params;
 if(!isLocale(locale) || locale!=='en-IN' || !isIntent(intent) || !slug.test(game) || !/^[a-z]{2}$/.test(country) || !slug.test(city)) {res.status(404).send('Not found');return;}
 if(!process.env.DATABASE_URL || !process.env.SITE_ORIGIN){res.status(503).set('Cache-Control','no-store').send('Discovery is temporarily unavailable');return;}
 try {
  const {pool}=await import('@workspace/db');
  const result=await pool.query(`SELECT g.name AS game, l.id AS city_id, l.name AS city, l.editorial_approved,
   (SELECT count(*)::int FROM esports_tournaments t WHERE t.geo_id=l.id AND t.game_id=g.id AND t.status='published' AND t.verified_at IS NOT NULL AND COALESCE(t.ends_at,t.starts_at)>=now()) AS tournaments,
   (SELECT count(*)::int FROM esports_venues v WHERE v.location_id=l.id AND v.verified_at IS NOT NULL) AS venues,
   (SELECT count(DISTINCT team.id)::int FROM esports_teams team JOIN esports_rosters r ON r.team_id=team.id WHERE team.location_id=l.id AND team.verified_at IS NOT NULL AND r.game_id=g.id AND (r.ends_at IS NULL OR r.ends_at>=now())) AS teams,
   (SELECT count(*)::int FROM esports_matches m JOIN esports_tournaments t ON t.id=m.tournament_id WHERE t.geo_id=l.id AND t.game_id=g.id AND t.status='published' AND t.verified_at IS NOT NULL AND m.starts_at>=now()) AS matches
   FROM esports_games g JOIN esports_locations l ON l.kind='city' AND l.country_code=upper($2) WHERE g.id=$1 AND l.id=$3 LIMIT 1`,[game,country,city]);
  if(!result.rows.length){res.status(404).send('Not found');return;}
  const row=result.rows[0] as {game:string;city:string;city_id:string;editorial_approved:boolean;tournaments:number;venues:number;teams:number;matches:number};
  const list=await pool.query(`SELECT name, starts_at, source_url FROM esports_tournaments WHERE geo_id=$1 AND game_id=$2 AND status='published' AND verified_at IS NOT NULL AND COALESCE(ends_at,starts_at)>=now() ORDER BY starts_at ASC LIMIT 20`,[row.city_id,game]);
  const indexable=intent==='tournaments' && isIndexable({activeTournaments:row.tournaments,verifiedVenues:row.venues,localTeams:row.teams,upcomingMatches:row.matches},row.editorial_approved) && row.tournaments>0;
  const path=`/${locale}/esports/${game}/${country}/${city}/${intent}`; const canonical=canonicalUrl(process.env.SITE_ORIGIN,path);
  const title=`${row.game} ${intent.replaceAll('-',' ')} in ${row.city} | ANOK Esports`;
  const description=`Explore ${row.game} ${intent.replaceAll('-',' ')} and verified esports activity in ${row.city}.`;
  const events=intent==='tournaments' ? list.rows.map((event:{name:string;starts_at:Date;source_url:string})=>{let link='';try{const u=new URL(event.source_url);if(u.protocol==='https:')link=` <a href="${escapeHtml(u.href)}" rel="noopener noreferrer">Source</a>`;}catch{} return `<li><strong>${escapeHtml(event.name)}</strong> — ${escapeHtml(new Date(event.starts_at).toISOString())}${link}</li>`;}).join('') : '';
  const crumbs=breadcrumbSchema([{name:'ANOK Esports',url:canonicalUrl(process.env.SITE_ORIGIN,'/')},{name:title,url:canonical}]);
  res.set('Cache-Control','public, max-age=0, s-maxage=60, stale-while-revalidate=300').type('html').send(`<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><meta name="robots" content="${indexable?'index':'noindex'},follow"><link rel="canonical" href="${escapeHtml(canonical)}"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${escapeHtml(canonical)}"><link rel="stylesheet" href="/guides/guides.css"><script type="application/ld+json">${safeJsonLd(crumbs)}</script></head><body><header><a href="/">ANOK Esports</a><nav><a href="/">Home</a><a href="/guides/esports-community-india/">Community</a></nav></header><main><article><p class="eyebrow">ESPORTS DISCOVERY</p><h1>${escapeHtml(title)}</h1><p class="lead">${escapeHtml(description)}</p>${events?`<h2>Upcoming tournaments</h2><ul>${events}</ul>`:'<p>No verified listings are available for this selection yet.</p>'}<p><a href="/">Explore ANOK</a></p></article></main></body></html>`);
 } catch(error){req.log.error({err:error},'SEO page failed');res.status(503).set('Cache-Control','no-store').send('Discovery is temporarily unavailable');}
});
export default router;
