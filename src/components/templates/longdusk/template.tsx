// @ts-nocheck
"use client";

/** Long Dusk: one landscape for the whole page. The sky moves from afternoon to night as you scroll. */
import { useEffect, useRef } from "react";
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const CSS = `
.longdusk{--cardBorder:color-mix(in srgb,var(--text) 28%,var(--background));--textSecondary:color-mix(in srgb,var(--text) 82%,var(--background))}
.longdusk{--p:0;font-family:"Hanken Grotesk",sans-serif;font-size:1.1875rem;line-height:1.5;background:var(--cardBackground);color:var(--text)}
.longdusk .sky{position:absolute;inset:0;background:linear-gradient(var(--low) 0 6%,color-mix(in oklab,var(--primary),var(--night) 22%) 26%,var(--secondary) 54%,color-mix(in oklab,var(--secondary),var(--night) 55%) 74%,var(--night) 90%)}
.longdusk h1,.longdusk h2,.longdusk h3,.longdusk .brand{font-family:var(--display),"Bricolage Grotesque",sans-serif;font-weight:600;letter-spacing:-.045em}
.longdusk .nav{position:sticky;top:1rem;z-index:20;width:max-content;max-width:calc(100% - 2rem);margin:0 auto;padding:.45rem .6rem .45rem 1.2rem;border-radius:99px;background:var(--night);color:#fff;gap:1.3rem}
.longdusk .nav .nav-links{margin:0}
.longdusk .nav-panel{background:var(--night);color:#fff}
.longdusk .brand{letter-spacing:-.02em}
.longdusk .cta{background:#fff;color:var(--night);padding:.6rem 1.3rem;border-radius:99px;font-weight:700;display:inline-block}
.longdusk .sec{padding:clamp(5rem,10vw,10rem) clamp(1rem,7vw,8rem);color:var(--fc,#fff);--textSecondary:var(--fc,#fff);--cardBorder:color-mix(in srgb,var(--fc,#fff) 50%,transparent)}
.longdusk .sec-hero{--fc:#fff;background:linear-gradient(var(--primary),color-mix(in oklab,var(--primary),var(--accent) 55%) 46%,var(--accent) 80%);min-height:max(100svh,46rem);margin-top:-4rem;padding-block:7rem 0;overflow:hidden}
.longdusk .sun{position:absolute;left:50%;top:26%;width:min(46vw,64vh);aspect-ratio:1;translate:-50% calc(var(--p)*46vh);border-radius:50%;overflow:hidden;background:linear-gradient(#fff7d6,var(--accent));box-shadow:0 0 90px 24px color-mix(in srgb,#fff3bf 60%,transparent)}
.longdusk .sun img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.15);mix-blend-mode:multiply;opacity:.92}
.longdusk h1{position:relative;text-align:center;font-size:min(17vw,calc(164vw/var(--n)));line-height:.82;white-space:nowrap;margin-inline:-6vw;color:#fff;z-index:2}
.longdusk .ridge{position:absolute;left:0;right:0;bottom:-2px;width:100%;height:46%;z-index:3}
.longdusk .ridge path{transform:translateY(calc(var(--p)*var(--d)*-1px))}
.longdusk .bot{position:absolute;left:0;right:0;bottom:0;z-index:4;color:#fff;--textSecondary:#fff;padding:0 clamp(1rem,7vw,8rem) 2.6rem;display:flex;flex-wrap:wrap;gap:1rem 3rem;align-items:end;justify-content:space-between}
.longdusk .role{font-size:clamp(1.5rem,2.7vw,2.6rem);line-height:1.05;font-weight:600;letter-spacing:-.025em;max-width:30rem;margin-bottom:.5rem}
.longdusk h2{font-size:clamp(3.2rem,9vw,9rem);line-height:.86;margin-bottom:clamp(2rem,5vw,4.5rem)}
.longdusk h3{font-size:1.9rem;line-height:1.02;letter-spacing:-.03em}
.longdusk .views{display:grid;gap:clamp(5rem,12vw,12rem)}
.longdusk .views .cover{width:calc(100% + clamp(1rem,7vw,8rem));aspect-ratio:21/10;border-radius:0 0 0 0;background:var(--night)}
.longdusk .views .cover svg{width:100%;height:100%;display:block}
.longdusk .views article:nth-child(odd) .cover{border-radius:min(24vw,24rem) 0 0 min(24vw,24rem)}
.longdusk .views article:nth-child(even) .cover{margin-left:calc(clamp(1rem,7vw,8rem)*-1);border-radius:0 min(24vw,24rem) min(24vw,24rem) 0}
.longdusk .views .tx{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:1rem 3rem;padding-top:1.6rem}
.longdusk .views h3{font-size:clamp(2.4rem,5.4vw,5.2rem);line-height:.92}
.longdusk .sec-about .story{max-width:none}
.longdusk .say{font-size:clamp(2rem,4.8vw,4.8rem);line-height:1.02;letter-spacing:-.035em;font-weight:600;max-width:18em}
.longdusk .wide{display:block;width:100%;aspect-ratio:21/9;object-fit:cover;margin-top:3rem;border-radius:min(12vw,12rem) 0 min(12vw,12rem) 0}
.longdusk .yrs b{font-family:var(--display),sans-serif;font-size:4rem;line-height:1;letter-spacing:-.05em}
.longdusk .moons{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:2.6rem 1.6rem;text-align:center}
.longdusk .moons svg{display:block;width:100%;max-width:9.5rem;margin:0 auto 1rem;overflow:visible}
.longdusk .moons b{display:block;line-height:1.2;font-size:1.25rem}
.longdusk .hours article{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:.4rem 3rem;padding:2rem 0;border-top:2px solid var(--cardBorder)}
.longdusk .hours h3{font-size:clamp(2rem,3.8vw,3.6rem)}
.longdusk .svc{border-top:2px solid currentColor;padding-top:1.4rem}
.longdusk .svc-price b{font-size:2rem;letter-spacing:-.03em}
.longdusk .quote blockquote{font-size:clamp(1.7rem,3.2vw,3.1rem);line-height:1.08;letter-spacing:-.03em;font-weight:600}
.longdusk .stars{color:var(--accent)}
.longdusk .mini>h2{font-size:2.3rem}
.longdusk .sec-contact{padding-bottom:0}
.longdusk .form{--cardBackground:rgba(255,255,255,.96);--formText:var(--night);--formMuted:#4d4a66;--formRadius:18px;--onPrimary:var(--night);--primary:#fff}
.longdusk .town{position:relative;margin:clamp(3rem,8vw,7rem) calc(clamp(1rem,7vw,8rem)*-1) 0;display:block;width:calc(100% + clamp(1rem,7vw,8rem)*2);height:auto}
.longdusk .foot{padding:3.4rem 0 0}
.longdusk .stars-l{position:absolute;left:0;right:0;bottom:0;width:100%;height:44%;opacity:.95}
@media(max-width:800px){
.longdusk .nav{width:auto;margin:0 1rem}
.longdusk h1{white-space:normal;font-size:min(27vw,calc(92vw/(var(--w)*.56)));margin-inline:0}
.longdusk .sun{width:80vw;top:31%}
.longdusk .views .tx,.longdusk .hours article{grid-template-columns:minmax(0,1fr)}
.longdusk .views .cover{aspect-ratio:4/3}
.longdusk .moons{grid-template-columns:repeat(2,minmax(0,1fr))}
.longdusk .ridge{height:46%}
.longdusk .sun{top:26%}
}
/* testimonials */
.longdusk .sec-testimonials .items{grid-template-columns:minmax(0,1fr);gap:clamp(1.6rem,3vw,2.6rem)}
.longdusk .sec-testimonials .quote{background:#0b0613;padding:clamp(3rem,8vw,7rem) 1.4rem clamp(1.5rem,2.6vw,2.4rem);justify-items:center;text-align:center;background-image:linear-gradient(180deg,#000 0 13%,transparent 13% 100%),radial-gradient(90% 90% at 50% 120%,color-mix(in srgb,var(--primary),transparent 45%),transparent)}
.longdusk .sec-testimonials .quote:nth-child(even){background-image:linear-gradient(180deg,#000 0 13%,transparent 13% 100%),radial-gradient(90% 90% at 20% 120%,color-mix(in srgb,var(--accent),transparent 50%),transparent)}
.longdusk .sec-testimonials .stars{order:3}
.longdusk .sec-testimonials blockquote{font-size:clamp(1.5rem,3.1vw,2.8rem);line-height:1.18;text-shadow:0 2px 6px #000;max-width:24ch;text-wrap:balance}
.longdusk .sec-testimonials .quote figcaption{text-align:left}
@media(max-width:800px){.longdusk .sec-hero :is(.role,p){text-shadow:0 0 14px #2a0f33,0 1px 3px #2a0f33}}`;

