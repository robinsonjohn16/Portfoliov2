// @ts-nocheck
"use client";

/** Pow: a printed comic. Sections are panels, facts are captions, clients speak in balloons. */
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Stars, Story, XpBits,
  displayVars, hasAbout, listSections, r1, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const burst = (n, r, q, k = 0) => `M${Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2 + k; const x = i % 2 ? q : r * (1 + ((i * 7) % 5) * 0.045); return `${r1(Math.cos(a) * x * 1.25)} ${r1(Math.sin(a) * x)}`; }).join("L")}Z`;
const SPEED = Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2; const w = 0.012 + (i % 4) * 0.007; return `M${r1(Math.cos(a) * (330 + (i % 5) * 34))} ${r1(Math.sin(a) * (250 + (i % 5) * 28))}L${r1(Math.cos(a - w) * 1500)} ${r1(Math.sin(a - w) * 1500)}L${r1(Math.cos(a + w) * 1500)} ${r1(Math.sin(a + w) * 1500)}Z`; }).join("");
const WORDS = ["POW!", "ZAP!", "WHAM!", "BAM!", "ZOOM!", "KRAK!"];

const CSS = `
.pow{--cardBorder:color-mix(in srgb,var(--text) 28%,var(--background))}
.pow{font-family:"Comic Neue",sans-serif;font-weight:700;font-size:1.1875rem;line-height:1.42;--ln:5px;--dots:radial-gradient(color-mix(in srgb,var(--primary) 85%,transparent) 27%,transparent 30%)}
.pow h1,.pow h2,.pow h3,.pow .brand,.pow .bang{font-family:var(--display),"Bangers",sans-serif;font-weight:400;letter-spacing:.02em}
.pow main{display:grid;gap:18px;padding:0 18px 18px}
.pow .nav{padding:.5rem 18px;font-size:1.15rem}
.pow .brand{font-size:1.6rem}
.pow .cta{background:var(--accent);color:var(--text);border:4px solid var(--text);padding:.45rem 1.2rem;box-shadow:4px 4px 0 var(--text);display:inline-block}
.pow .cta:hover{translate:2px 2px;box-shadow:2px 2px 0 var(--text)}
.pow .sec{border:var(--ln) solid var(--text);background:var(--cardBackground);padding:clamp(1.6rem,4vw,3.6rem);overflow:hidden}
.pow .sec-hero{padding:0;border:0;background:none;display:grid;grid-template-columns:minmax(0,1.9fr) minmax(0,1fr);grid-template-rows:minmax(0,1.5fr) minmax(0,1fr);gap:18px;min-height:min(calc(100svh - 86px),62rem)}
.pow .panel{border:var(--ln) solid var(--text);position:relative;overflow:hidden;min-height:13rem}
.pow .p1{grid-row:1/3;background:var(--accent);display:grid;place-items:center;clip-path:none}
.pow .p1>svg{position:absolute;inset:0;width:100%;height:100%}
.pow .p1 .in{position:relative;text-align:center;padding:2rem 1rem;display:grid;justify-items:center;gap:1.4rem}
.pow h1{font-size:min(17vw,calc(66vw/(var(--n)*.42)),36vh);line-height:.84;color:var(--primary);-webkit-text-stroke:.055em var(--text);paint-order:stroke fill;text-shadow:.045em .05em 0 var(--text),.075em .085em 0 var(--text);rotate:-5deg}
.pow h1 span{display:block}
.pow .cap{background:#fff;color:var(--text);border:4px solid var(--text);padding:.6rem 1.2rem;font-size:clamp(1.15rem,1.7vw,1.5rem);line-height:1.2;max-width:32rem}
.pow .p2{background:var(--secondary)}
.pow .p2::before{content:"";position:absolute;inset:0;background:radial-gradient(#fff 24%,transparent 27%) 0 0/16px 16px;-webkit-mask:linear-gradient(#0000 15%,#000);mask:linear-gradient(#0000 15%,#000)}
.pow .p2 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.75) brightness(1.18);mix-blend-mode:multiply}
.pow .p3{background:var(--background);display:grid;place-items:center;padding:1.3rem 1.3rem 3rem}
.pow .balloon{position:relative;background:#fff;color:var(--text);border:4px solid var(--text);border-radius:50%/46%;padding:1.7rem 2.3rem;text-align:center;font-size:clamp(1.1rem,1.5vw,1.35rem);line-height:1.25}
.pow .balloon::after{content:"";position:absolute;left:62%;top:calc(100% - 7px);width:44px;height:40px;background:#fff;border:solid var(--text);border-width:0 4px 0 4px;clip-path:polygon(0 0,100% 0,100% 100%);transform:none}
.pow .balloon svg{position:absolute;left:58%;top:calc(100% - 6px);overflow:visible}
.pow .balloon::after{display:none}
.pow h2{font-size:clamp(3rem,8.4vw,7.6rem);line-height:.86;color:var(--accent);-webkit-text-stroke:.06em var(--text);paint-order:stroke fill;text-shadow:.05em .055em 0 var(--text);rotate:-2deg;transform-origin:0 100%;margin-bottom:clamp(1.6rem,3.5vw,3rem)}
.pow h3{font-size:2rem;line-height:1}
.pow .sec-projects{padding:0;border:0;background:none;overflow:visible}
.pow .sec-projects>h2{margin:1.6rem .4rem 1.6rem}
.pow .strip{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:18px}
.pow .story-p{grid-column:span 7;border:var(--ln) solid var(--text);background:var(--cardBackground);position:relative;display:flex;flex-direction:column}
.pow .story-p:nth-child(4n+2),.pow .story-p:nth-child(4n+3){grid-column:span 5}
.pow .story-p:nth-child(odd):last-child{grid-column:1/-1}
.pow .story-p .cover{height:clamp(15rem,27vw,25rem);border-bottom:var(--ln) solid var(--text);background:var(--accent)}
.pow .story-p .cover img{filter:contrast(1.45) saturate(1.7)}
.pow .story-p .cover::after{content:"";position:absolute;inset:0;background:radial-gradient(rgba(0,0,0,.34) 22%,transparent 25%) 0 0/5px 5px;pointer-events:none;mix-blend-mode:multiply}
.pow .story-p .art{width:100%;height:100%}
.pow .art text{font-family:var(--display),"Bangers",sans-serif;font-size:92px;fill:var(--primary);stroke:var(--text);stroke-width:9px;paint-order:stroke fill}
.pow .story-p .yr{position:absolute;left:-5px;top:-5px;z-index:2;background:var(--accent);border:4px solid var(--text);padding:.15rem .9rem;pointer-events:none}
.pow .story-p .txt{padding:1.4rem 1.5rem 1.7rem}
.pow .story-p h3{font-size:clamp(2.1rem,3.6vw,3.3rem);margin-bottom:.7rem}
.pow .pb-links a,.pow .svc-cta{background:var(--secondary);color:#fff;border:3px solid var(--text);padding:.35rem 1rem;text-decoration:none;box-shadow:3px 3px 0 var(--text)}
.pow .thumbs button{border:3px solid var(--text)}
.pow .sec-about{background:var(--primary);color:#fff;--textSecondary:#fff}
.pow .sec-about .g{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:2.4rem;align-items:center}
.pow .sec-about .g>img{width:100%;aspect-ratio:4/5;object-fit:cover;border:var(--ln) solid var(--text);filter:contrast(1.35) saturate(1.4);rotate:2deg;box-shadow:9px 9px 0 var(--text)}
.pow .say{background:#fff;color:var(--text);border:4px solid var(--text);padding:1.1rem 1.4rem;font-size:clamp(1.3rem,2.2vw,1.9rem);line-height:1.2;box-shadow:6px 6px 0 var(--text)}
.pow .yrs b{font-family:var(--display),sans-serif;font-weight:400;font-size:4rem;line-height:1;color:var(--accent);-webkit-text-stroke:4px var(--text);paint-order:stroke fill}
.pow .powers{display:flex;flex-wrap:wrap;gap:.4rem;justify-content:space-around;align-items:center}
.pow .power{position:relative;width:calc(9.5rem + var(--s)*7.5rem);aspect-ratio:1.25;display:grid;place-content:center;text-align:center;line-height:1.05}
.pow .power svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.pow .power b,.pow .power small,.pow .power .lvl{position:relative;color:var(--text)}
.pow .power b{font-family:var(--display),sans-serif;font-weight:400;font-size:calc(1.15rem + var(--s)*.75rem);letter-spacing:.02em}
.pow .power small{font-size:.98rem}
.pow .sec-skills{background:var(--dots) 0 0/15px 15px,var(--background)}
.pow .sec-experience{background:var(--secondary);color:#fff;--textSecondary:#fff}
.pow .strips{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:16px}
.pow .strips article{background:var(--cardBackground);color:var(--text);--textSecondary:var(--text);border:4px solid var(--text);padding:0 1.3rem 1.5rem}
.pow .strips time{display:inline-block;background:var(--accent);border:4px solid var(--text);border-width:0 4px 4px;padding:.2rem .9rem;margin:0 0 1rem -.3rem}
.pow .sec-services{background:var(--accent)}
.pow .sec-services h2{color:var(--primary)}
.pow .sec-services .svc{background:#fff;color:var(--text);border:4px solid var(--text);padding:1.5rem;box-shadow:7px 7px 0 var(--text)}
.pow .talk{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr));gap:2.4rem}
.pow .talk figure{display:grid;align-content:end}
.pow .talk .balloon{font-size:clamp(1.25rem,1.9vw,1.6rem);padding:2.6rem 3rem;margin-bottom:3.2rem}
.pow .talk figcaption{display:flex;gap:1rem;align-items:center;justify-content:flex-end;line-height:1.2}
.pow .talk figcaption img{width:76px;height:76px;object-fit:cover;border:4px solid var(--text);filter:contrast(1.4) saturate(1.5)}
.pow .talk .stars{color:var(--primary);margin-bottom:.4rem}
.pow .trio{padding:0;gap:18px}
.pow .trio>.mini{padding:1.5rem 1.5rem 1.9rem;background:#fff}
.pow .trio>.mini:nth-child(2){background:var(--accent)}
.pow .trio>.mini:nth-child(3){background:color-mix(in srgb,var(--secondary) 25%,#fff)}
.pow .mini>h2{font-size:2.5rem;color:var(--primary)}
.pow .sec-contact{background:var(--dots) 0 0/15px 15px,var(--background);padding-bottom:0}
.pow .contact-grid{background:#fff;color:var(--text);--textSecondary:var(--text);border:4px solid var(--text);box-shadow:9px 9px 0 var(--text);padding:clamp(1.3rem,3vw,2.6rem)}
.pow .reach-mail{font-size:clamp(1.3rem,2.4vw,2rem)}
.pow .socials a{border:3px solid var(--text)}
.pow .form{--cardBackground:#fff;--cardBorder:var(--text);--onPrimary:#fff}
.pow .foot{padding:1.2rem 0}
@media(max-width:800px){
.pow main{padding:0 10px 10px;gap:10px}
.pow .sec-hero{grid-template-columns:1fr 1fr;grid-template-rows:auto auto;gap:10px;min-height:0}
.pow .p1{grid-column:1/3;grid-row:1;min-height:58svh}
.pow h1{font-size:min(30vw,calc(92vw/(var(--n)*.44)))}
.pow .p3{padding:.6rem .5rem 2.4rem}
.pow .p3 .balloon{padding:1.3rem .9rem;font-size:1rem}
.pow .story-p:nth-child(n){grid-column:1/-1}
.pow .sec-about .g{grid-template-columns:1fr}
.pow .talk .balloon{padding:2rem 1.7rem;border-radius:2.4rem}
.pow .power{width:calc(7.4rem + var(--s)*3.4rem)}
.pow .power b{font-size:1.15rem}
}
.pow .foot{margin-top:1.6rem}
.pow .contact-grid{position:relative}
.pow .foot{background:var(--background);display:inline-block;padding:.3rem .7rem;margin:1.4rem 0;border:3px solid var(--text)}`;

