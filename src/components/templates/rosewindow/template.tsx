// @ts-nocheck
"use client";

/** Rose Window: stained glass. A round window is built from the customer's name; light falls through onto the page. */
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const GLASS = ["var(--primary)", "var(--secondary)", "var(--accent)", "color-mix(in oklab,var(--primary),var(--accent))", "color-mix(in oklab,var(--secondary),var(--accent))", "color-mix(in oklab,var(--primary),var(--secondary))", "color-mix(in oklab,var(--accent),#fff 45%)", "color-mix(in oklab,var(--secondary),#fff 35%)"];
const pt = (a, r) => `${r1(Math.cos(a) * r)} ${r1(Math.sin(a) * r)}`;
function wedge(i, n, a, b, bow = 0) {
  const s = (i / n) * Math.PI * 2 - Math.PI / 2;
  const e = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
  return bow ? `M${pt(s, a)}L${pt(s, b)}Q${pt((s + e) / 2, b + bow)} ${pt(e, b)}L${pt(e, a)}A${a} ${a} 0 0 0 ${pt(s, a)}Z` : `M${pt(s, a)}L${pt(s, b)}A${b} ${b} 0 0 1 ${pt(e, b)}L${pt(e, a)}A${a} ${a} 0 0 0 ${pt(s, a)}Z`;
}
function Rose({ seed, open }) {
  const rnd = seeded(seed);
  const pick = () => GLASS[Math.floor(rnd() * GLASS.length)];
  const ring = [pick(), pick(), pick(), pick()];
  return (
    <g stroke="var(--lead)" strokeLinejoin="round">
      <circle r="300" fill="var(--lead)" stroke="none" />
      {Array.from({ length: 24 }, (_, i) => <path key={`a${i}`} d={wedge(i, 24, 238, 290)} fill={i % 2 ? ring[0] : ring[1]} strokeWidth="5" />)}
      {Array.from({ length: 24 }, (_, i) => <circle key={`c${i}`} cx={r1(Math.cos(((i + 0.5) / 24) * Math.PI * 2 - Math.PI / 2) * 264)} cy={r1(Math.sin(((i + 0.5) / 24) * Math.PI * 2 - Math.PI / 2) * 264)} r="13" fill={i % 2 ? "var(--accent)" : ring[2]} strokeWidth="4" />)}
      {Array.from({ length: 12 }, (_, i) => <path key={`b${i}`} d={wedge(i, 12, 120, 205, 48)} fill={[ring[2], "var(--primary)", ring[3]][i % 3]} strokeWidth="6" />)}
      {Array.from({ length: 12 }, (_, i) => { const a = ((i + 0.5) / 12) * Math.PI * 2 - Math.PI / 2; return <ellipse key={`e${i}`} cx={r1(Math.cos(a) * 176)} cy={r1(Math.sin(a) * 176)} rx="34" ry="17" transform={`rotate(${r1((a * 180) / Math.PI)} ${r1(Math.cos(a) * 176)} ${r1(Math.sin(a) * 176)})`} fill={i % 2 ? "var(--accent)" : "var(--secondary)"} strokeWidth="5" />; })}
      <circle r="122" fill={open ? "var(--lead)" : "var(--accent)"} strokeWidth="8" />
      {open ? null : Array.from({ length: 8 }, (_, i) => <path key={i} d={wedge(i, 8, 30, 118)} fill={i % 2 ? "var(--primary)" : "var(--secondary)"} strokeWidth="6" />)}
    </g>
  );
}
/** Irregular panes for pictures' borders and empty projects. */
function Panes({ seed, w = 600, h = 400, nx = 7, ny = 5 }) {
  const rnd = seeded(seed);
  const p = Array.from({ length: ny + 1 }, (_, y) => Array.from({ length: nx + 1 }, (_, x) => [r1((x / nx) * w + (x && x < nx ? (rnd() - 0.5) * (w / nx) * 0.8 : 0)), r1((y / ny) * h + (y && y < ny ? (rnd() - 0.5) * (h / ny) * 0.8 : 0))]));
  return (
    <g stroke="var(--lead)" strokeWidth="7" strokeLinejoin="round">
      {Array.from({ length: nx * ny }, (_, i) => { const x = i % nx; const y = Math.floor(i / nx); const [a, b, c, e] = [p[y][x], p[y][x + 1], p[y + 1][x + 1], p[y + 1][x]]; const k = rnd() > 0.5; const f = () => GLASS[Math.floor(rnd() * GLASS.length)]; return <g key={i}><path d={k ? `M${a}L${b}L${c}Z` : `M${a}L${b}L${e}Z`} fill={f()} /><path d={k ? `M${a}L${c}L${e}Z` : `M${b}L${c}L${e}Z`} fill={f()} /></g>; })}
    </g>
  );
}

