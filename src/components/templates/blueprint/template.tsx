// @ts-nocheck
"use client";

/** Blueprint: working drawings. A house is drawn from the customer's data, one storey per skill. */
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const CSS = `
.blueprint{--ln:var(--text);font-family:"Barlow",sans-serif;font-size:1.1875rem;line-height:1.45;font-weight:500}
.blueprint .sec-hero,.blueprint .sec-skills{background-image:linear-gradient(color-mix(in srgb,var(--text) 15%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--text) 15%,transparent) 1px,transparent 1px),linear-gradient(color-mix(in srgb,var(--text) 7%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--text) 7%,transparent) 1px,transparent 1px);background-size:120px 120px,120px 120px,24px 24px,24px 24px;background-position:50% 0}
.blueprint h1,.blueprint h2,.blueprint h3,.blueprint .brand{font-family:var(--display),"Big Shoulders Display",sans-serif;font-weight:800;line-height:.86;letter-spacing:.002em}
.blueprint .nav{padding:.9rem clamp(1rem,3vw,2.4rem);border-bottom:2px solid var(--text)}
.blueprint .brand{font-size:1.6rem}
.blueprint .cta{background:var(--accent);color:var(--ink);padding:.7rem 1.4rem;font-weight:700;display:inline-block}
.blueprint .sec{padding:clamp(4rem,7vw,7rem) clamp(1rem,5vw,5rem)}
.blueprint .sec-hero{min-height:calc(100svh - 74px);padding-block:2.4rem 0;overflow:hidden;display:grid;grid-template-rows:auto 1fr}
.blueprint .nm{position:relative;padding:0 0 2.8rem;width:max-content;max-width:100%}
.blueprint h1{font-size:min(19vw,calc(182vw/var(--n)),42vh);color:transparent;-webkit-text-stroke:2.5px var(--text);line-height:.8;white-space:nowrap}
.blueprint .dim{position:absolute;left:0;right:0;bottom:.6rem;height:24px;display:flex;align-items:center;gap:1rem;font-weight:600}
.blueprint .dim::before,.blueprint .dim::after{content:"";flex:1;height:20px;background:linear-gradient(var(--accent),var(--accent)) 0 50%/100% 2px no-repeat,linear-gradient(var(--accent),var(--accent)) var(--e,0) 0/2px 100% no-repeat}
.blueprint .dim::after{--e:100%}
.blueprint .low{display:grid;grid-template-columns:minmax(0,24rem) minmax(0,1fr);gap:2rem 4rem;align-items:end}
.blueprint .low>div{padding-bottom:2.8rem;align-self:center}
.blueprint .me{width:132px;height:160px;object-fit:cover;filter:grayscale(1) contrast(1.15);border:2px solid var(--text);outline:1px solid var(--text);outline-offset:6px;margin:6px 0 1.6rem 6px}
.blueprint .role{font-size:clamp(1.4rem,2.2vw,2rem);line-height:1.15;font-weight:600;margin-bottom:.7rem}
.blueprint .low .cta{margin-top:1.3rem}
.blueprint .house{width:100%;height:auto;max-height:60vh;display:block;overflow:visible}
.blueprint .d{fill:none;stroke:var(--text);stroke-width:2.6;stroke-linejoin:round}
.blueprint .d .t{stroke-width:1.2}.blueprint .d .a{stroke:var(--accent)}
.blueprint .d .f{fill:var(--background)}
.blueprint h2{font-size:clamp(3.4rem,10vw,9rem);margin-bottom:clamp(1.6rem,3.6vw,3rem)}
.blueprint h3{font-size:2rem;line-height:.95}
.blueprint .sheets{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2.2rem}
.blueprint .sheets article:first-child,.blueprint .sheets article:nth-child(even):last-child{grid-column:1/-1}
.blueprint .sheet{background:var(--cardBackground);color:var(--ink);--textSecondary:color-mix(in srgb,var(--ink) 80%,#fff);--ln:var(--ink);--cardBorder:var(--ink);--text:var(--ink);padding:14px}
.blueprint .sheet .fr{border:2px solid var(--ink);height:100%;display:grid;grid-template-rows:1fr auto}
.blueprint .sheet .cover{height:100%;min-height:18rem;aspect-ratio:16/9;background:color-mix(in srgb,var(--background) 14%,#fff)}
.blueprint .sheet:first-child .cover{aspect-ratio:21/8.5}
.blueprint .sheet .cover img{filter:grayscale(1) contrast(1.12);mix-blend-mode:multiply}
.blueprint .sheet .cover svg{width:100%;height:100%;display:block}
.blueprint .sheet .tb{border-top:2px solid var(--ink);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr)}
.blueprint .sheet h3{padding:1.2rem;font-size:clamp(2rem,3.4vw,3.4rem);border-right:2px solid var(--ink)}
.blueprint .sheet .tb>div{padding:1.2rem}
.blueprint .sec-about{background:var(--accent);color:var(--ink);--textSecondary:var(--ink);--text:var(--ink)}
.blueprint .sec-about .g{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:3rem 5rem;align-items:start}
.blueprint .sec-about .g>img{width:100%;aspect-ratio:.86;object-fit:cover;filter:grayscale(1) contrast(1.15);mix-blend-mode:multiply;border:2px solid var(--ink)}
.blueprint .say{font-size:clamp(1.7rem,3vw,2.8rem);line-height:1.12;font-weight:600}
.blueprint .yrs b{font-family:var(--display),sans-serif;font-size:5rem;line-height:.8}
.blueprint .tower{display:block;width:100%;height:auto}
.blueprint .tower text{font:600 23px "Barlow",sans-serif;fill:var(--text)}
.blueprint .tower .q{font-size:18px;fill:var(--textSecondary)}
.blueprint .floors{display:none}
.blueprint .phase{display:grid;grid-template-columns:9.5rem minmax(0,1fr) minmax(0,1.2fr);gap:.4rem 2.4rem;padding:1.9rem 0;border-top:2px solid var(--text)}
.blueprint .phase .yr{font-family:var(--display),sans-serif;font-weight:800;font-size:3.4rem;line-height:.8;color:var(--accent)}
.blueprint .sec-services{background:var(--cardBackground);color:var(--ink);--text:var(--ink);--textSecondary:color-mix(in srgb,var(--ink) 80%,#fff)}
.blueprint .sec-services .items{gap:0;border:2px solid var(--ink)}
.blueprint .svc{padding:1.8rem;outline:1px solid var(--ink)}
.blueprint .svc-price b{font-family:var(--display),sans-serif;font-size:2.6rem;line-height:1}
.blueprint .quote blockquote{font-size:clamp(1.6rem,2.9vw,2.7rem);line-height:1.12;font-weight:600}
.blueprint .stars{color:var(--accent)}
.blueprint .trio{gap:0}
.blueprint .trio>.mini{border:2px solid var(--text);margin-left:-2px;padding:1.6rem}
.blueprint .mini>h2{font-size:2.6rem;color:var(--accent)}
.blueprint .sec-contact{border-top:2px solid var(--text)}
.blueprint .form{--cardBackground:#fff;--formText:var(--ink);--formMuted:#3b4c70}
.blueprint .form form button[type=submit]{background:var(--accent);color:var(--ink)}
@media(max-width:800px){
.blueprint h1{font-size:min(38vw,calc(92vw/(var(--w)*.47)));white-space:normal;line-height:.84;-webkit-text-stroke-width:2px}
.blueprint .nm{width:100%}
.blueprint .low,.blueprint .sec-about .g{grid-template-columns:minmax(0,1fr)}
.blueprint .low>div{padding-bottom:0}
.blueprint .sheets{grid-template-columns:minmax(0,1fr)}
.blueprint .sheet .cover,.blueprint .sheet:first-child .cover{aspect-ratio:4/3;min-height:0}
.blueprint .sheet .tb{grid-template-columns:minmax(0,1fr)}.blueprint .sheet h3{border-right:0;padding-bottom:0}
.blueprint .tower{display:none}
.blueprint .floors{display:grid;gap:8px}
.blueprint .floors li{border:2px solid var(--text);padding:.8rem 1rem;width:calc(56% + var(--s)*44%);margin:auto;text-align:center}
.blueprint .phase{grid-template-columns:minmax(0,1fr)}
}
/* testimonials */
.blueprint .sec-testimonials .items{gap:3rem;padding:1rem 1px}
.blueprint .sec-testimonials .quote{position:relative;border:2px dashed var(--textSecondary);padding:2.2rem 1.9rem 1.7rem}
.blueprint .sec-testimonials .quote::before{content:"";position:absolute;inset:-9px;pointer-events:none;--c:linear-gradient(var(--accent) 0 0);background:var(--c) 0 0/26px 4px,var(--c) 0 0/4px 26px,var(--c) 100% 0/26px 4px,var(--c) 100% 0/4px 26px,var(--c) 0 100%/26px 4px,var(--c) 0 100%/4px 26px,var(--c) 100% 100%/26px 4px,var(--c) 100% 100%/4px 26px;background-repeat:no-repeat}
/* contact form */
.blueprint .sec-contact .form{border:2px dashed #ffffff90;padding:clamp(1.5rem,3vw,2.6rem);position:relative}
.blueprint .sec-contact .form::before{content:"";position:absolute;inset:-9px;pointer-events:none;--c:linear-gradient(var(--accent) 0 0);background:var(--c) 0 0/26px 4px,var(--c) 0 0/4px 26px,var(--c) 100% 0/26px 4px,var(--c) 100% 0/4px 26px,var(--c) 0 100%/26px 4px,var(--c) 0 100%/4px 26px,var(--c) 100% 100%/26px 4px,var(--c) 100% 100%/4px 26px;background-repeat:no-repeat}`;

