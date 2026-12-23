// @ts-nocheck
"use client";

/** Mosaic: circles, arcs and squares laid like tiles. Each project and name gives its own pattern. */
import { useState } from "react";
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const INKS = ["var(--primary)", "var(--secondary)", "var(--accent)", "var(--text)", "var(--background)"];
const SHAPES = [
  (a) => <path d="M0 0H100A100 100 0 0 1 0 100Z" fill={a} />,
  (a, b) => <><circle cx="50" cy="50" r="50" fill={a} /><circle cx="50" cy="50" r="22" fill={b} /></>,
  (a) => <><path d="M0 50A50 50 0 0 1 100 50Z" fill={a} /><path d="M0 100A50 50 0 0 1 100 100Z" fill={a} /></>,
  (a) => <><path d="M0 0H100V100A100 100 0 0 1 0 0Z" fill={a} /><circle cx="28" cy="72" r="15" fill={a} /></>,
  (a, b) => <>{[100, 75, 50, 25].map((r, i) => <path key={r} d={`M0 0H${r}A${r} ${r} 0 0 1 0 ${r}Z`} fill={i % 2 ? b : a} />)}</>,
  (a) => <path d="M0 0L100 100H0Z" fill={a} />,
  (a) => <>{[25, 75].map((x) => [25, 75].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="17" fill={a} />))}</>,
  (a, b) => <><path d="M50 0A50 50 0 0 0 50 100Z" fill={a} /><path d="M50 0H100V100H50Z" fill={b} /></>,
  (a) => <>{[0, 40, 80].map((y) => <rect key={y} y={y} width="100" height="20" fill={a} />)}</>,
];