const CSS = `
.rosewindow{font-family:"EB Garamond",serif;font-size:1.3125rem;line-height:1.5;--lead:#0d0b12}
.rosewindow h1,.rosewindow h2,.rosewindow h3,.rosewindow .brand{font-family:var(--display),"UnifrakturCook",serif;font-weight:700;letter-spacing:0}
.rosewindow .nav{position:absolute;inset:0 0 auto;z-index:5;padding:1.1rem clamp(1rem,4vw,4rem)}
.rosewindow .brand{font-size:1.6rem}
.rosewindow .cta{background:var(--accent);color:#17101f;padding:.6rem 1.4rem;font-weight:600;display:inline-block;clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,10px 100%,0 50%);padding-inline:1.8rem}
.rosewindow .sec{padding:clamp(4.5rem,8vw,7.5rem) clamp(1rem,5vw,5rem)}
.rosewindow .sec-hero{min-height:max(100svh,44rem);padding-block:6rem 3rem;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);align-items:center;gap:2rem;overflow:hidden}
.rosewindow .light{position:absolute;right:-10%;top:-20%;width:90%;height:140%;background:conic-gradient(from 230deg at 72% 45%,transparent 0 2%,color-mix(in srgb,var(--accent) 34%,transparent) 5%,transparent 8% 11%,color-mix(in srgb,var(--primary) 38%,transparent) 14%,transparent 17% 19%,color-mix(in srgb,var(--secondary) 45%,transparent) 22%,transparent 26%);filter:blur(18px);-webkit-mask:linear-gradient(90deg,#0000 4%,#000 45%);mask:linear-gradient(90deg,#0000 4%,#000 45%);pointer-events:none}
.rosewindow .rose{position:relative;width:min(100%,86vh);justify-self:end;margin-right:-3vw}
.rosewindow .rose svg{display:block;width:100%}
.rosewindow .rose::before{content:"";position:absolute;inset:3%;border-radius:50%;box-shadow:0 0 90px 10px color-mix(in srgb,var(--primary) 60%,transparent)}
.rosewindow .rose svg{position:relative}
.rosewindow .spin{will-change:transform;animation:rosewindow-turn 240s linear infinite}
@keyframes rosewindow-turn{to{transform:rotate(360deg)}}
.rosewindow .rose img{position:absolute;inset:31.5%;width:37%;height:37%;object-fit:cover;border-radius:50%}
.rosewindow h1{font-size:clamp(4rem,10.5vw,10.8rem);line-height:.82;margin-bottom:1.6rem;position:relative}
.rosewindow .who{position:relative;z-index:2}
.rosewindow .role{font-size:clamp(1.5rem,2.3vw,2.1rem);line-height:1.2;margin-bottom:.8rem}
.rosewindow .who .row{display:flex;flex-wrap:wrap;gap:1rem 1.8rem;align-items:center;margin-top:1.6rem}
.rosewindow h2{font-size:clamp(3.2rem,8vw,7.4rem);line-height:.88;margin-bottom:clamp(1.8rem,4vw,3.4rem)}
.rosewindow h3{font-size:2.1rem;line-height:1}
.rosewindow .bays{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15.5rem),1fr));gap:4rem clamp(1.5rem,3vw,2.8rem)}
.rosewindow .bay .lancet{position:relative;aspect-ratio:4/5.4;margin-bottom:1.6rem;filter:drop-shadow(0 22px 40px rgba(0,0,0,.4))}
.rosewindow .lancet>svg,.rosewindow .lancet .cover{position:absolute;inset:0;width:100%;height:100%}
.rosewindow .lancet .shape{position:absolute;inset:0;clip-path:url(#rosewindow-arch);background:var(--lead)}
.rosewindow .lancet .cover{inset:13% 14% 7%;width:auto;height:auto;clip-path:url(#rosewindow-arch);background:var(--lead);border:0}
.rosewindow .lancet .cover img{filter:saturate(1.35) contrast(1.05)}
.rosewindow .lancet .cover::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent calc(50% - 3px),var(--lead) 0 calc(50% + 3px),transparent 0),linear-gradient(transparent calc(38% - 3px),var(--lead) 0 calc(38% + 3px),transparent 0),linear-gradient(transparent calc(69% - 3px),var(--lead) 0 calc(69% + 3px),transparent 0);pointer-events:none}
.rosewindow .bay h3{font-size:clamp(2rem,2.6vw,2.5rem);margin-bottom:.8rem}
.rosewindow .bays>.bay:nth-child(even){margin-top:clamp(0rem,6vw,6rem)}
.rosewindow .sec-about,.rosewindow .sec-services,.rosewindow .trio,.rosewindow .sec-testimonials{background:var(--cardBackground);color:var(--ink);--textSecondary:color-mix(in srgb,var(--ink) 78%,var(--cardBackground));--ink:#1c1526}
.rosewindow .sec-about{background:radial-gradient(60% 60% at 90% 10%,color-mix(in srgb,var(--accent) 50%,transparent),transparent),radial-gradient(45% 60% at 70% 100%,color-mix(in srgb,var(--primary) 34%,transparent),transparent),radial-gradient(45% 60% at 100% 65%,color-mix(in srgb,var(--secondary) 36%,transparent),transparent),var(--cardBackground)}
.rosewindow .sec-about .g{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:3rem 6rem;align-items:center}
.rosewindow .sec-about .g>.arch{aspect-ratio:3/4;clip-path:url(#rosewindow-arch);background:var(--lead);padding:14px}
.rosewindow .arch img{width:100%;height:100%;object-fit:cover;clip-path:url(#rosewindow-arch)}
.rosewindow .say{font-size:clamp(1.8rem,3.2vw,2.9rem);line-height:1.15;font-style:italic}
.rosewindow .yrs b{font-size:3.4rem;line-height:1;font-weight:500}
.rosewindow .gems{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:2rem 1.4rem;text-align:center}
.rosewindow .gem svg{display:block;width:100%;max-width:10rem;margin:0 auto .8rem}
.rosewindow .gem b{display:block;line-height:1.15;font-weight:600}
.rosewindow .gem small{color:var(--textSecondary);font-size:1.05rem}
.rosewindow .ladder{display:grid;gap:0;max-width:70rem}
.rosewindow .ladder article{display:grid;grid-template-columns:3.6rem minmax(0,1fr) minmax(0,1.3fr);gap:.4rem 2.2rem;padding-bottom:3rem;position:relative}
.rosewindow .ladder article::before{content:"";position:absolute;left:1.8rem;top:3.4rem;bottom:0;width:6px;margin-left:-3px;background:linear-gradient(var(--c),var(--n))}
.rosewindow .ladder article:last-child::before{display:none}
.rosewindow .ladder svg{width:3.6rem}
.rosewindow .svc,.rosewindow .trio>.mini{border:0;padding:2rem 1.8rem;background:color-mix(in srgb,#fff 55%,var(--cardBackground));border-top:12px solid;border-image:linear-gradient(90deg,var(--primary) 0 24%,var(--lead) 0 25%,var(--accent) 0 49%,var(--lead) 0 50%,var(--secondary) 0 74%,var(--lead) 0 75%,var(--primary) 0) 1}
.rosewindow .sec-services .items{gap:1.6rem}
.rosewindow .sec-testimonials .quote{text-align:center;justify-items:center}
.rosewindow .sec-testimonials h2{text-align:center}
.rosewindow .quote blockquote{font-size:clamp(1.7rem,2.6vw,2.4rem);line-height:1.2;font-style:italic}
.rosewindow .reach-mail{font-size:clamp(1.5rem,2.6vw,2.2rem)}
.rosewindow .sec-contact{overflow:hidden}
.rosewindow .band{position:absolute;left:0;right:0;top:0;width:100%;height:44px}
.rosewindow .socials a{border-radius:50%}.rosewindow .socials .wide a{border-radius:99px}
.rosewindow .form{--formText:#1c1526;--formMuted:#4d4359;--onPrimary:#fff}
@media(max-width:800px){
.rosewindow .sec-hero{grid-template-columns:1fr;padding-top:5rem;gap:1.4rem}
.rosewindow .rose{order:-1;width:106vw;margin:-1rem -8vw 0;justify-self:center}
.rosewindow .sec-about .g{grid-template-columns:1fr}
.rosewindow .ladder article{grid-template-columns:3.6rem minmax(0,1fr)}
.rosewindow .ladder .xb{grid-column:2}
}
/* testimonials */
.rosewindow .sec-testimonials .items{gap:2.4rem;max-width:66rem;margin-inline:auto}
.rosewindow .sec-testimonials .quote{background:var(--background);color:var(--text);--textSecondary:var(--textSecondary0,#d9cfe6);border-radius:50% 50% 0 0/38% 38% 0 0;padding:clamp(5rem,9vw,8rem) clamp(1.8rem,3.5vw,3.2rem) 2.4rem;box-shadow:inset 0 0 0 8px var(--background),inset 0 0 0 14px var(--primary),inset 0 0 0 20px var(--background),inset 0 0 0 23px var(--accent);align-content:center;min-height:27rem}
.rosewindow .sec-testimonials .quote:nth-child(even){box-shadow:inset 0 0 0 8px var(--background),inset 0 0 0 14px var(--secondary),inset 0 0 0 20px var(--background),inset 0 0 0 23px var(--accent)}
.rosewindow .sec-testimonials .stars{color:var(--accent)}
@media(max-height:480px){.rosewindow .sec-hero{grid-template-columns:minmax(0,1fr) auto;padding-top:4.2rem;min-height:0}.rosewindow .rose{order:2;width:min(46vw,84vh);margin:0}}`;

