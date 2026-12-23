// @ts-nocheck
"use client";

/** Patch Bay: a hardware synthesizer. The keys play, the knobs are the skills, projects load as cartridges. */
import { useEffect, useRef } from "react";
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const CSS = `
.patchbay{--cardBorder:color-mix(in srgb,var(--text) 28%,var(--background))}
.patchbay{--dark:#1b1c1e;--metal:var(--cardBackground);font-family:"Instrument Sans",sans-serif;font-size:1.125rem;line-height:1.48;font-weight:500}
.patchbay h1,.patchbay h2,.patchbay h3,.patchbay .brand{font-family:var(--display),"Oxanium",sans-serif;font-weight:700;letter-spacing:-.02em}
.patchbay .nav{padding:.9rem clamp(1rem,3vw,2.4rem)}
.patchbay .cta{background:var(--primary);color:var(--onp);padding:.75rem 1.4rem;border-radius:8px;font-weight:700;display:inline-block;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25),inset 0 2px 0 rgba(255,255,255,.35)}
.patchbay .cta:active{translate:0 2px}
.patchbay main{padding:0 clamp(.6rem,1.8vw,1.8rem) 1.8rem;display:grid;gap:14px}
.patchbay .sec{background:var(--metal);border-radius:16px;padding:clamp(2rem,4.5vw,4.2rem) clamp(1.2rem,4vw,4rem);box-shadow:inset 0 2px 0 rgba(255,255,255,.7),inset 0 -3px 0 rgba(0,0,0,.16),0 2px 5px rgba(0,0,0,.25)}
.patchbay .sec::before,.patchbay .sec::after{content:"";position:absolute;width:15px;height:15px;border-radius:50%;top:14px;background:linear-gradient(125deg,transparent 44%,#4a4a48 45% 55%,transparent 56%),radial-gradient(circle at 35% 30%,#fff,#b8b5ad 65%);box-shadow:0 1px 2px rgba(0,0,0,.5)}
.patchbay .sec::before{left:14px}.patchbay .sec::after{right:14px}
.patchbay .sec-hero{padding:0;overflow:hidden;min-height:min(calc(100svh - 80px),60rem);display:grid;grid-template-rows:1fr auto}
.patchbay .top{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:clamp(1.4rem,3vw,3rem);padding:clamp(2.4rem,4vw,3.6rem) clamp(1.4rem,3.4vw,3.4rem) 1.8rem;align-items:center}
.patchbay h1{font-size:min(9.6vw,calc(58vw/(var(--n)*.62)),25vh);line-height:.86}
.patchbay .role{font-size:clamp(1.25rem,1.9vw,1.7rem);line-height:1.22;margin:1.3rem 0 .5rem;max-width:32rem}
.patchbay .row{display:flex;flex-wrap:wrap;gap:1rem 1.5rem;align-items:center;margin-top:1.3rem}
.patchbay .crt{background:var(--dark);border-radius:20px;padding:16px;box-shadow:inset 0 4px 12px #000,0 1px 0 #fff}
.patchbay .crt .scr{position:relative;aspect-ratio:1.15;border-radius:10px;overflow:hidden;background:var(--secondary)}
.patchbay .crt img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.4);object-position:50% 12%;mix-blend-mode:screen;opacity:.9}
.patchbay .scr::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(rgba(0,0,0,.24) 0 2px,transparent 2px 5px),radial-gradient(120% 90% at 50% 0,rgba(255,255,255,.2),transparent 55%);pointer-events:none}
.patchbay .scr svg{position:absolute;left:0;right:0;bottom:6%;width:100%;height:34%;z-index:1}
.patchbay .scr path{fill:none;stroke:var(--accent);stroke-width:5;filter:drop-shadow(0 0 6px var(--accent))}
.patchbay .keys{position:relative;display:flex;height:clamp(9rem,27vh,16rem);background:var(--dark);padding:12px 12px 0;gap:4px}
.patchbay .keys button{flex:1;min-width:0;background:linear-gradient(#e9e6df,#fff 12% 88%,#d9d5cb);border-radius:0 0 7px 7px;box-shadow:inset 0 -9px 0 rgba(0,0,0,.13);position:relative}
.patchbay .keys button:active,.patchbay .keys button.on{background:linear-gradient(var(--primary),var(--accent));box-shadow:inset 0 -4px 0 rgba(0,0,0,.2)}
.patchbay .keys .blk{position:absolute;top:12px;height:58%;width:calc(100%/var(--w)*.58);translate:-50% 0;flex:none;z-index:2;background:linear-gradient(#3a3b3e,#17181a 85%,#46474b);box-shadow:0 4px 5px rgba(0,0,0,.5)}
.patchbay h2{font-size:clamp(2.4rem,6.2vw,5.4rem);line-height:.92;margin-bottom:clamp(1.6rem,3.4vw,2.8rem)}
.patchbay h3{font-size:1.45rem;line-height:1.1}
.patchbay .rack{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:16px;row-gap:16px}
.patchbay .cart{grid-column:span 6;background:var(--k);color:var(--ki);--textSecondary:var(--ki);--cardBorder:var(--ki);border-radius:12px 12px 4px 4px;padding:18px 18px 30px;position:relative;box-shadow:inset 0 2px 0 rgba(255,255,255,.35),inset 0 -14px 0 rgba(0,0,0,.24)}
.patchbay .cart:nth-child(odd):last-child{grid-column:1/-1}
.patchbay .cart .cover{aspect-ratio:16/9.6;border-radius:8px;background:var(--dark);margin-bottom:1.2rem}
.patchbay .cart .cover svg{width:100%;height:100%;display:block}
.patchbay .cart h3{font-size:clamp(1.8rem,3vw,2.8rem);margin-bottom:.7rem}
.patchbay .sec-projects{background:var(--dark);color:#f4f1ea;box-shadow:inset 0 2px 0 rgba(255,255,255,.2)}
.patchbay .sec-about .g{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:2rem 4rem;align-items:center}
.patchbay .sec-about .g>img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:50%;border:14px solid var(--dark);box-shadow:0 0 0 2px #fff,0 6px 16px rgba(0,0,0,.4)}
.patchbay .say{font-size:clamp(1.5rem,2.7vw,2.5rem);line-height:1.18;font-weight:600;letter-spacing:-.015em}
.patchbay .yrs b{font-family:"Oxanium",sans-serif;background:var(--dark);color:var(--primary);padding:.15rem .8rem;border-radius:8px;font-size:2.8rem;line-height:1.2}
.patchbay .knobs{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:2.2rem 1.2rem;text-align:center}
.patchbay .knob svg{display:block;width:100%;max-width:10.5rem;margin:0 auto .5rem;overflow:visible}
.patchbay .knob b{display:block;line-height:1.2}
.patchbay .knob small{color:var(--textSecondary);font-size:1rem}
.patchbay .sec-experience{background:var(--secondary);color:#fff;--textSecondary:#fff}
.patchbay .chain{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:4.500rem 16px;padding-top:4.2rem;position:relative}
.patchbay .mod{background:var(--metal);color:var(--text);--textSecondary:var(--text);border-radius:10px;padding:3.6rem 1.5rem 1.6rem;position:relative;box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 4px 10px rgba(0,0,0,.3)}
.patchbay .jack{position:absolute;top:14px;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle,#000 32%,#8b8983 34% 58%,#d8d5cc 60%);box-shadow:0 1px 3px rgba(0,0,0,.5)}
.patchbay .jack:first-child{left:1.4rem}.patchbay .jack+.jack{right:1.4rem}
.patchbay .cable{position:absolute;z-index:2;top:-3.6rem;left:calc(100% - 2.45rem);width:calc(5rem + 16px);height:5.5rem;overflow:visible;pointer-events:none}
.patchbay .sec-services .svc{background:var(--dark);color:#f4f1ea;--textSecondary:#cfcbc2;border-radius:12px;padding:1.7rem;border-left:12px solid var(--primary)}
.patchbay .svc-price b{font-family:"Oxanium",sans-serif;font-size:1.9rem;color:var(--accent)}
.patchbay .sec-testimonials{background:var(--accent);color:var(--dark);--textSecondary:var(--dark)}
.patchbay .quote blockquote{font-size:clamp(1.5rem,2.5vw,2.3rem);line-height:1.2;font-weight:600;letter-spacing:-.015em}
.patchbay .stars{color:var(--dark)}
.patchbay .trio{padding:0;gap:14px}
.patchbay .trio>.mini{padding:2.8rem 1.6rem 1.8rem}
.patchbay .mini>h2{font-size:1.8rem}
.patchbay .sec-contact{background:var(--dark);color:#f4f1ea;--textSecondary:#cfcbc2;--cardBorder:#77746d}
.patchbay .sec-contact .reach-mail{font-family:var(--display),sans-serif;color:var(--accent)}
.patchbay .form{--cardBackground:#f4f1ea;--formText:#1b1c1e;--formMuted:#55534d;--formRadius:8px;--onPrimary:var(--onp)}
@media(max-width:800px){
.patchbay .sec-hero{min-height:0}
.patchbay .top{grid-template-columns:minmax(0,1fr);padding-top:2.8rem}
.patchbay h1{font-size:min(19vw,calc(86vw/(var(--n)*.62)))}
.patchbay .keys{height:9.5rem}
.patchbay .keys button.far{display:none}
.patchbay .keys .blk{left:calc(var(--at)*100%/7)!important;width:calc(100%/7*.58)}
.patchbay .cart{grid-column:1/-1}
.patchbay .sec-about .g{grid-template-columns:minmax(0,1fr)}
.patchbay .knobs{grid-template-columns:repeat(2,minmax(0,1fr))}
.patchbay .cable{display:none}.patchbay .chain{gap:16px;padding-top:0}
}
/* testimonials */
.patchbay .sec-testimonials .items{gap:1.8rem}
.patchbay .sec-testimonials .quote{background:#14201a;color:#a6f5c0;--textSecondary:#7fd19a;border-radius:10px;padding:1.7rem;box-shadow:inset 0 0 0 5px #0b110e,inset 0 8px 30px #000a,0 2px 0 #fff6;background-image:repeating-linear-gradient(#0003 0 1px,transparent 1px 4px);text-shadow:0 0 12px #6df09a66}
.patchbay .sec-testimonials .stars{color:#a6f5c0}`;

