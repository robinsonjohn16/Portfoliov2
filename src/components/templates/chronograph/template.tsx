// @ts-nocheck
"use client";

/** Chronograph: a watch that tells the real time. Its small dials hold the portrait, the years and the seconds. */
import { useEffect, useRef, useState } from "react";
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const CSS = `
.chronograph{--steel:linear-gradient(145deg,#f7f7f5,#a9adb0 30%,#eceded 48%,#84898d 72%,#dfe1e1);font-family:"Figtree",sans-serif;font-size:1.125rem;line-height:1.5}
.chronograph h1,.chronograph h2,.chronograph h3,.chronograph .brand{font-family:var(--display),"Marcellus",serif;font-weight:400;letter-spacing:-.02em}
.chronograph .nav{padding:1.1rem clamp(1rem,4vw,4rem);position:absolute;inset:0 0 auto;z-index:6}
.chronograph .brand{font-size:1.35rem}
.chronograph .cta{border-radius:99px;background:var(--accent);color:var(--ink);padding:.75rem 1.6rem;font-weight:700;display:inline-block}
.chronograph .sec{padding:clamp(4.5rem,9vw,8.500rem) clamp(1rem,6vw,6.5rem)}
.chronograph .sec-hero{min-height:max(100svh,40rem);padding-block:4.6rem 1rem;display:grid;grid-template-columns:minmax(0,1fr) min(52vw,88vh);gap:2rem;align-items:center;overflow:hidden}
.chronograph h1{font-size:min(8.4vw,calc(41vw/(var(--n)*.54)));line-height:.9}
.chronograph .role{font-size:clamp(1.25rem,1.9vw,1.75rem);line-height:1.25;margin:1.5rem 0 .6rem;max-width:26rem}
.chronograph .row{display:flex;flex-wrap:wrap;gap:1rem 1.6rem;align-items:center;margin-top:1.4rem}
.chronograph .watch{position:relative;width:100%;aspect-ratio:1;align-self:center}
.chronograph .strap{position:absolute;left:24%;right:24%;top:-60%;bottom:-60%;background:linear-gradient(90deg,rgba(0,0,0,.45),transparent 16% 84%,rgba(0,0,0,.45)),var(--primary);border-radius:30px}
.chronograph .strap::before{content:"";position:absolute;inset:0 7%;border:dashed #fff;border-width:0 3px;opacity:.55}
.chronograph .face{position:absolute;inset:4%;width:92%;height:92%;overflow:visible;filter:drop-shadow(0 26px 30px rgba(0,0,0,.45))}
.chronograph .face text{font-family:var(--display),serif;fill:var(--mk)}
.chronograph .ph{position:absolute;left:50%;top:67.5%;width:23%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;overflow:hidden;z-index:1;box-shadow:0 0 0 3px var(--accent)}
.chronograph .ph img{width:100%;height:100%;object-fit:cover}
.chronograph .hands{position:absolute;inset:4%;width:92%;height:92%;z-index:2;overflow:visible;filter:drop-shadow(0 5px 4px rgba(0,0,0,.4));pointer-events:none}
.chronograph h2{font-size:clamp(3rem,7.6vw,7rem);line-height:.92;margin-bottom:clamp(2rem,4.4vw,4rem)}
.chronograph h3{font-size:1.7rem;line-height:1.08}
.chronograph .sec-projects{background:var(--cardBackground);color:var(--ink);--textSecondary:color-mix(in srgb,var(--ink) 76%,var(--cardBackground));--cardBorder:color-mix(in srgb,var(--ink) 36%,var(--cardBackground));overflow:hidden}
.chronograph .tray{display:grid;gap:clamp(3rem,7vw,6.5rem)}
.chronograph .piece{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(2rem,6vw,6rem);align-items:center}
.chronograph .piece:nth-child(even) .case{order:2}
.chronograph .case{position:relative;aspect-ratio:1;width:min(100%,34rem);justify-self:center}
.chronograph .case::before{content:"";position:absolute;left:24%;right:24%;top:-34%;bottom:-34%;background:linear-gradient(90deg,rgba(0,0,0,.35),transparent 16% 84%,rgba(0,0,0,.35)),var(--sc);-webkit-mask:linear-gradient(#0000,#000 22% 78%,#0000);mask:linear-gradient(#0000,#000 22% 78%,#0000)}
.chronograph .piece:first-child .case::before{top:-9%}
.chronograph .case::after{content:"";position:absolute;right:-2.5%;top:45%;width:7%;height:10%;border-radius:5px;background:repeating-linear-gradient(#8d9296 0 3px,#e8e9e9 3px 6px)}
.chronograph .ring{position:absolute;inset:0;border-radius:50%;background:var(--steel);padding:6%;box-shadow:0 22px 34px rgba(20,24,28,.35);z-index:1}
.chronograph .ring .cover{width:100%;height:100%;border-radius:50%;background:var(--sc);box-shadow:inset 0 0 0 6px var(--ink)}
.chronograph .ring .cover svg{width:100%;height:100%;display:block}
.chronograph .ring .cover::after{content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(130deg,rgba(255,255,255,.4),transparent 34%);box-shadow:inset 0 0 0 9px var(--ink);pointer-events:none}
.chronograph .piece h3{font-size:clamp(2.3rem,4.4vw,4.2rem);line-height:.95;margin-bottom:1.1rem}
.chronograph .sec-about .g{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:3rem 6rem;align-items:center}
.chronograph .sec-about .g>img{width:100%;aspect-ratio:.8;object-fit:cover;border-radius:99rem}
.chronograph .say{font-family:var(--display),serif;font-size:clamp(1.9rem,3.500vw,3.3rem);line-height:1.1}
.chronograph .yrs b{font-family:var(--display),serif;font-weight:400;font-size:4rem;line-height:1;color:var(--accent)}
.chronograph .gears{display:block;width:100%;height:auto;overflow:visible}
.chronograph .gear{transform-box:fill-box;transform-origin:center;animation:chronograph-spin var(--t) linear infinite var(--dir)}
@keyframes chronograph-spin{to{rotate:360deg}}
.chronograph .gears text{font:600 21px "Figtree",sans-serif;text-anchor:middle}
.chronograph .sec-skills{background:var(--accent);color:var(--ink);--textSecondary:var(--ink);overflow:hidden}
.chronograph .gl{display:none}
.chronograph .sec-experience{background:var(--primary);color:#fff;--textSecondary:#fff}
.chronograph .holes{position:relative;max-width:66rem;margin:auto;padding:0 0 0 clamp(4rem,11vw,9rem)}
.chronograph .holes::before{content:"";position:absolute;left:0;top:-1.6rem;border-radius:3rem 3rem 0 0;bottom:-10rem;width:clamp(3rem,7vw,6rem);background:color-mix(in srgb,var(--primary),#000 32%);border-inline:3px dashed rgba(255,255,255,.6)}
.chronograph .holes article{position:relative;padding-bottom:3.4rem}
.chronograph .holes article::before{content:"";position:absolute;left:calc((clamp(4rem,11vw,9rem) - clamp(3rem,7vw,6rem)/2)*-1);top:.4rem;width:26px;height:36px;translate:-50% 0;border-radius:99px;background:var(--background);box-shadow:inset 0 5px 5px #000}
.chronograph .holes h3{font-size:clamp(2rem,3.6vw,3.3rem)}
.chronograph .svc{border-top:1px solid var(--accent);padding-top:1.6rem}
.chronograph .svc-price b{font-family:var(--display),serif;font-weight:400;font-size:2.2rem;color:var(--accent)}
.chronograph .sec-testimonials{background:var(--cardBackground);color:var(--ink);--textSecondary:color-mix(in srgb,var(--ink) 76%,var(--cardBackground))}
.chronograph .quote blockquote{font-family:var(--display),serif;font-size:clamp(1.7rem,2.9vw,2.8rem);line-height:1.14}
.chronograph .mini>h2{font-size:2.3rem;color:var(--accent)}
.chronograph .trio>.mini{border-radius:50%;aspect-ratio:1;border:1px solid var(--accent);box-shadow:inset 0 0 0 8px var(--background),inset 0 0 0 9px var(--accent);display:grid;align-content:center;text-align:center;padding:15%}
.chronograph .trio>.mini .items>*{justify-items:center;text-align:center}
.chronograph .sec-contact{border-top:1px solid var(--accent)}
.chronograph .reach-mail{font-family:var(--display),serif;color:var(--accent)}
.chronograph .socials a{border-radius:50%}.chronograph .socials .wide a{border-radius:99px}
.chronograph .form{--formText:var(--ink);--formMuted:#50575c;--formRadius:12px;--onPrimary:#fff}
@media(max-width:800px){
.chronograph .sec-hero{grid-template-columns:minmax(0,1fr);padding-bottom:2.4rem}
.chronograph .watch{order:-1;width:104%;margin-left:-2%}
.chronograph .strap{bottom:-5%}
.chronograph .case::before,.chronograph .piece:first-child .case::before{top:-9%;bottom:-9%}
.chronograph .piece{gap:3.4rem}
.chronograph h1{font-size:min(17vw,calc(88vw/(var(--n)*.54)))}
.chronograph .piece,.chronograph .sec-about .g{grid-template-columns:minmax(0,1fr)}
.chronograph .piece:nth-child(even) .case{order:0}
.chronograph .gears{display:none}
.chronograph .gl{display:grid;gap:1rem}
.chronograph .gl li{display:grid;grid-template-columns:4.4rem 1fr;gap:1rem;align-items:center;font-weight:600;font-size:1.2rem}
.chronograph .gl svg{width:100%}
.chronograph .trio>.mini{aspect-ratio:auto;border-radius:2rem;padding:2.2rem 1.6rem}
}
/* testimonials */
.chronograph .sec-testimonials .items{gap:2.4rem}
.chronograph .sec-testimonials .quote{position:relative;padding:3rem 2.6rem 2.6rem;color:#1c2222;--textSecondary:#39413f;border-radius:14px;background:radial-gradient(circle at 1.3rem 1.3rem,#6c7274 0 6px,transparent 6.6px),radial-gradient(circle at calc(100% - 1.3rem) 1.3rem,#6c7274 0 6px,transparent 6.6px),radial-gradient(circle at 1.3rem calc(100% - 1.3rem),#6c7274 0 6px,transparent 6.6px),radial-gradient(circle at calc(100% - 1.3rem) calc(100% - 1.3rem),#6c7274 0 6px,transparent 6.6px),linear-gradient(115deg,#e9ebea,#bfc5c5 32%,#f4f5f4 52%,#c3c9c9 78%,#e2e5e4);box-shadow:inset 0 0 0 1px #fff,0 0 0 1px #8b9293,0 16px 26px #0002;text-shadow:0 1px 0 #fff9}
.chronograph .sec-testimonials .stars{color:#1c2222}
@media(max-width:800px){.chronograph .nav{position:relative;inset:auto;background:var(--background)}.chronograph .sec-hero{padding-top:0;min-height:0}}
/* contact form */
.chronograph .sec-contact .form{color:#1c2222;--formText:#1c2222;--formMuted:#1c2222;--cardBackground:#fbfbfa;--cardBorder:#6c7274;padding:3rem clamp(1.8rem,3.4vw,3rem);border-radius:14px;background:radial-gradient(circle at 1.3rem 1.3rem,#6c7274 0 6px,transparent 6.6px),radial-gradient(circle at calc(100% - 1.3rem) 1.3rem,#6c7274 0 6px,transparent 6.6px),radial-gradient(circle at 1.3rem calc(100% - 1.3rem),#6c7274 0 6px,transparent 6.6px),radial-gradient(circle at calc(100% - 1.3rem) calc(100% - 1.3rem),#6c7274 0 6px,transparent 6.6px),linear-gradient(115deg,#e9ebea,#bfc5c5 32%,#f4f5f4 52%,#c3c9c9 78%,#e2e5e4)}`;

