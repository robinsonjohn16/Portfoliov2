// @ts-nocheck
"use client";

/** Arcana: a private tarot deck. The person, each project and each service is a drawn card. */
import { useState } from "react";
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, SvcItem, XpBits,
  displayVars, hasAbout, listSections, r1, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];
const spokes = (n, a, b) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; const l = i % 2 ? b : b * 0.82; return `M${r1(Math.cos(t) * a)} ${r1(Math.sin(t) * a)}L${r1(Math.cos(t) * l)} ${r1(Math.sin(t) * l)}`; }).join("");
const rays = (n, a, b) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; const w = Math.PI / n; return `M${r1(Math.cos(t - w) * a)} ${r1(Math.sin(t - w) * a)}L${r1(Math.cos(t) * b)} ${r1(Math.sin(t) * b)}L${r1(Math.cos(t + w) * a)} ${r1(Math.sin(t + w) * a)}`; }).join("");

/** Line drawings used on cards that have no picture. */
const ART = [
  <g key="sun"><circle r="38" /><path d={rays(16, 48, 96)} /><path d="M-14-6q5-6 10 0M4-6q5-6 10 0M-14 12q14 12 28 0" /></g>,
  <g key="moon"><path d="M28-60A62 62 0 1 0 28 60A48 48 0 1 1 28-60Z" /><path d={spokes(22, 84, 106)} /><path d="M50-20l5 14 14 5-14 5-5 14-5-14-14-5 14-5Z" /></g>,
  <g key="hand"><path d="M-26 92V20L-46-14q-4-12 8-13l16 22V-62q8-12 16 0V-14V-80q9-12 17 0V-14V-68q8-12 16 0V-8V-42q8-10 15 0V30q0 30-20 46V92Z" /><circle cx="2" cy="30" r="13" /><path d="M-14 30q16-20 32 0q-16 20-32 0" /></g>,
  <g key="tower"><path d="M-34 96V-40H34V96ZM-44-40V-66H-26V-56H-10V-66H10V-56H26V-66H44V-40ZM-10 96V60a10 10 0 0 1 20 0V96M-8-8h16v24H-8ZM60-100L34-52H52L36-14" /></g>,
  <g key="star"><path d={rays(8, 24, 92)} /><circle r="14" /><path d="M-80 70q20-14 40 0t40 0 40 0 40 0M-80 86q20-14 40 0t40 0 40 0 40 0" /></g>,
  <g key="eye"><path d="M-92 0Q0-84 92 0Q0 84-92 0Z" /><circle r="32" /><circle r="13" fill="var(--c)" /><path d={spokes(30, 74, 104)} /></g>,
];