const wave = (seed, w = 600, h = 200, k = 1) => { const rnd = seeded(seed); const a = [1, 2, 3, 5].map((n) => [n * (1 + Math.floor(rnd() * 3)), rnd() * k, rnd() * 6]); const sum = a.reduce((t, x) => t + x[1], 0) || 1; return `M${Array.from({ length: 121 }, (_, i) => { const t = (i / 120) * Math.PI * 2; const y = a.reduce((v, [n, m, p]) => v + Math.sin(t * n + p) * m, 0) / sum; return `${r1((i / 120) * w)} ${r1(h / 2 - y * h * 0.42)}`; }).join("L")}`; };
const SKINS = [["var(--primary)", "var(--onp)"], ["var(--accent)", "#1b1c1e"], ["var(--cardBackground)", "#1b1c1e"], ["var(--secondary)", "#fff"]];
const WHITE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23];
const BLACK = [[1, 1], [3, 2], [6, 4], [8, 5], [10, 6], [13, 8], [15, 9], [18, 11], [20, 12], [22, 13]];

export function PatchbayTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const audio = useRef(null);
  useEffect(() => () => { audio.current?.close?.(); audio.current = null; }, []);

  const play = (n) => {
    if (!merged.sound) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio.current ||= new Ctx();
    const ac = audio.current;
    ac.resume?.();
    const osc = ac.createOscillator();
    const low = ac.createBiquadFilter();
    const amp = ac.createGain();
    osc.type = "sawtooth";
    osc.frequency.value = 220 * 2 ** (n / 12);
    low.type = "lowpass";
    low.frequency.setValueAtTime(2400, ac.currentTime);
    low.frequency.exponentialRampToValueAtTime(280, ac.currentTime + 0.7);
    amp.gain.setValueAtTime(0.0001, ac.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.16, ac.currentTime + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.8);
    osc.connect(low).connect(amp).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.85);
  };

  const map = {
    ...listSections(d, { services: "Book a session", education: "Input", credentials: "Peak levels", testimonials: "Feedback", publications: "Output" }, { cta: "Plug in" }),
    hero: (
      <Sec id="hero" d={d}>
        <div className="top">
          <div><h1 style={{ "--n": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1><p className="role">{d.headline}</p>{d.tagline ? <p>{d.tagline}</p> : null}<div className="row"><Resume d={d} className="cta" /><Available d={d} /></div></div>
          <div className="crt"><div className="scr"><Pic src={d.avatar} alt={d.name} eager /><svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true"><path d={wave(d.name)} vectorEffect="non-scaling-stroke" /></svg></div></div>
        </div>
        <div className="keys" role="group" aria-label="Playable keyboard" style={{ "--w": 14 }}>
          {WHITE.map((n, i) => <button type="button" key={n} aria-label={`Key ${i + 1}`} className={i > 6 ? "far" : ""} onPointerDown={() => play(n)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && !e.repeat && play(n)} />)}
          {BLACK.map(([n, at]) => <button type="button" key={n} tabIndex={-1} aria-hidden="true" className={`blk ${at > 6 ? "far" : ""}`} style={{ left: `calc(${at} * 100% / 14)`, "--at": at }} onPointerDown={() => play(n)} />)}
        </div>
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Load a cartridge">
        <div className="rack">{d.projects.map((p, i) => <article className="cart" key={i} style={{ "--k": SKINS[i % 4][0], "--ki": SKINS[i % 4][1] }}><Cover p={p} view={view} art={<svg viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice">{Array.from({ length: 13 }, (_, k) => <path key={k} d={wave(`${p.title}${Math.floor(k / 3)}`, 600, 150, 1)} transform={`translate(0 ${k * 19 - 8})`} fill="none" stroke={k % 3 ? "var(--k)" : "#fff"} strokeWidth="2.5" opacity={0.35 + k * 0.05} />)}</svg>} /><h3>{p.title}</h3><ProjectBits p={p} view={view} visit="Listen" /></article>)}</div>
      </Sec>
    ) : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="Signal path"><div className={d.about.aboutImage && d.about.aboutImage !== d.avatar ? "g" : ""}><Story d={d} />{d.about.aboutImage && d.about.aboutImage !== d.avatar ? <Pic src={d.about.aboutImage} alt="" /> : null}</div></Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="Turned up"><div className="knobs">{d.skills.map((s, i) => { const v = strength(s); const deg = -135 + v * 270; const c = ["var(--primary)", "var(--secondary)", "#1b1c1e"][i % 3]; return <div className="knob" key={i}><svg viewBox="-100 -100 200 200" aria-hidden="true">{Array.from({ length: 21 }, (_, k) => <path key={k} d="M0-94V-80" stroke={k / 20 <= v ? c : "currentColor"} strokeOpacity={k / 20 <= v ? 1 : 0.28} strokeWidth="5" strokeLinecap="round" transform={`rotate(${-135 + k * 13.5})`} />)}<circle r="70" cy="5" fill="rgba(0,0,0,.28)" /><circle r="68" fill="#1b1c1e" />{Array.from({ length: 24 }, (_, k) => <path key={k} d="M0-68V-60" stroke="#55565a" strokeWidth="5" transform={`rotate(${k * 15})`} />)}<circle r="52" fill={c === "#1b1c1e" ? "#d8d5cc" : c} /><path d="M0-50V-20" stroke={c === "#1b1c1e" ? "#1b1c1e" : "#fff"} strokeWidth="8" strokeLinecap="round" transform={`rotate(${r1(deg)})`} /></svg><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div>; })}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Patched together"><div className="chain">{d.experience.map((x, i) => <article className="mod" key={i}><i className="jack" /><i className="jack" />{i < d.experience.length - 1 ? <svg className="cable" viewBox="0 0 100 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 84C-6-22 106-22 100 84" fill="none" stroke={["var(--accent)", "var(--primary)"][i % 2]} strokeWidth="9" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg> : null}<p>{span(x)}</p><h3>{x.role}</h3><p>{x.company}</p><XpBits x={x} /></article>)}</div></Sec> : null,
    contact: <Contact send="Send signal" d={d} title="Line in" look="wide" />,
  };

  return (
    <Shell name="patchbay" css={CSS} fonts={["Instrument Sans", "Oxanium", merged.displayFont]} vars={{ ...displayVars(merged), "--onp": "#1b1c1e" }} view={view} viewport={previewViewport}>
      <Nav d={d} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
