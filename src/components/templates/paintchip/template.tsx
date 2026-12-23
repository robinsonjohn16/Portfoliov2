// @ts-nocheck
"use client";

/** Paint Chip: a fan deck of colour cards. Every section is a freshly painted wall and every project gets its own colour. */
import { useState } from "react";
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

/** Wet paint running down from the wall above. */
const Drip = ({ seed, c }) => { const rnd = seeded(seed); let p = "M0 0H1440V26"; let x = 1440; while (x > 0) { const w = 34 + rnd() * 62; const h = 22 + rnd() * rnd() * 118; const n = Math.max(0, x - w); p += `C${r1(x - 4)} ${r1(26 + h)} ${r1(n + 4)} ${r1(26 + h)} ${r1(n)} 26`; x = n; if (x > 0) { const g = 10 + rnd() * 34; x = Math.max(0, x - g); p += `H${r1(x)}`; } } return <svg className="drip" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true"><path d={`${p}V0Z`} fill={c} /></svg>; };

const CSS = `
.paintchip{--cardBorder:color-mix(in srgb,var(--text) 28%,var(--background));--cardBackground:color-mix(in srgb,var(--text) 6%,var(--background))}
.paintchip{--ink:#1c1a21;font-family:"Schibsted Grotesk",sans-serif;font-size:1.125rem;line-height:1.48;font-weight:500}
.paintchip h1,.paintchip h2,.paintchip h3,.paintchip .brand{font-family:var(--display),"Tilt Warp",sans-serif;font-weight:400;letter-spacing:-.025em}
.paintchip .nav{position:relative;z-index:6;padding:1rem clamp(1rem,3vw,2.6rem)}
.paintchip .brand{font-size:1.35rem}
.paintchip .cta{background:var(--text);color:var(--background);padding:.8rem 1.5rem;border-radius:10px;font-weight:700;display:inline-block}
.paintchip .sec{padding:clamp(5rem,9vw,9rem) clamp(1rem,5vw,5rem)}
.paintchip .drip{position:absolute;left:0;top:-1px;width:100%;height:clamp(70px,11vw,150px);z-index:2;pointer-events:none}
.paintchip .sec-hero{min-height:calc(100svh - 76px);padding-block:0;overflow:hidden}
.paintchip .fan{position:absolute;right:clamp(2rem,17vw,19rem);bottom:-9vh;width:clamp(9rem,14.500vw,14rem);height:min(82vh,52rem)}
.paintchip .chip{position:absolute;inset:0;border-radius:14px;background:#fff;color:var(--ink);transform-origin:50% 94%;transform:rotate(var(--a));box-shadow:0 5px 16px rgba(20,16,30,.26);display:flex;flex-direction:column;overflow:hidden;transition:transform .45s cubic-bezier(.2,1.2,.3,1);animation:paintchip-open 1s cubic-bezier(.2,1,.3,1) both}
@keyframes paintchip-open{from{transform:rotate(0)}}
.paintchip .fan .chip:hover{transform:rotate(var(--a)) translateY(-5%)}
.paintchip .chip i{flex:1;background:var(--c)}
.paintchip .chip i+i{border-top:5px solid #fff}
.paintchip .chip.me{top:36%;z-index:2;border:7px solid #fff;border-bottom:0;transform-origin:50% 90%}
.paintchip .chip img{width:100%;height:54%;object-fit:cover;border-radius:8px}
.paintchip .fan .rivet{position:absolute;left:50%;bottom:6%;width:26px;height:26px;translate:-50% 50%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#8a8d92 70%);box-shadow:0 2px 3px rgba(0,0,0,.5);z-index:3}
.paintchip .hd{position:relative;z-index:4;padding-top:clamp(1rem,7vh,5rem);max-width:58vw;pointer-events:none}
.paintchip .hd a{pointer-events:auto}
.paintchip h1{font-size:min(13vw,calc(48vw/(var(--n)*.57)),36vh);line-height:.82}
.paintchip h1 span{display:block}
.paintchip .role{font-size:clamp(1.3rem,2.1vw,1.95rem);line-height:1.16;font-weight:700;margin:1.7rem 0 .5rem;max-width:26rem}
.paintchip .hd .row{display:flex;gap:1rem 1.6rem;align-items:center;flex-wrap:wrap;margin-top:1.3rem}
.paintchip h2{font-size:clamp(3.2rem,9.4vw,9rem);line-height:.84;margin-bottom:clamp(1.8rem,4vw,3.6rem)}
.paintchip h3{font-size:1.75rem;line-height:1.02}
.paintchip .cards{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:0;gap:clamp(1.2rem,2.2vw,2rem)}
.paintchip .card{grid-column:span 7;background:#fff;color:var(--ink);--textSecondary:#5a5662;border-radius:18px;overflow:hidden;box-shadow:0 8px 22px rgba(20,16,30,.16);display:flex;flex-direction:column}
.paintchip .card:nth-child(4n+2),.paintchip .card:nth-child(4n+3){grid-column:span 5}
.paintchip .card:nth-child(odd):last-child{grid-column:1/-1}
.paintchip .card .cover{height:clamp(16rem,30vw,27rem);background:var(--c)}
.paintchip .card .cover svg{width:100%;height:100%;display:block}
.paintchip .card .cover::after{content:"";position:absolute;left:0;top:0;bottom:0;width:22%;background:linear-gradient(var(--c) 0 25%,color-mix(in srgb,var(--c),#fff 28%) 0 50%,color-mix(in srgb,var(--c),#fff 54%) 0 75%,color-mix(in srgb,var(--c),#fff 78%) 0);pointer-events:none}
.paintchip .card .tx{padding:1.4rem 1.6rem 1.8rem;flex:1}
.paintchip .card h3{font-size:clamp(2rem,3.3vw,3.2rem);margin-bottom:.7rem}
.paintchip .sec-about{background:var(--accent);color:var(--ink);--textSecondary:var(--ink)}
.paintchip .sec-about .g{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:3rem 5rem;align-items:center}
.paintchip .sec-about .g>div:last-child{background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 10px 26px rgba(20,16,30,.24);rotate:3deg;padding-bottom:3.6rem}
.paintchip .sec-about .g img{display:block;width:100%;aspect-ratio:.86;object-fit:cover}
.paintchip .say{font-size:clamp(1.8rem,3.3vw,3.1rem);line-height:1.08;font-weight:700;letter-spacing:-.025em}
.paintchip .yrs b{font-family:var(--display),sans-serif;font-weight:400;font-size:4.4rem;line-height:.9}
.paintchip .cans{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:2rem 1.2rem;text-align:center}
.paintchip .cans svg{display:block;width:100%;max-width:11rem;margin:0 auto .6rem;overflow:visible}
.paintchip .cans b{display:block;line-height:1.15;font-weight:800}
.paintchip .sec-experience{background:var(--secondary);color:#fff;--textSecondary:#fff}
.paintchip .rolls{display:grid;gap:1.1rem}
.paintchip .roll{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:.4rem 3rem;background:var(--c);color:var(--ci);--textSecondary:var(--ci);padding:1.7rem clamp(3rem,6vw,5rem) 1.8rem clamp(1.4rem,3vw,2.6rem);width:calc(100% - var(--i)*7%);position:relative;-webkit-mask:var(--rough) 100% 0/60px 100% no-repeat,linear-gradient(#000 0 0) 0 0/calc(100% - 59px) 100% no-repeat;mask:var(--rough) 100% 0/60px 100% no-repeat,linear-gradient(#000 0 0) 0 0/calc(100% - 59px) 100% no-repeat}
.paintchip .roll h3{font-size:clamp(1.9rem,3.3vw,3rem)}
.paintchip .svc{background:#fff;color:var(--ink);--textSecondary:#5a5662;border-radius:18px;padding:0 1.6rem 1.8rem;overflow:hidden;box-shadow:0 8px 22px rgba(20,16,30,.14)}
.paintchip .svc::before{content:"";display:block;align-self:stretch;width:calc(100% + 3.2rem);height:7.5rem;margin:0 -1.6rem 1.3rem;background:var(--primary)}
.paintchip .svc:nth-child(3n+2)::before{background:var(--accent)}.paintchip .svc:nth-child(3n)::before{background:var(--secondary)}
.paintchip .svc-price b{font-family:var(--display),sans-serif;font-weight:400;font-size:1.9rem}
.paintchip .sec-testimonials{background:var(--primary);color:#fff;--textSecondary:#fff}
.paintchip .quote blockquote{font-size:clamp(1.6rem,2.9vw,2.7rem);line-height:1.12;font-weight:700;letter-spacing:-.02em}
.paintchip .stars{color:var(--accent)}
.paintchip .trio>.mini{border-left:16px solid var(--primary);padding-left:1.4rem}
.paintchip .trio>.mini:nth-child(2){border-color:var(--accent)}.paintchip .trio>.mini:nth-child(3){border-color:var(--secondary)}
.paintchip .mini>h2{font-size:2.2rem}
.paintchip .sec-contact{background:var(--secondary);color:#fff;--textSecondary:#fff;--cardBorder:rgba(255,255,255,.75);padding-top:clamp(8rem,15vw,14rem)}
.paintchip .form{--cardBackground:#fff;--formText:var(--ink);--formMuted:#5a5662;--formRadius:12px}
.paintchip .form form button[type=submit]{background:var(--accent);color:var(--ink)}
@media(max-width:1600px){.paintchip .hd .row{flex-direction:column;align-items:flex-start}}
@media(max-width:800px){
.paintchip .sec-hero{min-height:max(calc(100svh - 70px),44rem)}
.paintchip .hd{max-width:none;padding-top:1rem}
.paintchip h1{font-size:min(24vw,calc(90vw/(var(--n)*.58)))}
.paintchip .fan{right:auto;left:50%;translate:-50% 0;width:8.4rem;height:46svh;bottom:-3rem}
.paintchip .card:nth-child(n){grid-column:1/-1}
.paintchip .sec-about .g,.paintchip .roll{grid-template-columns:minmax(0,1fr)}
.paintchip .roll{width:auto}
.paintchip .cans{grid-template-columns:repeat(2,minmax(0,1fr))}
}
/* testimonials */
.paintchip .sec-testimonials .items{gap:2.2rem}
.paintchip .sec-testimonials .quote{background:var(--c);color:#fff;--textSecondary:#4a4a4a;--c:#1f6f6b;padding:0;gap:0;border-radius:6px;overflow:hidden;box-shadow:0 14px 24px #0003;grid-template-rows:auto 1fr auto}
.paintchip .sec-testimonials .quote:nth-child(3n+2){--c:#3b3a8f}.paintchip .sec-testimonials .quote:nth-child(3n){--c:#8a3b12}
.paintchip .sec-testimonials .stars{color:#fff;padding:1.8rem 1.8rem 0}
.paintchip .sec-testimonials blockquote{padding:.8rem 1.8rem 3.4rem}
.paintchip .sec-testimonials .quote figcaption{background:#fff;color:#1b1b1b;padding:1rem 1.8rem}
/* contact form */
.paintchip .sec-contact .form{background:#fff;color:#1b1b1b;--formText:#1b1b1b;--formMuted:#1b1b1b;--cardBackground:#f5f4f1;--cardBorder:#1b1b1b;padding:7rem clamp(1.4rem,3vw,2.4rem) 2rem;border-radius:8px;box-shadow:0 16px 30px #0004;background-image:radial-gradient(circle at 50% 1.7rem,#0006 0 9px,#0000 10px),linear-gradient(90deg,var(--accent) 0 33.4%,var(--primary) 33.4% 66.7%,#1f6f6b 66.7%);background-size:100% 5.4rem;background-repeat:no-repeat}`;

const Strokes = ({ seed }) => { const rnd = seeded(seed); return <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice"><rect width="600" height="400" fill="color-mix(in srgb,var(--c),#fff 82%)" />{Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${r1(110 + rnd() * 60)} ${60 + i * 72}Q${r1(300 + rnd() * 80)} ${r1(30 + i * 72 + rnd() * 50)} ${r1(420 + rnd() * 190)} ${r1(60 + i * 72 - rnd() * 24)}`} fill="none" stroke={i % 2 ? "color-mix(in srgb,var(--c),#fff 34%)" : "var(--c)"} strokeWidth={r1(50 + rnd() * 22)} strokeLinecap="round" />)}</svg>; };

export function PaintchipTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const [wall, setWall] = useState("");
  const base = ["var(--secondary)", "color-mix(in oklab,var(--secondary),var(--mint) 55%)", "var(--mint)", "color-mix(in oklab,var(--mint),var(--accent) 55%)", "var(--accent)", "color-mix(in oklab,var(--accent),var(--primary) 50%)", "var(--primary)", "color-mix(in oklab,var(--primary),var(--plum) 55%)", "var(--plum)"];
  const cols = ["var(--primary)", "var(--secondary)", "var(--accent)", "var(--mint)"];
  const rough = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 100' preserveAspectRatio='none'><path d='M0 0H38L30 5H54L44 11H60L36 18H50L28 25H56L46 33H58L34 41H52L40 48H60L30 57H48L42 65H57L36 73H54L28 81H60L44 89H52L34 95H46L40 100H0Z'/></svg>")}")`;

  const map = {
    ...listSections(d, { services: "Mixed to order", education: "Primer", credentials: "Top coat", testimonials: "On the wall", publications: "In print" }, { cta: "Try a sample" }),
    hero: (
      <Sec id="hero" d={d}>
        <div className="fan">{base.map((c, i) => <button type="button" tabIndex={merged.paintable ? 0 : -1} aria-label={`Paint the wall, colour ${i + 1}`} className="chip" key={i} onClick={() => merged.paintable && setWall(wall === c ? "" : c)} style={{ "--a": `${r1(-74 + i * 13.4)}deg`, "--c": c, animationDelay: `${i * 0.03}s` }}><i /><i style={{ "--c": `color-mix(in srgb,${c},#fff 32%)` }} /><i style={{ "--c": `color-mix(in srgb,${c},#fff 62%)` }} /><i style={{ background: "#fff", flex: 0.7 }} /></button>)}{d.avatar ? <div className="chip me" style={{ "--a": "0deg" }}><Pic src={d.avatar} alt={d.name} eager /></div> : null}<span className="rivet" aria-hidden="true" /></div>
        <div className="hd"><h1 style={{ "--n": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{words(d.name).map((w, i) => <span key={i}>{w} </span>)}</h1><p className="role">{d.headline}</p>{d.tagline ? <p>{d.tagline}</p> : null}<div className="row"><Resume d={d} className="cta" /><Available d={d} /></div></div>
      </Sec>
    ),
    projects: d.projects.length ? <Sec id="projects" d={d} title="Colour cards"><div className="cards">{d.projects.map((p, i) => <article className="card" key={i} style={{ "--c": cols[i % 4] }}><Cover p={p} view={view} art={<Strokes seed={p.title} />} /><div className="tx"><h3>{p.title}</h3><ProjectBits p={p} view={view} visit="See it dry" /></div></article>)}</div></Sec> : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="Two coats" before={<Drip seed="a" c="var(--background)" />}><div className={d.about.aboutImage && d.about.aboutImage !== d.avatar ? "g" : ""}><Story d={d} />{d.about.aboutImage && d.about.aboutImage !== d.avatar ? <div><Pic src={d.about.aboutImage} alt="" /></div> : null}</div></Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="Full tins"><div className="cans">{d.skills.map((s, i) => { const h = 20 + strength(s) * 118; const c = [...cols, "var(--plum)"][i % 5]; return <div key={i}><svg viewBox="0 0 170 210" aria-hidden="true"><path d="M20 46C20-18 150-18 150 46" fill="none" stroke="#8a8d92" strokeWidth="6" /><path d="M16 46V184C16 208 154 208 154 184V46Z" fill="#e6e7e9" /><path d={`M16 ${r1(190 - h)}V184C16 208 154 208 154 184V${r1(190 - h)}C154 ${r1(212 - h)} 16 ${r1(212 - h)} 16 ${r1(190 - h)}Z`} fill={c} /><ellipse cx="85" cy="46" rx="69" ry="17" fill="#b9bcc0" /><ellipse cx="85" cy="46" rx="60" ry="12" fill={c} /><path d={`M40 52C40 ${r1(70 + (i * 31) % 40)} 58 ${r1(70 + (i * 31) % 40)} 58 56Z`} fill={c} /><path d="M28 74V178" stroke="#fff" strokeWidth="7" opacity=".5" strokeLinecap="round" /></svg><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div>; })}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Layers" before={<Drip seed="x" c="var(--background)" />}><div className="rolls">{d.experience.map((x, i) => <article className="roll" key={i} style={{ "--i": Math.min(i, 4), "--c": ["var(--accent)", "#fff", "var(--mint)"][i % 3], "--ci": "var(--ink)" }}><div><h3>{x.role}</h3><p>{x.company}, {span(x)}</p></div><XpBits x={x} /></article>)}</div></Sec> : null,
    contact: <Contact send="Send a swatch" d={d} title="Pick a colour" look="flip" before={<Drip seed="c" c="var(--background)" />} />,
  };

  return (
    <Shell name="paintchip" css={CSS} fonts={["Schibsted Grotesk", merged.displayFont]} vars={{ ...displayVars(merged), "--mint": "#5fbf9f", "--plum": "#7a3b8f", "--rough": rough, ...(wall ? { "--wall": wall } : {}) }} view={view} viewport={previewViewport}>
      <div aria-hidden="true" style={{ position: "absolute", inset: "0 0 auto", height: "100svh", background: "color-mix(in srgb,var(--wall,var(--background)) 42%,var(--background))", transition: "background .5s" }} />
      <Nav d={d} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
