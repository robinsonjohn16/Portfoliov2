// @ts-nocheck
"use client";

/** Herbarium: a garden that grows from the customer's own data. Every skill and project is a different plant. */
import { useMemo } from "react";
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const LEAF = [
  "M0 0C10-14 14-34 0-58C-14-34-10-14 0 0Z",
  "M0 0C20-8 28-30 16-52C8-44 4-46 0-56C-4-46-8-44-16-52C-28-30-20-8 0 0Z",
  "M0 0C6-20 6-46 0-72C-6-46-6-20 0 0Z",
  "M0 0C24-4 34-24 24-42C10-48-10-48-24-42C-34-24-24-4 0 0Z",
];
const HEADS = {
  daisy: (c, k) => <g>{Array.from({ length: 14 }, (_, i) => <path key={i} d="M0-9C9-22 8-44 0-52C-8-44-9-22 0-9Z" transform={`rotate(${i * 25.7})`} fill={c} />)}<circle r="13" fill={k} /></g>,
  poppy: (c, k) => <g>{[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0 0C30-10 40-44 16-56C4-50-6-50-16-56C-40-44-30-10 0 0Z" transform={`rotate(${a})`} fill={c} stroke="rgba(0,0,0,.14)" strokeWidth="1.5" />)}<circle r="12" fill="var(--text)" /><circle r="5" fill={k} /></g>,
  bell: (c, k) => <g>{[-42, 0, 42].map((a) => <g key={a} transform={`rotate(${a}) translate(0 -22)`}><path d="M-6 0C-22-14-20-40-26-54L-12-46L0-56L12-46L26-54C20-40 22-14 6 0Z" fill={c} /><path d="M0-10V-50" stroke={k} strokeWidth="3" /></g>)}</g>,
  umbel: (c, k) => <g>{Array.from({ length: 11 }, (_, i) => { const a = -75 + i * 15; return <g key={i} transform={`rotate(${a})`}><path d="M0 0V-50" stroke="var(--leaf)" strokeWidth="2" /><circle cy="-56" r="9" fill={i % 2 ? c : k} /><circle cy="-42" cx="6" r="5" fill={c} /></g>; })}</g>,
  thistle: (c, k) => <g>{Array.from({ length: 19 }, (_, i) => <path key={i} d="M-3-10L0-58L3-10Z" transform={`rotate(${-63 + i * 7})`} fill={i % 3 ? c : k} />)}<path d="M-20 0C-24-20 24-20 20 0C16 18-16 18-20 0Z" fill="var(--leaf)" /></g>,
  berry: (c, k) => <g>{[[-20, -10], [18, -14], [0, -34], [-14, -50], [18, -52], [2, -70]].map(([x, y], i) => <g key={i}><path d={`M0 0L${x} ${y}`} stroke="var(--leaf)" strokeWidth="2" /><circle cx={x} cy={y} r="11" fill={i % 3 ? c : k} /><circle cx={x - 3} cy={y - 4} r="3" fill="#fff" opacity=".6" /></g>)}</g>,
};
const KINDS = Object.keys(HEADS);
const INKS = [["var(--primary)", "var(--accent)"], ["var(--accent)", "var(--primary)"], ["var(--bloom)", "var(--accent)"], ["#fff", "var(--accent)"], ["var(--primary)", "var(--bloom)"]];

/** One plant, rooted at 0,0 and growing up to height h. */
function Plant({ seed, h = 400, kind, ink, big = 1 }) {
  return useMemo(() => {
    const rnd = seeded(seed);
    const K = kind || KINDS[Math.floor(rnd() * KINDS.length)];
    const [c, k] = ink || INKS[Math.floor(rnd() * INKS.length)];
    const leaf = LEAF[Math.floor(rnd() * LEAF.length)];
    const sway = (rnd() - 0.5) * h * 0.3;
    const at = (t) => [2 * (1 - t) * t * sway + t * t * sway * 0.4, -h * t];
    const n = Math.max(4, Math.round(h / 44));
    const both = rnd() > 0.5;
    const scale = (0.7 + rnd() * 0.5) * big;
    return (
      <g>
        <path d={`M0 0Q${r1(sway)} ${r1(-h / 2)} ${r1(sway * 0.4)} ${-h}`} fill="none" stroke="var(--leaf)" strokeWidth={r1(3 + h / 160)} strokeLinecap="round" />
        {Array.from({ length: n }, (_, i) => { const t = 0.08 + (i / n) * 0.74; const [x, y] = at(t); const s = scale * (1.15 - t * 0.6); const side = i % 2 ? 1 : -1; return (both ? [1, -1] : [side]).map((q) => <path key={`${i}${q}`} d={leaf} transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(q * (48 + rnd() * 24))}) scale(${r1(s * 10) / 10})`} fill={rnd() > 0.35 ? "var(--leaf)" : "var(--leaf2)"} />); })}
        {K === "bell" || K === "umbel" ? null : [0.62, 0.8].map((t, i) => { const [x, y] = at(t); const q = i ? 1 : -1; const g = 60 * big; return <g key={t}><path d={`M${r1(x)} ${r1(y)}q${r1(q * g * 0.5)} -8 ${r1(q * g)} -46`} fill="none" stroke="var(--leaf)" strokeWidth="3" /><g transform={`translate(${r1(x + q * g)} ${r1(y - 46)}) rotate(${q * 24}) scale(${0.5 * big})`}>{HEADS[K](c, k)}</g></g>; })}
        <g transform={`translate(${r1(sway * 0.4)} ${-h}) scale(${big})`}>{HEADS[K](c, k)}</g>
      </g>
    );
  }, [seed, h, kind, ink, big]);
}

const CSS = `
.herbarium{--leaf:var(--secondary);--leaf2:color-mix(in srgb,var(--secondary),var(--background) 34%);--bloom:#7A4B9E;font-family:"Karla",sans-serif;font-size:1.1875rem;line-height:1.5}
.herbarium h1,.herbarium h2,.herbarium h3,.herbarium .brand{font-family:var(--display),"Young Serif",serif;font-weight:400;letter-spacing:-.02em}
.herbarium .nav{position:absolute;inset:0 0 auto;z-index:6;padding:1.1rem clamp(1rem,4vw,4rem)}
.herbarium .brand{font-size:1.35rem}
.herbarium .cta{background:var(--text);color:var(--background);padding:.75rem 1.5rem;border-radius:99px 99px 99px 0;display:inline-block;font-weight:700}
.herbarium .sec{padding:clamp(4.5rem,8vw,8rem) clamp(1rem,5vw,5rem)}
.herbarium .sec-hero{min-height:max(100svh,46rem);padding-top:clamp(6rem,13vh,9rem);overflow:hidden;text-align:center;display:flex;flex-direction:column;align-items:center}
.herbarium h1{font-size:min(15vw,calc(168vw/var(--n)));line-height:.86;white-space:nowrap}
.herbarium .role{font-size:clamp(1.3rem,2.1vw,1.9rem);line-height:1.25;max-width:34rem;margin:1.2rem auto .7rem}
.herbarium .sec-hero .row{display:flex;gap:1rem 1.8rem;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:1rem;position:relative;z-index:3}
.herbarium .bed{position:absolute;left:-2%;bottom:0;width:104%;height:80%;pointer-events:none;overflow:hidden}
.herbarium .bed.p{animation:herbarium-sway 7s ease-in-out infinite alternate;transform-origin:50% 100%;will-change:transform}
.herbarium .bed.p+.bed.p{animation-duration:9s;animation-delay:-4s}
@keyframes herbarium-sway{from{transform:skewX(-.9deg)}to{transform:skewX(.9deg)}}
.herbarium .oval{position:absolute;bottom:-4rem;left:50%;translate:-50% 0;width:min(25vw,42vh);aspect-ratio:.8;border-radius:50% 50% 0 0;overflow:hidden;background:var(--accent);z-index:1}
.herbarium .oval img{width:100%;height:100%;object-fit:cover;object-position:50% 20%}
.herbarium h2{font-size:clamp(2.8rem,7.4vw,6.6rem);line-height:.92;margin-bottom:clamp(1.8rem,4vw,3.4rem)}
.herbarium h3{font-size:1.8rem;line-height:1.05}
.herbarium .sec-projects{background:var(--text);color:var(--background);--textSecondary:color-mix(in srgb,var(--background) 80%,var(--text));--cardBorder:color-mix(in srgb,var(--background) 40%,var(--text));--leaf:color-mix(in srgb,var(--secondary),#fff 25%);--leaf2:color-mix(in srgb,var(--secondary),#fff 50%)}
.herbarium .press{display:grid;gap:clamp(4rem,8vw,7rem)}
.herbarium .spec{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:0 clamp(1.5rem,4vw,4rem);align-items:end;position:relative}
.herbarium .spec:nth-child(even){grid-template-columns:minmax(0,1fr) minmax(0,1.35fr)}
.herbarium .spec:nth-child(even) .fig{order:2}
.herbarium .fig{position:relative}
.herbarium .fig .cover{aspect-ratio:5/3.7;border-radius:min(16vw,16rem) min(16vw,16rem) 10px 10px;background:color-mix(in srgb,var(--secondary),#000 20%)}
.herbarium .spec:nth-child(even) .fig .cover{border-radius:10px 10px min(16vw,16rem) min(16vw,16rem)}
.herbarium .fig .cover svg{width:100%;height:100%;display:block}
.herbarium .fig>svg{position:absolute;bottom:-2rem;right:-3.4rem;height:88%;width:auto;overflow:visible;pointer-events:none;z-index:2}
.herbarium .spec:nth-child(even) .fig>svg{right:auto;left:-3.4rem}
.herbarium .spec h3{font-size:clamp(2.2rem,4vw,3.8rem);margin-bottom:1rem}
.herbarium .sec-about .g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:3rem 6rem;align-items:center}
.herbarium .sec-about .g>img{width:100%;aspect-ratio:.78;object-fit:cover;border-radius:50%}
.herbarium .say{font-family:var(--display),serif;font-size:clamp(1.9rem,3.5vw,3.3rem);line-height:1.08}
.herbarium .yrs b{font-family:var(--display),serif;font-size:3.6rem;font-weight:400;line-height:1}
.herbarium .sec-skills{background:var(--accent);color:var(--text);--textSecondary:var(--text);padding-bottom:0;overflow:hidden}
.herbarium .garden{display:grid;grid-template-columns:repeat(auto-fit,minmax(8.6rem,1fr));align-items:end;text-align:center;gap:0 .6rem}
.herbarium .garden .pl{display:grid;align-content:end;height:100%}
.herbarium .garden svg{display:block;width:100%;height:auto;overflow:visible}
.herbarium .garden .tag{background:var(--text);color:var(--background);padding:.7rem .4rem 1.4rem;line-height:1.2;margin:0 -.35rem;height:5.6rem}
.herbarium .garden b{display:block}
.herbarium .rings{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:3rem 5rem;align-items:center}
.herbarium .rings>svg{width:100%;height:auto}
.herbarium .rings ol{list-style:none;padding:0;margin:0;display:grid;gap:2rem}
.herbarium .rings>ol>li{border-left:14px solid var(--c);padding-left:1.4rem}
.herbarium .sec-services{background:var(--secondary);color:#fff;--textSecondary:#fff;--cardBorder:rgba(255,255,255,.5)}
.herbarium .svc{border-top:2px solid currentColor;padding:1.4rem 0}
.herbarium .svc-price b{font-family:var(--display),serif;font-weight:400;font-size:2rem}
.herbarium .sec-testimonials .items{gap:2rem}
.herbarium .quote{background:var(--cardBackground);padding:clamp(1.8rem,3.4vw,3.2rem);border-radius:4rem 4rem 4rem 0}
.herbarium .quote:nth-child(even){border-radius:4rem 4rem 0 4rem}
.herbarium .quote blockquote{font-family:var(--display),serif;font-size:clamp(1.5rem,2.3vw,2.2rem);line-height:1.18}
.herbarium .trio>.mini{background:var(--cardBackground);padding:2rem 1.8rem;border-radius:0 3.4rem 0 0}
.herbarium .trio>.mini:nth-child(2){border-radius:3.4rem 3.4rem 0 0}.herbarium .trio>.mini:nth-child(3){border-radius:3.4rem 0 0 0}
.herbarium .mini>h2{font-size:2.1rem}
.herbarium .contact-grid{position:relative;z-index:3}
.herbarium .sec-contact{padding-bottom:clamp(15rem,31vw,29rem);overflow:hidden}
.herbarium .sec-contact .bed{animation:none;will-change:auto;height:clamp(13.3rem,26.7vw,24.4rem)}
.herbarium .form{--onPrimary:#fff;--formRadius:14px}
.herbarium .foot{position:absolute;bottom:0;left:0;right:0;padding:.7rem;text-align:center;background:var(--text);color:var(--background);z-index:2}
@media(max-width:800px){
.herbarium .sec-hero{padding-top:5.6rem}
.herbarium h1{font-size:min(23vw,calc(84vw/(var(--w)*.58)));white-space:normal}
.herbarium .bed{height:58%}
.herbarium .oval{width:46vw;bottom:-1rem}
.herbarium .spec,.herbarium .spec:nth-child(even),.herbarium .sec-about .g,.herbarium .rings{grid-template-columns:minmax(0,1fr);row-gap:1.6rem}
.herbarium .spec:nth-child(even) .fig{order:0}
.herbarium .fig>svg{right:-1rem;height:75%}.herbarium .spec:nth-child(even) .fig>svg{left:-1rem}
.herbarium .garden{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:2rem}
.herbarium .garden .tag{font-size:.98rem;height:6.2rem}
.herbarium .sec-about .g>img{width:66%}
}`;

/** Two drawings, front and back plants. Each sways as one layer, so a slow phone moves two pictures and not thousands of paths. */
const Bed = ({ seed, n = 15, gap = 0.17, tall = 520, still }) => {
  const rnd = seeded(`${seed}bed`);
  const plants = Array.from({ length: n }, (_, i) => {
    const f = i / (n - 1);
    const edge = Math.abs(f - 0.5) * 2;
    const h = tall * (0.28 + edge * 0.62) * (0.8 + rnd() * 0.35);
    return edge < gap ? null : <g key={i} transform={`translate(${r1(20 + f * 1400)} 655)`}><Plant seed={`${seed}${i}`} h={r1(h)} big={0.9 + rnd() * 0.75} /></g>;
  });
  return [0, 1].map((k) => (
    <svg key={k} className={still ? "bed" : "bed p"} viewBox="0 -70 1440 710" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {plants.filter((_, i) => i % 2 === k)}
    </svg>
  ));
};

export function HerbariumTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const jobs = d.experience;
  const ringInk = ["var(--primary)", "var(--accent)", "var(--secondary)", "var(--bloom)"];

  const map = {
    ...listSections(d, { services: "What I offer", education: "Roots", credentials: "In bloom", testimonials: "Kind words", publications: "Leaves" }, { cta: "Plant this idea" }),
    hero: (
      <Sec id="hero" d={d}>
        <h1 style={{ "--n": Math.max(11, d.name.length), "--w": Math.max(5, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1>
        <p className="role">{d.headline}</p>
        {d.tagline ? <p>{d.tagline}</p> : null}
        <div className="row"><Resume d={d} className="cta" /><Available d={d} /></div>
        {d.avatar ? <div className="oval"><Pic src={d.avatar} alt={d.name} eager /></div> : null}
        <Bed seed={d.name} gap={d.avatar ? 0.2 : 0} still={!merged.breeze} />
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Collected work">
        <div className="press">{d.projects.map((p, i) => <article className="spec" key={i}><div className="fig"><Cover p={p} view={view} art={<svg viewBox="0 0 500 370" preserveAspectRatio="xMidYMax slice">{[60, 160, 255, 350, 445].map((x, k) => <g key={x} transform={`translate(${x} 385)`}><Plant seed={`${p.title}${k}`} h={150 + ((k * 73) % 130)} big={1.05} /></g>)}</svg>} />{p.cover ? <svg viewBox="-90 -500 180 510" aria-hidden="true"><Plant seed={p.title} h={400} big={1.25} ink={INKS[i % 3]} /></svg> : null}</div><div><h3>{p.title}</h3><ProjectBits p={p} view={view} visit="See it" /></div></article>)}</div>
      </Sec>
    ) : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="How I grew"><div className={d.about.aboutImage && d.about.aboutImage !== d.avatar ? "g" : ""}>{d.about.aboutImage && d.about.aboutImage !== d.avatar ? <Pic src={d.about.aboutImage} alt="" /> : null}<Story d={d} /></div></Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="The skill garden"><div className="garden">{d.skills.map((s, i) => { const h = Math.round(110 + strength(s) * 330); return <div className="pl" key={i}><svg viewBox={`-90 ${-h - 70} 180 ${h + 70}`} aria-hidden="true"><Plant seed={`${s.name}s`} h={h} kind={KINDS[i % 6]} ink={INKS[[0, 2, 3, 4, 0, 2][i % 6]]} big={1.05} /></svg><div className="tag"><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div></div>; })}</div></Sec> : null,
    experience: jobs.length ? (
      <Sec id="experience" d={d} title="Growth rings">
        <div className="rings">
          <svg viewBox="-300 -300 600 600" aria-hidden="true">{jobs.slice(0, 7).map((_, i) => { const n = Math.min(jobs.length, 7); const R = 285 * (1 - i / (n + 0.6)); const rnd = seeded(`${d.name}${i}`); const a = rnd() * 6; const line = (r) => `M${Array.from({ length: 73 }, (_, k) => { const t = (k / 72) * Math.PI * 2; const q = r * (1 + 0.03 * Math.sin(t * 3 + a) + 0.02 * Math.sin(t * 5 + a * 2)); return `${r1(Math.cos(t) * q)} ${r1(Math.sin(t) * q)}`; }).join("L")}Z`; return <g key={i}><path d={line(R)} fill={ringInk[i % 4]} />{[0.95, 0.9, 0.84].map((k) => <path key={k} d={line(R * k)} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2.5" />)}</g>; })}</svg>
          <ol>{jobs.map((x, i) => <li key={i} style={{ "--c": ringInk[i % 4] }}><h3>{x.role}</h3><p>{x.company}, {span(x)}</p><XpBits x={x} /></li>)}</ol>
        </div>
      </Sec>
    ) : null,
    contact: <Contact send="Send a seed" d={d} title="Say hello" look="flip" before={<Bed seed={`${d.name}end`} n={19} gap={0} tall={420} still={!merged.breeze} />} />,
  };

  return (
    <Shell name="herbarium" css={CSS} fonts={["Karla", merged.displayFont]} vars={displayVars(merged)} view={view} viewport={previewViewport}>
      <Nav d={d} max={5} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