const cog = (r, n, t = 9) => `M${Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; const s = Math.PI / n; return [[a - s * 0.62, r - t], [a - s * 0.36, r], [a + s * 0.36, r], [a + s * 0.62, r - t]].map(([q, k]) => `${r1(Math.cos(q) * k)} ${r1(Math.sin(q) * k)}`).join("L"); }).join("L")}Z`;
const Cog = ({ r, fill = "var(--ink)", hole = "var(--accent)" }) => <g><path d={cog(r, Math.max(10, Math.round(r / 4.2)))} fill={fill} />{r > 44 ? [0, 72, 144, 216, 288].map((a) => <circle key={a} r={r1(r * 0.19)} cx={r1(Math.cos((a * Math.PI) / 180) * r * 0.56)} cy={r1(Math.sin((a * Math.PI) / 180) * r * 0.56)} fill={hole} />) : null}<circle r={r1(r * 0.17)} fill={hole} /></g>;
const Dial = ({ seed, i }) => { const rnd = seeded(seed); const n = [12, 24, 16][i % 3]; return <svg viewBox="-150 -150 300 300" preserveAspectRatio="xMidYMid slice"><circle r="212" fill="var(--sc)" />{Array.from({ length: 60 }, (_, k) => <path key={k} d="M0-134V-124" stroke="#fff" strokeWidth="2.5" transform={`rotate(${k * 6})`} />)}{Array.from({ length: n }, (_, k) => <path key={k} d={i % 2 ? "M-5-116L0-80L5-116Z" : "M-4-116H4V-86H-4Z"} fill="#fff" transform={`rotate(${(k * 360) / n})`} />)}<circle r="30" cy="48" fill="none" stroke="#fff" strokeWidth="3" /><path d="M0 48L15 34" stroke="#fff" strokeWidth="4" /><path d="M-6 12L0-68L6 12Z" fill="#fff" transform={`rotate(${r1(rnd() * 360)})`} /><path d="M-5 14L0-104L5 14Z" fill="var(--accent)" transform={`rotate(${r1(rnd() * 360)})`} /><circle r="9" fill="var(--accent)" /></svg>; };