const ridge = (seed, y, amp, w = 1440, h = 420) => { const rnd = seeded(seed); const f = [1, 2.3, 4.7, 9].map((k) => [k, rnd() * 6.3, 1 / k]); return `M0 ${h + 300}V${r1(y)}${Array.from({ length: 73 }, (_, i) => { const t = i / 72; const q = f.reduce((s, [k, p, m]) => s + Math.sin(t * k * 6.3 + p) * m, 0); return `L${r1(t * w)} ${r1(y - q * amp)}`; }).join("")}V${h + 300}Z`; };
const Vista = ({ i }) => <svg viewBox="0 0 1440 690" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id={`longdusk-v${i}`} x2="0" y2="1"><stop stopColor={["var(--accent)", "var(--secondary)", "var(--primary)"][i % 3]} /><stop offset="1" stopColor={["var(--primary)", "var(--accent)", "var(--accent)"][i % 3]} /></linearGradient></defs><rect width="1440" height="690" fill={`url(#longdusk-v${i})`} /><circle cx={420 + ((i * 317) % 640)} cy="280" r="120" fill="#fff6d5" />{[0, 1, 2].map((k) => <path key={k} d={ridge(`v${i}${k}`, 400 + k * 90, 90 - k * 16, 1440, 700)} fill={`color-mix(in oklab,var(--night) ${40 + k * 28}%,var(--primary))`} />)}</svg>;

