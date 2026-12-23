// @ts-nocheck
"use client";

/** Block Print: a cloth merchant's bolt of hand-printed cotton. Each section is a new length of fabric. */
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const uri = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`)}")`;
const petals = (n, r, w, c, x, y, o = 0) => Array.from({ length: n }, (_, i) => `<path d='M0 0C${w} ${-r * 0.35} ${w} ${-r * 0.8} 0 ${-r}C${-w} ${-r * 0.8} ${-w} ${-r * 0.35} 0 0Z' transform='translate(${x} ${y}) rotate(${(i * 360) / n + o})' fill='${c}'/>`).join("");
const paisley = (c, k, a) => `<path d='M0 34C-30 34-40 6-28-18C-18-38 6-50 26-38C14-38 8-30 14-20C30 2 28 34 0 34Z' fill='${c}'/><path d='M-1 24C-20 22-24 4-16-12C-10-24 0-30 8-30C2-22 4-14 8-6C16 8 14 24-1 24Z' fill='${k}'/>${petals(6, 11, 4, a, -3, 8)}<circle cx='-3' cy='8' r='3' fill='${c}'/>`;
/** Repeats, drawn as SVG tiles from the customer's own colours. */
function cloth(kind, ink, bg, hi) {
  const at = (x, y, s, r = 0) => `<g transform='translate(${x} ${y}) rotate(${r}) scale(${s})'>`;
  if (kind === 0) return uri(140, 140, `${petals(8, 38, 11, ink, 70, 70)}${petals(8, 22, 7, hi, 70, 70, 22.5)}<circle cx='70' cy='70' r='7' fill='${bg}'/>${[[0, 0], [140, 0], [0, 140], [140, 140]].map(([x, y]) => petals(6, 21, 7, hi, x, y)).join("")}${[[70, 0], [0, 70], [140, 70], [70, 140]].map(([x, y]) => `<circle cx='${x}' cy='${y}' r='5' fill='${ink}'/>`).join("")}`);
  if (kind === 1) return uri(160, 200, `${at(44, 54, 1)}${paisley(ink, hi, bg)}</g>${at(124, 154, 1)}${paisley(ink, hi, bg)}</g>${petals(5, 13, 5, hi, 122, 44)}${petals(5, 13, 5, hi, 42, 144)}<circle cx='4' cy='100' r='4' fill='${ink}'/><circle cx='84' cy='2' r='4' fill='${ink}'/><circle cx='84' cy='100' r='4' fill='${ink}'/>`);
  if (kind === 2) return uri(90, 90, `<path d='M45 4L86 45L45 86L4 45Z' fill='none' stroke='${ink}' stroke-width='3'/>${petals(4, 23, 9, hi, 45, 45, 45)}<circle cx='45' cy='45' r='5' fill='${ink}'/><circle cx='0' cy='0' r='8' fill='${ink}'/><circle cx='90' cy='0' r='8' fill='${ink}'/><circle cx='0' cy='90' r='8' fill='${ink}'/><circle cx='90' cy='90' r='8' fill='${ink}'/>`);
  return uri(120, 74, `<path d='M0 74L20 16L40 74L60 16L80 74L100 16L120 74Z' fill='${ink}'/>${[20, 60, 100].map((x) => petals(5, 15, 5, hi, x, 18)).join("")}${[0, 40, 80, 120].map((x) => `<circle cx='${x}' cy='30' r='6' fill='${hi}'/>`).join("")}<path d='M0 3H120' stroke='${ink}' stroke-width='6'/>`);
}

