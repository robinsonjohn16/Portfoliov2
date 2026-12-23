// @ts-nocheck
"use client";

/** Departures: a split-flap airport board. Projects are flights, details are boarding passes. */
import { useEffect, useState } from "react";
import {
  Available, Contact, Cover, Go, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, span, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const CSS = `
.departures{font-family:"Barlow",sans-serif;font-size:1.125rem}
.departures h1,.departures h2,.departures h3,.departures .brand{font-family:var(--display),"Barlow Condensed",sans-serif;font-weight:700}
.departures .nav{padding:.7rem clamp(1rem,3vw,2.6rem);font-weight:600;font-size:1.15rem}
.departures .cta{background:var(--text);color:var(--primary);padding:.65rem 1.2rem;border-radius:6px;font-weight:700}
.departures .sec{padding:clamp(3.5rem,7vw,6rem) clamp(1rem,3vw,2.6rem)}
.departures .sec-hero{padding-top:.4rem;padding-bottom:clamp(1.5rem,3vw,2.6rem)}
.departures .board{background:var(--cardBackground);border-radius:14px;padding:clamp(1rem,2.4vw,2.2rem);color:var(--secondary);box-shadow:inset 0 0 0 3px var(--cardBorder),0 22px 50px rgba(0,0,0,.28);container-type:inline-size}
.departures .flaps{display:flex;gap:.09em;font-family:var(--display),"Barlow Condensed",sans-serif;font-weight:600;line-height:1}
.departures .flap{position:relative;display:grid;place-items:center;width:.72em;height:1.16em;border-radius:.07em;background:linear-gradient(#2b2d31 0 49%,#0c0d0e 49% 51%,#222428 51%);color:var(--secondary);overflow:hidden}
.departures .flap::before{content:"";position:absolute;inset:0 0 50%;background:linear-gradient(rgba(255,255,255,.09),transparent);border-bottom:1px solid #000}
.departures .flap.turn{animation:departures-flip .16s linear}
@keyframes departures-flip{from{transform:rotateX(70deg)}to{transform:none}}
.departures h1{display:grid;gap:.14em;margin-bottom:clamp(1.2rem,2.4vw,2.2rem)}
.departures .top{display:flex;justify-content:space-between;gap:2rem;margin-bottom:clamp(1.2rem,2.4vw,2rem)}
.departures .top h1{margin:0}
.departures .top .window{width:clamp(7rem,19cqw,17rem);border-width:12px;justify-self:end;aspect-ratio:auto;border-radius:44%/38%;max-height:min(38vh,24rem)}
.departures .say-role{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:1rem 2rem;margin-bottom:clamp(1.2rem,2vw,1.8rem);color:var(--secondary)}
.departures .say-role>div{max-width:44rem}
.departures .say-role .role{font-size:clamp(1.4rem,2.4vw,2.2rem);font-weight:600;line-height:1.15;color:var(--primary)}
.departures .say-role .cta{background:var(--primary);color:var(--text)}
.departures table{width:100%;border-collapse:collapse;font-size:clamp(1.05rem,1.7vw,1.55rem)}
.departures th{text-align:left;font-weight:500;font-size:1rem;color:var(--secondary);opacity:.75;padding:.3rem .6rem .5rem 0}
.departures td{border-top:2px solid var(--cardBorder);padding:.5rem .6rem .5rem 0;vertical-align:middle;font-weight:600}
.departures td .flaps{font-size:1.12em}
.departures td a{display:block;padding:.2rem 0}
.departures tr:hover td{color:var(--primary)}
.departures .on{color:var(--accent)}
.departures h2{font-size:clamp(3rem,7.5vw,7rem);line-height:.88;letter-spacing:-.02em;margin-bottom:clamp(1.6rem,3.5vw,3rem)}
.departures h3{font-size:1.7rem;line-height:1.05}
.departures .pass{--c:var(--cardBackground);display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1.25fr) minmax(9rem,.42fr);background:var(--secondary);border-radius:16px;margin-bottom:1.8rem;position:relative;overflow:hidden}
.departures .pass .cover{min-height:21rem;height:100%;background:var(--cardBackground)}
.departures .pass .body{padding:clamp(1.3rem,2.4vw,2.2rem)}
.departures .pass h3{font-size:clamp(2rem,3.4vw,3.2rem);line-height:.95;margin-bottom:1rem}
.departures .stub{border-left:4px dotted var(--background);padding:1.4rem;display:flex;flex-direction:column;justify-content:space-between;gap:1rem}
.departures .stub b{display:block;font-family:var(--display),"Barlow Condensed",sans-serif;font-size:3.4rem;line-height:.9;overflow-wrap:normal}
.departures .stub small{display:block;font-size:.95rem}
.departures .bars{height:4.5rem;background:repeating-linear-gradient(90deg,var(--text) 0 3px,transparent 3px 5px,var(--text) 5px 6px,transparent 6px 10px,var(--text) 10px 14px,transparent 14px 17px)}
.departures .tail{position:absolute;inset:0;width:100%;height:100%}
.departures .sec-about{background:var(--cardBackground);color:var(--secondary);--textSecondary:var(--secondary)}
.departures .sec-about h2{color:var(--primary)}
.departures .sec-about .g{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:3rem 5rem;align-items:center}
.departures .window{aspect-ratio:3/4.1;max-width:25rem;width:100%;justify-self:center;border-radius:46%/36%;overflow:hidden;border:20px solid var(--secondary);box-shadow:inset 0 0 0 8px var(--cardBorder),0 0 0 3px var(--cardBorder)}
.departures .window img{width:100%;height:100%;object-fit:cover}
.departures .say{font-size:clamp(1.7rem,3vw,2.8rem);line-height:1.12;font-weight:600}
.departures .yrs b{font-size:3rem;color:var(--primary);font-family:var(--display),sans-serif;line-height:1}
.departures .legs{display:grid}
.departures .leg{display:grid;grid-template-columns:7rem 3rem minmax(0,1fr);gap:0 1.2rem}
.departures .leg time{font-family:var(--display),sans-serif;font-weight:700;font-size:1.5rem;line-height:1.1}
.departures .leg .rail{position:relative}
.departures .leg .rail::before{content:"";position:absolute;left:50%;top:1rem;bottom:-.6rem;border-left:4px dotted var(--text)}
.departures .leg:last-child .rail::before{display:none}
.departures .leg .rail svg{position:relative;background:var(--background);display:block;margin:auto}
.departures .leg>div:last-child{padding-bottom:2.8rem;max-width:46rem}
.departures .sec-skills{background:var(--text);color:var(--secondary);--cardBorder:color-mix(in srgb,var(--secondary) 30%,transparent)}
.departures .gates{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr));gap:0 3.5rem}
.departures .gate{display:grid;grid-template-columns:4.6rem 1fr auto;gap:1rem;align-items:center;padding:.8rem 0;border-top:2px solid var(--cardBorder)}
.departures .gate i{font-style:normal;background:var(--primary);color:var(--text);font-family:var(--display),sans-serif;font-weight:700;font-size:1.6rem;line-height:1;text-align:center;padding:.4rem 0 .45rem;border-radius:6px}
.departures .gate .lvl{color:inherit}
.departures .gate small{display:block;opacity:.8;font-size:.92rem}
.departures .sec-services .items{gap:1.2rem}
.departures .sec-services .svc{background:var(--secondary);border-radius:14px;padding:1.6rem;border-top:16px solid var(--accent)}
.departures .quote blockquote{font-size:clamp(1.4rem,2.2vw,2rem);line-height:1.2;font-weight:600}
.departures .stars{color:var(--text)}
.departures .trio>.mini{background:var(--secondary);border-radius:12px;padding:3.6rem 1.7rem 1.9rem;position:relative;--textSecondary:var(--text)}
.departures .trio>.mini::before{content:"";position:absolute;left:50%;top:1.1rem;width:58px;height:20px;margin-left:-29px;border-radius:99px;background:var(--background);box-shadow:0 0 0 5px var(--accent)}
.departures .sec-contact{background:var(--cardBackground);color:var(--secondary);--textSecondary:var(--secondary)}
.departures .sec-contact h2{color:var(--primary)}
.departures .reach-mail{font-size:clamp(1.4rem,2.5vw,2.1rem);font-weight:700}
.departures .form{--cardBackground:var(--secondary);--formText:var(--text);--formMuted:var(--text);--formRadius:6px;--onPrimary:var(--text)}
@media(max-width:800px){
.departures .pass{grid-template-columns:1fr}
.departures .pass .cover{min-height:0;aspect-ratio:16/10}
.departures .stub{border-left:0;border-top:4px dotted var(--background);flex-direction:row;align-items:center}
.departures .bars{width:42%;height:3.4rem}
.departures .sec-about .g{grid-template-columns:1fr}
.departures .leg{grid-template-columns:1.6rem 1fr}
.departures .leg time{grid-column:2;grid-row:1}
.departures .leg .rail{grid-row:1/3;grid-column:1}
.departures .leg>div:last-child{grid-column:2}
.departures td:nth-child(3),.departures th:nth-child(3){display:none}
.departures .window{max-width:17rem}
.departures .top .window{width:6rem;max-height:7.5rem;border-width:7px}
.departures .top{gap:.8rem}
.departures .board{padding:.9rem}
}
/* testimonials */
.departures .sec-testimonials .quote{position:relative;background:var(--cardBackground);background:#fffdf5;color:#17181b;--textSecondary:#4c4d52;border-radius:14px;padding:1.7rem 1.7rem 1.5rem;gap:1.4rem;grid-template-rows:auto 1fr auto}
.departures .sec-testimonials .stars{color:#17181b}
.departures .sec-testimonials .quote figcaption{border-top:3px dashed #b9b3a0;padding-top:1.3rem}
.departures .sec-testimonials .quote::before,.departures .sec-testimonials .quote::after{content:"";position:absolute;width:26px;height:26px;border-radius:50%;background:var(--primary);bottom:4.9rem;display:none}
.departures .sec-testimonials blockquote{font-size:clamp(1.5rem,2.2vw,2rem);line-height:1.12}
/* contact form */
.departures .sec-contact .form{background:#fffdf5;color:#17181b;--formText:#17181b;--formMuted:#17181b;--cardBackground:#f3efe2;--cardBorder:#17181b;padding:clamp(1.5rem,3vw,2.6rem);border-radius:14px;padding-right:calc(clamp(1.5rem,3vw,2.6rem) + 3.4rem);background-image:repeating-linear-gradient(#17181b 0 3px,#0000 3px 6px,#17181b 6px 11px,#0000 11px 13px);background-size:1.7rem calc(100% - 3rem);background-position:calc(100% - 1.3rem) 50%;background-repeat:no-repeat}`;

const WHEEL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function Flaps({ text, min = 0, delay = 0, live, size }) {
  const target = String(text).toUpperCase().padEnd(min, " ");
  const [step, setStep] = useState(999);
  useEffect(() => {
    if (!live || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = -delay;
    const id = setInterval(() => {
      n += 1;
      setStep(n);
      if (n > target.length + 9) clearInterval(id);
    }, 60);
    return () => clearInterval(id);
  }, [live, target, delay]);
  return (
    <span className="flaps" style={size ? { fontSize: size } : undefined}>
      <span className="sr-only">{text} </span>
      {[...target].map((c, i) => {
        const done = step >= i + 8;
        const shown = done || c === " " ? c : WHEEL[(Math.max(0, step) * 7 + i * 5) % WHEEL.length];
        return <span key={i} aria-hidden="true" className={`flap ${done ? "" : "turn"}`}>{shown}</span>;
      })}
    </span>
  );
}
const Plane = ({ size = 34 }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" transform="rotate(90 12 12)" d="M21 16v-2l-8-5V3.500a1.500 1.500 0 0 0-3 0V9l-8 5v2l8-2.500V19l-2 1.500V22l3.500-1 3.500 1v-1.500L13 19v-5.500z" /></svg>;
const cut = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trim()}.` : s);

/** The board says what stage a project is at, from its own dates. */
const flightState = (p) => {
  if (!p.endDate) return "Now boarding";
  return Number(p.years.slice(-4)) >= new Date().getFullYear() - 1 ? "Just landed" : "Landed";
};

export function DeparturesTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const parts = words(d.name);
  const longest = Math.max(6, ...parts.map((w) => w.length));
  const flap = `min(${(74 / (longest * 0.81)).toFixed(1)}cqw, ${(34 / Math.max(1, parts.length)).toFixed(1)}vh, 11rem)`;

  const map = {
    ...listSections(d, { services: "Check in", education: "First flights", credentials: "Stamps", testimonials: "Passengers say", publications: "In-flight reading" }),
    hero: (
      <Sec id="hero" d={d}>
        <div className="board">
          <div className="top"><h1>{parts.map((w, i) => <Flaps key={i} text={w} min={longest} delay={i * 4} live={merged.flapMotion} size={flap} />)}</h1>{d.avatar ? <div className="window"><Pic src={d.avatar} alt={d.name} eager /></div> : null}</div>
          <div className="say-role">
            <div><p className="role">{d.headline}</p>{d.tagline ? <p>{d.tagline}</p> : null}</div>
            <Resume d={d} className="cta" />
          </div>
          {d.projects.length ? (
            <table>
              <thead><tr><th>Year</th><th>Project</th><th>Type</th><th><Available d={d} /></th></tr></thead>
              <tbody>
                {d.projects.slice(0, 5).map((p, i) => (
                  <tr key={i}>
                    <td><Flaps text={p.years.slice(-4) || "NEW"} min={4} delay={6 + i * 3} live={merged.flapMotion} /></td>
                    <td><Go href={`#flight-${i}`}>{cut(p.title, 32)}</Go></td>
                    <td>{p.category}</td>
                    <td><Go href={`#flight-${i}`} className="on" aria-label={`See ${p.title}`}>{flightState(p)}</Go></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <Available d={d} />}
        </div>
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Now boarding">
        {d.projects.map((p, i) => (
          <article className="pass" id={`flight-${i}`} key={i}>
            <Cover p={p} view={view} art={<svg className="tail" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><path d="M-10 300L150 40Q165 15 200 15H290L240 300Z" fill="var(--primary)" /><path d="M60 300L205 65H278L238 300Z" fill={i % 2 ? "var(--accent)" : "var(--secondary)"} /></svg>} />
            <div className="body"><h3>{p.title}</h3><ProjectBits p={p} view={view} skip="type year" /></div>
            <div className="stub"><div><small>{p.category || "Project"}</small><b>{p.years.slice(0, 4) || "Open"}</b></div><div className="bars" aria-hidden="true" /></div>
          </article>
        ))}
      </Sec>
    ) : null,
    about: hasAbout(d) ? (
      <Sec id="about" d={d} title="Your captain">
        <div className="g"><Story d={d} />{d.photo && d.photo !== d.avatar ? <div className="window"><Pic src={d.photo} alt={d.name} /></div> : null}</div>
      </Sec>
    ) : null,
    skills: d.skills.length ? (
      <Sec id="skills" d={d} title="Gates open">
        <div className="gates">{d.groups.flatMap((g, a) => g.items.map((s, i) => <div className="gate" key={`${a}-${i}`}><i>{String.fromCharCode(65 + (a % 26))}{i + 1}</i><span><b>{s.name}</b><small>{g.name}</small></span><Level s={s} bar={false} /></div>))}</div>
      </Sec>
    ) : null,
    experience: d.experience.length ? (
      <Sec id="experience" d={d} title="Flight log">
        <div className="legs">{d.experience.map((x, i) => <article className="leg" key={i}><time>{span(x)}</time><div className="rail"><Plane /></div><div><h3>{x.role}</h3><p>{x.company}</p><XpBits x={x} /></div></article>)}</div>
      </Sec>
    ) : null,
    contact: <Contact send="Check in message" d={d} title="Final call" look="wide" />,
  };

  return (
    <Shell name="departures" css={CSS} fonts={["Barlow", merged.displayFont]} vars={displayVars(merged)} view={view} viewport={previewViewport}>
      <Nav d={d} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
