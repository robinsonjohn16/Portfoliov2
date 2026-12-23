// @ts-nocheck
"use client";

/** Till Roll: the name stays fixed on the counter while one long printed receipt scrolls past it. */
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const CSS = `
.tillroll{--cardBorder:color-mix(in srgb,var(--text) 28%,var(--background));--textSecondary:color-mix(in srgb,var(--text) 82%,var(--background));--secondary:var(--text);--accent:var(--text)}
.tillroll{--ink:#19181c;font-family:"DM Mono",monospace;font-size:1.0625rem;line-height:1.5;overflow:clip}
.tillroll h1,.tillroll .brand{font-family:var(--display),"Anton",sans-serif;font-weight:400;letter-spacing:-.01em}
.tillroll h2,.tillroll h3{font-family:"DM Mono",monospace;font-weight:500;letter-spacing:-.02em}
.tillroll .nav{position:absolute;left:0;top:0;width:calc(100% - min(47vw,46rem));z-index:6;padding:1.1rem clamp(1rem,3vw,2.6rem)}
.tillroll .nav .brand{font-size:1.35rem;line-height:1}
.tillroll .nav .nav-links{margin:0 auto 0 0;gap:1.2rem}
.tillroll .nav .nav-cta{padding:.6rem 1rem}
.tillroll .cta{background:var(--text);color:var(--background);padding:.85rem 1.4rem;font-weight:500;display:inline-block}
.tillroll main{display:grid;grid-template-columns:minmax(0,1fr) min(47vw,46rem)}
.tillroll main>*{grid-column:2}
.tillroll main>.sec-hero{grid-column:1;grid-row:1/span 40;position:sticky;top:0;height:100svh;min-height:40rem;align-self:start;padding:5rem 0 2.2rem clamp(1rem,3vw,2.6rem);display:grid;grid-template-rows:1fr auto;gap:1.4rem;overflow:hidden}
.tillroll h1{padding-right:.12em;align-self:center;font-size:min(calc(47vw/(var(--n)*.42)),calc(62svh/var(--l)));line-height:.92;color:var(--text)}
.tillroll h1 span{display:block}
.tillroll .low{display:grid;grid-template-columns:auto minmax(0,1fr);gap:1.6rem;align-items:end;padding-right:2rem}
.tillroll .low img{width:clamp(8rem,13vw,12rem);aspect-ratio:.82;object-fit:cover;filter:grayscale(1) contrast(1.5);mix-blend-mode:multiply}
.tillroll .role{font-size:clamp(1.15rem,1.6vw,1.45rem);line-height:1.25;font-weight:500;margin-bottom:.5rem}
.tillroll .low .cta{margin-top:1rem}
.tillroll main>:not(.sec-hero){background:linear-gradient(90deg,rgba(0,0,0,.07),transparent 5% 95%,rgba(0,0,0,.07)),var(--cardBackground);color:var(--ink);--textSecondary:#55525c;--cardBorder:var(--ink);margin-right:clamp(1rem,3vw,2.6rem);padding:2.8rem clamp(1.2rem,2.6vw,2.4rem);filter:none}
.tillroll main>.trio{display:block;padding-block:0}
.tillroll .trio>.mini{padding:2.6rem 0}
.tillroll .slot{position:absolute;right:0;top:0;z-index:5;width:min(47vw,46rem);height:44px;background:linear-gradient(#3b3942,#19181c 60%);border-radius:0 0 12px 12px;box-shadow:0 10px 14px rgba(0,0,0,.35)}
.tillroll .slot::after{content:"";position:absolute;left:0;right:calc(clamp(1rem,3vw,2.6rem) - 8px);bottom:9px;height:8px;margin-left:-8px;background:#000;border-radius:9px;left:16px}
.tillroll main>.sec-hero+*{padding-top:6rem}
.tillroll .sec:not(.sec-hero)+.sec::before,.tillroll .trio .sec::before,.tillroll .trio::before,.tillroll .trio+.sec::before{content:"";position:absolute;left:clamp(1.2rem,2.6vw,2.4rem);right:clamp(1.2rem,2.6vw,2.4rem);top:0;border-top:3px dashed var(--ink)}
.tillroll .trio .sec::before{left:0;right:0}.tillroll .trio{position:relative}.tillroll .trio::before{display:none}
.tillroll h2{font-size:clamp(1.9rem,3vw,2.8rem);line-height:1;text-align:center;margin-bottom:1.8rem}
.tillroll h2::before{content:"*** "}.tillroll h2::after{content:" ***"}
.tillroll h3{font-size:1.25rem;line-height:1.2}
.tillroll .item{padding:0 0 2.6rem}
.tillroll .ln{display:flex;align-items:baseline;gap:.6rem;margin-bottom:.7rem}
.tillroll .ln h3{font-size:clamp(1.35rem,2vw,1.8rem)}
.tillroll .ln::before{content:"";order:1;flex:1;min-width:1rem;border-bottom:3px dotted var(--ink)}
.tillroll .ln b{order:2;font-weight:500;white-space:nowrap}
.tillroll .item .cover{aspect-ratio:16/10;margin-bottom:1rem;background:#fff}
.tillroll .item .cover img{filter:grayscale(1) contrast(2.1) brightness(1.18);mix-blend-mode:multiply}
.tillroll .item .cover::after{content:"";position:absolute;inset:0;background:radial-gradient(var(--cardBackground) 28%,transparent 32%) 0 0/4px 4px;opacity:.6;pointer-events:none}
.tillroll .item .cover svg{width:100%;height:100%;display:block}
.tillroll .say{font-size:clamp(1.35rem,2.1vw,1.9rem);line-height:1.3;font-weight:500}
.tillroll .yrs b{font-family:var(--display),sans-serif;font-weight:400;font-size:5rem;line-height:1}
.tillroll .codes{display:grid;gap:1.2rem}
.tillroll .code{display:grid;grid-template-columns:minmax(0,11rem) minmax(0,1fr);gap:1.2rem;align-items:center;line-height:1.25}
.tillroll .code b{font-weight:500}
.tillroll .code small{display:block;font-size:.98rem;color:var(--textSecondary)}
.tillroll .code svg{display:block;height:50px;width:calc(16% + var(--s)*84%)}
.tillroll .job{padding-bottom:1.8rem}
.tillroll .sec-services .items,.tillroll .sec-testimonials .items{display:grid;grid-template-columns:minmax(0,1fr);gap:2rem}
.tillroll .svc-price b{font-size:1.5rem;font-weight:500}
.tillroll .quote blockquote{font-size:clamp(1.25rem,1.8vw,1.6rem);line-height:1.35;font-weight:500}
.tillroll .quote-pic{filter:grayscale(1) contrast(1.5);border-radius:0}
.tillroll .contact-grid{grid-template-columns:minmax(0,1fr)}
.tillroll .reach-mail{font-size:clamp(1.15rem,1.7vw,1.5rem)}
.tillroll .form{--onPrimary:#fff;--cardBackground:#fff}
.tillroll .foot{text-align:center;padding-top:2rem}
.tillroll .bars{display:block;width:100%;height:96px;margin-top:2.4rem}
.tillroll .tear{grid-column:2;height:16px;padding:0!important;margin-bottom:4rem;background:conic-gradient(from 135deg at 50% 0,var(--cardBackground) 90deg,#0000 0) 0 0/22px 16px!important}
@media(max-width:1360px){.tillroll .nav .nav-links a:nth-child(n+3){display:none}}
@media(max-width:900px){
.tillroll .nav{width:100%}.tillroll .slot{display:none}
.tillroll main{grid-template-columns:minmax(0,1fr)}
.tillroll main>*,.tillroll main>.sec-hero{grid-column:1}
.tillroll main>.sec-hero{grid-row:auto;position:relative;height:auto;min-height:calc(100svh - 3rem);padding:5.4rem 1rem 2.4rem}
.tillroll h1{padding-right:0;font-size:min(calc(90vw/(var(--n)*.46)),calc(58svh/var(--l)))}
.tillroll .low{padding:0}
.tillroll main>:not(.sec-hero){margin:0 .8rem}
.tillroll main>.sec-hero+*{padding-top:3rem;box-shadow:0 -12px 0 #19181c}
.tillroll .code{grid-template-columns:minmax(0,1fr);gap:.4rem}
}`;

