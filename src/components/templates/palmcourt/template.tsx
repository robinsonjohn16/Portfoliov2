// @ts-nocheck
"use client";

/** Palm Court: a mid-century house by the pool, drawn in flat colour, with breeze-block walls between the rooms. */
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const Palm = ({ x, y, h, s = 1, lean = 20 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M-9 0Q${lean * 0.3} ${-h * 0.5} ${lean - 5} ${-h}H${lean + 6}Q${lean * 0.3 + 16} ${-h * 0.5} 11 0Z`} fill="var(--trunk)" />
    <g transform={`translate(${lean} ${-h}) scale(${s})`}>{[-168, -140, -112, -84, -56, -28, 0, 196].map((a, i) => <path key={a} d="M0 0C34-26 84-24 118 14C98 4 92 6 88 16C78 2 70 2 64 14C54 0 46 0 40 10C28 0 14 0 0 0Z" transform={`rotate(${a + 14}) ${a < -90 ? "scale(1 -1)" : ""}`} fill={i % 2 ? "var(--palm)" : "var(--palm2)"} />)}</g>
  </g>
);
const Cactus = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`} fill="var(--palm)"><rect x="-15" y="-130" width="30" height="130" rx="15" /><path d="M-15-52H-36a10 10 0 0 1-10-10V-92a11 11 0 0 0-22 0V-52a24 24 0 0 0 24 24H-15ZM15-74H34a9 9 0 0 0 9-9V-108a11 11 0 0 1 22 0V-70a22 22 0 0 1-22 22H15Z" /></g>;
/** Four breeze-block patterns. Each is one 100 by 100 tile. */
const BLOCKS = [
  "M0 0H100V100H0ZM50 8A42 42 0 0 0 8 50A42 42 0 0 0 50 92A42 42 0 0 0 92 50A42 42 0 0 0 50 8ZM50 26L74 50L50 74L26 50Z",
  "M0 0H100V100H0ZM8 8V44C30 44 44 30 44 8ZM92 8H56C56 30 70 44 92 44ZM8 92H44C44 70 30 56 8 56ZM92 92V56C70 56 56 70 56 92Z",
  "M0 0H100V100H0ZM50 6L38 38L6 50L38 62L50 94L62 62L94 50L62 38Z",
  "M0 0H100V100H0ZM10 10V90L46 50ZM90 10L54 50L90 90ZM18 8L50 42L82 8ZM18 92H82L50 58Z",
];
const Wall = ({ kind = 0, id }) => <svg className="wall" aria-hidden="true"><defs><pattern id={id} width="92" height="92" patternUnits="userSpaceOnUse"><path d={BLOCKS[kind % 4]} transform="scale(.92)" fillRule="evenodd" fill="var(--wall)" /></pattern></defs><rect width="100%" height="100%" fill={`url(#${id})`} /></svg>;

const CSS = `
.palmcourt{--cardBorder:color-mix(in srgb,var(--text) 28%,var(--background))}
.palmcourt{--palm:#1f6b57;--palm2:color-mix(in srgb,#1f6b57,var(--secondary) 40%);--trunk:#a56a4a;--wall:var(--cardBackground);font-family:"Jost",sans-serif;font-size:1.25rem;line-height:1.48}
.palmcourt h1,.palmcourt h2,.palmcourt h3,.palmcourt .brand{font-family:var(--display),"Righteous",sans-serif;font-weight:400;letter-spacing:-.015em}
.palmcourt .nav{position:absolute;inset:0 0 auto;z-index:6;padding:1.1rem clamp(1rem,4vw,4rem)}
.palmcourt .brand{font-size:1.35rem}
.palmcourt .cta{background:var(--primary);color:#fff;padding:.7rem 1.6rem;border-radius:6px 24px 6px 24px;font-weight:600;display:inline-block}
.palmcourt .sec{padding:clamp(4.5rem,8vw,7.5rem) clamp(1rem,6vw,6.5rem);overflow:hidden}
.palmcourt .sec-hero{padding:0;min-height:max(100svh,47rem);background:var(--background)}
.palmcourt .scene{position:absolute;inset:0;width:100%;height:100%}
.palmcourt .hd{position:relative;z-index:2;text-align:center;padding:clamp(5.4rem,12vh,7.4rem) 1rem 0}
.palmcourt h1{font-size:min(14vw,calc(142vw/var(--n)));line-height:.9;color:var(--text)}
.palmcourt .role{font-size:clamp(1.3rem,2.1vw,1.9rem);line-height:1.2;font-weight:500;margin-top:.9rem}
.palmcourt .hd .row{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:.7rem 1.6rem;margin-top:1rem}
.palmcourt h2{font-size:clamp(2.8rem,7.4vw,6.800rem);line-height:.94;margin-bottom:clamp(1.7rem,3.8vw,3.2rem);color:var(--primary)}
.palmcourt h3{font-size:1.75rem;line-height:1.08}
.palmcourt .wall{display:block;width:100%;height:184px;background:var(--wb,var(--accent))}
.palmcourt .rooms{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:3.4rem 0}
.palmcourt .room{grid-column:1/8}
.palmcourt .room:nth-child(even){grid-column:6/13}
.palmcourt .room .win{position:relative;background:var(--rc);padding:clamp(1rem,2.4vw,2.2rem);border-radius:0 min(15vw,14rem) 0 0}
.palmcourt .room:nth-child(even) .win{border-radius:min(15vw,14rem) 0 0 0}
.palmcourt .room .cover{aspect-ratio:16/10;border-radius:0 min(12vw,11rem) 0 0;background:color-mix(in srgb,var(--rc),#fff 55%)}
.palmcourt .room:nth-child(even) .cover{border-radius:min(12vw,11rem) 0 0 0}
.palmcourt .room .cover svg{width:100%;height:100%;display:block}
.palmcourt .room .tx{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:.8rem 2rem;padding-top:1.4rem}
.palmcourt .room h3{font-size:clamp(2rem,3.200vw,3rem)}
.palmcourt .sec-about{background:var(--secondary);color:#fff;--textSecondary:#fff}
.palmcourt .sec-about h2{color:#fff}
.palmcourt .sec-about .g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:3rem 6rem;align-items:center}
.palmcourt .pics{position:relative;padding:36px}
.palmcourt .pics img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:50%;box-shadow:0 0 0 18px var(--accent),0 0 0 36px var(--primary)}
.palmcourt .pics .sm{position:absolute;width:42%;right:0;bottom:0;box-shadow:0 0 0 10px var(--secondary)}
.palmcourt .say{font-size:clamp(1.8rem,3.1vw,2.9rem);line-height:1.15;font-weight:500}
.palmcourt .yrs b{font-family:var(--display),sans-serif;font-weight:400;font-size:3.8rem;line-height:1}
.palmcourt .clock{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.500rem,1fr));gap:2.4rem 1.4rem;text-align:center}
.palmcourt .clock svg{display:block;width:100%;max-width:12rem;margin:0 auto .5rem}
.palmcourt .clock b{display:block;font-weight:600;line-height:1.2}
.palmcourt .sec-experience{background:var(--accent);color:var(--ink);--textSecondary:var(--ink)}
.palmcourt .sec-experience h2{color:var(--ink)}
.palmcourt .stepsd article{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:.4rem 3rem;background:var(--cardBackground);padding:1.7rem 2rem;margin-left:calc(var(--i)*6%);width:76%;position:relative}
.palmcourt .stepsd article:nth-child(even){background:color-mix(in srgb,var(--primary),#fff 72%)}
.palmcourt .sec-services{padding-top:clamp(3rem,5vw,5rem)}
.palmcourt .svc{background:var(--cardBackground);padding:2.2rem 2rem;border-radius:0 0 5rem 0;border-top:12px solid var(--primary)}
.palmcourt .svc:nth-child(3n+2){border-color:var(--accent)}.palmcourt .svc:nth-child(3n){border-color:var(--secondary)}
.palmcourt .svc-price b{font-family:var(--display),sans-serif;font-weight:400;font-size:1.8rem}
.palmcourt .sec-testimonials{background:var(--primary);color:#fff;--textSecondary:#fff}
.palmcourt .sec-testimonials h2{color:#fff}
.palmcourt .quote blockquote{font-size:clamp(1.6rem,2.7vw,2.5rem);line-height:1.2;font-weight:500}
.palmcourt .stars{color:var(--accent)}
.palmcourt .mini>h2{font-size:2.1rem}
.palmcourt .trio{background:var(--cardBackground);color:var(--ink)}
.palmcourt .sec-contact{background:var(--secondary);color:#fff;--textSecondary:#fff;--cardBorder:rgba(255,255,255,.7);padding-top:clamp(7rem,12vw,11rem)}
.palmcourt .sec-contact h2{color:#fff}
.palmcourt .pool{position:absolute;inset:0;width:100%;height:100%}
.palmcourt .sec-contact>*:not(.pool){position:relative}
.palmcourt .form{--cardBackground:#fff;--formText:var(--ink);--formMuted:#4f5a5c;--onPrimary:#fff}
@media(max-width:800px){
.palmcourt h1{font-size:min(23vw,calc(92vw/(var(--w)*.62)))}
.palmcourt .hd{padding-top:5rem}
.palmcourt .room,.palmcourt .room:nth-child(even){grid-column:1/-1}
.palmcourt .room .tx,.palmcourt .sec-about .g{grid-template-columns:minmax(0,1fr)}
.palmcourt .pics{width:84%;margin:0 auto 1rem}
.palmcourt .stepsd article{grid-template-columns:minmax(0,1fr);width:auto;margin-left:calc(var(--i)*4%)}
.palmcourt .clock{grid-template-columns:repeat(2,minmax(0,1fr))}
.palmcourt .wall{height:92px}
}
/* testimonials */
.palmcourt .sec-testimonials .items{gap:0;max-width:70rem;margin-inline:auto;background:var(--cardBackground);background:#fff8ea;color:#3a2230;--textSecondary:#6a4a58;border-radius:10px;box-shadow:0 0 0 12px color-mix(in srgb,var(--secondary),#000 12%),0 26px 40px #0003}
.palmcourt .sec-testimonials .quote{padding:clamp(1.8rem,4vw,3.4rem);min-height:19rem;align-content:center;background:repeating-linear-gradient(transparent 0 2.3rem,#3a22301c 2.3rem calc(2.3rem + 1px))}
.palmcourt .sec-testimonials .quote:nth-child(odd){box-shadow:inset -26px 0 26px -22px #3a223066}
.palmcourt .sec-testimonials .quote:nth-child(even){box-shadow:inset 26px 0 26px -22px #3a223066}
.palmcourt .sec-testimonials .stars{color:var(--primary)}
@media(max-width:800px){.palmcourt .sec-hero{display:flex;flex-direction:column}}
@media(max-width:800px){.palmcourt .scene{top:auto;bottom:0;height:54%}}
.palmcourt .cta,.palmcourt .form form button[type=submit]{background-color:color-mix(in srgb,var(--primary) 94%,#000)}`;

const Villa = ({ i }) => <svg viewBox="0 0 480 300" preserveAspectRatio="xMidYMax slice"><circle cx={i % 2 ? 110 : 360} cy="96" r="50" fill="var(--sun)" /><path d="M0 220L120 132L210 196L330 118L480 216V300H0Z" fill="color-mix(in srgb,var(--rc),#000 14%)" />{i % 3 === 0 ? <><path d="M96 190L250 142L404 190V204H96Z" fill="#fff" /><rect x="118" y="204" width="264" height="66" fill="var(--sun)" /><path d="M150 204h60v66h-60ZM226 204h60v66h-60Z" fill="color-mix(in srgb,var(--secondary),#fff 45%)" /></> : i % 3 === 1 ? <><path d="M90 176H410L384 192H116Z" fill="#fff" />{[130, 178, 226, 274, 322, 366].map((x) => <path key={x} d={`M${x} 192V270`} stroke="#fff" strokeWidth="8" />)}<rect x="150" y="200" width="190" height="70" fill="var(--palm)" /></> : <><path d="M80 206Q160 116 240 206Q320 116 400 206Z" fill="#fff" /><rect x="110" y="206" width="260" height="64" fill="var(--sun)" /></>}<rect y="270" width="480" height="30" fill="var(--rc)" /><Palm x={i % 2 ? 400 : 62} y={282} h={150} s={0.62} lean={i % 2 ? -14 : 16} /><Cactus x={i % 2 ? 56 : 430} y={280} s={0.5} /></svg>;

export function PalmcourtTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const rcs = ["var(--accent)", "var(--secondary)", "var(--primary)"];

  const map = {
    ...listSections(d, { services: "Check in", education: "Blueprints", credentials: "Trophies", testimonials: "Guest book", publications: "Reading room" }, { cta: "Reserve" }),
    hero: (
      <Sec id="hero" d={d}>
        <svg className="scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <circle cx="720" cy="560" r="300" fill="var(--sun)" />{merged.sunStripes ? [470, 530, 584, 632].map((y, i) => <rect key={y} x="400" y={y} width="640" height={6 + i * 5} fill="var(--background)" />) : null}
          <path d="M0 640L170 500L290 590L450 460L640 640L800 560L960 470L1120 580L1270 486L1440 610V900H0Z" fill="color-mix(in srgb,var(--primary),var(--background) 48%)" /><path d="M0 700L210 610L420 680L700 640L1010 690L1240 616L1440 690V900H0Z" fill="color-mix(in srgb,var(--primary),var(--background) 18%)" />
          <rect y="738" width="1440" height="170" fill="color-mix(in srgb,var(--accent),#fff 52%)" />
          <Palm x={150} y={770} h={330} s={1.35} lean={34} /><Palm x={250} y={768} h={220} s={1} lean={-20} /><Palm x={1330} y={770} h={370} s={1.45} lean={-38} /><Cactus x={1210} y={764} s={0.95} />
          <path d="M330 604L700 520L1130 604V628H330Z" fill="#fff" /><path d="M330 628H1130V640H330Z" fill="var(--text)" opacity=".2" />
          <rect x="372" y="628" width="720" height="122" fill="var(--secondary)" />{[0, 1, 2, 3].map((i) => <rect key={i} x={392 + i * 92} y="646" width="80" height="104" fill="#ffe7ad" />)}<g transform="translate(776 628)">{Array.from({ length: 10 }, (_, i) => <path key={i} d={BLOCKS[0]} fillRule="evenodd" fill="#fff" transform={`translate(${(i % 5) * 40} ${Math.floor(i / 5) * 61}) scale(.4 .61)`} />)}</g><rect x="996" y="652" width="66" height="98" fill="var(--primary)" /><circle cx="1050" cy="702" r="4" fill="#fff" />
          <path d="M426 750v-44h34v44M426 726h34" fill="none" stroke="var(--primary)" strokeWidth="9" />
          <path d="M360 812C380 780 1010 772 1090 806C1170 846 1050 892 720 892C420 892 330 860 360 812Z" fill="#fff" /><path d="M384 814C420 790 1000 784 1066 812C1130 846 1020 880 720 880C450 880 360 852 384 814Z" fill="color-mix(in srgb,var(--secondary),#fff 34%)" /><path d="M520 830q30-12 60 0t60 0M780 852q30-12 60 0t60 0M860 818q24-10 48 0t48 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        </svg>
        <div className="hd"><h1 style={{ "--n": Math.max(8, d.name.length), "--w": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1><p className="role">{d.headline}</p>{d.tagline ? <p>{d.tagline}</p> : null}<div className="row"><Resume d={d} className="cta" /><Available d={d} /></div></div>
      </Sec>
    ),
    projects: d.projects.length ? <Sec id="projects" d={d} title="Rooms with a view"><div className="rooms">{d.projects.map((p, i) => <article className="room" key={i} style={{ "--rc": rcs[i % 3], "--sun": i % 3 ? "var(--accent)" : "var(--primary)" }}><div className="win"><Cover p={p} view={view} art={<Villa i={i} />} /></div><div className="tx"><h3>{p.title}</h3><div><ProjectBits p={p} view={view} visit="Step inside" /></div></div></article>)}</div></Sec> : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="The host"><div className={d.photo ? "g" : ""}><div className="pics"><Pic src={d.avatar || d.photo} alt={d.name} />{d.about.aboutImage && d.about.aboutImage !== d.avatar ? <Pic src={d.about.aboutImage} alt="" className="sm" /> : null}</div><Story d={d} /></div></Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="Sunburst clocks"><div className="clock">{d.skills.map((s, i) => { const v = strength(s); const n = 24; const c = rcs[(i + 2) % 3]; return <div key={i}><svg viewBox="-104 -104 208 208" aria-hidden="true">{Array.from({ length: n }, (_, k) => { const on = k < Math.round(v * n); return <g key={k} transform={`rotate(${k * 15})`}><path d={`M-3-40L0-${k % 2 ? 78 : 94}L3-40Z`} fill={on ? "var(--trunk)" : "color-mix(in srgb,var(--text) 16%,transparent)"} />{k % 2 ? null : <circle cy="-94" r="6" fill={on ? c : "color-mix(in srgb,var(--text) 16%,transparent)"} />}</g>; })}<circle r="43" fill={c} /><circle r="33" fill="var(--cardBackground)" /><path d="M0 4V-24M0 0L16 10" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 47})`} /></svg><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div>; })}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Up the garden steps"><div className="stepsd">{d.experience.map((x, i) => <article key={i} style={{ "--i": Math.min(i, 4) }}><div><h3>{x.role}</h3><p>{x.company}</p><p>{span(x)}</p></div><XpBits x={x} /></article>)}</div></Sec> : null,
    contact: <Contact send="Drop a postcard" d={d} title="Poolside" look="center" before={<svg className="pool" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{Array.from({ length: 30 }, (_, i) => { const x = (i % 6) * 250 + ((i * 71) % 130) - 40; const y = 60 + Math.floor(i / 6) * 180 + ((i * 47) % 90); const w = 34 + ((i * 53) % 30); return <path key={i} d={`M${x} ${y}q${r1(w / 2)}-16 ${w} 0t${w} 0`} fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="7" strokeLinecap="round" />; })}</svg>} />,
  };
  const order = ["projects", "services", "skills"];
  let n = 0;
  if (merged.showWalls) for (const id of order) if (map[id]) { const k = n++; map[id] = <div key={id} style={{ display: "contents" }}><div style={{ "--wb": ["var(--secondary)", "var(--accent)", "var(--primary)"][k], position: "relative" }}><Wall kind={k} id={`palmcourt-${id}`} /></div>{map[id]}</div>; }

  return (
    <Shell name="palmcourt" css={CSS} fonts={["Jost", merged.displayFont]} vars={{ ...displayVars(merged), "--ink": "#1f2a2e", "--sun": "var(--accent)" }} view={view} viewport={previewViewport}>
      <Nav d={d} max={5} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