/** A house in elevation. Windows, roof and trees come from the seed. */
function House({ seed, w = 900, h = 380 }) {
  const rnd = seeded(seed);
  const roof = Math.floor(rnd() * 3);
  const base = h - 20;
  const bw = w * (0.5 + rnd() * 0.12);
  const x = (w - bw) * 0.45;
  const wing = bw * 0.42;
  const top = base - h * 0.44;
  const cols = 4 + Math.floor(rnd() * 3);
  const win = (X, Y, W, H, k) => <g key={k}><path d={`M${r1(X)} ${r1(Y)}h${r1(W)}v${r1(H)}h${r1(-W)}Z`} /><path className="t" d={`M${r1(X + W / 2)} ${r1(Y)}v${r1(H)}M${r1(X)} ${r1(Y + H / 2)}h${r1(W)}`} /></g>;
  const tree = (X, R, k) => <g key={k}><path d={`M${X} ${base}V${r1(base - R * 1.7)}`} /><circle className="f" cx={X} cy={r1(base - R * 2)} r={R} /><path className="t" d={`M${X} ${r1(base - R)}V${r1(base - R * 2.6)}M${X} ${r1(base - R * 1.8)}l${r1(R * 0.5)} ${r1(-R * 0.5)}M${X} ${r1(base - R * 1.5)}l${r1(-R * 0.5)} ${r1(-R * 0.5)}`} /></g>;
  return (
    <g className="d">
      {tree(r1(x - 70), h * 0.1, "a")}{tree(r1(x + bw + 80), h * 0.14, "b")}{tree(r1(x + bw + 170), h * 0.08, "c")}
      <path className="f" d={`M${r1(x)} ${base}V${r1(top)}H${r1(x + bw)}V${base}Z`} />
      {roof === 0 ? <path className="f" d={`M${r1(x - 26)} ${r1(top)}L${r1(x + bw / 2)} ${r1(top - h * 0.36)}L${r1(x + bw + 26)} ${r1(top)}Z`} /> : roof === 1 ? <path className="f" d={`M${r1(x - 26)} ${r1(top)}L${r1(x - 26)} ${r1(top - h * 0.3)}L${r1(x + bw + 26)} ${r1(top - 16)}V${r1(top)}Z`} /> : <><path className="f" d={`M${r1(x + bw - wing)} ${r1(top)}V${r1(top - h * 0.32)}H${r1(x + bw + 40)}V${r1(top)}Z`} />{[0, 1, 2].map((i) => win(x + bw - wing + 24 + i * (wing / 3), top - h * 0.24, wing / 3 - 20, h * 0.16, `u${i}`))}<path className="f" d={`M${r1(x - 30)} ${r1(top - 14)}H${r1(x + bw - wing)}V${r1(top)}H${r1(x - 30)}Z`} /></>}
      {roof < 2 ? <path className="t" d={Array.from({ length: 12 }, (_, i) => { const f = (i + 1) / 13; const X = x - 26 + f * (bw + 52); const y = roof ? top - h * 0.3 + f * (h * 0.3 - 16) : top - h * 0.36 * (1 - Math.abs(f - 0.5) * 2); return `M${r1(X)} ${r1(top)}V${r1(y)}`; }).join("")} /> : null}
      {Array.from({ length: cols }, (_, i) => { const W = bw / cols; const X = x + i * W + W * 0.18; return i === Math.floor(cols / 2) ? <g key={i}><path d={`M${r1(X)} ${base}V${r1(base - h * 0.29)}h${r1(W * 0.6)}V${base}`} /><circle cx={r1(X + W * 0.5)} cy={r1(base - h * 0.13)} r="3.5" /></g> : win(X, top + h * 0.13, W * 0.64, h * 0.17, i); })}
      <path d={`M0 ${base}H${w}`} strokeWidth="4" /><path className="t" d={Array.from({ length: Math.floor(w / 18) }, (_, i) => `M${i * 18 + 14} ${base}l-14 14`).join("")} />
      <path className="a" d={`M${r1(x)} ${r1(base + 26)}H${r1(x + bw)}M${r1(x)} ${r1(base + 18)}v16M${r1(x + bw)} ${r1(base + 18)}v16`} />
    </g>
  );
}