const CSS = `
.mosaic{font-family:"Jost",sans-serif;font-size:1.1875rem;--u:12.5vw}
.mosaic h1,.mosaic h2,.mosaic h3,.mosaic .brand{font-family:var(--display),"Jost",sans-serif;font-weight:700;letter-spacing:-.035em}
.mosaic .tile{display:block;width:100%;aspect-ratio:1;overflow:hidden}
.mosaic .tile svg{display:block;width:100%;height:100%;transition:rotate .45s cubic-bezier(.3,1.4,.5,1)}
.mosaic .wall{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-auto-rows:var(--u)}
.mosaic .name{grid-area:2/1/4/6;background:var(--background);padding:0 0 0 clamp(1rem,2.2vw,2.4rem);display:flex;align-items:center}
.mosaic h1{font-size:min(10.4vw,calc(56vw/(var(--n)*.5)));line-height:.86;letter-spacing:-.055em}
.mosaic .photo{grid-area:2/6/4/8;background:var(--accent);position:relative}
.mosaic .photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50% 50% 0 50%;filter:grayscale(1) contrast(1.1)}
.mosaic .photo svg{position:absolute;inset:0;width:100%;height:100%}
.mosaic .role{grid-area:4/3/5/7;background:var(--text);color:var(--background);padding:0 clamp(1rem,2.4vw,2.6rem);display:grid;align-content:center;gap:.4rem;font-size:clamp(1.05rem,1.4vw,1.4rem);line-height:1.35}
.mosaic .role b{font-size:clamp(1.35rem,2.35vw,2.4rem);line-height:1.08;letter-spacing:-.02em}
.mosaic .nav{position:absolute;z-index:6;left:var(--u);right:0;top:0;height:calc(var(--u)*.5);background:var(--background);padding:0 clamp(1rem,2vw,2rem);font-weight:500}
.mosaic .cta{background:var(--primary);color:var(--background);padding:.6rem 1.4rem;font-weight:600;display:inline-block}
.mosaic .get{grid-area:4/7/5/9;background:var(--primary);color:var(--background);display:grid;place-content:center;text-align:center;font-weight:600;font-size:clamp(1.1rem,1.7vw,1.7rem);line-height:1.2}
.mosaic .get a{text-decoration:underline;text-underline-offset:5px;padding:.4rem}
.mosaic .sec{padding:clamp(4rem,7vw,6.5rem) clamp(1rem,2.4vw,2.6rem)}
.mosaic .sec-hero{padding:0}
.mosaic h2{font-size:clamp(3rem,9vw,8.6rem);line-height:.86;letter-spacing:-.06em;margin-bottom:clamp(1.8rem,4vw,3.4rem)}
.mosaic h3{font-size:1.6rem;line-height:1.05}
.mosaic .sec-projects{padding-inline:0}
.mosaic .sec-projects>h2{padding-inline:clamp(1rem,2.4vw,2.6rem)}
.mosaic .proj{display:grid;grid-template-columns:repeat(8,minmax(0,1fr))}
.mosaic .proj .cover{grid-column:3/7;grid-row:1;aspect-ratio:4/3}
.mosaic .proj .cover img{filter:contrast(1.05)}
.mosaic .proj .pat{grid-row:1;display:grid;align-content:start}
.mosaic .proj .p1{grid-column:7}
.mosaic .proj .p2{grid-column:8}
.mosaic .proj .txt{grid-column:1/3;grid-row:1;padding:1.4rem 1.6rem 1.6rem clamp(1rem,2.4vw,2.6rem);display:grid;gap:.9rem;align-content:start}
.mosaic .proj:nth-child(even) .cover{grid-column:3/7}
.mosaic .proj:nth-child(even) .p1{grid-column:1}
.mosaic .proj:nth-child(even) .p2{grid-column:2}
.mosaic .proj:nth-child(even) .txt{grid-column:7/9;padding:1.4rem clamp(1rem,2.4vw,2.6rem) 1.6rem 1.6rem}
.mosaic .proj h3{font-size:clamp(1.8rem,2.7vw,2.9rem);line-height:.95}
.mosaic .proj .full{position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,1fr)}
.mosaic .sec-about{background:var(--accent);color:#17161b;--textSecondary:#17161b}
.mosaic .sec-about .g{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:0 1rem}
.mosaic .sec-about .story{grid-column:1/6}
.mosaic .sec-about .half{grid-column:6/9;aspect-ratio:1/1.1;border-radius:999px 0 0 999px;overflow:hidden;margin-right:calc(-1*clamp(1rem,2.4vw,2.6rem));background:var(--primary)}
.mosaic .half img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.1)}
.mosaic .say{font-size:clamp(1.7rem,3.3vw,3.2rem);line-height:1.04;font-weight:600;letter-spacing:-.03em}
.mosaic .yrs b{font-size:4rem;line-height:1;letter-spacing:-.05em}
.mosaic .know{display:grid;grid-template-columns:repeat(min(var(--k),6),minmax(0,1fr));gap:1.6rem 1rem}
.mosaic .know .sq{aspect-ratio:1;background:var(--b);display:grid;place-items:center;margin-bottom:.7rem}
.mosaic .know .sq i{width:calc(var(--s)*100%);aspect-ratio:1;border-radius:50%;background:var(--a)}
.mosaic .know b{display:block;line-height:1.15}
.mosaic .sec-experience{background:var(--secondary);color:var(--onsec,#fff);--textSecondary:currentColor}
.mosaic .jobs{display:grid}
.mosaic .job{display:grid;grid-template-columns:clamp(4rem,10vw,9rem) minmax(0,1fr) minmax(0,1.3fr);gap:1rem 2.4rem;align-items:start;padding-block:1.4rem}
.mosaic .job .tile{border-radius:0}
.mosaic .job h3{font-size:clamp(1.6rem,2.6vw,2.5rem)}
.mosaic .job time{font-weight:600}
.mosaic .sec-services .items{gap:0}
.mosaic .sec-services .svc{padding:2rem 1.8rem;min-height:21rem}
.mosaic .sec-services .svc:nth-child(3n+1){background:var(--primary);color:#fff;--textSecondary:#fff}
.mosaic .sec-services .svc:nth-child(3n+2){background:var(--accent);color:#17161b;--textSecondary:#17161b;border-radius:0 0 8rem 0}
.mosaic .sec-services .svc:nth-child(3n){background:var(--text);color:var(--background);--textSecondary:var(--background);border-radius:8rem 0 0 0;padding-left:3rem}
.mosaic .svc-cta{text-decoration-color:currentColor}
.mosaic .quote{border-radius:0 50% 50% 0/0 50% 50% 0}
.mosaic .sec-testimonials .items{gap:1rem}
.mosaic .sec-testimonials .quote{background:var(--cardBackground);padding:2.6rem 22% 2.6rem 2.2rem;min-height:19rem;align-content:center}
.mosaic .sec-testimonials .quote:nth-child(even){border-radius:50% 0 0 50%;padding:2.6rem 2.2rem 2.6rem 22%}
.mosaic .quote blockquote{font-size:1.45rem;line-height:1.25;font-weight:500}
.mosaic .trio{padding:0;gap:0}
.mosaic .trio>.mini{padding:2.6rem clamp(1rem,2.4vw,2.6rem) 3rem;background:var(--cardBackground)}
.mosaic .trio>.mini:nth-child(2){background:var(--accent);color:#17161b;--textSecondary:#17161b}
.mosaic .trio>.mini:nth-child(3){background:var(--text);color:var(--background);--textSecondary:var(--background)}
.mosaic .sec-contact{padding-bottom:0}
.mosaic .reach-mail{font-size:clamp(1.4rem,2.7vw,2.5rem);font-weight:600;letter-spacing:-.03em}
.mosaic .socials{gap:0}.mosaic .socials a{border:0;background:var(--text);color:var(--background);width:52px;height:52px}
.mosaic .socials li:nth-child(even) a{background:var(--secondary);border-radius:50%}
.mosaic .socials .wide a{width:auto;border-radius:0}
.mosaic .form{--onPrimary:#fff}
.mosaic .hem{display:grid;grid-template-columns:repeat(12,1fr);margin:0 calc(-1*clamp(1rem,2.4vw,2.6rem))}
@media(max-width:800px){
.mosaic{--u:25vw}
.mosaic .wall{grid-template-columns:repeat(4,minmax(0,1fr))}
.mosaic .nav{left:0;height:60px;position:relative}
.mosaic .name{grid-area:auto/1/auto/5;grid-row:span 2}
.mosaic h1{font-size:min(23vw,calc(100vw/(var(--n)*.56)))}
.mosaic .photo{grid-area:auto/1/auto/4;grid-row:span 3}
.mosaic .role{grid-area:auto/1/auto/5;grid-row:span 2}
.mosaic .get{grid-area:auto/1/auto/5}
.mosaic .wall .tile:nth-of-type(n+13){display:none}
.mosaic .proj{grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:3rem}
.mosaic .proj .cover,.mosaic .proj:nth-child(even) .cover{grid-column:1/5;grid-row:auto}
.mosaic .proj .pat,.mosaic .proj:nth-child(even) .pat{grid-column:span 2;grid-row:2;grid-template-columns:1fr 1fr}
.mosaic .proj .pat .tile:nth-child(3){display:none}
.mosaic .proj .txt,.mosaic .proj:nth-child(even) .txt{grid-column:1/5;grid-row:3;padding:1.4rem 1rem}
.mosaic .sec-about .g{display:block}
.mosaic .sec-about .half{width:80%;margin:2rem -1rem 0 auto}
.mosaic .know{grid-template-columns:1fr 1fr}
.mosaic .job{grid-template-columns:4rem 1fr}
.mosaic .job .xb{grid-column:2}
.mosaic .sec-services .svc:nth-child(3n){padding-left:1.8rem;padding-top:4rem}
.mosaic .hem{grid-template-columns:repeat(6,1fr)}
}
.mosaic .sec-hero a{display:inline-flex;align-items:center;min-height:44px}
/* contact form */
.mosaic :is(.cta,.get),.mosaic .sec-services .svc:nth-child(3n+1){background-color:color-mix(in srgb,var(--primary) 86%,#000)}
.mosaic .form form button[type=submit]{background-color:color-mix(in srgb,var(--primary) 86%,#000)}`;

