// @ts-nocheck
"use client";

/** Papercut: hills cut from coloured paper. The page walks down through the layers, from morning sky to deep water. */
import { cloneElement, useEffect, useRef } from "react";
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const hill = (seed, base, amp, n = 6) => {
  const rnd = seeded(seed);
  const pts = Array.from({ length: n + 1 }, (_, i) => [r1((i / n) * 1640 - 100), r1(base - rnd() * amp)]);
  let p = `M-100 1000L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const mx = r1((pts[i - 1][0] + pts[i][0]) / 2);
    p += `C${mx} ${pts[i - 1][1]} ${mx} ${pts[i][1]} ${pts[i][0]} ${pts[i][1]}`;
  }
  return `${p}V1000Z`;
};
const HILLS = [hill("one", 520, 190), hill("two", 610, 200, 5), hill("three", 700, 170, 7), hill("four", 790, 150, 5), hill("five", 860, 90, 6)];
const EDGES = ["a", "b", "c", "d"].map((s) => hill(`edge${s}`, 90, 76, 7));

const CSS = `
.papercut{--textSecondary:color-mix(in srgb,var(--text) 82%,var(--background))}
.papercut{font-family:"Nunito",sans-serif;font-size:1.125rem;--l1:color-mix(in oklab,var(--accent),var(--background) 45%);--l2:var(--accent);--l3:color-mix(in oklab,var(--accent),var(--secondary) 50%);--l4:var(--secondary);--l5:color-mix(in oklab,var(--secondary),var(--cardBorder) 60%);--drop:drop-shadow(0 -7px 7px rgba(20,10,40,.26))}
.papercut h1,.papercut h2,.papercut h3,.papercut .brand,.papercut .disp{font-family:var(--display),"Titan One",sans-serif;font-weight:400;letter-spacing:-.005em}
.papercut .nav{position:absolute;inset:0 0 auto;z-index:8;padding:1.1rem clamp(1rem,4vw,4rem);font-weight:800}
.papercut .cta{background:var(--primary);color:#fff;padding:.75rem 1.5rem;border-radius:99px;font-weight:800;box-shadow:0 5px 0 rgba(20,10,40,.22)}
.papercut .sec{padding:clamp(5rem,9vw,8rem) clamp(1rem,6vw,6rem) clamp(6rem,11vw,10rem);background:var(--bg);color:var(--fg);--textSecondary:var(--fg);--cardBorder:color-mix(in srgb,var(--fg) 30%,transparent)}
.papercut .edge{position:absolute;left:0;right:0;bottom:calc(100% - 1px);height:clamp(50px,7.5vw,110px);width:100%;display:block;filter:var(--drop);pointer-events:none;z-index:2}
.papercut .edge path{fill:var(--bg)}
.papercut main>section:nth-of-type(6n+2){--bg:var(--l5);--fg:#fff}
.papercut main>section:nth-of-type(6n+3){--bg:var(--cardBackground);--fg:var(--text)}
.papercut main>section:nth-of-type(6n+4){--bg:var(--l1);--fg:var(--text)}
.papercut main>section:nth-of-type(6n+5){--bg:var(--l4);--fg:#fff}
.papercut main>section:nth-of-type(6n){--bg:var(--background);--fg:var(--text)}
.papercut main>section:nth-of-type(6n+7){--bg:var(--l5);--fg:#fff}
.papercut .sec-hero.sec{min-height:max(100svh,43rem);padding:0;--bg:var(--background);--fg:var(--text);overflow:hidden;z-index:1}
.papercut .scene{position:absolute;inset:0;width:100%;height:100%}
.papercut .scene g{filter:var(--drop)}
.papercut .scene .sun{filter:drop-shadow(0 6px 9px rgba(20,10,40,.24))}
.papercut .intro{position:relative;z-index:1;text-align:center;padding:clamp(6.5rem,13vh,9rem) 1.2rem 0;display:grid;justify-items:center;gap:.9rem}
.papercut h1{font-size:min(clamp(3.4rem,10vw,10rem),calc(104vw/var(--n)));line-height:.88;color:var(--primary);text-shadow:0 2px 0 #fff,0 5px 0 color-mix(in srgb,var(--primary),#000 32%),0 13px 15px rgba(20,10,40,.28)}
.papercut .intro .role{font-size:clamp(1.3rem,2.2vw,1.9rem);font-weight:800;line-height:1.2;max-width:34ch}
.papercut .face{position:absolute;left:50%;bottom:9%;translate:-50% 0;z-index:3;width:clamp(9rem,17vw,16rem);aspect-ratio:1;border-radius:50%;overflow:hidden;border:9px solid #fff;box-shadow:0 12px 22px rgba(20,10,40,.4)}
.papercut .face img{width:100%;height:100%;object-fit:cover}
.papercut h2{font-size:clamp(2.6rem,6.6vw,6rem);line-height:.95;margin-bottom:clamp(2rem,4vw,3.4rem);text-shadow:0 4px 0 rgba(20,10,40,.17)}
.papercut h3{font-size:1.5rem;line-height:1.1}
.papercut .cuts{display:grid;gap:clamp(4rem,8vw,7rem)}
.papercut .cut{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:2rem clamp(2rem,5vw,5rem);align-items:center}
.papercut .cut:nth-child(even)>:first-child{order:2}
.papercut .cut:nth-child(even){grid-template-columns:minmax(0,1fr) minmax(0,1.2fr)}
.papercut .frame{position:relative;aspect-ratio:5/4;filter:drop-shadow(0 10px 12px rgba(20,10,40,.32))}
.papercut .frame .cover{position:absolute;inset:0;height:100%;background:var(--accent);clip-path:var(--shape)}
.papercut .frame::before{content:"";position:absolute;inset:-4.5%;background:#fff;clip-path:var(--shape)}
.papercut .cut:nth-child(3n+1){--shape:polygon(4% 9%,20% 2%,41% 6%,63% 0,84% 5%,98% 14%,95% 38%,100% 61%,96% 88%,78% 97%,55% 93%,34% 100%,13% 95%,1% 84%,5% 58%,0 33%)}
.papercut .cut:nth-child(3n+2){--shape:ellipse(49% 47% at 50% 50%)}
.papercut .cut:nth-child(3n){--shape:polygon(0 24%,11% 12%,27% 14%,38% 3%,55% 0,68% 9%,86% 11%,100% 27%,97% 52%,100% 76%,86% 90%,66% 89%,50% 100%,31% 92%,12% 95%,2% 74%)}
.papercut .cut h3{font-size:clamp(2rem,3.8vw,3.4rem);line-height:1;margin-bottom:.9rem}
.papercut .layers{position:absolute;inset:0;width:100%;height:100%}
.papercut .pb-links a{background:var(--primary);color:#fff;border-radius:99px;padding:.5rem 1.2rem;text-decoration:none;font-weight:800}
.papercut .thumbs button{border-radius:12px;border:4px solid #fff}
.papercut .sec-about .g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:3rem 5rem;align-items:center}
.papercut .sec-about .ph{position:relative;aspect-ratio:1;filter:drop-shadow(0 12px 12px rgba(20,10,40,.3))}
.papercut .sec-about .ph img{width:100%;height:100%;object-fit:cover;clip-path:ellipse(46% 46% at 50% 50%)}
.papercut .sec-about .ph::before{content:"";position:absolute;inset:0;background:var(--primary);border-radius:58% 42% 55% 45%/48% 56% 44% 52%}
.papercut .sec-about .ph img{position:relative}
.papercut .say{font-family:var(--display),sans-serif;font-size:clamp(1.6rem,2.9vw,2.6rem);line-height:1.15}
.papercut .yrs b{font-family:var(--display),sans-serif;font-weight:400;font-size:2.8rem;line-height:1.1}
.papercut .garden{display:flex;flex-wrap:wrap;gap:1.5rem clamp(1rem,3vw,3rem);align-items:flex-end}
.papercut .plant{flex:1 1 7rem;max-width:11rem;text-align:center;line-height:1.2}
.papercut .plant svg{display:block;margin:0 auto .5rem;filter:drop-shadow(0 5px 5px rgba(20,10,40,.28));transition:rotate .4s;transform-origin:50% 100%}
.papercut .plant:hover svg{rotate:4deg}
.papercut .plant b{display:block;font-weight:800}
.papercut .plant small{display:block;font-size:.95rem;color:var(--textSecondary)}
.papercut .path{display:grid;gap:1.4rem;max-width:62rem}
.papercut .path article{background:#fff;color:var(--text);--textSecondary:var(--text);border-radius:1.8rem 1.2rem 2rem 1.4rem;padding:1.7rem 2rem;box-shadow:0 9px 16px rgba(20,10,40,.2)}
.papercut .path article:nth-child(odd){rotate:-.7deg}
.papercut .path article:nth-child(even){rotate:.6deg;margin-left:clamp(0rem,7vw,7rem)}
.papercut .path .at{font-weight:800;margin-bottom:.4rem}
.papercut :is(.sec-services,.sec-testimonials) .items{gap:1.6rem}
.papercut :is(.svc,.quote){background:#fff;color:var(--text);--textSecondary:var(--text);border-radius:1.6rem 2.2rem 1.5rem 2rem;padding:1.9rem;box-shadow:0 9px 16px rgba(20,10,40,.2)}
.papercut .quote blockquote{font-size:1.3rem;line-height:1.35;font-weight:700}
.papercut .stars{color:var(--primary)}
.papercut .trio{--bg:var(--cardBackground);--fg:var(--text);background:var(--bg);padding-block:clamp(4rem,7vw,6rem) clamp(5rem,9vw,8rem)}
.papercut .trio>.mini.sec{background:#fff;color:var(--text);--textSecondary:var(--text);border-radius:1.8rem 1.3rem 2rem 1.5rem;padding:1.8rem;box-shadow:0 9px 16px rgba(20,10,40,.2)}
.papercut .trio>.mini:nth-of-type(2){rotate:1deg}
.papercut .mini>h2{text-shadow:none;color:var(--primary)}
.papercut .sec-contact.sec{--bg:color-mix(in oklab,var(--l5),#000 38%);--fg:#fff;padding-bottom:1rem}
.papercut .reach-mail{font-size:clamp(1.3rem,2.4vw,2rem);font-weight:800}
.papercut .socials a{border-radius:99px}
.papercut .form{--cardBackground:#fff;--formText:var(--text);--formMuted:var(--text);--formRadius:16px;--onPrimary:#fff}
@media(max-width:800px){
.papercut .cut,.papercut .cut:nth-child(even),.papercut .sec-about .g{grid-template-columns:minmax(0,1fr)}
.papercut .cut:nth-child(even)>:first-child{order:0}
.papercut .face{bottom:14%;width:11rem}
.papercut .plant{flex-basis:27%}
.papercut .path article{padding:1.4rem}
}
.papercut .cta,.papercut .pb-links a,.papercut .form form button[type=submit]{background-color:color-mix(in srgb,var(--primary) 88%,#000)}`;

const Plant = ({ s, i }) => {
  const h = Math.round(70 + strength(s) * 130);
  const c = ["var(--primary)", "var(--accent)", "#fff"][i % 3];
  return (
    <div className="plant">
      <svg width="110" height={h + 40} viewBox={`-55 ${-h - 40} 110 ${h + 40}`} aria-hidden="true">
        <path d={`M0 0V${-h}`} stroke="var(--l3)" strokeWidth="7" />
        {Array.from({ length: Math.floor(h / 42) }, (_, n) => <path key={n} d={`M0 ${-18 - n * 36}Q${n % 2 ? 44 : -44} ${-28 - n * 36} ${n % 2 ? 42 : -42} ${-56 - n * 36}Q${n % 2 ? 6 : -6} ${-50 - n * 36} 0 ${-18 - n * 36}Z`} fill="var(--l3)" />)}
        {i % 2 ? [0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="0" cy={-h - 19} rx="10" ry="19" fill={c} transform={`rotate(${a} 0 ${-h})`} />) : <circle cy={-h} r="30" fill={c} />}
        <circle cy={-h} r="12" fill={c === "#fff" ? "var(--primary)" : "#fff"} />
      </svg>
      <b>{s.name}</b>{s.category ? <small>{s.category}</small> : null}<Level s={s} bar={false} />
    </div>
  );
};
const SMALL = ["education", "credentials", "publications"];
const Layers = ({ i }) => <svg className="layers" viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMid slice"><rect width="1440" height="1000" fill="var(--background)" /><circle cx={400 + ((i * 260) % 700)} cy="330" r="150" fill="var(--primary)" />{HILLS.slice(0, 4).map((h, n) => <path key={n} d={h} fill={["var(--l1)", "var(--l2)", "var(--l3)", "var(--l4)"][n]} transform={i % 2 ? "translate(1440 0) scale(-1 1)" : undefined} style={{ filter: "var(--drop)" }} />)}</svg>;

export function PapercutTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const scene = useRef(null);

  useEffect(() => {
    if (!merged.parallax || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!scene.current) return;
    const layers = [...scene.current.querySelectorAll("[data-depth]")];
    let raf = 0;
    const draw = () => { raf = 0; const y = window.scrollY; if (y < window.innerHeight * 1.2) layers.forEach((l) => { l.style.transform = `translateY(${y * Number(l.dataset.depth)}px)`; }); };
    const on = () => { raf ||= requestAnimationFrame(draw); };
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [merged.parallax]);

  const edge = (i) => <svg className="edge" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true"><path d={EDGES[i % 4]} /></svg>;
  const lists = listSections(d, { services: "What I make", education: "Learning", credentials: "Ribbons", testimonials: "Kind letters", publications: "On the shelf" });

  const map = {
    ...lists,
    hero: (
      <Sec id="hero" d={d}>
        <svg className="scene" ref={scene} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <circle className="sun" data-depth=".45" cx="1290" cy="330" r="112" fill="#fff" /><circle className="sun" data-depth=".45" cx="1290" cy="330" r="86" fill="var(--primary)" />
          {[[170, 330, 1], [1180, 420, 0.8], [330, 120, 0.55]].map(([x, y, s]) => <g key={x} data-depth=".3"><path transform={`translate(${x} ${y}) scale(${s})`} d="M-110 30C-120-10-70-22-55-8C-45-55 25-58 38-14C70-34 112-8 100 30Z" fill="#fff" /></g>)}
          {HILLS.map((h, i) => <g key={i} data-depth={[0.26, 0.19, 0.12, 0.06, 0][i]}><path d={h} fill={`var(--l${i + 1})`} />{i > 0 && i < 4 ? [0, 1, 2, 3].map((n) => <path key={n} transform={`translate(${140 + n * 370 + i * 70} ${(i === 1 ? 560 : i === 2 ? 655 : 760) + (n % 2) * 14}) scale(${0.6 + i * 0.16})`} d="M0-120L38-50H20L52 10H8V40H-8V10H-52L-20-50H-38Z" fill={`var(--l${i + 2})`} />) : null}</g>)}
        </svg>
        <div className="intro">
          <h1 style={{ "--n": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1><p className="role">{d.headline}</p>
          {d.tagline ? <p>{d.tagline}</p> : null}
          <Resume d={d} className="cta" /><Available d={d} />
        </div>
        {d.avatar ? <div className="face"><Pic src={d.avatar} alt={d.name} eager /></div> : null}
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Little worlds">
        <div className="cuts">{d.projects.map((p, i) => <article className="cut" key={i}><div className="frame"><Cover p={p} view={view} art={<Layers i={i} />} /></div><div><h3>{p.title}</h3><ProjectBits p={p} view={view} /></div></article>)}</div>
      </Sec>
    ) : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="Hello"><div className="g">{d.photo ? <div className="ph"><Pic src={d.photo} alt={d.name} /></div> : null}<Story d={d} /></div></Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="In the garden"><div className="garden">{d.skills.map((s, i) => <Plant key={i} s={s} i={i} />)}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="The path so far"><div className="path">{d.experience.map((x, i) => <article key={i}><h3>{x.role}</h3><p className="at">{[x.company, span(x)].filter(Boolean).join(", ")}</p><XpBits x={x} /></article>)}</div></Sec> : null,
    contact: <Contact send="Post the letter" d={d} title="Write to me" look="center" />,
  };
  // each layer gets its own torn-paper top edge
  for (const [i, id] of d.order.entries()) if (id !== "hero" && map[id] && !SMALL.includes(id)) map[id] = cloneElement(map[id], { before: edge(i) });

  return (
    <Shell name="papercut" css={CSS} fonts={["Nunito", merged.displayFont]} vars={displayVars(merged)} view={view} viewport={previewViewport}>
      <Nav d={d} max={5} />
      <Sections d={d} map={map} trioBefore={edge(1)} />
    </Shell>
  );
}