export function BlueprintTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const F = 92;
  const H = d.skills.length * F + 130;

  const map = {
    ...listSections(d, { services: "Schedule of works", education: "Groundwork", credentials: "Permits", testimonials: "Site reports", publications: "On paper" }, { cta: "Request this" }),
    hero: (
      <Sec id="hero" d={d}>
        <div className="nm"><h1 style={{ "--n": Math.max(9, d.name.length), "--w": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1><div className="dim"><span>{d.profile.location || d.headline}</span></div></div>
        <div className="low"><div><Pic src={d.avatar} alt={d.name} className="me" eager /><p className="role">{d.headline}</p>{d.tagline ? <p>{d.tagline}</p> : null}<Available d={d} /><Resume d={d} className="cta" /></div><svg className="house" viewBox="0 0 900 560" aria-hidden="true"><House seed={d.name} h={530} /></svg></div>
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Drawings">
        <div className="sheets">{d.projects.map((p, i) => <article className="sheet" key={i}><div className="fr"><Cover p={p} view={view} art={<svg viewBox="0 -60 900 500" preserveAspectRatio="xMidYMid meet" style={{ "--background": "#fff" }}><House seed={p.title} /></svg>} /><div className="tb"><h3>{p.title}</h3><div><ProjectBits p={p} view={view} visit="View the project" /></div></div></div></article>)}</div>
      </Sec>
    ) : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="The architect"><div className={d.about.aboutImage && d.about.aboutImage !== d.avatar ? "g" : ""}><Story d={d} />{d.about.aboutImage && d.about.aboutImage !== d.avatar ? <Pic src={d.about.aboutImage} alt="" /> : null}</div></Sec> : null,
    skills: d.skills.length ? (
      <Sec id="skills" d={d} title="Section through my skills">
        <svg className="tower" viewBox={`0 0 1280 ${H}`} role="img" aria-label="A building with one storey for each skill; wider storeys are stronger skills">
          <g className="d">
            {d.skills.map((s, i) => { const w = 260 + strength(s) * 560; const y = 80 + i * F; const x = 640 - w / 2; const rnd = seeded(s.name); const n = Math.max(2, Math.round(w / 110)); return <g key={i}><path className="f" d={`M${r1(x)} ${y}h${r1(w)}v${F}h${r1(-w)}Z`} />{Array.from({ length: n }, (_, k) => { const X = x + 22 + (k * (w - 44)) / n; const W = (w - 44) / n - 16; const t = Math.floor(rnd() * 4); return <g key={k} className="t" style={{ strokeWidth: 1.6 }}>{t === 0 ? <path d={`M${r1(X)} ${y + F}v-34h${r1(W)}v34M${r1(X)} ${y + F - 22}h${r1(W)}`} /> : t === 1 ? <path d={`M${r1(X)} ${y + 18}h${r1(W)}v40h${r1(-W)}ZM${r1(X + W / 2)} ${y + 18}v40`} /> : t === 2 ? <path d={`M${r1(X + W / 2)} ${y}v26m-16 14q0-14 16-14t16 14ZM${r1(X + 6)} ${y + F}v-24h${r1(W - 12)}v24`} /> : <path d={Array.from({ length: 5 }, (_, q) => `M${r1(X + (q * W) / 5)} ${y + F - q * 16}h${r1(W / 5)}v-16`).join("")} />}</g>; })}</g>; })}
            <path d={`M100 ${80 + d.skills.length * F}H1180`} strokeWidth="5" /><path className="t" d={Array.from({ length: 60 }, (_, i) => `M${i * 18 + 112} ${80 + d.skills.length * F}l-14 16`).join("")} />
          </g>
          {d.skills.map((s, i) => { const w = 260 + strength(s) * 560; const y = 80 + i * F + F / 2; const left = i % 2 === 0; const e = 640 + (left ? -w / 2 : w / 2); const X = left ? 190 : 1090; return <g key={i}><path d={`M${r1(e)} ${y}H${left ? X + 14 : X - 14}`} stroke="var(--accent)" strokeWidth="2" /><circle cx={r1(e)} cy={y} r="5" fill="var(--accent)" /><text x={X} y={y - 1} textAnchor={left ? "end" : "start"}>{s.name}</text><text className="q" x={X} y={y + 21} textAnchor={left ? "end" : "start"}>{s.category}</text></g>; })}
        </svg>
        <ul className="floors">{d.skills.map((s, i) => <li key={i} style={{ "--s": strength(s) }}>{s.name}<Level s={s} bar={false} /></li>)}</ul>
      </Sec>
    ) : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Phases">{d.experience.map((x, i) => <article className="phase" key={i}><p className="yr">{(String(x.startDate || "").match(/\d{4}/) || [""])[0]}</p><div><h3>{x.role}</h3><p>{x.company}</p><p>{span(x)}</p></div><XpBits x={x} /></article>)}</Sec> : null,
    contact: <Contact send="Send the brief" d={d} title="Break ground" />,
  };

  return (
    <Shell name="blueprint" css={CSS} fonts={["Barlow", merged.displayFont]} vars={{ ...displayVars(merged), "--ink": "#0b1f4b" }} view={view} viewport={previewViewport}>
      {merged.showGrid ? null : <style>{".blueprint .sec-hero,.blueprint .sec-skills{background-image:none}"}</style>}
      <Nav d={d} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
