// @ts-nocheck
"use client";

/** Pole Position: a race car livery. Stripes sweep across the page and a drawn car crosses the start line. */
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const CSS = `
.poleposition{--cardBorder:color-mix(in srgb,var(--text) 28%,var(--background))}
.poleposition{font-family:"Saira",sans-serif;font-size:1.125rem;line-height:1.45;font-weight:500}
.poleposition h1,.poleposition h2,.poleposition h3,.poleposition .brand,.poleposition .no{font-family:var(--display),"Racing Sans One",sans-serif;font-weight:400;line-height:.88;letter-spacing:-.01em}
.poleposition .nav{position:absolute;inset:0 0 auto;z-index:6;padding:.6rem clamp(1rem,3vw,2.6rem);background:var(--text);color:var(--background)}
.poleposition .nav-panel{color:var(--text)}
.poleposition .brand{font-size:1.35rem}
.poleposition .cta{background:var(--primary);color:#fff;padding:.75rem 1.7rem;font-weight:700;transform:skewX(-14deg);display:inline-block}
.poleposition .cta:hover{background:var(--secondary)}
.poleposition .sec{padding:clamp(4rem,8vw,7rem) clamp(1rem,5vw,5rem);overflow:hidden}
.poleposition .sec-hero{padding:0;min-height:max(100svh,45rem);overflow:hidden}
.poleposition .sweep{position:absolute;inset:0;width:100%;height:100%}
.poleposition .ttl{position:relative;z-index:2;padding:clamp(5.6rem,13vh,8.500rem) clamp(1rem,5vw,5rem) 0}
.poleposition h1{font-size:min(15.5vw,calc(146vw/var(--n)));white-space:nowrap;color:var(--text)}
.poleposition .bar{display:flex;flex-wrap:wrap;gap:1rem 2rem;align-items:center;margin-top:1.3rem}
.poleposition .role{font-size:clamp(1.3rem,2.1vw,1.9rem);font-weight:700;line-height:1.15;max-width:32rem}
.poleposition .car{position:absolute;z-index:3;right:-1vw;bottom:5vh;width:min(76vw,150vh);height:auto;overflow:visible}
.poleposition .car .in{animation:poleposition-in 1.1s cubic-bezier(.1,.8,.2,1) both}
@keyframes poleposition-in{from{translate:-1500px 0}}
.poleposition .wh{transform-box:fill-box;transform-origin:center;animation:poleposition-roll 1.1s cubic-bezier(.1,.8,.2,1) both}
@keyframes poleposition-roll{from{rotate:-1400deg}}
.poleposition .pilot{position:absolute;z-index:4;left:clamp(1rem,5vw,5rem);bottom:7vh;width:clamp(9rem,16vw,15rem);background:var(--cardBackground);padding:9px;transform:skewX(-8deg);overflow:hidden}
.poleposition .pilot img{display:block;width:100%;aspect-ratio:.86;object-fit:cover}
.poleposition .pilot p{font-weight:700;line-height:1.2;padding:.6rem .4rem .2rem}
.poleposition h2{font-size:clamp(3.2rem,9.4vw,9rem);margin-bottom:clamp(1.6rem,3.6vw,3rem)}
.poleposition h3{font-size:1.75rem;line-height:1}
.poleposition .sec-projects{background:var(--text);color:var(--background);--textSecondary:color-mix(in srgb,var(--background) 80%,var(--text));--cardBorder:color-mix(in srgb,var(--background) 45%,var(--text))}
.poleposition .gridd{display:grid;gap:clamp(1.8rem,3.4vw,3rem)}
.poleposition .slot{display:grid;grid-template-columns:minmax(7rem,14vw) minmax(0,1.3fr) minmax(0,1fr);gap:0 2.4rem;align-items:center;width:92%}
.poleposition .slot:nth-child(even){margin-left:8%}
.poleposition .slot .no{font-size:clamp(6rem,17vw,16rem);color:var(--sc);line-height:.74;text-align:right}
.poleposition .slot .shot{clip-path:polygon(9% 0,100% 0,91% 100%,0 100%);background:var(--sc);padding:0 0 10px}
.poleposition .slot .cover{aspect-ratio:16/9;background:var(--sc)}
.poleposition .slot .cover svg{width:100%;height:100%;display:block}
.poleposition .slot h3{font-size:clamp(2.1rem,3.7vw,3.6rem);margin-bottom:.8rem}
.poleposition .sec-about{background:var(--primary);color:#fff;--textSecondary:#fff}
.poleposition .sec-about::before{content:"";position:absolute;inset:0;background:linear-gradient(104deg,transparent 62%,var(--accent) 62% 68%,transparent 68% 70%,var(--secondary) 70% 84%,transparent 84% 86%,var(--accent) 86% 88%,transparent 88%)}
.poleposition .sec-about .g{position:relative;max-width:min(46rem,52vw)}
.poleposition .ph{position:absolute;right:5vw;top:50%;translate:0 -50%;width:min(34vw,32rem);background:#fff;padding:12px;transform:skewX(-8deg)}
.poleposition .ph img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}
.poleposition .say{font-size:clamp(1.6rem,2.8vw,2.6rem);line-height:1.15;font-weight:700}
.poleposition .yrs b{font-family:var(--display),sans-serif;font-weight:400;font-size:4rem;line-height:.9}
.poleposition .dials{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:2rem 1.6rem}
.poleposition .dial{position:relative;text-align:center}
.poleposition .dial svg{display:block;width:100%}
.poleposition .dial b{display:block;margin-top:-1.4rem;font-size:1.25rem;line-height:1.15}
.poleposition .sec-experience{background:var(--accent);color:var(--ink);--textSecondary:var(--ink)}
.poleposition .laps{border-top:4px solid var(--ink)}
.poleposition .lap{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.7fr) minmax(0,1.3fr);gap:.4rem 2rem;padding:1.6rem 0;border-bottom:4px solid var(--ink)}
.poleposition .lap h3{font-size:clamp(1.9rem,3.2vw,3rem)}
.poleposition .lap time{font-weight:700;font-size:1.3rem}
.poleposition .sec-services .items{gap:1.6rem}
.poleposition .svc{background:var(--cardBackground);padding:1.8rem 1.8rem 1.8rem 3rem;position:relative;clip-path:polygon(7% 0,100% 0,93% 100%,0 100%)}
.poleposition .svc::before{content:"";position:absolute;inset:0 auto 0 0;width:22px;background:var(--primary);transform:skewX(-6deg);transform-origin:0 100%}
.poleposition .svc:nth-child(even)::before{background:var(--secondary)}
.poleposition .svc-price b{font-family:var(--display),sans-serif;font-weight:400;font-size:2rem}
.poleposition .sec-testimonials{background:var(--secondary);color:#fff;--textSecondary:#fff}
.poleposition .quote blockquote{font-size:clamp(1.5rem,2.6vw,2.4rem);line-height:1.18;font-weight:700}
.poleposition .stars{color:var(--accent)}
.poleposition .mini>h2{font-size:2.3rem;color:var(--primary)}
.poleposition .trio{border-top:26px solid;border-image:repeating-linear-gradient(104deg,var(--text) 0 40px,var(--cardBackground) 40px 80px) 26}
.poleposition .sec-contact{background:var(--text);color:var(--background);--textSecondary:var(--background);--cardBorder:color-mix(in srgb,var(--background) 45%,var(--text));padding-bottom:clamp(8rem,17vw,16rem)}
.poleposition .sec-contact .sweep{top:auto;height:clamp(6rem,14vw,13rem)}
.poleposition .foot{position:relative}
.poleposition .form{--cardBackground:#fff;--formText:var(--ink);--formMuted:#4c5260;--onPrimary:#fff}
@media(max-width:800px){
.poleposition .ttl{padding-top:5.6rem}
.poleposition h1{white-space:normal;font-size:min(25vw,calc(92vw/(var(--w)*.56)))}
.poleposition .car{width:150vw;right:-46vw;bottom:3vh}
.poleposition .pilot{bottom:33vh;left:auto;right:5vw;width:7.4rem}
.poleposition .slot,.poleposition .slot:nth-child(even){grid-template-columns:minmax(0,1fr);width:100%;margin:0;gap:1rem}
.poleposition .slot .no{text-align:left;font-size:8rem;margin-bottom:-2.4rem;position:relative;z-index:2;line-height:.8}
.poleposition .dials{grid-template-columns:repeat(2,minmax(0,1fr));gap:1.2rem}
.poleposition .dial b{margin-top:-.6rem;font-size:1.05rem}
.poleposition .lap{grid-template-columns:minmax(0,1fr)}
.poleposition .sec-about::before{opacity:0}
.poleposition .sec-about .g{max-width:none}
.poleposition .ph{position:relative;right:auto;top:auto;translate:none;width:88%;margin:2rem auto 0}
}
/* testimonials */
.poleposition .sec-testimonials .items{grid-template-columns:minmax(0,1fr);gap:1.1rem}
.poleposition .sec-testimonials .quote{background:var(--background);color:var(--text);--textSecondary:var(--text);width:min(100%,62rem);padding:1.7rem clamp(2rem,6vw,6rem);clip-path:polygon(2.6rem 0,100% 0,calc(100% - 2.6rem) 100%,0 100%);border-top:8px solid var(--primary)}
.poleposition .sec-testimonials .quote:nth-child(even){margin-left:auto;border-color:var(--accent)}
.poleposition .sec-testimonials .stars{color:var(--primary)}
.poleposition .sec-testimonials blockquote{font-size:clamp(1.4rem,2.6vw,2.3rem);line-height:1.12}
@media(max-width:800px){.poleposition .sec-testimonials .quote{padding-inline:2.6rem 2.8rem;clip-path:polygon(1.4rem 0,100% 0,calc(100% - 1.4rem) 100%,0 100%)}}
/* contact form */
.poleposition .sec-contact .form{background:var(--background);color:var(--text);--formText:var(--text);--formMuted:var(--text);--cardBackground:#fff;--cardBorder:var(--text);padding:3.4rem clamp(1.6rem,4vw,3.6rem) 2.4rem;background-image:conic-gradient(#111 25%,#fff 0 50%,#111 0 75%,#fff 0);background-size:28px 28px;background-repeat:repeat-x;clip-path:polygon(0 0,100% 0,100% calc(100% - 2.6rem),calc(100% - 2.6rem) 100%,0 100%)}`;