const CSS = `
.blockprint{--cardBorder:color-mix(in srgb,var(--text) 28%,var(--background))}
.blockprint{font-family:"Mukta",sans-serif;font-size:1.1875rem;line-height:1.52}
.blockprint h1,.blockprint h2,.blockprint h3,.blockprint .brand{font-family:var(--display),"Rozha One",serif;font-weight:400;letter-spacing:-.005em}
.blockprint .nav{padding:.7rem clamp(1rem,3vw,2.6rem);background:var(--cardBackground)}
.blockprint .brand{font-size:1.5rem}
.blockprint .cta{background:var(--primary);color:#fff;padding:.7rem 1.5rem;font-weight:600;display:inline-block}
.blockprint .hem{height:74px;background:var(--c3) 50% 0/120px 74px repeat-x var(--hb,var(--cardBackground));transform:scaleY(var(--fl,1))}
.blockprint .sec{padding:clamp(4rem,8vw,7rem) clamp(1rem,5vw,5rem)}
.blockprint .sec-hero{padding:0;min-height:calc(100svh - 70px);background:var(--c1) 50% 0/200px 250px var(--primary);display:grid;grid-template-rows:auto 1fr auto}
.blockprint .label{place-self:center;margin:2rem 1rem;width:min(86vw,74rem);background:var(--cardBackground);padding:12px;box-shadow:0 22px 50px rgba(30,10,10,.35)}
.blockprint .label .in{border:4px solid var(--primary);outline:2px solid var(--primary);outline-offset:-12px;padding:clamp(1.8rem,4.4vw,4rem);display:grid;grid-template-columns:minmax(0,1fr) clamp(12rem,23vw,21rem);gap:clamp(1.4rem,3.4vw,3.4rem);align-items:center;color:var(--ink);--textSecondary:var(--ink)}
.blockprint h1{font-size:min(9.5vw,calc(50vw/(var(--n)*.54)),25vh);line-height:.86;color:var(--primary)}
.blockprint .role{font-size:clamp(1.3rem,2.1vw,1.9rem);line-height:1.2;font-weight:600;margin:1.2rem 0 .5rem;color:var(--secondary)}
.blockprint .label .cta{margin-top:1.2rem}
.blockprint .frame{padding:16px;background:var(--c2) 0 0/60px 60px var(--accent)}
.blockprint .frame img{display:block;width:100%;aspect-ratio:.82;object-fit:cover;border:6px solid var(--cardBackground)}
.blockprint .frame.bare{aspect-ratio:.8;background-size:90px 90px}
.blockprint h2{font-size:clamp(3rem,7.6vw,7rem);line-height:.9;color:var(--primary);margin-bottom:clamp(1.7rem,3.8vw,3.2rem)}
.blockprint h3{font-size:1.85rem;line-height:1.05}
.blockprint .bolts{display:grid;gap:clamp(2rem,4vw,3.6rem)}
.blockprint .bolt{display:grid;grid-template-columns:clamp(4rem,9vw,9rem) minmax(0,1.35fr) minmax(0,1fr);background:var(--cardBackground);color:var(--ink);--textSecondary:color-mix(in srgb,var(--ink) 80%,#fff);box-shadow:0 12px 28px rgba(40,15,10,.16)}
.blockprint .bolt .sel{background:var(--pt) 0 0/var(--ps) var(--pg)}
.blockprint .bolt:nth-child(even) .sel{order:3}
.blockprint .bolt:nth-child(even){grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) clamp(4rem,9vw,9rem)}
.blockprint .bolt .cover{height:100%;min-height:20rem;aspect-ratio:16/10;background:var(--pg)}
.blockprint .bolt .cover .art{width:100%;height:100%;background:var(--pt) 0 0/calc(var(--pz)*1.9) var(--pg)}
.blockprint .bolt .tx{padding:clamp(1.4rem,3vw,2.8rem);align-self:center}
.blockprint .bolt h3{font-size:clamp(2.1rem,3.4vw,3.2rem);margin-bottom:.8rem;color:var(--pg)}
.blockprint .sec-about{background:var(--secondary);color:#fff;--textSecondary:#fff}
.blockprint .sec-about h2{color:var(--accent)}
.blockprint .sec-about .g{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:3rem 5rem;align-items:center}
.blockprint .say{font-size:clamp(1.7rem,3vw,2.7rem);line-height:1.2;font-weight:500}
.blockprint .yrs b{font-family:var(--display),serif;font-weight:400;font-size:3.6rem;line-height:1;color:var(--accent)}
.blockprint .stampset{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.4rem,1fr));gap:2rem 1.4rem;text-align:center}
.blockprint .stampset svg{display:block;width:100%;max-width:11rem;margin:0 auto .7rem}
.blockprint .stampset b{display:block;font-weight:700;line-height:1.2}
.blockprint .sec-experience{background:var(--accent);color:var(--ink);--textSecondary:var(--ink)}
.blockprint .sec-experience h2{color:var(--secondary)}
.blockprint .thread article{display:grid;grid-template-columns:minmax(0,.8fr) 70px minmax(0,1.3fr);gap:0 1.4rem}
.blockprint .thread .t{text-align:right;font-weight:700;padding-top:.5rem;font-size:1.3rem}
.blockprint .thread .n{background:linear-gradient(var(--secondary),var(--secondary)) 50% 0/3px 100% no-repeat}
.blockprint .thread .n svg{display:block;width:70px}
.blockprint .thread .b{padding-bottom:2.8rem}
.blockprint .sec-services .svc{background:var(--cardBackground);color:var(--ink);padding:0 1.7rem 1.9rem}
.blockprint .sec-services .svc::before{content:"";display:block;height:62px;align-self:stretch;width:calc(100% + 3.4rem);margin:0 -1.7rem 1.4rem;background:var(--c2) 50% 0/62px 62px var(--accent)}
.blockprint .sec-services .svc:nth-child(even)::before{background:var(--c0) 50% 50%/124px 124px var(--secondary)}
.blockprint .svc-price b{font-family:var(--display),serif;font-weight:400;font-size:2rem;color:var(--primary)}
.blockprint .sec-testimonials{background:var(--c0) 50% 0/140px 140px var(--secondary)}
.blockprint .sec-testimonials h2{color:var(--primary);background:var(--cardBackground);width:max-content;max-width:100%;padding:.12em .3em .1em}
.blockprint .quote{background:var(--cardBackground);color:var(--ink);--textSecondary:color-mix(in srgb,var(--ink) 80%,#fff);padding:clamp(1.6rem,3vw,2.8rem);border:3px solid var(--cardBackground);outline:3px solid var(--primary);outline-offset:-14px}
.blockprint .quote blockquote{font-size:clamp(1.4rem,2.1vw,2rem);line-height:1.28;font-weight:500}
.blockprint .mini>h2{font-size:2.4rem}
.blockprint .sec-contact{background:var(--primary);color:#fff;--textSecondary:#fff;--cardBorder:rgba(255,255,255,.7)}
.blockprint .sec-contact h2{color:var(--accent)}
.blockprint .form{--cardBackground:#fff;--formText:var(--ink);--formMuted:#6b5148}
.blockprint .form form button[type=submit]{background:var(--accent);color:var(--ink)}
@media(max-width:800px){
.blockprint .label .in{grid-template-columns:minmax(0,1fr)}
.blockprint .frame{order:-1;width:72%}
.blockprint h1{font-size:min(19vw,calc(62vw/(var(--n)*.6)))}
.blockprint .bolt,.blockprint .bolt:nth-child(even){grid-template-columns:minmax(0,1fr)}
.blockprint .bolt .sel{height:56px}.blockprint .bolt:nth-child(even) .sel{order:0}
.blockprint .bolt .cover{min-height:0}
.blockprint .sec-about .g{grid-template-columns:minmax(0,1fr)}
.blockprint .thread article{grid-template-columns:46px minmax(0,1fr)}.blockprint .thread .t{grid-column:2;grid-row:1;text-align:left}.blockprint .thread .n{grid-row:1/3}.blockprint .thread .n svg{width:46px}
.blockprint .stampset{grid-template-columns:repeat(2,minmax(0,1fr))}
}`;