const Bars = ({ seed, n = 46, ...rest }) => { const rnd = seeded(seed); let x = 0; const out = []; for (let i = 0; i < n; i++) { const w = 1 + Math.floor(rnd() * 4); out.push(<rect key={i} x={x} width={w} height="10" />); x += w + 1 + Math.floor(rnd() * 3); } return <svg viewBox={`0 0 ${x} 10`} preserveAspectRatio="none" fill="var(--ink)" aria-hidden="true" {...rest}>{out}</svg>; };
/** Art for projects without a picture, printed in characters like an old till. */
const Print = ({ seed }) => { const rnd = seeded(seed); const a = 1 + rnd() * 3; const b = 1 + rnd() * 3; return <svg viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice"><rect width="480" height="300" fill="#fff" />{Array.from({ length: 15 }, (_, y) => Array.from({ length: 24 }, (_, x) => { const v = (Math.sin((x / 24) * 6.3 * a) + Math.cos((y / 15) * 6.3 * b) + Math.sin((x + y) / 4)) / 3; const r = r1(1 + (v + 1) * 5); return <circle key={`${x}-${y}`} cx={x * 20 + 10} cy={y * 20 + 10} r={r} fill="var(--ink)" />; }))}</svg>; };

export function TillrollTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const parts = words(d.name);

  const map = {
    ...listSections(d, { services: "Price list", education: "Paid in study", credentials: "Bonus points", testimonials: "Customer notes", publications: "In print" }, { cta: "Add to order" }),
    hero: (
      <Sec id="hero" d={d}>
        <h1 style={{ "--n": Math.max(3, ...parts.map((w) => w.length)), "--l": Math.max(2, parts.length) }}>{parts.map((w, i) => <span key={i}>{w} </span>)}</h1>
        <div className="low"><Pic src={d.avatar} alt={d.name} eager /><div><p className="role">{d.headline}</p>{d.tagline ? <p>{d.tagline}</p> : null}<Available d={d} /><Resume d={d} className="cta" /></div></div>
      </Sec>
    ),
    projects: d.projects.length ? <Sec id="projects" d={d} title="Items">{d.projects.map((p, i) => <article className="item" key={i}><div className="ln"><h3>{p.title}</h3>{p.years ? <b>{p.years}</b> : null}</div><Cover p={p} view={view} art={<Print seed={p.title} />} /><ProjectBits p={p} view={view} skip="year" visit="View item" /></article>)}</Sec> : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="Served by"><Story d={d} />{d.about.aboutImage && d.about.aboutImage !== d.avatar ? <div className="item" style={{ paddingTop: "1.4rem", paddingBottom: 0 }}><div className="cover" style={{ position: "relative", overflow: "hidden" }}><Pic src={d.about.aboutImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div></div> : null}</Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="In stock"><div className="codes">{d.skills.map((s, i) => <div className="code" key={i} style={{ "--s": strength(s) }}><div><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div><Bars seed={s.name} n={Math.round(8 + strength(s) * 44)} /></div>)}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Order history">{d.experience.map((x, i) => <article className="job" key={i}><div className="ln"><h3>{x.role}</h3><b>{span(x)}</b></div><p>{x.company}</p><XpBits x={x} /></article>)}</Sec> : null,
    contact: <Contact send="Print and send" d={d} title="Thank you" />,
  };

  return (
    <Shell name="tillroll" css={CSS} fonts={["DM Mono", merged.displayFont]} vars={displayVars(merged)} view={view} viewport={previewViewport}>
      <Nav d={d} max={3} />
      <div className="slot" aria-hidden="true" />
      <Sections d={d} map={{ ...map, contact: <div key="contact">{map.contact}{merged.showBarcode ? <Bars seed={d.name} n={70} className="bars" /> : null}</div> }} />
    </Shell>
  );
}