const CSS = `
.arcana{font-family:"Spectral",serif;font-size:1.1875rem;line-height:1.55}
.arcana::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 20px 30px,var(--primary) 1px,transparent 1.6px) 0 0/190px 170px,radial-gradient(circle at 120px 90px,var(--text) .9px,transparent 1.4px) 0 0/230px 210px,radial-gradient(circle at 60px 150px,var(--primary) 1.4px,transparent 2px) 0 0/370px 330px;opacity:.55;pointer-events:none}
.arcana h1,.arcana h2,.arcana h3,.arcana .brand,.arcana .cn{font-family:var(--display),"Cinzel",serif;font-weight:600}
.arcana .nav{position:relative;z-index:4;padding:1.2rem clamp(1rem,4vw,4rem);justify-content:space-between}
.arcana .cta{border:1.5px solid var(--primary);color:var(--primary);padding:.65rem 1.4rem;display:inline-block;border-radius:99px;font-weight:600}
.arcana .cta:hover{background:var(--primary);color:var(--background)}
.arcana .sec{padding:clamp(4rem,8vw,7.5rem) clamp(1rem,5vw,5rem)}
.arcana .sec-hero{min-height:calc(100svh - 84px);padding-block:1rem 3rem;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:clamp(1.5rem,4vw,4.5rem);align-items:center}
.arcana .halo{position:absolute;left:50%;top:50%;translate:-50% -50%;width:min(130vh,1200px);color:var(--primary);opacity:.42;pointer-events:none}
.arcana .halo>g{transform-box:fill-box;transform-origin:center;animation:arcana-turn 160s linear infinite}
@keyframes arcana-turn{to{rotate:360deg}}
.arcana .card{--c:var(--primary);position:relative;aspect-ratio:5/8.4;background:var(--cardBackground);color:var(--ink);border-radius:18px;padding:12px;box-shadow:0 26px 60px rgba(0,0,0,.5);--ink:#231a35}
.arcana .card .in{height:100%;border:2px solid var(--ink);border-radius:9px;display:grid;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;position:relative}
.arcana .card .in::before{content:"";position:absolute;inset:4px;border:1px solid var(--ink);border-radius:6px;pointer-events:none;z-index:2}
.arcana .card .cn{text-align:center;padding:.65rem .8rem .55rem;font-size:1.1rem;line-height:1.1}
.arcana .card .foot-n{border-top:2px solid var(--ink)}
.arcana .card .num{border-bottom:2px solid var(--ink)}
.arcana .card .pic{position:relative;overflow:hidden;background:var(--bgc,var(--secondary))}
.arcana .card .pic img{width:100%;height:100%;object-fit:cover;filter:sepia(.5) contrast(1.1) saturate(1.15)}
.arcana .card .pic svg{width:100%;height:100%;display:block}
.arcana .line{fill:none;stroke:var(--lc,var(--cardBackground));stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round}
.arcana .me{width:min(24rem,78vw,46vh)}
.arcana .me .pic::after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 38%,transparent 38%,var(--secondary) 86%);opacity:.75}
.arcana h1{font-size:min(6.6rem,calc(30vw/(var(--n)*.74)));overflow-wrap:normal;line-height:.95;color:var(--primary);letter-spacing:-.015em}
.arcana .role{font-size:clamp(1.3rem,2vw,1.8rem);line-height:1.3}
.arcana .right{display:grid;gap:1.2rem;justify-items:start}
.arcana h2{text-align:center;font-size:clamp(2.4rem,5.6vw,5rem);line-height:1;color:var(--primary);margin-bottom:.35em}
.arcana .sec>h2::after{content:"";display:block;width:min(17rem,60vw);height:22px;margin:1.2rem auto clamp(1.6rem,3vw,2.8rem);background:radial-gradient(circle,var(--primary) 5px,transparent 5.6px),linear-gradient(var(--primary),var(--primary)) 0 50%/40% 1.5px no-repeat,linear-gradient(var(--primary),var(--primary)) 100% 50%/40% 1.5px no-repeat}
.arcana h3{font-size:1.45rem;line-height:1.15}
.arcana .spread{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:3rem 2.2rem;justify-content:center;perspective:1800px}
.arcana .deal{max-width:22rem;width:100%;margin-inline:auto;display:grid;gap:1rem;align-content:start}
.arcana .deal:nth-child(odd) .card{rotate:-1.6deg}
.arcana .deal:nth-child(even) .card{rotate:1.4deg;margin-top:1.4rem}
.arcana .flip{position:relative;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,.8,.3,1)}
.arcana .flip.on{transform:rotateY(180deg)}
.arcana .flip>*{backface-visibility:hidden}
.arcana .flip .back{position:absolute;inset:0;aspect-ratio:auto;transform:rotateY(180deg);margin:0!important}
.arcana .flip:not(.on) .back,.arcana .flip.on .front{visibility:hidden;transition:visibility 0s .35s}
.arcana .back .in{display:block;overflow:auto;padding:1.4rem 1.3rem;font-size:1.05rem;line-height:1.42;--textSecondary:var(--ink)}
.arcana .gist{margin-top:.6rem;text-align:center;line-height:1.45}
.arcana .turn{justify-self:center;min-height:44px;color:var(--primary);text-decoration:underline;text-underline-offset:5px}
.arcana .card .cover{height:100%}
.arcana .deal:nth-child(4n+2){--bgc:var(--accent)}
.arcana .deal:nth-child(4n+3){--bgc:#1d4a4a}
.arcana .deal:nth-child(4n){--bgc:#7a2e3b}
.arcana .sec-about .g{display:grid;grid-template-columns:minmax(0,24rem) minmax(0,1fr);gap:clamp(2rem,6vw,6rem);align-items:center;max-width:74rem;margin:auto}
.arcana .sec-about .oval{aspect-ratio:4/5;border-radius:50%;overflow:hidden;box-shadow:0 0 0 8px var(--background),0 0 0 10px var(--primary),0 0 0 20px var(--background),0 0 0 21px var(--primary)}
.arcana .oval img{width:100%;height:100%;object-fit:cover;filter:sepia(.35)}
.arcana .say{font-size:clamp(1.6rem,2.8vw,2.5rem);line-height:1.25;color:var(--primary)}
.arcana .yrs b{font-family:var(--display),serif;font-size:3rem;color:var(--primary);line-height:1}
.arcana .stars-map{display:block;width:100%;max-width:74rem;margin:auto;overflow:visible}
.arcana .stars-map text{font:600 21px "Spectral",serif;fill:var(--text);text-anchor:middle}
.arcana .stars-map .q{font-weight:400;font-size:17px;fill:var(--textSecondary)}
.arcana .sky-list{display:none}
.arcana .wheel{max-width:62rem;margin:auto;display:grid}
.arcana .wheel article{display:grid;grid-template-columns:minmax(0,1fr) 5rem minmax(0,1fr);gap:0 1rem}
.arcana .wheel .h{grid-area:1/3;padding-bottom:.6rem}
.arcana .wheel .xb{grid-area:2/3;padding-bottom:3rem}
.arcana .wheel article:nth-child(even) .h{grid-area:1/1;text-align:right}
.arcana .wheel article:nth-child(even) .xb{grid-area:2/1;text-align:right;justify-items:end}
.arcana .wheel article:nth-child(even) .xb ul{list-style:none;padding:0}
.arcana .wheel svg{grid-area:1/2/3;width:5rem;height:100%;color:var(--primary);overflow:visible}
.arcana .wheel time{color:var(--primary)}
.arcana .deck{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:1.8rem;max-width:74rem;margin:auto}
.arcana .deck .leaf,.arcana .trio .mini .items{background:var(--cardBackground);color:#231a35;--textSecondary:#4a3d5e;border-radius:16px;box-shadow:inset 0 0 0 9px var(--cardBackground),inset 0 0 0 10.5px #231a35,0 18px 40px rgba(0,0,0,.35);padding:2.4rem 2rem 2.2rem}
.arcana .deck .svc{align-items:center;text-align:center;height:100%}
.arcana .deck .leaf{display:grid;grid-template-rows:auto minmax(0,1fr)}
.arcana .deck .leaf svg.i{width:104px;height:104px;--lc:#231a35;margin:0 auto .5rem;display:block}
.arcana .sec-testimonials .items{max-width:70rem;margin:auto;gap:3rem 5rem}
.arcana .quote{text-align:center;justify-items:center}
.arcana .quote blockquote{font-size:clamp(1.5rem,2.3vw,2.1rem);line-height:1.3;font-style:italic}
.arcana .quote figcaption{text-align:left}
.arcana .mini>h2{text-align:center}
.arcana .mini>h2::after{display:none}
.arcana .contact-grid{max-width:70rem;margin:auto}
.arcana .reach-mail{font-size:clamp(1.3rem,2.4vw,2rem);color:var(--primary)}
.arcana .socials a{border-radius:50%;border-color:var(--primary)}
.arcana .socials .wide a{border-radius:99px}
.arcana .form{--formText:#231a35;--formMuted:#4a3d5e;--formRadius:9px;--onPrimary:var(--background)}
.arcana .foot{text-align:center}
@media(max-width:900px){
.arcana .sec-hero{grid-template-columns:1fr;justify-items:center;text-align:center;gap:1.6rem}
.arcana .right{justify-items:center}
.arcana h1{font-size:min(4.4rem,calc(90vw/(var(--n)*.78)))}
.arcana .me{width:min(62vw,17rem)}
.arcana .sec-about .g{grid-template-columns:1fr}
.arcana .sec-about .oval{width:70%;margin:1rem auto 2rem}
.arcana .stars-map{display:none}
.arcana .sky-list{display:grid;gap:.9rem;text-align:center;font-size:1.25rem}
.arcana .wheel article{grid-template-columns:2.4rem 1fr}
.arcana .wheel svg{grid-area:1/1/3;width:2.4rem}
.arcana .wheel .h,.arcana .wheel article:nth-child(even) .h{grid-area:1/2;text-align:left}
.arcana .wheel .xb,.arcana .wheel article:nth-child(even) .xb{grid-area:2/2;text-align:left;justify-items:start;padding-bottom:2.4rem}
}`;