const Gem = ({ s, i }) => {
  const n = 6 + (i % 3) * 2;
  const lit = Math.round(strength(s) * n);
  return <svg viewBox="-104 -104 208 208" aria-hidden="true"><circle r="102" fill="var(--lead)" /><g stroke="var(--lead)" strokeWidth="6">{Array.from({ length: n }, (_, k) => <path key={k} d={wedge(k, n, 34, 94)} fill={k < lit ? GLASS[(i + (k % 2) * 3) % 8] : "color-mix(in srgb,var(--background),#fff 16%)"} />)}<circle r="32" fill="var(--accent)" /></g></svg>;
};

export function RosewindowTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();

  const map = {
    ...listSections(d, { services: "By commission", education: "Learning", credentials: "Honours", testimonials: "In their words", publications: "Letters" }, { cta: "Begin a piece" }),
    hero: (
      <Sec id="hero" d={d}>
        <div className="light" aria-hidden="true" />
        <div className="who"><h1 style={{ "--n": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1><p className="role">{d.headline}</p>{d.tagline ? <p>{d.tagline}</p> : null}<div className="row"><Resume d={d} className="cta" /><Available d={d} /></div></div>
        <div className="rose"><svg viewBox="-302 -302 604 604" className={merged.turning ? "spin" : ""} aria-hidden="true"><Rose seed={d.name} open={Boolean(d.avatar)} /></svg><Pic src={d.avatar} alt={d.name} eager /></div>
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Windows">
        <div className="bays">{d.projects.map((p, i) => <article className="bay" key={i}><div className="lancet"><div className="shape"><svg viewBox="0 0 600 810" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true"><Panes seed={p.title} h={810} nx={6} ny={9} /></svg></div>{p.cover ? <Cover p={p} view={view} /> : null}</div><h3>{p.title}</h3><ProjectBits p={p} view={view} visit="Look closer" /></article>)}</div>
      </Sec>
    ) : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="The glazier"><div className="g"><Story d={d} />{d.photo ? <div className="arch"><Pic src={d.photo} alt="" /></div> : null}</div></Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="Lit from within"><div className="gems">{d.skills.map((s, i) => <div className="gem" key={i}><Gem s={s} i={i} /><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div>)}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Years of light"><div className="ladder">{d.experience.map((x, i) => <article key={i} style={{ "--c": GLASS[i % 3], "--n": GLASS[(i + 1) % 3] }}><svg viewBox="-104 -104 208 208" aria-hidden="true"><circle r="102" fill="var(--lead)" stroke="var(--c)" strokeWidth="6" />{[0, 1, 2, 3].map((k) => <path key={k} d={wedge(k, 4, 10, 88)} fill={k % 2 ? "var(--c)" : "var(--n)"} stroke="var(--lead)" strokeWidth="9" />)}</svg><div><h3>{x.role}</h3><p>{x.company}</p><time>{span(x)}</time></div><XpBits x={x} /></article>)}</div></Sec> : null,
    contact: <Contact send="Send the letter" d={d} title="Write" look="wide" before={<svg className="band" viewBox="0 0 1440 44" preserveAspectRatio="none" aria-hidden="true"><Panes seed="band" w={1440} h={44} nx={26} ny={1} /></svg>} />,
  };

  return (
    <Shell name="rosewindow" css={CSS} fonts={["EB Garamond", merged.displayFont]} vars={displayVars(merged)} view={view} viewport={previewViewport}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true"><clipPath id="rosewindow-arch" clipPathUnits="objectBoundingBox"><path d="M0 1V.4C0 .22.22.08.5 0C.78.08 1 .22 1 .4V1Z" /></clipPath></svg>
      <Nav d={d} max={4} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
