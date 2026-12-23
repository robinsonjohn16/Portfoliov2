// @ts-nocheck
"use client";

/** Monolith: the page is poured concrete. Letters and stairs show only by the shadows a moving light throws. */
import { useEffect, useRef } from "react";
import {
  Available, Cover, CredItem, EduItem, Foot, Form, Highlights, Languages, Level, Nav, Pic, ProjectBits, PubItem, Quote, Reach,
  Resume, Sec, Sections, Shell, Socials, SvcItem, XpBits, Years, colorVars, credits, fitWords, span, strength, usePortfolio, useViewer, words, Contact, canContact,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const cast = (n, step, color) => Array.from({ length: n }, (_, i) => `calc(var(--lx)*${(i + 1) * step}px) calc(var(--ly)*${(i + 1) * step}px) 0 ${color}`).join(",");
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 -.12'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E")`;

const CSS = `
.monolith{--cardBackground:color-mix(in srgb,var(--text) 6%,var(--background))}
.monolith{--lx:.8;--ly:.75;--shade:color-mix(in srgb,var(--background),#000 34%);--lit:color-mix(in srgb,var(--background),#fff 38%);font-family:"Archivo",sans-serif;font-size:1.0625rem;font-stretch:100%;background:var(--background) ${GRAIN};}
.monolith .nav{position:absolute;inset:0 0 auto;z-index:5;padding:1.2rem clamp(1.2rem,4vw,4rem);font-weight:600}
.monolith .cta{background:var(--text);color:var(--background);padding:.75rem 1.3rem;font-weight:700}
.monolith h1,.monolith h2{font-family:var(--display),"Archivo",sans-serif;font-stretch:125%;font-weight:900;text-transform:uppercase;letter-spacing:-.035em}
.monolith .sec{padding:clamp(4.5rem,10vw,9rem) clamp(1.2rem,4vw,4rem)}
.monolith .sec-hero{min-height:100svh;padding-top:6.5rem;padding-bottom:2.5rem;display:grid;grid-template-rows:1fr auto;gap:2rem;overflow:hidden}
.monolith h1{line-height:.84;align-self:center;color:var(--lit);text-shadow:${cast(46, 2.2, "var(--shade)")}}
.monolith h1 span{display:block}
.monolith h1 span+span{text-align:right}
.monolith .base{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) auto;gap:2rem;align-items:end;position:relative}
.monolith .role{font-size:clamp(1.35rem,2.2vw,2rem);font-weight:700;line-height:1.15;letter-spacing:-.01em}
.monolith .avail{font-weight:600}
.monolith .avail::before{content:"";display:inline-block;width:.7em;height:.7em;background:var(--primary);margin-right:.55em}
.monolith h2{font-size:clamp(2.4rem,7vw,6.4rem);line-height:.9;color:var(--lit);text-shadow:${cast(18, 1.5, "var(--shade)")};margin-bottom:clamp(2.5rem,6vw,5rem)}
.monolith .trio{background:var(--shade);--textSecondary:var(--text)}
.monolith .trio>.mini{background:var(--background);padding:2rem 1.8rem 2.4rem;box-shadow:${cast(14, 1.5, "color-mix(in srgb,var(--shade),#000 45%)")}}
.monolith .sec-services{background:var(--secondary);color:var(--accent);--textSecondary:var(--accent)}
.monolith .sec-services .walls>*{border-color:var(--primary)}
.monolith .sec-services :is(.svc-cta){text-decoration-color:var(--primary)}
.monolith .mini>h2{font-size:clamp(1.4rem,1.9vw,1.9rem);letter-spacing:-.02em;text-shadow:${cast(9, 1.3, "var(--shade)")}}
.monolith h3{font-weight:800;font-size:1.35rem;letter-spacing:-.015em;line-height:1.15}
.monolith .slab{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:1.5rem 2.5rem;margin-bottom:clamp(4rem,9vw,8rem);align-items:end}
.monolith .slab .cover{grid-column:1/9;aspect-ratio:16/10;background:var(--shade);box-shadow:${cast(22, 1.6, "var(--shade)")}}
.monolith .slab .txt{grid-column:9/13;display:grid;gap:1rem}
.monolith .slab:nth-child(even) .cover{grid-column:6/13;aspect-ratio:4/3;order:2}
.monolith .slab:nth-child(even) .txt{grid-column:2/6}
.monolith .slab .cover img{filter:grayscale(1) contrast(1.08);transition:filter .5s}
.monolith .slab .cover:hover img{filter:none}
.monolith .slab h3{font-size:clamp(1.6rem,2.8vw,2.7rem);font-stretch:112%}
.monolith .mass{position:absolute;inset:0;display:grid;grid-template-columns:repeat(5,1fr);align-items:end;gap:0 5%;padding:0 9%;background:linear-gradient(var(--background),var(--shade))}
.monolith .mass i{background:var(--lit);box-shadow:${cast(16, 1.6, "var(--shade)")}}
.monolith .sec-about .g{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(2rem,6vw,6rem);align-items:start}
.monolith .sec-about .g>img{width:100%;aspect-ratio:4/5;object-fit:cover;filter:grayscale(1) contrast(1.05);box-shadow:${cast(22, 1.6, "var(--shade)")}}
.monolith .me{width:120px;height:120px;object-fit:cover;filter:grayscale(1);margin-bottom:1.6rem}
.monolith .say{font-size:clamp(1.5rem,2.7vw,2.5rem);line-height:1.18;font-weight:700;letter-spacing:-.02em;margin-bottom:2rem}
.monolith .copy{display:grid;gap:1.1rem;max-width:62ch;margin-bottom:2rem}
.monolith .yrs{display:flex;align-items:baseline;gap:.8rem;margin:2rem 0 1rem}
.monolith .yrs b{font-size:5rem;line-height:1;font-weight:900;font-stretch:125%;letter-spacing:-.05em}
.monolith .stairs{display:grid;gap:0}
.monolith .step{margin-left:calc(var(--i)*min(9vw,8rem));max-width:62rem;background:var(--lit);padding:1.8rem 2rem 2.2rem;display:grid;grid-template-columns:8rem 1fr;gap:1rem 2rem;box-shadow:${cast(20, 1.6, "var(--shade)")};margin-bottom:1.2rem}
.monolith .step time{font-weight:800;font-size:1.1rem}
.monolith .pillars{display:flex;flex-wrap:wrap;align-items:flex-end;gap:2.2rem clamp(1rem,2.5vw,2.4rem)}
.monolith .pillar{flex:1 1 9rem;max-width:15rem}
.monolith .pillar i.p{display:block;width:clamp(2.6rem,5vw,4.4rem);background:var(--lit);box-shadow:${cast(16, 1.4, "var(--shade)")};margin-bottom:2.2rem}
.monolith .pillar b{display:block;line-height:1.2}
.monolith .pillar small{display:block;font-size:.88rem;color:var(--textSecondary)}
.monolith .walls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:3.2rem 3rem}
.monolith .walls>*{border-top:10px solid var(--text);padding-top:1.3rem}
.monolith .quote blockquote{font-size:1.3rem;line-height:1.35;font-weight:600}
.monolith .quote-pic{border-radius:0;filter:grayscale(1)}
.monolith .stars{color:var(--text)}
.monolith .sec-contact{background:var(--text);color:var(--background)}
.monolith .sec-contact h2{color:var(--background);text-shadow:none}
.monolith .sec-contact .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));gap:3rem 6rem}
.monolith .reach{font-size:1.2rem;margin-bottom:2rem}
.monolith .reach-mail{font-size:clamp(1.3rem,2.4vw,2rem);font-weight:800}
.monolith .form{--cardBackground:var(--lit);--formText:var(--text);--onPrimary:var(--text)}
.monolith .sec-contact{padding-bottom:0;overflow:hidden}
.monolith .foot{padding-bottom:1.5rem}
.monolith .giant{font-stretch:125%;font-weight:900;text-transform:uppercase;letter-spacing:-.05em;line-height:.74;color:color-mix(in srgb,var(--text),var(--background) 22%);white-space:nowrap;margin:4rem 0 -.06em -.04em}
@media(max-width:800px){
.monolith .base{grid-template-columns:1fr;gap:1.2rem}
.monolith .slab .cover,.monolith .slab .txt,.monolith .slab:nth-child(even) .cover,.monolith .slab:nth-child(even) .txt{grid-column:1/-1;order:0}
.monolith .sec-about .g{grid-template-columns:1fr}
.monolith .slab{column-gap:0}
.monolith .step{grid-template-columns:1fr;margin-left:calc(var(--i)*.7rem);padding:1.4rem}
.monolith h1{text-shadow:${cast(26, 1.3, "var(--shade)")};font-size:min(15vw,20vh,var(--fw))!important;letter-spacing:-.06em}
.monolith .sec-hero{min-height:88svh}
.monolith h1 span+span{text-align:left}
.monolith .pillar{flex-basis:28%}
}
/* testimonials */
.monolith .sec-testimonials .items{grid-template-columns:minmax(0,1fr);gap:clamp(2.5rem,5vw,4.5rem)}
.monolith .sec-testimonials .quote{border:0;padding:0;gap:1.2rem;max-width:62rem}
.monolith .sec-testimonials .quote:nth-child(even){margin-left:auto;text-align:right;justify-items:end}
.monolith .sec-testimonials blockquote{font-family:var(--display),"Archivo",sans-serif;font-stretch:115%;font-weight:800;font-size:clamp(1.7rem,3.9vw,3.5rem);line-height:1.04;letter-spacing:-.03em;text-wrap:balance}
@media(max-width:800px){.monolith .sec-hero{min-height:0;padding-top:5.6rem}.monolith h1{padding-block:clamp(1.5rem,9svh,5rem) 2.5rem}.monolith .pillar{flex:0 0 calc(50% - .5rem);max-width:none}}
.monolith .sec-services{background-color:color-mix(in srgb,var(--secondary) 86%,#000)}
/* contact form */
.monolith .sec-contact .form{background:color-mix(in srgb,var(--background),#fff 8%);color:#1d1c1a;--formText:#1d1c1a;--formMuted:#1d1c1a;--cardBackground:#ffffffb0;--cardBorder:#1d1c1a;padding:clamp(1.5rem,3vw,2.6rem);box-shadow:1px 1px 0 #000,2px 2px 0 #0b0b0a,4px 4px 0 #0b0b0a,6px 6px 0 #0b0b0a,8px 8px 0 #0b0b0a,10px 10px 0 #0b0b0a,12px 12px 0 #0b0b0a,14px 14px 0 #0b0b0a,16px 16px 0 #0b0b0a}`;

export function MonolithTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const hero = useRef(null);

  useEffect(() => {
    if (!merged.movingLight || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = hero.current?.closest(".monolith");
    const move = (e) => {
      root.style.setProperty("--lx", ((0.5 - e.clientX / window.innerWidth) * 2).toFixed(3));
      root.style.setProperty("--ly", (0.35 + (1 - e.clientY / window.innerHeight) * 0.6).toFixed(3));
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [merged.movingLight]);

  const map = {
    hero: (
      <Sec id="hero" d={d}>
        <h1 ref={hero} style={{ ...fitWords(d.name, { w: 80, ratio: 0.93, h: 62 }), "--fw": `${Math.round(1000 / Math.max(4, ...words(d.name).map((w) => w.length))) / 10}vw` }}>{words(d.name).map((w, i) => <span key={i}>{w} </span>)}</h1>
        <div className="base">
          <div><p className="role">{d.headline}</p>{d.tagline ? <p>{d.tagline}</p> : null}</div>
          <Available d={d} />
          <Resume d={d} className="cta" />
        </div>
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Built">
        {d.projects.map((p, i) => (
          <article className="slab" key={i}>
            <Cover p={p} view={view} art={<span className="mass">{[0, 1, 2, 3, 4].map((n) => <i key={n} style={{ height: `${30 + ((i * 37 + n * 53) % 60)}%` }} />)}</span>} />
            <div className="txt"><h3>{p.title}</h3><ProjectBits p={p} view={view} /></div>
          </article>
        ))}
      </Sec>
    ) : null,
    about: d.about.summary || d.paragraphs.length || d.about.aboutImage ? (
      <Sec id="about" d={d} title="Ground">
        <div className="g">
          <Pic src={d.photo} alt={d.name} />
          <div>
            {d.avatar && d.avatar !== d.photo ? <Pic src={d.avatar} alt={d.name} className="me" /> : null}
            {d.about.summary ? <p className="say">{d.about.summary}</p> : null}
            <div className="copy">{d.paragraphs.map((x, i) => <p key={i}>{x}</p>)}</div>
            <Highlights d={d} /><Years d={d} /><Languages d={d} />
          </div>
        </div>
      </Sec>
    ) : null,
    skills: d.skills.length ? (
      <Sec id="skills" d={d} title="Load bearing">
        <div className="pillars">{d.skills.map((s, i) => <div className="pillar" key={i}><i className="p" style={{ height: `${Math.round(strength(s) * strength(s) * 22)}rem` }} /><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div>)}</div>
      </Sec>
    ) : null,
    experience: d.experience.length ? (
      <Sec id="experience" d={d} title="Steps">
        <div className="stairs">{d.experience.map((x, i) => <article className="step" key={i} style={{ "--i": Math.min(i, 4) }}><time>{span(x)}</time><div><h3>{x.role}</h3><p>{x.company}</p><XpBits x={x} /></div></article>)}</div>
      </Sec>
    ) : null,
    services: d.services.length ? <Sec id="services" d={d} title="Commission"><div className="walls">{d.services.map((x, i) => <SvcItem key={i} x={x} />)}</div></Sec> : null,
    education: d.education.length ? <Sec id="education" className="mini" d={d} title="Foundation"><div className="walls">{d.education.map((x, i) => <EduItem key={i} x={x} />)}</div></Sec> : null,
    credentials: credits(d).length ? <Sec id="credentials" className="mini" d={d} title="Recognition"><div className="walls">{credits(d).map((c, i) => <CredItem key={i} c={c} />)}</div></Sec> : null,
    testimonials: d.testimonials.length ? <Sec id="testimonials" d={d} title="Echo"><div className="walls">{d.testimonials.map((x, i) => <Quote key={i} x={x} />)}</div></Sec> : null,
    publications: d.publications.length ? <Sec id="publications" className="mini" d={d} title="In print"><div className="walls">{d.publications.map((x, i) => <PubItem key={i} x={x} />)}</div></Sec> : null,
    contact: !canContact(d) ? <Contact d={d} /> : (
      <Sec id="contact" d={d} title="Contact">
        <div className="g"><div><Reach d={d} /><Socials d={d} /></div><Form d={d} send="Send it" /></div>
        <Foot d={d} />
        <p className="giant" aria-hidden="true" style={fitWords(d.name, { w: 92, ratio: 0.8, h: 70, stack: false })}>{d.name}</p>
      </Sec>
    ),
  };

  return (
    <Shell name="monolith" css={CSS} fonts={["Archivo", merged.displayFont]} vars={{ ...colorVars(merged), "--display": `"${merged.displayFont}"` }} view={view} viewport={previewViewport}>
      <Nav d={d} max={5} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
