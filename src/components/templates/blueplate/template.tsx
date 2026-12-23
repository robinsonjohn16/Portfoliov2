// @ts-nocheck
"use client";

/** Blue Plate: a roadside diner. A bulb sign, a checker floor, plates for projects and a real menu for services. */
import {
  Available, Contact, Cover, Go, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, hrefOf, listSections, r1, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { SavedMedia } from "@/components/ui/SavedMedia";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const CSS = `
.blueplate{--cardBorder:color-mix(in srgb,var(--text) 28%,var(--background))}
.blueplate{--ink:#1d1a22;font-family:"Cabin Condensed",sans-serif;font-size:1.3125rem;line-height:1.38;font-weight:500}
.blueplate h1,.blueplate h2,.blueplate h3,.blueplate .brand{font-family:var(--display),"Oleo Script",cursive;font-weight:700;letter-spacing:0}
.blueplate .nav{position:absolute;inset:0 0 auto;z-index:6;padding:1rem clamp(1rem,3vw,2.6rem);color:#fff}
.blueplate .nav-panel{color:var(--text)}
.blueplate .brand{font-size:1.5rem}
.blueplate .cta{background:var(--primary);color:#fff;padding:.7rem 1.5rem;border-radius:99px;font-weight:700;display:inline-block;box-shadow:inset 0 0 0 2px var(--primary),inset 0 0 0 4px #fff}
.blueplate .sec{padding:clamp(4rem,8vw,7rem) clamp(1rem,5vw,5rem)}
.blueplate .sec-hero{--sky:#fff;padding:0;min-height:max(100svh,46rem);background:linear-gradient(var(--secondary),color-mix(in srgb,var(--secondary),var(--accent) 38%) 52%,var(--accent) 80%);overflow:hidden;color:#fff;--textSecondary:#fff}
.blueplate .floor{position:absolute;left:0;right:0;bottom:0;height:13%;background:#2a2632;border-top:6px solid #14121a}
.blueplate .floor::after{content:"";position:absolute;left:0;right:0;top:52%;height:7px;background:repeating-linear-gradient(90deg,var(--accent) 0 70px,transparent 70px 130px)}
.blueplate .hut{position:absolute;right:-2%;bottom:12.5%;width:min(56%,56rem);height:auto}
.blueplate .sign{position:absolute;left:clamp(1rem,5vw,5rem);bottom:12.9%;width:min(52vw,48rem);display:grid;justify-items:center}
.blueplate .board{position:relative;background:var(--primary);border-radius:46% 54% 48% 52%/38% 34% 66% 62%;padding:clamp(2.4rem,5.2vw,4.8rem) clamp(2rem,4.600vw,4.4rem) clamp(2.2rem,4.4vw,4rem);box-shadow:0 0 0 7px #fff,0 0 0 15px var(--ink),0 22px 40px rgba(0,0,0,.35);text-align:center;width:100%;z-index:2}
.blueplate .bulbs{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.blueplate .bulbs circle{fill:#fff6cf;filter:drop-shadow(0 0 5px var(--accent));animation:blueplate-bulb 1.2s steps(1) infinite}
.blueplate .bulbs circle:nth-child(even){animation-delay:.6s}
@keyframes blueplate-bulb{50%{fill:var(--accent);filter:none}}
.blueplate h1{font-size:min(9.5vw,calc(44vw/(var(--n)*.46)),21vh);line-height:.86;color:#fff;text-shadow:0 .05em 0 var(--ink)}
.blueplate .role{font-size:clamp(1.3rem,2vw,1.85rem);font-weight:700;line-height:1.12;margin-top:.9rem;color:var(--accent)}
.blueplate .under{background:#fff;color:var(--ink);border:6px solid var(--ink);padding:2.7rem 1.6rem .9rem;margin-top:-1.4rem;z-index:1;text-align:center;border-top:0;max-width:86%}
.blueplate .post{width:clamp(5rem,9vw,8rem);height:clamp(4rem,13vh,8rem);background:linear-gradient(90deg,var(--ink) 0 14px,transparent 0 calc(100% - 14px),var(--ink) 0);display:grid;place-items:center}
.blueplate .post .cta{white-space:nowrap;border:4px solid var(--ink)}
.blueplate .moon{position:absolute;right:7%;top:12%;width:clamp(8rem,15vw,14rem);aspect-ratio:1;border-radius:50%;overflow:hidden;border:9px solid #fff6cf;box-shadow:0 0 60px color-mix(in srgb,var(--accent) 60%,transparent)}
.blueplate .moon img{width:100%;height:100%;object-fit:cover}
.blueplate .chk{height:44px;background:repeating-conic-gradient(var(--ink) 0 25%,#fff 0 50%) 0 0/44px 44px}
.blueplate h2{font-size:clamp(3.4rem,8.6vw,8rem);line-height:.86;color:var(--primary);margin-bottom:clamp(1.6rem,3.6vw,3rem)}
.blueplate h3{font-size:2rem;line-height:1}
.blueplate .plates{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3.6rem 4rem}
.blueplate .plates article{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:1.6rem;align-items:center}
.blueplate .plate{position:relative;aspect-ratio:1;border-radius:50%;background:radial-gradient(#fff 55%,#e8edf2 63%,#fff 64% 92%,var(--pc) 93% 96%,#fff 97%);box-shadow:0 18px 28px rgba(30,26,40,.25),0 2px 0 #cfd6de;padding:15%}
.blueplate .plate .cover{width:100%;height:100%;border-radius:50%;background:var(--accent)}
.blueplate .plate .cover svg{width:100%;height:100%;display:block}
.blueplate .plates h3{font-size:clamp(2.1rem,3.2vw,3.1rem);margin-bottom:.7rem;color:var(--pc)}
.blueplate .sec-about{background:var(--accent);color:var(--ink);--textSecondary:var(--ink)}
.blueplate .sec-about .g{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:3rem 5rem;align-items:center}
.blueplate .sec-about .g>img{width:100%;aspect-ratio:.9;object-fit:cover;border-radius:2rem;border:10px solid #fff;box-shadow:0 0 0 5px var(--ink)}
.blueplate .say{font-size:clamp(1.9rem,3.3vw,3.1rem);line-height:1.08;font-weight:700}
.blueplate .yrs b{font-family:var(--display),cursive;font-size:4.2rem;line-height:.9;color:var(--primary)}
.blueplate .sec-services{background:var(--secondary);background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.12) 0 34px,transparent 34px 68px)}
.blueplate .menu{background:#fffdf6;color:var(--ink);--textSecondary:#5c5563;max-width:60rem;margin:auto;padding:clamp(1.6rem,5vw,4.4rem);border:3px solid var(--primary);outline:14px solid #fffdf6;box-shadow:0 0 0 17px var(--primary),0 34px 50px 10px rgba(0,0,0,.35);border-radius:4px}
.blueplate .menu h2{text-align:center}
.blueplate .menu .items{display:grid;grid-template-columns:minmax(0,1fr);gap:2rem}
.blueplate .menu .svc{display:grid;gap:.25rem}
.blueplate .dish{display:flex;align-items:baseline;gap:.7rem}
.blueplate .dish::before{content:"";order:1;flex:1;border-bottom:4px dotted var(--ink);translate:0 -.25em}
.blueplate .dish h3{font-size:clamp(1.7rem,3vw,2.5rem)}
.blueplate .dish b{order:2;font-size:clamp(1.3rem,2.2vw,1.8rem);white-space:nowrap}
.blueplate .shakes{display:grid;grid-template-columns:repeat(auto-fit,minmax(8.6rem,1fr));gap:1.6rem 1rem;text-align:center;align-items:end}
.blueplate .shake svg{display:block;width:100%;max-width:9rem;margin:0 auto .7rem;overflow:visible}
.blueplate .shake b{display:block;line-height:1.1}
.blueplate .counter{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:1.8rem}
.blueplate .slip{background:#fffdf6;color:var(--ink);--textSecondary:#5c5563;padding:1.4rem 1.5rem 2.6rem;border-top:16px solid var(--primary);-webkit-mask:linear-gradient(#000 0 0) 0 0/100% calc(100% - 12px) no-repeat,conic-gradient(from 135deg at 50% 0,#000 90deg,#0000 0) 0 100%/24px 12px;mask:linear-gradient(#000 0 0) 0 0/100% calc(100% - 12px) no-repeat,conic-gradient(from 135deg at 50% 0,#000 90deg,#0000 0) 0 100%/24px 12px}
.blueplate .slip:nth-child(even){rotate:1.2deg;border-color:var(--secondary)}.blueplate .slip:nth-child(3n){rotate:-1deg}
.blueplate .slip time{display:block;font-weight:700;border-bottom:2px dashed var(--ink);padding-bottom:.5rem;margin-bottom:.9rem}
.blueplate .sec-experience{background:color-mix(in srgb,var(--secondary),#fff 62%)}
.blueplate .sec-testimonials{background:var(--primary);color:#fff;--textSecondary:#fff}
.blueplate .sec-testimonials h2{color:var(--accent)}
.blueplate .quote blockquote{font-family:var(--display),cursive;font-size:clamp(1.9rem,3.2vw,3rem);line-height:1.08}
.blueplate .trio{background:var(--background)}
.blueplate .trio>.mini{background:var(--cardBackground);color:var(--ink);--textSecondary:#5c5563;border-radius:1.6rem;padding:1.8rem;border:4px solid var(--ink);box-shadow:inset 0 0 0 5px var(--cardBackground),inset 0 0 0 8px var(--secondary)}
.blueplate .mini>h2{font-size:2.5rem}
.blueplate .sec-contact{background:var(--ink);color:#fff;--textSecondary:#fff;--cardBorder:#8d8798}
.blueplate .sec-contact h2{color:#fff;text-shadow:0 0 .04em #fff,0 0 .14em var(--primary),0 0 .3em var(--primary),0 0 .6em var(--primary)}
.blueplate .form{--cardBackground:#fffdf6;--formText:var(--ink);--formMuted:#5c5563;--formRadius:12px;--onPrimary:#fff}
@media(max-width:800px){
.blueplate .sec-hero{min-height:max(100svh,43rem)}
.blueplate .sign{left:4vw;right:4vw;width:auto}
.blueplate h1{font-size:min(23vw,calc(74vw/(var(--n)*.48)))}
.blueplate .hut{display:none}
.blueplate .moon{top:5rem;right:auto;left:50%;translate:-50% 0;width:10rem}
.blueplate .plates{grid-template-columns:minmax(0,1fr)}.blueplate .plates article{grid-template-columns:minmax(0,1fr)}
.blueplate .plate{width:86%;margin:auto}
.blueplate .sec-about .g{grid-template-columns:minmax(0,1fr)}
.blueplate .shakes{grid-template-columns:repeat(2,minmax(0,1fr))}
.blueplate .dish{flex-wrap:wrap}.blueplate .dish::before{display:none}
}
/* testimonials */
.blueplate .sec-testimonials .items{border-top:16px solid #d9dcdf;box-shadow:inset 0 3px 0 #9ea4a8;gap:0 2.6rem;align-items:start;padding-inline:1rem}
.blueplate .sec-testimonials .quote{background:#fffef4 linear-gradient(#b8d6c6 0 0) 0 4.3rem/100% 2px no-repeat;color:#20302a;--textSecondary:#42554c;padding:1.5rem 1.5rem 2.4rem;margin-top:-9px;-webkit-mask:linear-gradient(#000 0 0) 0 0/100% calc(100% - 9px) no-repeat,conic-gradient(from 135deg at 50% 0,#0000,#000 1deg 89deg,#0000 90deg) 0 100%/18px 9px repeat-x;mask:linear-gradient(#000 0 0) 0 0/100% calc(100% - 9px) no-repeat,conic-gradient(from 135deg at 50% 0,#0000,#000 1deg 89deg,#0000 90deg) 0 100%/18px 9px repeat-x;gap:1.6rem}
.blueplate .sec-testimonials .quote:nth-child(even){rotate:.8deg;transform-origin:50% 0}
.blueplate .sec-testimonials .stars{color:var(--primary);padding:.3rem 0 .6rem}
@media(max-width:800px){.blueplate .sec-testimonials .items{row-gap:1.6rem}}
.blueplate .sec-hero .role{color:#fff}
/* contact form */
.blueplate .sec-contact .form{background:#fffef4;color:#20302a;--formText:#20302a;--formMuted:#20302a;--cardBackground:#fff;--cardBorder:#20302a;padding:2.6rem clamp(1.4rem,3vw,2.4rem) 2.2rem;border-top:26px solid var(--secondary);border-radius:8px 8px 0 0;box-shadow:0 8px 0 #e6e2cc,0 16px 0 #d0cbb0}`;

const Food = ({ i }) => [
  <g key="pie"><path d="M20 130L180 86V126L24 164Z" fill="#c98a4b" /><path d="M20 130L180 86C176 62 142 44 112 50Z" fill="var(--primary)" /><path d="M20 130L112 50M60 118L140 58M96 108L166 72" stroke="#f1c27d" strokeWidth="9" /><circle cx="116" cy="54" r="19" fill="#fff" /></g>,
  <g key="burger"><path d="M34 92C34 40 166 40 166 92Z" fill="#d58a3a" /><path d="M28 98q12-13 24 0t24 0 24 0 24 0 24 0 24 0v12H28Z" fill="#5c9c3b" /><rect x="34" y="108" width="132" height="17" rx="8" fill="#6d3420" /><path d="M36 125H164L150 138L120 127L96 142L70 127Z" fill="var(--accent)" /><path d="M36 138H164C164 160 36 160 36 138Z" fill="#d58a3a" /><g fill="#fff4d6"><circle cx="78" cy="68" r="3" /><circle cx="100" cy="62" r="3" /><circle cx="122" cy="70" r="3" /></g></g>,
  <g key="egg"><path d="M36 104C24 66 66 34 104 44C150 40 182 76 166 112C158 154 106 164 76 150C50 152 34 132 36 104Z" fill="#fff" /><circle cx="104" cy="98" r="31" fill="var(--accent)" /><circle cx="94" cy="87" r="8" fill="#fff" opacity=".7" /></g>,
  <g key="cake"><ellipse cx="100" cy="146" rx="72" ry="17" fill="#e8b36b" />{[126, 106, 86].map((y) => <g key={y}><ellipse cx="100" cy={y + 9} rx="68" ry="17" fill="#c47a34" /><ellipse cx="100" cy={y} rx="68" ry="17" fill="#edbe78" /></g>)}<path d="M56 84C70 66 130 66 146 84C140 98 126 92 124 122C120 132 112 128 110 98C90 104 66 98 56 84Z" fill="var(--primary)" /><rect x="86" y="58" width="28" height="20" rx="4" fill="#fff2a8" /></g>,
][i % 4];

export function BlueplateTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const lists = listSections(d, { education: "Prep work", credentials: "Blue ribbons", testimonials: "Regulars say", publications: "Recipes" });
  const pcs = ["var(--primary)", "var(--secondary)"];

  const map = {
    ...lists,
    hero: (
      <Sec id="hero" d={d}>
        {d.avatar ? <div className="moon"><Pic src={d.avatar} alt={d.name} eager /></div> : null}
        <svg className="hut" viewBox="0 0 860 440" aria-hidden="true">
          <path d="M30 170L70 92H800L850 170Z" fill="var(--primary)" /><path d="M70 92L96 54H776L800 92Z" fill="#fff" /><path d="M30 170H850V188H30Z" fill="var(--ink)" />
          <rect x="60" y="188" width="760" height="246" fill="#e9eef1" />{[300, 330, 360].map((y) => <rect key={y} x="60" y={y + 32} width="760" height="9" fill="var(--secondary)" />)}
          {[80, 210, 340, 590, 700].map((x) => <g key={x}><rect x={x} y="206" width={x > 580 ? 98 : 116} height="104" rx="12" fill="#ffe9a8" stroke="var(--ink)" strokeWidth="6" /><path d={`M${x + 18} 310v-22h34v22M${x + 66} 310v-34a13 13 0 0 1 22 0v34`} fill="var(--primary)" stroke="var(--ink)" strokeWidth="4" /></g>)}
          <rect x="474" y="206" width="98" height="228" rx="8" fill="var(--secondary)" stroke="var(--ink)" strokeWidth="6" /><rect x="490" y="222" width="66" height="92" rx="8" fill="#ffe9a8" /><circle cx="556" cy="340" r="6" fill="#fff" />
          {Array.from({ length: 27 }, (_, i) => <circle key={i} cx={48 + i * 29.4} cy="179" r="5.5" fill="#fff6cf" />)}
          <path d="M150 54V22H176V54M640 54V10h34v44" fill="#c9d1d8" stroke="var(--ink)" strokeWidth="5" />
        </svg>
        <div className="floor" aria-hidden="true" />
        <div className="sign">
          <div className="board">
            {merged.bulbs ? <svg className="bulbs" viewBox="0 0 400 260" preserveAspectRatio="none" aria-hidden="true">{Array.from({ length: 44 }, (_, i) => { const t = (i / 44) * Math.PI * 2; const q = (v) => Math.sign(v) * Math.abs(v) ** 0.86; return <ellipse key={i} rx="3.2" ry="3.7" cx={r1(200 + q(Math.cos(t)) * 189)} cy={r1(130 + q(Math.sin(t)) * 118)} fill={i % 2 ? "#fff6cf" : "var(--accent)"} />; })}</svg> : null}
            <h1 style={{ "--n": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1><p className="role">{d.headline}</p>
          </div>
          {d.tagline || d.profile.availability ? <div className="under">{d.tagline ? <p>{d.tagline}</p> : null}<Available d={d} /></div> : null}
          <div className="post"><Resume d={d} className="cta" /></div>
        </div>
      </Sec>
    ),
    projects: d.projects.length ? <Sec id="projects" d={d} title="House specials"><div className="plates">{d.projects.map((p, i) => <article key={i} style={{ "--pc": pcs[(i + (i >> 1)) % 2] }}><div className="plate"><Cover p={p} view={view} art={<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice"><Food i={i + 3} /></svg>} /></div><div><h3>{p.title}</h3><ProjectBits p={p} view={view} visit="Taste it" /></div></article>)}</div></Sec> : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="Who's cooking"><div className={d.about.aboutImage && d.about.aboutImage !== d.avatar ? "g" : ""}><Story d={d} />{d.about.aboutImage && d.about.aboutImage !== d.avatar ? <Pic src={d.about.aboutImage} alt="" /> : null}</div></Sec> : null,
    services: lists.services && d.services.length ? <Sec id="services" d={d}><div className="menu"><h2>{d.raw.sectionTitles?.services || "The menu"}</h2><div className="items">{d.services.map((x, i) => <article className="svc" key={i}><div className="dish"><h3>{x.icon ? <><SavedMedia value={x.icon} label={x.title} size={24} />{" "}</> : null}{x.title}</h3>{x.price ? <b>{[x.price, x.priceUnit].filter(Boolean).join(" ")}</b> : null}</div><p>{[x.description, x.timeline].filter(Boolean).join(" ")}</p><Go className="svc-cta" href={x.ctaUrl ? hrefOf(x.ctaUrl) : "#contact"} event="service_click" label={x.title}>Order this</Go></article>)}</div></div></Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="Milkshake bar"><div className="shakes">{d.skills.map((s, i) => { const h = 34 + strength(s) * 132; const c = ["var(--primary)", "var(--secondary)", "var(--accent)", "#7a4a2b"][i % 4]; const y = 214 - h; const half = 34 + ((214 - y) / 180) * 26; return <div className="shake" key={i}><svg viewBox="0 0 140 250" aria-hidden="true"><path d="M92 4L78 120" stroke={i % 2 ? "var(--primary)" : "var(--secondary)"} strokeWidth="10" /><path d={`M${r1(70 - half)} ${r1(y)}L36 214H104L${r1(70 + half)} ${r1(y)}Z`} fill={c} />{strength(s) > 0.8 ? <><path d={`M${r1(70 - half)} ${r1(y + 2)}q-4-24 24-24q14-22 38-6q30-8 30 30Z`} fill="#fff" stroke="var(--ink)" strokeWidth="4" /><circle cx="66" cy={r1(y - 32)} r="11" fill="var(--primary)" stroke="var(--ink)" strokeWidth="4" /></> : <ellipse cx="70" cy={r1(y)} rx={r1(half)} ry="7" fill="#fff" opacity=".65" />}<path d="M8 30L36 214H104L132 30" fill="rgba(255,255,255,.18)" stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round" /><path d="M58 214H82V230H58ZM36 230H104V242H36Z" fill="#fff" stroke="var(--ink)" strokeWidth="5" /></svg><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div>; })}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Order up"><div className="counter">{d.experience.map((x, i) => <article className="slip" key={i}><time>{span(x)}</time><h3>{x.role}</h3><p>{x.company}</p><XpBits x={x} /></article>)}</div></Sec> : null,
    contact: <Contact send="Place your order" d={d} title="Open late" look="flip" before={<div className="chk" style={{ position: "absolute", inset: "0 0 auto" }} aria-hidden="true" />} />,
  };

  return (
    <Shell name="blueplate" css={CSS} fonts={["Cabin Condensed", merged.displayFont]} vars={displayVars(merged)} view={view} viewport={previewViewport}>
      <Nav d={d} max={5} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