const Flower = ({ seed, v = 0.8, a = "var(--primary)", b = "var(--accent)" }) => {
  const rnd = seeded(`${seed}!`);
  rnd();
  const n = 8 + Math.floor(rnd() * 5) * 2;
  const rings = Math.max(1, Math.round(v * 4));
  return <g>{Array.from({ length: rings }, (_, k) => { const r = 94 - k * 21; return <g key={k}>{Array.from({ length: n }, (_, i) => <path key={i} d={`M0 0C${11 - k} ${-r * 0.4} ${15 - k * 2} ${-r * 0.8} 0 ${-r}C${-15 + k * 2} ${-r * 0.8} ${-11 + k} ${-r * 0.4} 0 0Z`} transform={`rotate(${(i * 360) / n + (k % 2 ? 180 / n : 0)})`} fill={k % 2 ? b : a} stroke="var(--fb,var(--background))" strokeWidth="2" />)}</g>; })}<circle r="13" fill={rings % 2 ? b : a} stroke="var(--fb,var(--background))" strokeWidth="3" /></g>;
};

export function BlockprintTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const { primaryColor: P, secondaryColor: S, accentColor: A, cardBackgroundColor } = merged;
  const W = cardBackgroundColor || "#FFF8EA";
  const bolts = [[cloth(1, A, P, W), "120px", "var(--primary)"], [cloth(0, W, S, A), "110px", "var(--secondary)"], [cloth(2, A, P, W), "80px", "var(--primary)"], [cloth(1, W, S, A), "120px", "var(--secondary)"]];
  const vars = { ...displayVars(merged), "--ink": "#2a1510", "--c0": cloth(0, W, S, A), "--c1": cloth(1, W, P, A), "--c2": cloth(2, P, A, W), "--c3": cloth(3, P, W, S) };
  const hem = (up, bg) => merged.showHems ? <div className="hem" style={{ "--fl": up ? -1 : 1, "--hb": bg }} aria-hidden="true" /> : null;

  const map = {
    ...listSections(d, { services: "By the metre", education: "First stitches", credentials: "Woven in", testimonials: "Well worn", publications: "Pattern books" }, { cta: "Order this" }),
    hero: (
      <Sec id="hero" d={d}>
        {hem(true)}
        <div className="label"><div className="in"><div><h1 style={{ "--n": Math.max(5, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1><p className="role">{d.headline}</p>{d.tagline ? <p>{d.tagline}</p> : null}<Available d={d} /><Resume d={d} className="cta" /></div><div className={`frame ${d.avatar ? "" : "bare"}`}><Pic src={d.avatar} alt={d.name} eager /></div></div></div>
        {hem(false)}
      </Sec>
    ),
    projects: d.projects.length ? <Sec id="projects" d={d} title="Bolts of work"><div className="bolts">{d.projects.map((p, i) => { const [pt, pz, pg] = bolts[i % 4]; return <article className="bolt" key={i} style={{ "--pt": pt, "--pz": pz, "--ps": pz, "--pg": pg }}><div className="sel" aria-hidden="true" /><Cover p={p} view={view} art={<div className="art" />} /><div className="tx"><h3>{p.title}</h3><ProjectBits p={p} view={view} visit="Feel the cloth" /></div></article>; })}</div></Sec> : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="The printer"><div className={d.photo ? "g" : ""}><Story d={d} />{d.photo ? <div className="frame"><Pic src={d.photo} alt="" /></div> : null}</div></Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="Carved blocks"><div className="stampset">{d.skills.map((s, i) => <div key={i}><svg viewBox="-100 -100 200 200" aria-hidden="true"><Flower seed={s.name} v={strength(s)} a={i % 2 ? "var(--secondary)" : "var(--primary)"} /></svg><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div>)}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="One long thread"><div className="thread">{d.experience.map((x, i) => <article key={i}><p className="t">{span(x)}</p><div className="n" aria-hidden="true"><svg viewBox="-100 -100 200 200" style={{ "--fb": "var(--accent)" }}><circle r="99" fill="var(--accent)" /><Flower seed={x.company || `x${i}`} v={0.5} a={i % 2 ? "var(--primary)" : "var(--secondary)"} b="var(--cardBackground)" /></svg></div><div className="b"><h3>{x.role}</h3><p>{x.company}</p><XpBits x={x} /></div></article>)}</div></Sec> : null,
    contact: <Contact send="Press and send" d={d} title="Send a swatch" look="wide" />,
  };

  return (
    <Shell name="blockprint" css={CSS} fonts={["Mukta", merged.displayFont]} vars={vars} view={view} viewport={previewViewport}>
      <Nav d={d} />
      <Sections d={d} map={map} />
      {hem(true, "var(--cardBackground)")}
    </Shell>
  );
}