const Drawing = ({ i, lc }) => <svg viewBox="-125 -170 250 340" preserveAspectRatio="xMidYMid slice" style={lc ? { "--lc": lc } : undefined} aria-hidden="true"><g className="line">{ART[i % ART.length]}<path d="M-125 128Q-60 104 0 126T125 118M-125 146Q-50 122 10 144T125 138" /><path d="M-96-140l3 8 8 3-8 3-3 8-3-8-8-3 8-3ZM92-132l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" /></g></svg>;

function Deal({ p, i, view }) {
  const [on, setOn] = useState(false);
  return (
    <article className="deal">
      <div className={`flip ${on ? "on" : ""}`}>
        <div className="card front"><div className="in"><p className="cn num">{ROMAN[i] || i + 1}</p><div className="pic"><Cover p={p} view={view} art={<Drawing i={i} />} /></div><h3 className="cn foot-n">{p.title}</h3></div></div>
        <div className="card back"><div className="in" tabIndex={on ? 0 : -1}><ProjectBits p={p} view={view} skip="description" visit="See the work" /></div></div>
      </div>
      {p.description ? <p className="gist">{p.description}</p> : null}
      <button type="button" className="turn" aria-pressed={on} onClick={() => setOn(!on)} data-analytics-event="project_click" data-analytics-label={p.title}>{on ? "Turn it back" : "Turn the card"}</button>
    </article>
  );
}