const Tail = () => <svg width="50" height="42" viewBox="0 0 50 42" aria-hidden="true"><path d="M2 0C10 18 24 32 46 40C34 26 32 12 34 0Z" fill="#fff" stroke="var(--text)" strokeWidth="4" /><rect x="4" y="-4" width="28" height="7" fill="#fff" /></svg>;
const Balloon = ({ children }) => <div className="balloon">{children}<Tail /></div>;

export function PowTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const longest = Math.max(4, ...words(d.name).map((w) => w.length));

  const map = {
    ...listSections(d, { services: "Hire a hero", education: "Origin", credentials: "Medals", publications: "Back issues" }, { cta: "Send the signal" }),
    hero: (
      <Sec id="hero" d={d}>
        <div className="panel p1">
          <svg viewBox="-720 -450 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d={SPEED} fill="var(--text)" /></svg>
          <div className="in"><h1 style={{ "--n": longest }}>{words(d.name).map((w, i) => <span key={i}>{w} </span>)}</h1><p className="cap">{d.headline}</p><Resume d={d} className="cta" /></div>
        </div>
        <div className="panel p2"><Pic src={d.avatar} alt={d.name} eager fallback={<svg viewBox="-160 -120 320 240" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}><path d={burst(12, 95, 58)} fill="var(--accent)" stroke="var(--text)" strokeWidth="6" /></svg>} /></div>
        <div className="panel p3"><Balloon>{d.tagline ? <p>{d.tagline}</p> : <p>Hello!</p>}<Available d={d} /></Balloon></div>
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Adventures">
        <div className="strip">{d.projects.map((p, i) => <article className="story-p" key={i}>{p.years ? <span className="yr">{p.years}</span> : null}<Cover p={p} view={view} art={<svg className="art" viewBox="-200 -130 400 260" preserveAspectRatio="xMidYMid slice"><path d={burst(14, 118, 78, i)} fill={i % 2 ? "var(--secondary)" : "#fff"} stroke="var(--text)" strokeWidth="6" /><text textAnchor="middle" y="32" transform="rotate(-8)">{WORDS[i % 6]}</text></svg>} /><div className="txt"><h3>{p.title}</h3><ProjectBits p={p} view={view} skip="year" visit="Read on" /></div></article>)}</div>
      </Sec>
    ) : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="Secret identity"><div className="g"><Story d={d} />{d.about.aboutImage && d.about.aboutImage !== d.avatar ? <Pic src={d.about.aboutImage} alt="" /> : null}</div></Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="Powers"><div className="powers">{d.skills.map((s, i) => <div className="power" key={i} style={{ "--s": strength(s) }}><svg viewBox="-125 -100 250 200" aria-hidden="true"><path d={burst(10 + (i % 4), 88, 62, i)} fill={["#fff", "var(--accent)", "color-mix(in srgb,var(--secondary) 35%,#fff)"][i % 3]} stroke="var(--text)" strokeWidth="5" /></svg><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div>)}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Meanwhile"><div className="strips">{d.experience.map((x, i) => <article key={i}><time>{span(x) || "Then"}</time><h3>{x.role}</h3><p>{x.company}</p><XpBits x={x} /></article>)}</div></Sec> : null,
    testimonials: d.testimonials.length ? <Sec id="testimonials" d={d} title="The crowd roars"><div className="talk">{d.testimonials.map((x, i) => <figure key={i}><Balloon><Stars n={x.rating} /><blockquote>{x.message}</blockquote></Balloon><figcaption><span><b>{x.name}</b><br />{[x.role, x.company].filter(Boolean).join(", ")}</span><Pic src={x.avatar} /></figcaption></figure>)}</div></Sec> : null,
    contact: <Contact send="Send it! Pow!" d={d} title="To be continued" />,
  };

  return (
    <Shell name="pow" css={CSS} fonts={["Comic Neue", merged.displayFont]} vars={{ ...displayVars(merged), ...(merged.showDots ? {} : { "--dots": "none" }) }} view={view} viewport={previewViewport}>
      <Nav d={d} max={5} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
