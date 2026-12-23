// @ts-nocheck
"use client";

/** Stickerbomb: a surface covered in die-cut stickers. The ones around the name can be dragged and thrown about. */
import { useState } from "react";
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const K = "var(--ink)";
const star = (n, a, b) => `M${Array.from({ length: n * 2 }, (_, i) => { const t = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2; const r = i % 2 ? b : a; return `${r1(Math.cos(t) * r)} ${r1(Math.sin(t) * r)}`; }).join("L")}Z`;
/** Each sticker: outline shape first (gets the white die-cut edge), then details. */
const ART = {
  smile: [<circle key="o" r="78" fill="var(--accent)" />, <g key="d"><ellipse cx="-25" cy="-20" rx="9" ry="17" fill={K} /><ellipse cx="25" cy="-20" rx="9" ry="17" fill={K} /><path d="M-46 14Q0 76 46 14Q0 34-46 14Z" fill={K} /><path d="M-18 40Q0 26 18 40Q0 56-18 40Z" fill="var(--primary)" /></g>],
  bolt: [<path key="o" d="M22-92L-52 12H-8L-28 92L58-22H10Z" fill="var(--secondary)" />, <path key="d" d="M14-62L-24-6H-4" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" opacity=".8" />],
  cherry: [<g key="o"><path d="M-30 22C-24-30 10-66 44-80C34-40 38-6 40 18" fill="none" stroke="#1f7a4d" strokeWidth="13" strokeLinecap="round" /><path d="M36-76C60-98 88-84 92-62C70-52 46-58 36-76Z" fill="#2f9e62" /><circle cx="-34" cy="46" r="36" fill="var(--primary)" /><circle cx="40" cy="42" r="36" fill="var(--primary)" /></g>, <g key="d"><path d="M-56 34q6-14 18-16M18 30q6-14 18-16" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" /></g>],
  eye: [<path key="o" d="M-94 0Q0-92 94 0Q0 92-94 0Z" fill="#fff" />, <g key="d"><circle r="36" fill="var(--secondary)" /><circle r="17" fill={K} /><circle cx="10" cy="-11" r="8" fill="#fff" /><path d="M-94 0Q0-92 94 0Q0 92-94 0Z" fill="none" stroke={K} strokeWidth="7" /></g>],
  heart: [<path key="o" d="M0 78C-104 14-88-72-34-70C-12-70 0-52 0-40C0-52 12-70 34-70C88-72 104 14 0 78Z" fill="var(--primary)" />, <path key="d" d="M-56-20q2-26 24-28" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" />],
  burst: [<path key="o" d={star(14, 90, 70)} fill="var(--pop)" />, <g key="d"><text textAnchor="middle" y="16" style={{ font: "400 46px var(--display),sans-serif", fill: K }}>YES</text></g>],
  mush: [<g key="o"><path d="M-88 2C-84-60-40-86 0-86S84-60 88 2C60 18-60 18-88 2Z" fill="var(--primary)" /><path d="M-30 8C-26 44-34 72-30 78C-10 90 14 90 32 78C34 66 26 40 30 8Z" fill="#fff3dc" /></g>, <g key="d"><circle cx="-38" cy="-32" r="15" fill="#fff" /><circle cx="14" cy="-54" r="13" fill="#fff" /><circle cx="48" cy="-20" r="16" fill="#fff" /><circle cx="-11" cy="42" r="5" fill={K} /><circle cx="13" cy="42" r="5" fill={K} /><path d="M-6 54q7 8 14 0" fill="none" stroke={K} strokeWidth="4" strokeLinecap="round" /></g>],
  rainbow: [<path key="o" d="M-92 46A92 92 0 0 1 92 46H40A40 40 0 0 0-40 46Z" fill="var(--primary)" />, <g key="d" fill="none" strokeWidth="15"><path d="M-70 46A70 70 0 0 1 70 46" stroke="var(--accent)" /><path d="M-54 46A54 54 0 0 1 54 46" stroke="var(--pop)" /></g>],
  star: [<path key="o" d={star(5, 92, 46)} fill="var(--accent)" stroke="var(--accent)" strokeWidth="16" strokeLinejoin="round" />, <g key="d"><circle cx="-16" cy="-6" r="7" fill={K} /><circle cx="16" cy="-6" r="7" fill={K} /><path d="M-12 12q12 14 24 0" fill="none" stroke={K} strokeWidth="6" strokeLinecap="round" /></g>],
  drip: [<path key="o" d="M-80-40C-80-84 80-84 80-40V20a14 14 0 0 1-28 0V8a12 12 0 0 0-24 0V62a16 16 0 0 1-32 0V14a12 12 0 0 0-24 0V34a26 26 0 0 1-52 0Z" fill="var(--pop)" />, <path key="d" d="M-56-38q12-18 34-20" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />],
};
const NAMES = Object.keys(ART);
const Sticker = ({ kind, className = "", ...rest }) => { const [o, dt] = ART[kind]; return <svg viewBox="-112 -112 224 224" className={`stk ${className}`} aria-hidden="true" {...rest}><g stroke="#fff" strokeWidth="24" strokeLinejoin="round" className="cutl">{o}</g>{o}{dt}</svg>; };

const CSS = `
.stickerbomb{--cardBorder:color-mix(in srgb,var(--text) 28%,var(--background));--cardBackground:color-mix(in srgb,var(--text) 6%,var(--background));--textSecondary:color-mix(in srgb,var(--text) 82%,var(--background))}
.stickerbomb{--ink:#17121f;--pop:#3ccfb4;font-family:"Nunito",sans-serif;font-size:1.1875rem;line-height:1.5;font-weight:600;overflow:clip}
.stickerbomb h1,.stickerbomb h2,.stickerbomb h3,.stickerbomb .brand,.stickerbomb .sn{font-family:var(--display),"Titan One",sans-serif;font-weight:400;letter-spacing:-.01em}
.stickerbomb .stk{display:block;overflow:visible;filter:drop-shadow(0 5px 4px rgba(20,10,40,.3))}
.stickerbomb .cutl *{stroke:#fff!important;stroke-width:24px}
.stickerbomb .nav{position:absolute;inset:0 0 auto;z-index:20;padding:1rem clamp(1rem,3vw,2.6rem);pointer-events:none}
.stickerbomb .nav>*{pointer-events:auto}
.stickerbomb .nav .brand,.stickerbomb .nav .nav-links{background:#fff;color:var(--ink);border-radius:99px;padding:.15rem 1.2rem;box-shadow:0 4px 5px rgba(20,10,40,.22)}
.stickerbomb .nav .brand{padding-block:.5rem;rotate:-2deg}
.stickerbomb .nav-btn{background:#fff;color:var(--ink);border-radius:99px;padding:0 1.1rem;box-shadow:0 4px 5px rgba(20,10,40,.22)}
.stickerbomb .cta{background:var(--primary);color:#fff;padding:.75rem 1.5rem;border-radius:99px;border:5px solid #fff;font-weight:800;display:inline-block;box-shadow:0 4px 5px rgba(20,10,40,.28);rotate:-1.5deg}
.stickerbomb .cta:hover{rotate:2deg}
.stickerbomb .sec{padding:clamp(4.5rem,8vw,7.5rem) clamp(1rem,5vw,5rem)}
.stickerbomb .sec-hero{min-height:max(100svh,46rem);padding:0;overflow:hidden;background:radial-gradient(rgba(255,255,255,.16) 1.6px,transparent 2px) 0 0/22px 22px}
.stickerbomb .drag{position:absolute;width:var(--w);left:var(--x);top:var(--y);rotate:var(--r);cursor:grab;touch-action:none;transition:scale .15s}
.stickerbomb .drag:active{cursor:grabbing;scale:1.08;z-index:15}
.stickerbomb .core{position:absolute;left:50%;top:52%;translate:-50% -50%;z-index:8;display:grid;justify-items:center;width:max-content;max-width:96vw;pointer-events:none}
.stickerbomb .core a{pointer-events:auto}
.stickerbomb h1{font-size:min(16.5vw,calc(74vw/(var(--n)*.6)),32vh);line-height:.8;text-align:center;color:var(--primary);rotate:-4deg;-webkit-text-stroke:.24em #fff;paint-order:stroke fill;filter:drop-shadow(0 .05em .03em rgba(20,10,40,.4))}
.stickerbomb h1 span{display:block}
.stickerbomb h1 span+span{color:var(--secondary)}
.stickerbomb .tagl{background:var(--ink);color:#fff;border:6px solid #fff;padding:.7rem 1.6rem;border-radius:16px;font-size:clamp(1.15rem,1.9vw,1.7rem);line-height:1.15;font-weight:800;text-align:center;rotate:2deg;margin-top:clamp(1.4rem,4vh,2.6rem);box-shadow:0 5px 6px rgba(20,10,40,.3);max-width:88vw}
.stickerbomb .tagl span{display:block;font-weight:600;font-size:.74em;margin-top:.3rem}
.stickerbomb .core .cta{margin-top:1.1rem}
.stickerbomb .mug{position:absolute;z-index:6;width:clamp(9rem,17vw,16rem);left:7vw;bottom:7vh;rotate:-9deg;background:#fff;padding:12px;border-radius:50%;box-shadow:0 7px 8px rgba(20,10,40,.32);cursor:grab;touch-action:none}
.stickerbomb .mug img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:50%;pointer-events:none}
.stickerbomb h2{font-size:clamp(3rem,8.4vw,7.8rem);line-height:.86;width:max-content;max-width:100%;color:var(--hc,var(--primary));-webkit-text-stroke:.2em #fff;paint-order:stroke fill;filter:drop-shadow(0 .05em .03em rgba(20,10,40,.32));rotate:-2deg;margin:0 0 clamp(2.2rem,4.4vw,3.8rem) .1em}
.stickerbomb h3{font-size:1.75rem;line-height:1.02}
.stickerbomb .pack{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3.4rem clamp(1.6rem,4vw,4rem)}
.stickerbomb .pack article{background:#fff;color:var(--ink);--textSecondary:#5a5268;border-radius:2.2rem;padding:14px;box-shadow:0 8px 10px rgba(20,10,40,.24);position:relative}
.stickerbomb .pack article:nth-child(odd){rotate:-1.2deg}.stickerbomb .pack article:nth-child(even){rotate:1.1deg;translate:0 2.4rem}
.stickerbomb .pack .cover{aspect-ratio:4/3;border-radius:1.5rem;background:var(--pc)}
.stickerbomb .pack .cover .stk{position:absolute;inset:12%;width:76%;height:76%}
.stickerbomb .pack .tx{padding:1.3rem 1rem 1rem}
.stickerbomb .pack h3{font-size:clamp(1.9rem,3vw,2.9rem);margin-bottom:.6rem;color:var(--primary)}
.stickerbomb .pack .pin{position:absolute;width:clamp(5rem,8vw,7.4rem);right:-1.4rem;top:-1.8rem;z-index:3;rotate:14deg;pointer-events:none}
.stickerbomb .pack article:nth-child(even) .pin{right:auto;left:-1.4rem;rotate:-16deg}
.stickerbomb .sec-about{background:var(--accent);color:var(--ink);--textSecondary:var(--ink)}
.stickerbomb .hello{max-width:66rem;margin:auto;background:var(--primary);border-radius:2rem;padding:0 16px 34px;box-shadow:0 0 0 10px #fff,0 18px 20px 6px rgba(20,10,40,.28);rotate:-.8deg}
.stickerbomb .hello>p{text-align:center;color:#fff;font-size:clamp(2rem,5vw,4.4rem);line-height:1;padding:1.6rem 1rem 1.3rem}
.stickerbomb .hello .g{background:#fff;padding:clamp(1.4rem,4vw,3.4rem);display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:2.4rem;align-items:center}
.stickerbomb .hello .g.one{grid-template-columns:minmax(0,1fr)}
.stickerbomb .hello .g>img{width:100%;aspect-ratio:.9;object-fit:cover;border-radius:1.4rem}
.stickerbomb .say{font-size:clamp(1.6rem,2.7vw,2.5rem);line-height:1.14;font-weight:800}
.stickerbomb .yrs b{font-family:var(--display),sans-serif;font-weight:400;font-size:3.6rem;line-height:1;color:var(--secondary)}
.stickerbomb .sheet{display:flex;flex-wrap:wrap;gap:1.1rem 1.3rem;align-items:center}
.stickerbomb .sheet>div{background:var(--c);color:var(--ci);border:8px solid #fff;border-radius:99px;padding:calc(.4rem + var(--s)*.7rem) calc(1.1rem + var(--s)*1.5rem);box-shadow:0 5px 6px rgba(20,10,40,.26);rotate:var(--r);line-height:1.05;text-align:center}
.stickerbomb .sheet .sn{display:block;font-size:calc(1.15rem + var(--s)*var(--s)*2.500rem)}
.stickerbomb .sheet small{font-weight:700;font-size:1rem}
.stickerbomb .sec-experience{background:var(--secondary);color:#fff;--hc:var(--accent)}
.stickerbomb .strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:2rem}
.stickerbomb .strip article{background:#fff;color:var(--ink);--textSecondary:#5a5268;border-radius:1.7rem;padding:1.6rem 1.7rem;box-shadow:0 7px 8px rgba(20,10,40,.28)}
.stickerbomb .strip article:nth-child(even){rotate:1.4deg}
.stickerbomb .strip time{display:inline-block;background:var(--accent);border-radius:99px;padding:.2rem 1rem;margin:0 0 .8rem -.3rem;font-weight:800}
.stickerbomb .svc{background:#fff;color:var(--ink);--textSecondary:#5a5268;border-radius:2rem;padding:2rem 1.8rem;border:9px solid var(--accent);box-shadow:0 7px 8px rgba(20,10,40,.2)}
.stickerbomb .svc:nth-child(3n+2){border-color:var(--pop)}.stickerbomb .svc:nth-child(3n){border-color:var(--primary)}
.stickerbomb .svc-price b{font-family:var(--display),sans-serif;font-weight:400;font-size:1.9rem}
.stickerbomb .sec-testimonials{background:var(--pop);color:var(--ink);--textSecondary:var(--ink)}
.stickerbomb .quote blockquote{font-size:clamp(1.5rem,2.5vw,2.3rem);line-height:1.18;font-weight:800}
.stickerbomb .stars{color:var(--ink)}
.stickerbomb .trio>.mini{background:#fff;color:var(--ink);--textSecondary:#5a5268;border-radius:2rem;padding:1.9rem;box-shadow:0 7px 8px rgba(20,10,40,.2)}
.stickerbomb .mini>h2{font-size:2.1rem;-webkit-text-stroke:0;filter:none;margin-left:0;rotate:none}
.stickerbomb .sec-contact{background:var(--ink);color:#fff;--textSecondary:#fff;--cardBorder:#fff;overflow:hidden}
.stickerbomb .strew{position:absolute;inset:auto 0 0 auto;width:min(38vw,34rem);opacity:1;pointer-events:none}
.stickerbomb .reach-mail{font-size:clamp(1.3rem,2.3vw,2rem);font-weight:800}
.stickerbomb .socials a{border-radius:50%;border-width:2px}.stickerbomb .socials .wide a{border-radius:99px}
.stickerbomb .form{--cardBackground:#fff;--formText:var(--ink);--formMuted:#5a5268;--formRadius:18px;--onPrimary:#fff}
@media(max-width:800px){
.stickerbomb h1{font-size:min(25vw,calc(82vw/(var(--n)*.62)))}
.stickerbomb .drag{width:calc(var(--w)*1.9)}
.stickerbomb .drag.d1{left:3vw;top:15%}.stickerbomb .drag.d3{left:66vw;top:13%}.stickerbomb .drag.d7{left:70vw;top:80%}.stickerbomb .drag.d9{left:36vw;top:88%}.stickerbomb .drag.d2{left:36vw;top:19%}
.stickerbomb .drag.d0,.stickerbomb .drag.d4,.stickerbomb .drag.d5,.stickerbomb .drag.d6,.stickerbomb .drag.d8{display:none}
.stickerbomb .core{top:49%}
.stickerbomb .mug{left:5vw;bottom:2.4rem;width:9rem}
.stickerbomb .pack{grid-template-columns:minmax(0,1fr)}.stickerbomb .pack article:nth-child(even){translate:0}
.stickerbomb .pack .pin{right:-.4rem}.stickerbomb .pack article:nth-child(even) .pin{left:-.4rem}
.stickerbomb .hello .g{grid-template-columns:minmax(0,1fr)}
.stickerbomb .sheet .sn{font-size:min(calc(1.15rem + var(--s)*var(--s)*2.500rem),10vw)}.stickerbomb .sheet>div{max-width:100%}
.stickerbomb .strew{display:none}
}
/* testimonials */
.stickerbomb .sec-testimonials .items{gap:2.4rem 3rem;padding:1rem .5rem}
.stickerbomb .sec-testimonials .quote{background:var(--secondary);color:#fff;--textSecondary:#fff;border:9px solid #fff;border-radius:2.6rem 2.6rem 2.6rem .5rem;padding:1.7rem 1.8rem;rotate:-1.8deg;filter:drop-shadow(0 6px 5px rgba(20,10,40,.32))}
.stickerbomb .sec-testimonials .quote:nth-child(even){background:var(--primary);border-radius:2.6rem 2.6rem .5rem 2.6rem;rotate:1.5deg;margin-top:2rem}
.stickerbomb .sec-testimonials .stars{color:#fff}`;

const SPOTS = [["star", "2vw", "19%", "9vw", -12], ["smile", "11vw", "12%", "11vw", 10], ["bolt", "28vw", "8%", "8vw", 14], ["cherry", "76vw", "17%", "11vw", -8], ["burst", "88vw", "14%", "10vw", 12], ["drip", "87vw", "43%", "10vw", 9], ["eye", "1.500vw", "42%", "12vw", 12], ["mush", "79vw", "68%", "13vw", 11], ["rainbow", "28vw", "80%", "12vw", -7], ["heart", "62vw", "80%", "10vw", -11]];

/** Lets a sticker be picked up with mouse, pen or finger. */
function useDrag() {
  const [at, setAt] = useState([0, 0]);
  const down = (e) => {
    const [x, y] = [e.clientX - at[0], e.clientY - at[1]];
    const move = (m) => setAt([m.clientX - x, m.clientY - y]);
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    e.preventDefault();
  };
  return { onPointerDown: down, style: { transform: `translate(${at[0]}px,${at[1]}px)` } };
}
const Loose = ({ s, i, on }) => { const drag = useDrag(); return <div className={`drag d${i}`} onPointerDown={on ? drag.onPointerDown : undefined} style={{ ...drag.style, "--x": s[1], "--y": s[2], "--w": s[3], "--r": `${s[4]}deg` }}><Sticker kind={s[0]} /></div>; };
const Mug = ({ d, on }) => { const drag = useDrag(); return d.avatar ? <div className="mug" onPointerDown={on ? drag.onPointerDown : undefined} style={drag.style}><Pic src={d.avatar} alt={d.name} eager /></div> : null; };

export function StickerbombTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const parts = words(d.name);
  const cols = [["var(--primary)", "#fff"], ["var(--accent)", "var(--ink)"], ["var(--secondary)", "#fff"], ["var(--pop)", "var(--ink)"]];
  const pic = d.about.aboutImage && d.about.aboutImage !== d.avatar;

  const map = {
    ...listSections(d, { services: "Take one", education: "Learned", credentials: "Won", testimonials: "Fans", publications: "Wrote" }, { cta: "I want this" }),
    hero: (
      <Sec id="hero" d={d}>
        {SPOTS.map((s, i) => <Loose key={i} s={s} i={i} on={merged.draggable} />)}
        <Mug d={d} on={merged.draggable} />
        <div className="core"><h1 style={{ "--n": Math.max(4, ...parts.map((w) => w.length)) }}>{parts.map((w, i) => <span key={i}>{w} </span>)}</h1><p className="tagl">{d.headline}{d.tagline ? <span>{d.tagline}</span> : null}{d.profile.availability ? <span>{d.profile.availability}</span> : null}</p><Resume d={d} className="cta" /></div>
      </Sec>
    ),
    projects: d.projects.length ? <Sec id="projects" d={d} title="Stuck with it"><div className="pack">{d.projects.map((p, i) => <article key={i} style={{ "--pc": cols[(i + 1) % 4][0] }}><Sticker kind={NAMES[(i * 3 + 1) % 10]} className="pin" /><Cover p={p} view={view} art={<Sticker kind={NAMES[(i * 3 + 5) % 10]} />} /><div className="tx"><h3>{p.title}</h3><ProjectBits p={p} view={view} visit="Peel it open" /></div></article>)}</div></Sec> : null,
    about: hasAbout(d) ? <Sec id="about" d={d}><div className="hello"><p className="sn">{d.raw.sectionTitles?.about || "Hello, I'm"}</p><div className={`g ${pic ? "" : "one"}`}><Story d={d} />{pic ? <Pic src={d.about.aboutImage} alt="" /> : null}</div></div></Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="The full sheet"><div className="sheet">{d.skills.map((s, i) => <div key={i} style={{ "--s": strength(s), "--c": cols[i % 4][0], "--ci": cols[i % 4][1], "--r": `${[-4, 3, -2, 5, -3, 2][i % 6]}deg` }}><span className="sn">{s.name}</span><small>{s.category}</small><Level s={s} bar={false} /></div>)}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Where I stuck"><div className="strip">{d.experience.map((x, i) => <article key={i}><time>{span(x)}</time><h3>{x.role}</h3><p>{x.company}</p><XpBits x={x} /></article>)}</div></Sec> : null,
    contact: <Contact send="Stick it in the post" d={d} title="Swap stickers?" look="flip" before={<Sticker kind="smile" className="strew" style={{ right: "-6vw", bottom: "-8vw", rotate: "-14deg" }} />} />,
  };

  return (
    <Shell name="stickerbomb" css={CSS} fonts={["Nunito", merged.displayFont]} vars={displayVars(merged)} view={view} viewport={previewViewport}>
      <Nav d={d} max={4} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