export function ArcanaTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const step = 1120 / Math.max(1, Math.min(d.skills.length, 7) - 1);
  const pos = d.skills.map((s, i) => [40 + (i % 7) * step, 70 + Math.floor(i / 7) * 270 + [90, 10, 150, 50, 170, 20, 110][i % 7]]);

  const map = {
    ...listSections(d, { education: "Apprenticeship", credentials: "Seals", testimonials: "What was foretold", publications: "Writings" }),
    hero: (
      <Sec id="hero" d={d}>
        <svg className="halo" viewBox="-300 -300 600 600" aria-hidden="true"><g style={merged.slowSky ? undefined : { animation: "none" }} className="line" ><g style={{ stroke: "currentColor", strokeWidth: 1 }}><circle r="292" /><circle r="284" /><circle r="236" /><path d={spokes(120, 240, 282)} /><path d={rays(24, 200, 234)} /></g></g></svg>
        <h1 style={{ "--n": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1>
        <div className="card me"><div className="in"><p className="cn num">{d.profile.location || "0"}</p><div className="pic"><Pic src={d.avatar} alt={d.name} eager fallback={<Drawing i={0} />} /></div><p className="cn foot-n">{d.name}</p></div></div>
        <div className="right"><p className="role">{d.headline}</p>{d.tagline ? <p>{d.tagline}</p> : null}<Available d={d} /><Resume d={d} className="cta" /></div>
      </Sec>
    ),
    projects: d.projects.length ? <Sec id="projects" d={d} title="The spread"><div className="spread">{d.projects.map((p, i) => <Deal key={i} p={p} i={i} view={view} />)}</div></Sec> : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="The reader"><div className="g">{d.photo ? <div className="oval"><Pic src={d.photo} alt="" /></div> : null}<Story d={d} /></div></Sec> : null,
    skills: d.skills.length ? (
      <Sec id="skills" d={d} title="Under these stars">
        <svg className="stars-map" viewBox={`-60 0 1320 ${90 + Math.ceil(d.skills.length / 7) * 270}`} role="img" aria-label="Skills as stars; brighter stars are stronger skills">
          <path d={`M${pos.map((p) => p.map(r1).join(" ")).join("L")}`} fill="none" stroke="var(--primary)" strokeWidth="1.5" strokeDasharray="4 7" />
          {d.skills.map((s, i) => { const k = 9 + strength(s) * strength(s) * 27; const [x, y] = pos[i].map(r1); return <g key={i}><path d={`M${x} ${r1(y - k)}Q${x} ${y} ${r1(x + k)} ${y}Q${x} ${y} ${x} ${r1(y + k)}Q${x} ${y} ${r1(x - k)} ${y}Q${x} ${y} ${x} ${r1(y - k)}Z`} fill="var(--primary)" stroke="var(--background)" strokeWidth="3" /><text x={x} y={r1(y + k + 27)}>{s.name}</text><text className="q" x={x} y={r1(y + k + 49)}>{s.category}</text></g>; })}
        </svg>
        <ul className="sky-list">{d.skills.map((s, i) => <li key={i}>{s.name} <Level s={s} bar={false} /></li>)}</ul>
      </Sec>
    ) : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="The path"><div className="wheel">{d.experience.map((x, i) => <article key={i}><div className="h"><time>{span(x)}</time><h3>{x.role}</h3><p>{x.company}</p></div><svg viewBox="-40 -30 80 200" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><path d="M0 34V400" stroke="currentColor" strokeDasharray="2 7" /><circle r="24" fill="var(--background)" stroke="currentColor" strokeWidth="1.5" /><path d="M8-15A16 16 0 1 0 8 15A12 12 0 1 1 8-15Z" fill="currentColor" transform={`rotate(${i * 60})`} /></svg><XpBits x={x} /></article>)}</div></Sec> : null,
    services: d.services.length ? <Sec id="services" d={d} title="Ask the deck"><div className="deck">{d.services.map((x, i) => <div className="leaf" key={i}><svg className="i" viewBox="-110 -110 220 220" aria-hidden="true"><g className="line">{ART[(i + 1) % 6]}</g></svg><SvcItem x={x} cta="Draw this card" /></div>)}</div></Sec> : null,
    contact: <Contact send="Seal and send" d={d} title="Knock three times" look="center" />,
  };

  return (
    <Shell name="arcana" css={CSS} fonts={["Spectral", merged.displayFont]} vars={displayVars(merged)} view={view} viewport={previewViewport}>
      <Nav d={d} max={5} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