export function LongduskTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const mark = useRef(null);
  const rnd = seeded(d.name);

  useEffect(() => {
    if (!merged.sunset || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const paint = () => { raf = 0; const el = mark.current?.parentElement; el?.style.setProperty("--p", Math.max(0, Math.min(1, window.scrollY / window.innerHeight)).toFixed(3)); };
    const on = () => { raf ||= requestAnimationFrame(paint); };
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [merged.sunset]);

  const map = {
    ...listSections(d, { services: "What we could do", education: "Early light", credentials: "High points", testimonials: "Heard on the way", publications: "Night reading" }, { cta: "Ask about this" }),
    hero: (
      <Sec id="hero" d={d}>
        <div className="sun"><Pic src={d.avatar} alt={d.name} eager /></div>
        <h1 style={{ "--n": Math.max(9, d.name.length), "--w": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1>
        <svg className="ridge" viewBox="0 0 1440 420" preserveAspectRatio="none" aria-hidden="true">{[["a", 150, 46, 26, 20], ["b", 214, 40, 52, 50], ["c", 280, 30, 78, 90], ["e", 330, 18, 100, 130]].map(([k, y, a, m, dd]) => <path key={k} d={ridge(`${d.name}${k}`, y, a)} style={{ "--d": dd }} fill={k === "e" ? "var(--low)" : `color-mix(in oklab,var(--low) ${m}%,var(--primary))`} />)}</svg>
        <div className="bot"><div><p className="role">{d.headline}</p>{d.tagline ? <p>{d.tagline}</p> : null}</div><div><Available d={d} /><Resume d={d} className="cta" /></div></div>
      </Sec>
    ),
    projects: d.projects.length ? <Sec id="projects" d={d} title="Views along the way"><div className="views">{d.projects.map((p, i) => <article key={i}><Cover p={p} view={view} art={<Vista i={i} />} /><div className="tx"><h3>{p.title}</h3><div><ProjectBits p={p} view={view} visit="See more" /></div></div></article>)}</div></Sec> : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="No hurry"><Story d={d} />{d.about.aboutImage && d.about.aboutImage !== d.avatar ? <Pic src={d.about.aboutImage} alt="" className="wide" /> : null}</Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="Phases of the moon"><div className="moons">{d.skills.map((s, i) => { const v = strength(s); const k = 1 - 2 * v; return <div key={i}><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="92" fill="rgba(0,0,0,.28)" /><path d={`M0-92A92 92 0 0 1 0 92A${r1(Math.max(0.1, Math.abs(k) * 92))} 92 0 0 ${k > 0 ? 0 : 1} 0-92Z`} fill="#fff6d5" /><g fill="rgba(120,90,60,.16)"><circle cx="34" cy="-30" r="15" /><circle cx="52" cy="16" r="9" /><circle cx="26" cy="40" r="18" /></g></svg><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div>; })}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="The road so far"><div className="hours">{d.experience.map((x, i) => <article key={i}><div><h3>{x.role}</h3><p>{x.company}, {span(x)}</p></div><XpBits x={x} /></article>)}</div></Sec> : null,
    contact: <Contact send="Send message" d={d} title="Leave a light on" look="wide" />,
  };

  return (
    <Shell name="longdusk" css={CSS} fonts={["Hanken Grotesk", merged.displayFont]} vars={{ ...displayVars(merged), "--night": merged.textColor, "--low": "color-mix(in oklab,var(--night) 52%,var(--secondary))" }} view={view} viewport={previewViewport}>
      <div className="sky" ref={mark} aria-hidden="true"><svg className="stars-l" viewBox="0 0 1440 3000" preserveAspectRatio="xMidYMax slice">{Array.from({ length: 220 }, (_, i) => { const y = Math.sqrt(rnd()) * 3000; return <circle key={i} cx={r1(rnd() * 1440)} cy={r1(y)} r={r1(0.8 + rnd() * 2)} fill="#fff" opacity={r1((y / 3000) * 0.9)} />; })}</svg></div>
      <Nav d={d} max={4} />
      <Sections d={d} map={map} />
      <div style={{ position: "relative", overflow: "hidden" }} aria-hidden="true"><svg viewBox="0 0 1440 240" preserveAspectRatio="xMidYMax slice" style={{ display: "block", width: "100%", minHeight: 150 }}><path d={ridge(`${d.name}t`, 90, 34, 1440, 240)} fill="color-mix(in oklab,var(--night),var(--secondary) 34%)" />{Array.from({ length: 30 }, (_, i) => { const w = 26 + rnd() * 30; const h = 40 + rnd() * 70; const x = i * 49 + rnd() * 10; const flat = rnd() > 0.5; return <g key={i}><path d={flat ? `M${r1(x)} 240V${r1(240 - h)}h${r1(w)}V240Z` : `M${r1(x)} 240V${r1(240 - h)}l${r1(w / 2)} -18l${r1(w / 2)} 18V240Z`} fill="#0b0918" />{[0, 1, 2, 3].map((k) => (rnd() > 0.45 ? <rect key={k} x={r1(x + 6 + (k % 2) * (w / 2))} y={r1(248 - h + Math.floor(k / 2) * 20)} width="7" height="9" fill="var(--accent)" /> : null))}</g>; })}</svg></div>
    </Shell>
  );
}
