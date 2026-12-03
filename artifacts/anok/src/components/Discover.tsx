import { useEffect, useState } from "react";
import { games, regions } from "@/data/catalog";

type Tournament = { slug:string; name:string; game:string; state:string|null; city:string|null; format:string; startsAt:string; registrationUrl:string|null; sourceUrl:string };
type State = { status:"loading"|"error"|"ready"; items:Tournament[] };
const discord = "https://discord.gg/eg7A4hVPEu";

function safeUrl(value:string|null):string|undefined { try { if (!value) return undefined; const url = new URL(value); return url.protocol === "https:" ? url.href : undefined; } catch { return undefined; } }
export function Discover() {
  const [game,setGame] = useState("");
  const [region,setRegion] = useState("");
  const [result,setResult] = useState<State>({status:"loading",items:[]});
  const [retry,setRetry] = useState(0);
  useEffect(()=>{
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (game) params.set("game",game);
    if (region) params.set("state",region);
    setResult({status:"loading",items:[]});
    const base = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
    fetch(`${base}/api/tournaments?${params}`,{signal:controller.signal})
      .then(async response=>{if(!response.ok) throw new Error("Unavailable"); const data:unknown=await response.json(); if(!data || typeof data!=="object" || !("tournaments" in data) || !Array.isArray(data.tournaments)) throw new Error("Invalid response"); return data.tournaments as Tournament[];})
      .then(items=>setResult({status:"ready",items}))
      .catch(error=>{if(error.name!=="AbortError")setResult({status:"error",items:[]});});
    return ()=>controller.abort();
  },[game,region,retry]);
  return <section className="section discover" id="tournaments" aria-labelledby="discover-title">
    <div className="section-index"><span>THE COMPETITION</span><span>FIND YOUR NEXT MATCH</span></div>
    <div className="discover-heading" data-reveal><div><p className="overline">EXPLORE THE ARENA</p><h2 id="discover-title">FIND YOUR <span>TOURNAMENT.</span></h2></div><p>Explore verified upcoming esports tournaments. Filter by game and state to find the right competition.</p></div>
    <div className="discover-panel" data-reveal><div className="discover-filters"><label>GAME<select value={game} onChange={e=>setGame(e.target.value)}><option value="">All games</option>{games.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><label>STATE / UNION TERRITORY<select value={region} onChange={e=>setRegion(e.target.value)}><option value="">All India</option>{regions.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><button type="button" onClick={()=>{setGame("");setRegion("");}}>Clear filters</button></div>
      <div className="discover-results" aria-live="polite">{result.status==="loading" && <p>Loading tournaments…</p>}{result.status==="error" && <div><h3>Listings are unavailable right now.</h3><p>Check back soon or join our Discord for community updates.</p><button type="button" className="retry" onClick={()=>setRetry(n=>n+1)}>Try again</button> <a href={discord} target="_blank" rel="noreferrer">Join Discord ↗</a></div>}{result.status==="ready" && result.items.length===0 && <div><h3>No upcoming tournaments found.</h3><p>Try another game or location, or join the community for updates.</p><a href={discord} target="_blank" rel="noreferrer">Join Discord ↗</a></div>}{result.status==="ready" && result.items.length>0 && <ul className="event-list">{result.items.map(item=><li key={item.slug}><div><span className="overline">{item.game} · {item.format.toUpperCase()}</span><h3>{item.name}</h3><p>{new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"}).format(new Date(item.startsAt))} IST · {[item.city,item.state].filter(Boolean).join(", ") || "Online"}</p></div><div>{safeUrl(item.registrationUrl) && <a className="button primary" href={safeUrl(item.registrationUrl)} target="_blank" rel="noopener noreferrer">Registration ↗</a>}{safeUrl(item.sourceUrl) && <a className="source-link" href={safeUrl(item.sourceUrl)} target="_blank" rel="noopener noreferrer">Event source ↗</a>}</div></li>)}</ul>}</div>
    </div>
  </section>;
}
