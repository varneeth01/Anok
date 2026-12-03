import {Router,type IRouter} from 'express';
import {canonicalUrl,escapeHtml,safeJsonLd} from './metadata-engine';
import {tournamentSchema} from './schema-factory';
import {isLocale} from './global-taxonomy';
const router:IRouter=Router();
router.get('/:locale/tournaments/:slug',async(req,res)=>{
 if(!isLocale(req.params.locale) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(req.params.slug)){res.status(404).send('Not found');return;}
 if(!process.env.DATABASE_URL || !process.env.SITE_ORIGIN){res.status(503).set('Cache-Control','no-store').send('Event temporarily unavailable');return;}
 try{
  const {pool}=await import('@workspace/db');
  const result=await pool.query(`SELECT t.id,t.name,t.slug,t.starts_at,t.ends_at,t.status,t.format,t.organizer,t.source_url,t.registration_url,t.geo_id,g.id AS game_id,g.name AS game,v.slug AS venue_slug,v.name AS venue,v.address FROM esports_tournaments t JOIN esports_games g ON g.id=t.game_id LEFT JOIN esports_venues v ON v.id=t.venue_id AND v.verified_at IS NOT NULL WHERE t.slug=$1 AND t.status IN ('published','cancelled','completed') AND t.verified_at IS NOT NULL LIMIT 1`,[req.params.slug]);
  if(!result.rows.length){res.status(404).send('Not found');return;}
  const row=result.rows[0] as {id:string;name:string;slug:string;starts_at:Date;ends_at:Date|null;status:string;format:string;organizer:string|null;source_url:string;registration_url:string|null;geo_id:string|null;game_id:string;game:string;venue_slug:string|null;venue:string|null;address:string|null};
  const translations=await pool.query(`SELECT locale,title,description FROM esports_translations WHERE entity_type='tournament' AND entity_id=$1 AND state='published'`,[row.id]);
  const all=translations.rows as {locale:string;title:string;description:string}[];
  const selected=all.find(item=>item.locale===req.params.locale);
  if(req.params.locale!=='en-IN' && !selected){res.status(404).send('Not found');return;}
  const available=['en-IN',...all.map(item=>item.locale).filter(locale=>locale!=='en-IN' && isLocale(locale))];
  const canonical=canonicalUrl(process.env.SITE_ORIGIN,`/${req.params.locale}/tournaments/${row.slug}`);
  const alternates=available.map(locale=>`<link rel="alternate" hreflang="${escapeHtml(locale)}" href="${escapeHtml(canonicalUrl(process.env.SITE_ORIGIN!,`/${locale}/tournaments/${row.slug}`))}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${escapeHtml(canonicalUrl(process.env.SITE_ORIGIN,`/en-IN/tournaments/${row.slug}`))}">`;
  const title=`${selected?.title || row.name} | ${row.game} | ANOK Esports`;const description=selected?.description || `${row.name}: ${row.game} tournament information on ANOK Esports.`;const date=new Date(row.starts_at).toISOString();
  const safeLink=(url:string|null,label:string)=>{try{const u=new URL(url||'');return u.protocol==='https:'?`<a href="${escapeHtml(u.href)}" rel="noopener noreferrer">${label}</a>`:'';}catch{return '';}};
  const relations=await pool.query(`SELECT team.name,team.slug FROM esports_tournament_teams tt JOIN esports_teams team ON team.id=tt.team_id WHERE tt.tournament_id=$1 AND team.verified_at IS NOT NULL ORDER BY team.name LIMIT 12`,[row.id]);
  const teamLinks=(relations.rows as {name:string;slug:string}[]).filter(team=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(team.slug)).map(team=>`<li><a href="/en-IN/teams/${escapeHtml(team.slug)}">${escapeHtml(team.name)}</a></li>`).join('');
  const venueLink=row.venue_slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.venue_slug)?`<a href="/en-IN/venues/${escapeHtml(row.venue_slug)}">${escapeHtml(row.venue || 'Venue')}</a>`:'';
  const source=safeLink(row.source_url,'Official source');const registration=row.status==='published' && new Date(row.starts_at).getTime()>Date.now()?safeLink(row.registration_url,'Registration'):'';
  let schema='';if(row.organizer && row.status==='published' && ((row.format==='online' && source) || (row.format==='offline' && row.venue && row.address))){const location=row.format==='online'?{type:'online' as const,url:row.source_url}:{type:'physical' as const,name:row.venue!,address:row.address!};schema=`<script type="application/ld+json">${safeJsonLd(tournamentSchema({url:canonical,name:row.name,startDate:date,...(row.ends_at?{endDate:new Date(row.ends_at).toISOString()}:{}),organizer:row.organizer,location}))}</script>`;}
  res.type('html').set('Cache-Control','public, max-age=0, s-maxage=60, stale-while-revalidate=300').send(`<!doctype html><html lang="${escapeHtml(req.params.locale)}"${req.params.locale==='ar-SA'?' dir="rtl"':''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><link rel="canonical" href="${escapeHtml(canonical)}">${alternates}<link rel="stylesheet" href="/guides/guides.css">${schema}</head><body><header><a href="/">ANOK Esports</a></header><main><article><p class="eyebrow">${escapeHtml(row.game)} / ${escapeHtml(row.status.toUpperCase())}</p><h1>${escapeHtml(selected?.title || row.name)}</h1>${selected?`<p>${escapeHtml(selected.description)}</p>`:''}<p class="lead">${escapeHtml(date)} · ${escapeHtml(row.format)}</p>${row.organizer?`<p>Organized by ${escapeHtml(row.organizer)}</p>`:''}${row.venue?`<p>${escapeHtml(row.venue)}${row.address?`, ${escapeHtml(row.address)}`:''}</p>`:''}<p>${source} ${registration} ${venueLink}</p>${teamLinks?`<h2>Participating teams</h2><nav aria-label="Participating teams"><ul>${teamLinks}</ul></nav>`:''}<p><a href="/">Explore ANOK</a></p></article></main></body></html>`);
 }catch(error){req.log.error({err:error},'Tournament page failed');res.status(503).set('Cache-Control','no-store').send('Event temporarily unavailable');}
});
export default router;