/** Side view of an original endurance car. `no` is the start number on the door. */
const Car = ({ no }) => (
  <g>
    <ellipse cx="600" cy="352" rx="560" ry="14" fill="rgba(0,0,0,.28)" />
    <path d="M44 306C40 262 60 236 96 226L196 206C300 196 372 150 452 116C520 90 640 86 706 112C764 136 800 176 846 196C960 206 1076 218 1136 258C1160 276 1164 300 1156 322H60C48 320 44 314 44 306Z" fill="var(--cardBackground)" />
    <path d="M44 300C60 270 300 268 520 250C740 232 1000 226 1112 244C1146 260 1164 290 1156 322H60C48 320 44 314 44 300Z" fill="var(--primary)" />
    <path d="M48 316C240 292 560 296 800 270C960 252 1080 250 1140 262C1160 278 1164 304 1156 322H60Z" fill="var(--secondary)" />
    <path d="M96 226L60 176H34L26 160H176L186 208Z" fill="var(--secondary)" /><path d="M20 146H190V162H20Z" fill="var(--ink)" />
    <path d="M470 124C526 104 626 100 684 122C722 138 754 170 780 192L420 196C408 176 430 146 470 124Z" fill="#17202c" /><path d="M590 108L604 194H586L574 109Z" fill="var(--cardBackground)" /><path d="M640 118L716 188H690L622 113Z" fill="#fff" opacity=".22" />
    <circle cx="520" cy="248" r="58" fill="#fff" stroke="var(--ink)" strokeWidth="6" /><text x="516" y="275" textAnchor="middle" style={{ font: "400 74px var(--display),sans-serif", fill: "var(--ink)" }}>{no}</text>
    <path d="M1060 240C1100 244 1130 258 1140 274L1086 268Z" fill="#fff6c9" /><path d="M44 262h24v30H44Z" fill="#ff5a3c" /><path d="M640 300H820V318H640Z" fill="var(--ink)" /><path d="M1000 318H1176L1160 334H1000Z" fill="var(--ink)" />
    {[236, 950].map((x) => <g key={x}><path d={`M${x - 92} 322a92 92 0 0 1 184 0Z`} fill="var(--ink)" /><g className="wh"><circle cx={x} cy="284" r="70" fill="#15171c" /><circle cx={x} cy="284" r="46" fill="var(--accent)" />{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${x} 284L${r1(x + Math.cos(i * 0.6283) * 43)} ${r1(284 + Math.sin(i * 0.6283) * 43)}`} stroke="#15171c" strokeWidth="8" />)}<circle cx={x} cy="284" r="13" fill="#15171c" /></g></g>)}
  </g>
);
const Sweep = ({ flat }) => <svg className="sweep" viewBox={flat ? "0 480 1440 200" : "0 0 1440 900"} preserveAspectRatio={flat ? "none" : "xMidYMid slice"} aria-hidden="true">{[["var(--primary)", 0, 74], ["var(--accent)", 84, 34], ["var(--secondary)", 128, 104]].map(([c, o, w]) => <path key={c} d={flat ? `M-40 ${500 + o * 0.62}C400 ${470 + o * 0.62} 700 ${610 + o * 0.5} 1500 ${540 + o * 0.6}` : `M-160 ${840 - o * 0.55}C380 ${860 - o * 0.55} 660 620 960 430S1400 120 1660 -140`} transform={flat ? undefined : `translate(${-o * 0.5} ${-o * 0.55})`} fill="none" stroke={c} strokeWidth={flat ? w * 0.6 : w} />)}</svg>;

export function PolepositionTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const cols = ["var(--primary)", "var(--accent)", "var(--sec2)"];
  const no = String(d.about.yearsOfExperience || d.name.length || 1).slice(0, 3);

  const map = {
    ...listSections(d, { services: "Pit wall", education: "Practice", credentials: "Podiums", testimonials: "Team radio", publications: "Press room" }, { cta: "Start the engine" }),
    hero: (
      <Sec id="hero" d={d}>
        <Sweep />
        <div className="ttl"><h1 style={{ "--n": Math.max(9, d.name.length), "--w": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1><div className="bar"><p className="role">{d.headline}{d.tagline ? <><br /><span style={{ fontWeight: 500, fontSize: ".72em" }}>{d.tagline}</span></> : null}</p><Resume d={d} className="cta" /></div></div>
        {d.avatar || d.profile.availability ? <div className="pilot"><Pic src={d.avatar} alt={d.name} eager /><Available d={d} /></div> : null}
        <svg className="car" viewBox="0 0 1200 370" aria-hidden="true"><g className={merged.driveIn ? "in" : ""}><Car no={no} /></g></svg>
      </Sec>
    ),
    projects: d.projects.length ? <Sec id="projects" d={d} title="Starting grid"><div className="gridd">{d.projects.map((p, i) => <article className="slot" key={i} style={{ "--sc": cols[i % 3] }}><span className="no" aria-hidden="true">{i + 1}</span><div className="shot"><Cover p={p} view={view} art={<svg viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice">{[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M-50 ${640 - k * 96}C300 ${660 - k * 96} 640 ${420 - k * 60} 1300 ${240 - k * 96}`} fill="none" stroke={k % 2 ? "var(--ink)" : "#fff"} strokeWidth={26 + k * 9} />)}<g transform="translate(120 250) scale(.8)"><Car no={i + 1} /></g></svg>} /></div><div><h3>{p.title}</h3><ProjectBits p={p} view={view} visit="Full report" /></div></article>)}</div></Sec> : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="In the cockpit"><div className="g"><Story d={d} /></div>{d.about.aboutImage && d.about.aboutImage !== d.avatar ? <div className="ph"><Pic src={d.about.aboutImage} alt="" /></div> : null}</Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="Rev counter"><div className="dials">{d.skills.map((s, i) => { const v = strength(s); const at = (t, r) => { const a = Math.PI * (0.85 + t * 1.3); return `${r1(Math.cos(a) * r)} ${r1(Math.sin(a) * r)}`; }; return <div className="dial" key={i}><svg viewBox="-110 -106 220 176" aria-hidden="true"><path d={`M${at(0, 92)}A92 92 0 0 1 ${at(0.8, 92)}`} fill="none" stroke="var(--text)" strokeWidth="13" /><path d={`M${at(0.82, 92)}A92 92 0 0 1 ${at(1, 92)}`} fill="none" stroke="var(--primary)" strokeWidth="13" />{Array.from({ length: 9 }, (_, k) => <path key={k} d={`M${at(k / 8, 80)}L${at(k / 8, 64)}`} stroke={k > 6 ? "var(--primary)" : "var(--text)"} strokeWidth="5" />)}<path d={`M${at(v, 78)}L${at(v - 0.36, 9)}L${at(v + 0.36, 9)}Z`} fill="var(--primary)" /><circle r="13" fill="var(--text)" /></svg><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div>; })}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Lap times"><div className="laps">{d.experience.map((x, i) => <article className="lap" key={i}><div><h3>{x.role}</h3><p>{x.company}</p></div><time>{span(x)}</time><XpBits x={x} /></article>)}</div></Sec> : null,
    contact: <Contact send="Send it flat out" d={d} title="Box, box" look="wide" before={<Sweep flat />} />,
  };

  return (
    <Shell name="poleposition" css={CSS} fonts={["Saira", merged.displayFont]} vars={{ ...displayVars(merged), "--ink": "#10131a", "--sec2": "color-mix(in srgb,var(--secondary),#fff 45%)" }} view={view} viewport={previewViewport}>
      <Nav d={d} max={5} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
