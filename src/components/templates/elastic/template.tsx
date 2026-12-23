// @ts-nocheck
"use client";

/** Elastic: only type. A variable font stretches under the pointer and widths carry the information. */
import { useRef } from "react";
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const CSS = `
.elastic{--cardBorder:color-mix(in srgb,var(--text) 28%,var(--background));--cardBackground:color-mix(in srgb,var(--text) 6%,var(--background))}
.elastic{font-family:"Anybody","Instrument Sans",sans-serif;font-size:1.1875rem;line-height:1.42;font-weight:450;font-stretch:88%}
.elastic h1,.elastic h2,.elastic h3,.elastic .brand,.elastic .v{font-family:"Anybody",sans-serif;font-weight:900;letter-spacing:-.045em;line-height:.8}
.elastic .nav{padding:1rem clamp(.8rem,2vw,1.8rem)}
.elastic .brand{font-size:1.3rem;letter-spacing:-.02em}
.elastic .cta{background:var(--text);color:var(--background);padding:.75rem 1.5rem;border-radius:0;font-weight:800;display:inline-block;transition:padding .25s}
.elastic .cta:hover{padding-inline:2.6rem}
.elastic .sec{padding:clamp(4rem,8vw,8rem) clamp(.8rem,2vw,1.8rem)}
.elastic .sec-hero{min-height:calc(100svh - 72px);padding-block:0 1.6rem;display:grid;grid-template-rows:1fr auto;gap:1.4rem;overflow:hidden}
.elastic h1{display:grid;align-content:stretch;gap:0;color:var(--primary)}
.elastic h1 .rw{display:flex;overflow:visible;min-height:0;container-type:size;height:calc((100svh - 310px)/var(--l));min-height:9rem;max-height:30rem}
.elastic h1 .rw i{font-style:normal;flex:var(--f,1) 1 0;min-width:0;display:block;position:relative;transition:flex .5s cubic-bezier(.2,.9,.2,1)}
.elastic h1 svg{display:block;width:100%;height:100%;overflow:visible}
.elastic h1 text{font-family:"Anybody",sans-serif;font-weight:900;font-stretch:100%;fill:currentColor}
.elastic .base{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) auto;gap:1.4rem 3rem;align-items:end}
.elastic .role{font-size:clamp(1.5rem,2.9vw,2.8rem);line-height:1;font-weight:800;letter-spacing:-.03em;font-stretch:100%}
.elastic .base img{width:clamp(7rem,11vw,10rem);aspect-ratio:1;object-fit:cover;filter:grayscale(1) contrast(1.2);background:var(--accent)}
.elastic h2{font-size:clamp(3.6rem,13.4vw,14rem);margin-bottom:clamp(1.8rem,4vw,3.6rem);font-stretch:80%;transition:font-stretch .5s,font-variation-settings .5s}
.elastic h2:hover{font-stretch:112%}
.elastic h3{font-size:2.2rem;line-height:.9;letter-spacing:-.03em}
.elastic .sec-projects{background:var(--text);color:var(--background);--textSecondary:var(--background);--cardBorder:var(--background);padding-inline:0}
.elastic .sec-projects>h2{padding-inline:clamp(.8rem,2vw,1.8rem);color:var(--accent)}
.elastic .fold{display:flex;gap:6px;height:min(78svh,44rem);padding-inline:6px}
.elastic .pan{flex:1 1 0;min-width:0;background:var(--c);color:var(--ci);--textSecondary:var(--ci);--cardBorder:var(--ci);position:relative;overflow:hidden;transition:flex-grow .55s cubic-bezier(.2,.8,.2,1)}
.elastic .pan:first-child{flex-grow:4.6}
.elastic .fold:hover .pan,.elastic .fold:focus-within .pan{flex-grow:1}
.elastic .fold .pan:hover,.elastic .fold .pan:focus-within{flex-grow:4.6}
.elastic .fold:hover .pan:focus-within:not(:hover){flex-grow:1}
.elastic .pan .v{position:absolute;left:0;bottom:0;transform-origin:0 100%;transform:translate(100%,0) rotate(-90deg);transform:rotate(-90deg) translate(0,100%);white-space:nowrap;font-size:clamp(2.6rem,5.4vw,5.4rem);line-height:1;padding:0 1.4rem;font-stretch:75%}
.elastic .pan .body{position:absolute;top:0;bottom:0;left:clamp(4.4rem,7.4vw,7.6rem);width:min(50vw,44rem);padding:1.4rem 1.4rem 1.4rem 0;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:1rem}
.elastic .pan .cover{height:100%;background:var(--ci)}
.elastic .pan .cover img{filter:grayscale(1) contrast(1.15)}
.elastic .pan .cover svg{width:100%;height:100%;display:block}
.elastic .sec-about{background:var(--accent);color:var(--text);--textSecondary:var(--text)}
.elastic .story{max-width:none}
.elastic .say{font-weight:900;font-stretch:90%;font-size:clamp(2.2rem,6.4vw,6.8rem);line-height:.88;letter-spacing:-.045em}
.elastic .yrs b{font-weight:900;font-size:clamp(5rem,12vw,12rem);line-height:.8;letter-spacing:-.05em;font-stretch:130%}
.elastic .sec-skills{background:var(--primary);color:var(--onp);--textSecondary:var(--onp);overflow:hidden}
.elastic .stretch{display:grid;gap:.6rem}
.elastic .stretch>div{display:block;border-top:3px solid currentColor;padding-top:.5rem}
.elastic .stretch svg{display:block;height:clamp(3.4rem,8.4vw,8rem);width:calc(24% + var(--s)*76%);overflow:visible}
.elastic .stretch small{display:block;margin:.7rem 0 .2rem;font-size:1rem}
.elastic .stretch text{font-family:"Anybody",sans-serif;font-weight:900;fill:currentColor}
.elastic .cv article{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:.4rem 3rem;padding:1.6rem 0 2.2rem;border-top:3px solid var(--text)}
.elastic .cv h3{font-size:clamp(2.2rem,5vw,5rem);font-stretch:75%;transition:font-stretch .4s}
.elastic .cv article:hover h3{font-stretch:125%}
.elastic .cv p{font-weight:600}
.elastic .sec-services{background:var(--secondary);color:#fff;--textSecondary:#fff}
.elastic .svc{border-top:3px solid currentColor;padding-top:1.1rem}
.elastic .svc-price b{font-weight:900;font-size:2.6rem;line-height:1;letter-spacing:-.04em;font-stretch:125%}
.elastic .quote blockquote{font-weight:800;font-size:clamp(1.9rem,3.8vw,3.8rem);line-height:.96;letter-spacing:-.035em}
.elastic .quote-pic{border-radius:0;filter:grayscale(1)}
.elastic .stars{color:var(--primary)}
.elastic .mini>h2{font-size:3rem;color:var(--primary)}
.elastic .sec-contact{background:var(--text);color:var(--background);--textSecondary:var(--background);--cardBorder:var(--background)}
.elastic .look-wide .reach .reach-mail{font-weight:900;letter-spacing:-.045em;font-size:clamp(1.5rem,5.4vw,5.6rem);color:var(--accent)}
.elastic .form{--cardBackground:var(--background);--formText:var(--text);--formMuted:var(--text);--onPrimary:var(--onp)}
@media(max-width:800px){
.elastic h1 .rw{height:calc((78svh - 12rem)/var(--l))}
.elastic .base{grid-template-columns:minmax(0,1fr) auto}.elastic .base>div:first-child{grid-column:1/-1}
.elastic .fold{flex-direction:column;height:auto}
.elastic .pan,.elastic .fold .pan{flex:none;padding:1.1rem 1rem 1.6rem}
.elastic .pan .v{position:static;transform:none;padding:0;font-size:13vw;line-height:.88;white-space:normal;margin-bottom:1rem}
.elastic .pan .body{position:static;width:auto;padding:0;display:block}
.elastic .pan .cover{height:auto;aspect-ratio:4/3;margin-bottom:1rem}
.elastic .cv article{grid-template-columns:minmax(0,1fr)}
}
/* testimonials */
.elastic .sec-testimonials .items{grid-template-columns:minmax(0,1fr);gap:0}
.elastic .sec-testimonials .quote{border-top:3px solid currentColor;padding:1.4rem 0 2.6rem}
.elastic .sec-testimonials blockquote{font-size:clamp(2rem,6.6vw,6.8rem);line-height:.86;font-stretch:70%;transition:font-stretch .5s}
.elastic .sec-testimonials .quote:nth-child(even) blockquote{font-stretch:115%}
.elastic .sec-testimonials .quote:hover blockquote{font-stretch:95%}
.elastic .pan .v{font-size:min(clamp(2.6rem,5.4vw,5.4rem),calc(min(78svh,44rem)/(var(--n)*.5)))}
.elastic .pan .full{display:none}
@media(min-width:801px){.elastic .pan{container-type:inline-size}.elastic .pan .body>div{transition:opacity .3s}@container (max-width:340px){.elastic .pan .body>div{opacity:0}}.elastic .pan .full{display:block;font-size:clamp(1.7rem,2.6vw,2.6rem);margin-bottom:.8rem}}
@media(max-width:800px){.elastic .pan .v{font-size:13vw}}
.elastic .cta{white-space:nowrap}`;

