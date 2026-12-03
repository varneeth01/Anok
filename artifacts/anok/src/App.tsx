import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Crosshair, Gamepad2, Menu, Radio, Swords, Users, X } from "lucide-react";
import logo from "@/assets/transparent-imadge.svg";
import { Discover } from "@/components/Discover";

const discord = "https://discord.gg/eg7A4hVPEu";
const links = [{label:"Tournaments",href:"#tournaments"},{label:"The vision",href:"#vision"},{label:"The arena",href:"#arena"},{label:"Community",href:"#community"}];
const tracks = [
  {number:"01", icon:Crosshair, title:"Find your competition.", text:"A place for players who want more from every match. Discover competitive experiences as ANOK grows.", tag:"FOR PLAYERS"},
  {number:"02", icon:Users, title:"Find your people.", text:"Meet teammates, talk strategy, share your clips and build a community around the games you love.", tag:"FOR SQUADS"},
  {number:"03", icon:Radio, title:"Make your mark.", text:"A space for creators and organisers to connect with the people moving gaming forward.", tag:"FOR CREATORS"},
];
function App() {
  const [menuOpen,setMenuOpen] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -5% 0px", threshold: 0.08 });
    elements.forEach((element) => {
      // Leave content already in view visible, including on restored scroll positions.
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      element.classList.add("will-reveal");
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);
  return <div className="site" id="top">
    <a className="skip" href="#main">Skip to content</a>
    <header className="header"><div className="nav-wrap">
      <a href="#top" className="brand" aria-label="ANOK Esports home"><img src={logo} alt="ANOK" /></a>
      <nav className="desktop-nav" aria-label="Main navigation">{links.map(link=><a key={link.href} href={link.href}>{link.label}</a>)}</nav>
      <a className="nav-cta" href={discord} target="_blank" rel="noreferrer">JOIN THE COMMUNITY <ArrowUpRight size={15}/></a>
      <button className="menu-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="mobile-nav" aria-label={menuOpen?"Close navigation":"Open navigation"}>{menuOpen?<X/>:<Menu/>}</button>
    </div>{menuOpen && <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation">{links.map(link=><a key={link.href} href={link.href} onClick={()=>setMenuOpen(false)}>{link.label}<ArrowRight size={18}/></a>)}<a href={discord} target="_blank" rel="noreferrer">Join Discord <ArrowUpRight size={18}/></a></nav>}</header>
    <main id="main">
      <section className="hero"><div className="hero-grid" aria-hidden="true"/><div className="hero-inner">
        <div className="hero-copy"><div className="eyebrow"><span className="status-dot"/> THE NEXT CHAPTER OF PLAY <span className="eyebrow-line"/> INDIA / EVERYWHERE</div>
          <h1>FOR THE<br/><span>GAME.</span><br/>FOR THE<br/><em>PEOPLE.</em></h1>
          <p>Good games bring us together.<br/>Great communities keep us playing.</p>
          <div className="hero-actions"><a className="button primary" href={discord} target="_blank" rel="noreferrer">ENTER THE COMMUNITY <ArrowUpRight size={19}/></a><a className="text-link" href="#vision">Explore ANOK <ArrowDown size={17}/></a></div>
        </div>
        <div className="hero-art" aria-label="ANOK esports emblem"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="emblem"><img src={logo} alt="" /></div><div className="art-label art-top"><span>ANOK ESPORTS</span><b>01 / THE ARENA</b></div><div className="art-label art-bottom"><span>BUILT FOR THE</span><b>ONES WHO PLAY.</b></div><span className="cross cross-a">+</span><span className="cross cross-b">+</span></div>
      </div><div className="hero-bottom"><span>ANOK ESPORTS · AN OORO VERTICAL</span><span>SCROLL TO EXPLORE ↓</span><span>EST. FOR THE PLAYERS</span></div></section>
      <div className="ticker" aria-hidden="true"><div className="ticker-track">{[0,1].map((copy)=><div className="ticker-group" key={copy}><span>PLAY TOGETHER</span><b>✳</b><span>COMPETE TOGETHER</span><b>✳</b><span>GROW TOGETHER</span><b>✳</b></div>)}</div></div>
      <Discover />
      <section className="section intro" id="vision"><div className="section-index"><span>01 / OUR VISION</span><span>THE WHY</span></div><div className="intro-grid" data-reveal><div><p className="overline">MORE THAN A MATCH</p><h2>THE GAME<br/>IS JUST THE<br/><span>BEGINNING.</span></h2></div><div className="intro-copy"><div className="asterisk">✳</div><p>Gaming is better when you have people to share it with.</p><p>ANOK is building a home for players, squads and creators to connect, compete and make something of their own.</p><a className="inline-link" href="#arena">GET TO KNOW THE ARENA <ArrowRight size={18}/></a></div></div></section>
      <section className="section arena" id="arena"><div className="section-index"><span>02 / THE ARENA</span><span>MADE FOR YOUR NEXT MOVE</span></div><div className="arena-heading" data-reveal><div><p className="overline">YOUR SPACE. YOUR PLAY.</p><h2>EVERY PLAYER<br/><span>HAS A PLACE.</span></h2></div><p>Whether you’re here for the clutch moments or the people behind them, there’s room for you here.</p></div><div className="cards" data-reveal>{tracks.map(({number,icon:Icon,title,text,tag})=><article className="track-card" key={number}><div className="card-top"><span>{number} / ANOK</span><Icon size={24} strokeWidth={1.4}/></div><div className="card-symbol"><Icon size={54} strokeWidth={1}/></div><span className="card-tag">{tag}</span><h3>{title}</h3><p>{text}</p><span className="card-arrow"><ArrowUpRight size={20}/></span></article>)}</div><p className="availability"><span className="status-dot"/> Platform features are in development. Join Discord for updates.</p></section>
      <section className="section game-section"><div className="section-index"><span>03 / THE ENERGY</span><span>ALL PLAY STYLES WELCOME</span></div><div className="game-panel" data-reveal><div className="game-panel-copy"><p className="overline">ONE COMMUNITY. MANY GAMES.</p><h2>WHATEVER<br/>YOU PLAY.<br/><span>PLAY IT HERE.</span></h2><p>From your first squad to your next rivalry, the best part of gaming has always been the people.</p><a href={discord} target="_blank" rel="noreferrer" className="inline-link light">MEET THE COMMUNITY <ArrowUpRight size={18}/></a></div><div className="game-visual" aria-hidden="true"><div className="game-ring"><Swords size={100} strokeWidth={0.8}/></div><span className="game-word">GG</span><span className="game-caption">GOOD GAMES.<br/>BETTER PEOPLE.</span></div></div></section>
      <section className="section seo-guides" aria-labelledby="guides-title"><div className="section-index"><span>04 / EXPLORE</span><span>ESPORTS IN INDIA</span></div><div className="guides-head" data-reveal><div><p className="overline">FIND YOUR GAME. FIND YOUR PEOPLE.</p><h2 id="guides-title">EXPLORE <span>THE COMMUNITY.</span></h2></div><p>Looking for esports players in Bengaluru, Koramangala, Hyderabad, Jubilee Hills, Mumbai or elsewhere in India? Start here.</p></div><div className="guide-links" data-reveal><a href="/guides/esports-community-india/">Esports communities across India <span>↗</span></a><a href="/guides/valorant-esports-india/">VALORANT esports in India <span>↗</span></a><a href="/guides/bgmi-esports-india/">BGMI esports in India <span>↗</span></a><a href="/guides/counter-strike-esports-india/">Counter-Strike &amp; CS:GO esports in India <span>↗</span></a></div></section><section className="community section" id="community"><div className="section-index"><span>05 / COMMUNITY</span><span>YOUR INVITE IS HERE</span></div><div className="community-content" data-reveal><div className="community-icon"><Gamepad2 size={34}/></div><p className="overline">DON'T PLAY ALONE</p><h2>YOUR PEOPLE<br/>ARE <span>WAITING.</span></h2><p>Join the ANOK Discord to meet other players, share what you’re playing and follow what we’re building next.</p><a className="button primary" href={discord} target="_blank" rel="noreferrer">JOIN US ON DISCORD <ArrowUpRight size={19}/></a></div></section>
    </main><footer><div className="footer-main"><div><a href="#top" aria-label="ANOK Esports home"><img src={logo} alt="ANOK"/></a><p>For the game. For the people.</p></div><div className="footer-links"><a href="#vision">The vision</a><a href="#arena">The arena</a><a href="#community">Community</a><a href={discord} target="_blank" rel="noreferrer">Discord ↗</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} ANOK ESPORTS · AN OORO VERTICAL</span><a href="#top">BACK TO TOP ↑</a></div></footer>
  </div>;
}
export default App;