/** One tile. `seed` picks shape and colours, so the same name always gives the same wall. */
function Tile({ seed, live }) {
  const [turn, setTurn] = useState(0);
  const rnd = seeded(seed);
  const shape = Math.floor(rnd() * SHAPES.length);
  const bg = Math.floor(rnd() * INKS.length);
  const a = (bg + 1 + Math.floor(rnd() * (INKS.length - 1))) % INKS.length;
  const angle = Math.floor(rnd() * 4) * 90 + turn * 90;
  return (
    <span className="tile" aria-hidden="true" style={{ background: INKS[bg] }} onPointerEnter={live ? () => setTurn((t) => t + 1) : undefined}>
      <svg viewBox="0 0 100 100" style={{ rotate: `${angle}deg` }}>{SHAPES[shape](INKS[a], INKS[(a + 1) % INKS.length === bg ? (a + 2) % INKS.length : (a + 1) % INKS.length])}</svg>
    </span>
  );
}

export function MosaicTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const live = merged.tilesMove;
  const tiles = (key, n) => Array.from({ length: n }, (_, i) => <Tile key={i} seed={`${key}-${i}`} live={live} />);
  const longest = Math.max(4, ...words(d.name).map((w) => w.length));

  const map = {
    ...listSections(d, { services: "Offers", education: "School", credentials: "Prizes", testimonials: "Echoes", publications: "Print" }, { cta: "Start here" }),
    hero: (
      <Sec id="hero" d={d}>
        <div className="wall">
          {tiles(`${d.name}wall`, 20)}
          <div className="name"><h1 style={{ "--n": longest }}>{d.name}</h1></div>
          <div className="photo"><Pic src={d.avatar} alt={d.name} eager fallback={<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="var(--primary)" /><circle cx="50" cy="50" r="25" fill="var(--text)" /></svg>} /></div>
          <div className="role"><b>{d.headline}</b>{d.tagline ? <p>{d.tagline}</p> : null}</div>
          <div className="get"><Available d={d} /><Resume d={d} className="" /></div>
        </div>
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Work">
        {d.projects.map((p, i) => (
          <article className="proj" key={i}>
            <Cover p={p} view={view} art={<span className="full">{tiles(p.title, 12)}</span>} />
            <div className="pat p1">{tiles(`${p.title}l`, 3)}</div><div className="pat p2">{tiles(`${p.title}r`, 3)}</div>
            <div className="txt"><h3>{p.title}</h3><ProjectBits p={p} view={view} visit="See it live" /></div>
          </article>
        ))}
      </Sec>
    ) : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="Who"><div className="g"><Story d={d} />{d.photo ? <div className="half"><Pic src={d.photo} alt={d.name} /></div> : null}</div></Sec> : null,
    skills: d.skills.length ? (
      <Sec id="skills" d={d} title="Tools">
        <div className="know" style={{ "--k": d.skills.length > 7 ? Math.ceil(d.skills.length / 2) : Math.max(4, d.skills.length) }}>{d.skills.map((s, i) => <div key={i} style={{ "--s": strength(s), "--b": INKS[(i * 2 + 1) % 4], "--a": INKS[(i * 2 + 2 + (i % 2)) % 5] }}><div className="sq"><i /></div><b>{s.name}</b><small>{s.category}</small> <Level s={s} bar={false} /></div>)}</div>
      </Sec>
    ) : null,
    experience: d.experience.length ? (
      <Sec id="experience" d={d} title="Before"><div className="jobs">{d.experience.map((x, i) => <article className="job" key={i}><Tile seed={`${x.company}${i}`} live={live} /><div><h3>{x.role}</h3><p>{x.company}</p><time>{span(x)}</time></div><XpBits x={x} /></article>)}</div></Sec>
    ) : null,
    contact: <Contact send="Send" d={d} title="Talk" look="wide" />,
  };

  return (
    <Shell name="mosaic" css={CSS} fonts={["Jost", merged.displayFont]} vars={displayVars(merged)} view={view} viewport={previewViewport}>
      <Nav d={d} max={5} />
      <Sections d={d} map={map} />
      <div className="hem" style={{ margin: 0 }}>{tiles(`${d.name}hem`, 12)}</div>
    </Shell>
  );
}