export function ChronographTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const hands = useRef(null);

  useEffect(() => {
    if (!merged.realTime) return;
    const tick = () => {
      const t = new Date();
      const s = t.getSeconds();
      const m = t.getMinutes() + s / 60;
      const h = (t.getHours() % 12) + m / 60;
      [h * 30, m * 6, s * 6].forEach((a, i) => hands.current?.children[i]?.setAttribute("transform", `rotate(${a.toFixed(1)})`));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [merged.realTime]);

  const cols = ["var(--primary)", "var(--secondary)", "#24282b"];
  const years = d.about.yearsOfExperience;
  const [today, setToday] = useState("");
  // The date waits for the browser, so server and visitor never disagree.
  useEffect(() => { const id = setTimeout(() => setToday(String(new Date().getDate()))); return () => clearTimeout(id); }, []);
  // Gears sit side by side and touch, so stronger skills are bigger wheels.
  const radius = (s) => 42 + strength(s) * strength(s) * 66;
  const x = 1.97 * d.skills.reduce((t, s) => t + radius(s), 0);
  const gears = d.skills.map((s, i) => { const r = radius(s); return { s, r, x: 0.985 * (2 * d.skills.slice(0, i).reduce((t, q) => t + radius(q), 0) + r), y: i % 2 ? 176 : 128 }; });

  const map = {
    ...listSections(d, { services: "Complications", education: "Apprenticed", credentials: "Hallmarks", testimonials: "Kept time", publications: "Engraved" }, { cta: "Commission" }),
    hero: (
      <Sec id="hero" d={d}>
        <div><h1 style={{ "--n": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1><p className="role">{d.headline}</p>{d.tagline ? <p>{d.tagline}</p> : null}<div className="row"><Resume d={d} className="cta" /><Available d={d} /></div></div>
        <div className="watch">
          <div className="strap" aria-hidden="true" />
          <svg className="face" viewBox="-300 -300 600 600" aria-hidden="true">
            <defs><linearGradient id="chronograph-st" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fafaf8" /><stop offset=".3" stopColor="#9ea3a7" /><stop offset=".5" stopColor="#eff0f0" /><stop offset=".75" stopColor="#7e8488" /><stop offset="1" stopColor="#dcdede" /></linearGradient></defs>
            <path d="M296-24h30v48h-30ZM272-128l26-15 24 42-26 15ZM272 128l26 15 24-42-26-15Z" fill="url(#chronograph-st)" stroke="#5d6266" strokeWidth="2" />
            <circle r="298" fill="url(#chronograph-st)" /><circle r="272" fill="var(--ink)" />
            {Array.from({ length: 60 }, (_, i) => <path key={i} d={i % 5 ? "M0-262V-252" : "M0-264V-244"} stroke="#fff" strokeWidth={i % 5 ? 2 : 5} transform={`rotate(${i * 6})`} />)}
            <circle r="234" fill="var(--secondary)" />{Array.from({ length: 90 }, (_, i) => <path key={i} d="M0 0L-4-234H4Z" fill="#fff" opacity={r1(0.02 + 0.13 * Math.abs(Math.sin(i * 0.14)))} transform={`rotate(${i * 4})`} />)}
            {Array.from({ length: 12 }, (_, i) => (i === 6 || i === 9 || i === 3 ? null : <path key={i} d={i ? "M-7-222H7V-168H-7Z" : "M-19-222H-4V-168H-19ZM4-222H19V-168H4Z"} fill="var(--mk)" transform={`rotate(${i * 30})`} />))}
            {[-116, 116].map((cx) => <g key={cx} transform={`translate(${cx} 0)`}><circle r="64" fill="var(--ink)" stroke="var(--accent)" strokeWidth="3" />{Array.from({ length: 24 }, (_, i) => <path key={i} d="M0-59V-51" stroke="var(--mk)" strokeWidth="2.5" transform={`rotate(${i * 15})`} />)}</g>)}
            <text x="-116" y="17" textAnchor="middle" style={{ fontSize: 46 }}>{years || today}</text>
            <path d="M116 0L148-32" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" /><circle cx="116" r="6" fill="var(--accent)" />
            {d.avatar ? null : <g transform="translate(0 116)"><circle r="64" fill="var(--ink)" stroke="var(--accent)" strokeWidth="3" /><path d="M0 0V-46" stroke="var(--mk)" strokeWidth="5" /></g>}
            <text y="-108" textAnchor="middle" style={{ fontSize: 25 }}>{(words(d.name).pop() || "").slice(0, 14)}</text>
          </svg>
          {d.avatar ? <div className="ph"><Pic src={d.avatar} alt={d.name} eager /></div> : null}
          <svg className="hands" viewBox="-300 -300 600 600" aria-hidden="true" ref={hands}><path d="M-9 26L-11-96L0-138L11-96L9 26Z" fill="var(--mk)" stroke="var(--ink)" strokeWidth="2" transform="rotate(304)" /><path d="M-7 30L-9-170L0-222L9-170L7 30Z" fill="var(--mk)" stroke="var(--ink)" strokeWidth="2" transform="rotate(50)" /><path d="M-2.5 62L-1.5-250H1.500L2.5 62ZM-7 36H7V66H-7Z" fill="var(--accent)" transform="rotate(200)" /><circle r="13" fill="var(--accent)" /><circle r="5" fill="var(--ink)" /></svg>
        </div>
      </Sec>
    ),
    projects: d.projects.length ? <Sec id="projects" d={d} title="The collection"><div className="tray">{d.projects.map((p, i) => <article className="piece" key={i} style={{ "--sc": cols[i % 3] }}><div className="case"><div className="ring"><Cover p={p} view={view} art={<Dial seed={p.title} i={i} />} /></div></div><div><h3>{p.title}</h3><ProjectBits p={p} view={view} visit="Examine" /></div></article>)}</div></Sec> : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="The watchmaker"><div className={d.about.aboutImage && d.about.aboutImage !== d.avatar ? "g" : ""}><Story d={d} />{d.about.aboutImage && d.about.aboutImage !== d.avatar ? <Pic src={d.about.aboutImage} alt="" /> : null}</div></Sec> : null,
    skills: d.skills.length ? (
      <Sec id="skills" d={d} title="The movement">
        <svg className="gears" viewBox={`-10 0 ${r1(Math.max(900, x + 20))} 350`} role="img" aria-label="Skills as gears; bigger gears are stronger skills">{gears.map((g, i) => <g key={i} transform={`translate(${r1(g.x + Math.max(0, (880 - x) / 2))} ${g.y})`}><g className="gear" style={{ "--t": `${r1(g.r * 0.34)}s`, "--dir": i % 2 ? "reverse" : "normal" }}><Cog r={g.r} fill={i % 3 === 1 ? "var(--primary)" : i % 3 === 2 ? "var(--sd)" : "var(--ink)"} /></g><text y={r1(316 - g.y)} fill="var(--ink)">{g.s.name}</text><text y={r1(340 - g.y)} fill="var(--ink)" style={{ fontWeight: 400, fontSize: 17 }}>{g.s.category}</text></g>)}</svg>
        <ul className="gl">{gears.map((g, i) => <li key={i}><svg viewBox="-110 -110 220 220" aria-hidden="true"><Cog r={g.r} /></svg><span>{g.s.name}<Level s={g.s} bar={false} /></span></li>)}</ul>
      </Sec>
    ) : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Every notch"><div className="holes">{d.experience.map((e, i) => <article key={i}><p>{span(e)}</p><h3>{e.role}</h3><p>{e.company}</p><XpBits x={e} /></article>)}</div></Sec> : null,
    contact: <Contact send="Send on time" d={d} title="Make the time" />,
  };

  return (
    <Shell name="chronograph" css={CSS} fonts={["Figtree", merged.displayFont]} vars={{ ...displayVars(merged), "--ink": "#14181b", "--mk": "#fff6e2", "--sd": "color-mix(in srgb,var(--secondary),#000 15%)" }} view={view} viewport={previewViewport}>
      <Nav d={d} max={5} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