/** One glyph run scaled to fill its box exactly, whatever the box becomes. */
const Fit = ({ children, wdth = 100 }) => { const n = String(children).length; const w = n * (30 + wdth * 0.42); return <svg viewBox={`0 0 ${w} 74`} preserveAspectRatio="none" aria-hidden="true"><text y="73" textLength={w} lengthAdjust="spacingAndGlyphs" style={{ fontSize: 100, fontStretch: `${wdth}%` }}>{children}</text></svg>; };
const Loops = ({ i }) => <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">{Array.from({ length: 9 }, (_, k) => <ellipse key={k} cx="200" cy="150" rx={30 + k * 26} ry={i % 2 ? 130 - k * 12 : 22 + k * 15} fill="none" stroke="var(--c)" strokeWidth="13" transform={`rotate(${(i + 1) * 14 * (k % 2 ? 1 : 0.4)} 200 150)`} />)}</svg>;

export function ElasticTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const name = useRef(null);
  const parts = words(d.name.toUpperCase()).slice(0, 4);
  const cols = [["var(--primary)", "var(--onp)"], ["var(--accent)", "var(--text)"], ["var(--background)", "var(--text)"], ["var(--secondary)", "#fff"]];
  const rest = (k, n) => 0.7 + Math.abs(Math.sin((k + 1) * 1.7 + n)) * 1.1;

  const stretch = (e) => {
    if (!merged.stretchy || !name.current) return;
    for (const el of name.current.querySelectorAll("i")) {
      const b = el.getBoundingClientRect();
      const dx = Math.abs(e.clientX - (b.left + b.width / 2)) / window.innerWidth;
      el.style.setProperty("--f", (0.45 + 2.6 * Math.exp(-dx * dx * 40)).toFixed(2));
    }
  };
  const settle = () => { for (const el of name.current?.querySelectorAll("i") || []) el.style.setProperty("--f", el.dataset.f); };

  const map = {
    ...listSections(d, { services: "Hire", education: "Studied", credentials: "Won", testimonials: "They said", publications: "Wrote" }, { cta: "Get this" }),
    hero: (
      <Sec id="hero" d={d}>
        <h1 ref={name} aria-label={d.name} style={{ "--l": Math.max(1, parts.length) }} onPointerMove={stretch} onPointerLeave={settle}>{parts.map((w, n) => <span className="rw" key={n} aria-hidden="true">{[...w].map((c, k) => { const f = rest(k, n) * (/[IJ1.'-]/.test(c) ? 0.42 : 1); return <i key={k} data-f={f.toFixed(2)} style={{ "--f": f.toFixed(2) }}><Fit wdth={90}>{c}</Fit></i>; })}</span>)}</h1>
        <div className="base"><div><p className="role">{d.headline}</p></div><div>{d.tagline ? <p>{d.tagline}</p> : null}<Available d={d} /><Resume d={d} className="cta" /></div><Pic src={d.avatar} alt={d.name} eager /></div>
      </Sec>
    ),
    projects: d.projects.length ? <Sec id="projects" d={d} title="Work"><div className="fold">{d.projects.map((p, i) => <article className="pan" key={i} style={{ "--c": cols[i % 4][0], "--ci": cols[i % 4][1] }}><h3 className="v" style={{ "--n": Math.max(8, p.title.length) }}>{p.title}</h3><div className="body"><Cover p={p} view={view} art={<Loops i={i} />} /><div><p className="full" aria-hidden="true">{p.title}</p><ProjectBits p={p} view={view} visit="Open" /></div></div></article>)}</div></Sec> : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="Me"><Story d={d} />{d.about.aboutImage && d.about.aboutImage !== d.avatar ? <Pic src={d.about.aboutImage} alt="" style={{ width: "100%", aspectRatio: "21/9", objectFit: "cover", marginTop: "3rem", filter: "grayscale(1) contrast(1.2)", mixBlendMode: "multiply" }} /> : null}</Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="Range"><div className="stretch">{d.skills.map((s, i) => <div key={i} style={{ "--s": strength(s) }}><span className="sr-only">{s.name}</span><Fit wdth={Math.round(50 + strength(s) * 100)}>{s.name}</Fit><small>{s.category}</small><Level s={s} bar={false} /></div>)}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Jobs"><div className="cv">{d.experience.map((x, i) => <article key={i}><div><h3>{x.role}</h3></div><div><p>{x.company}, {span(x)}</p><XpBits x={x} /></div></article>)}</div></Sec> : null,
    contact: <Contact send="Send it far" d={d} title="Say it" look="wide" />,
  };

  return (
    <Shell name="elastic" css={CSS} fonts={["Anybody"]} vars={{ ...displayVars(merged), "--onp": "#fff" }} view={view} viewport={previewViewport}>
      <Nav d={d} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
