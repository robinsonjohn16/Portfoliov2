// @ts-nocheck
"use client";

/** Arcade: a side-scrolling game world. Projects are levels; the scenery is drawn on a pixel grid. */
import { useEffect, useRef } from "react";
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

/** Draws a sprite from rows of characters. Each letter is a colour in `ink`. */
const INK = { k: "#14121f", w: "#fff", r: "var(--primary)", y: "var(--accent)", g: "var(--secondary)", s: "#f2b98a", b: "#7a4524", d: "color-mix(in srgb,var(--secondary),#000 35%)", c: "var(--cardBackground)" };
/** One path per colour, one run per row, so a drawing costs a few elements and not one per pixel. */
const trace = (rows) => {
  const out = {};
  rows.forEach((r, y) => { for (const m of r.matchAll(/([^.])\1*/g)) if (INK[m[1]]) out[m[1]] = `${out[m[1]] || ""}M${m.index} ${y}h${m[0].length}v1.02h-${m[0].length}z`; });
  return Object.entries(out);
};
const Sprite = ({ rows, size = 4, className }) => (
  <svg className={className} width={rows[0].length * size} height={rows.length * size} viewBox={`0 0 ${rows[0].length} ${rows.length}`} shapeRendering="crispEdges" aria-hidden="true">
    {trace(rows).map(([c, path]) => <path key={c} d={path} fill={INK[c]} />)}
  </svg>
);
const HERO = ["......y.....", "......k.....", "..kkkkkkkk..", ".kwwwwwwwwk.", ".kwkkkkkkwk.", ".kwkykkykwk.", ".kwkkkkkkwk.", ".kwwwwwwwwk.", "..kkkkkkkk..", "rrrrrrrrrr..", "rr.kwwwwk...", "r.kkwyywkk..", "..k.wwww.k..", "...kkkkkk...", "...kk..kk...", "..kkk..kkk.."];
const COIN = ["..yyyy..", ".ywwyyy.", "yywyyyyy", "yywyykyy", "yywyykyy", "yyyyykyy", ".yyyyyy.", "..yyyy.."];
const HEART = [".rr..rr.", "rwrrrrrr", "rrrrrrrr", "rrrrrrrr", ".rrrrrr.", "..rrrr..", "...rr..."];
const TROPHY = ["yyyyyyyy", "y.ywyy.y", "y.ywyy.y", ".yywyyy.", "..yyyy..", "...yy...", "...yy...", "..yyyy.."];
const FLAG = ["wrrrrrr", "wrrrrrr", "wrrrrrr", "w......", "w......", "w......", "w......", "w......"];
const CLOUD = ["......wwww......", "....wwwwwwww....", "..wwwwwwwwwwww..", ".wwwwwwwwwwwwww.", "wwwwwwwwwwwwwwww"];

const CSS = `
.arcade{--cardBorder:color-mix(in srgb,var(--text) 28%,var(--background))}
.arcade{font-family:"DotGothic16",monospace;font-size:1.25rem;line-height:1.5}
.arcade h1,.arcade h2,.arcade h3,.arcade .brand,.arcade .px{font-family:var(--display),"Press Start 2P",monospace;font-weight:400;line-height:1.35}
.arcade .nav{position:absolute;inset:0 0 auto;z-index:5;padding:1rem clamp(1rem,3vw,2.6rem)}
.arcade .brand{font-size:.95rem}
.arcade .brand-mark{image-rendering:pixelated}
.arcade .cta{font-family:var(--display),monospace;font-size:.82rem;background:var(--primary);color:#fff;padding:1rem 1.2rem;box-shadow:0 -4px 0 #14121f,0 4px 0 #14121f,-4px 0 0 #14121f,4px 0 0 #14121f,inset -4px -4px 0 rgba(0,0,0,.28),inset 4px 4px 0 rgba(255,255,255,.35);display:inline-block;margin:4px;line-height:1.2}
.arcade .cta:active{translate:0 4px}
.arcade .sec{padding:clamp(4rem,8vw,7rem) clamp(1rem,5vw,5rem)}
.arcade .ground{height:112px;background:linear-gradient(var(--secondary) 0 24px,color-mix(in srgb,var(--secondary),#000 35%) 24px 32px,transparent 32px),repeating-conic-gradient(#8f5630 0 25%,#a5663b 0 50%) 0 0/32px 32px}
.arcade .sec-hero{min-height:max(100svh,44rem);padding:0;overflow:hidden;display:grid;grid-template-rows:1fr auto}
.arcade .hills{position:absolute;left:0;right:0;bottom:112px;width:100%;height:46%}
.arcade .cl{position:absolute;animation:arcade-drift 70s linear infinite}
@keyframes arcade-drift{from{translate:-20vw 0}to{translate:110vw 0}}
.arcade .title{position:relative;z-index:2;text-align:center;padding:7.5rem 1rem 0;display:grid;justify-items:center;align-content:start;gap:1.5rem}
.arcade h1{font-size:min(8vw,calc(88vw/var(--n)));line-height:1.2;color:var(--accent);text-shadow:.07em 0 0 #14121f,-.07em 0 0 #14121f,0 .07em 0 #14121f,0 -.07em 0 #14121f,.07em .07em 0 #14121f,-.07em .07em 0 #14121f,.07em -.07em 0 #14121f,-.07em -.07em 0 #14121f,0 .2em 0 var(--primary),.07em .22em 0 #14121f,-.07em .22em 0 #14121f,0 .28em 0 #14121f}
.arcade .role{background:var(--cardBackground);padding:.7rem 1.2rem;font-size:clamp(1.15rem,1.8vw,1.55rem);line-height:1.3;max-width:42rem;box-shadow:0 -4px 0 #14121f,0 4px 0 #14121f,-4px 0 0 #14121f,4px 0 0 #14121f}
.arcade .player{position:absolute;bottom:112px;left:clamp(1rem,14vw,14rem);z-index:3;animation:arcade-hop 1.5s steps(6) infinite}
@keyframes arcade-hop{0%,60%,100%{translate:0 0}80%{translate:0 -42px}}
.arcade .bill{position:absolute;right:clamp(1rem,9vw,9rem);bottom:112px;z-index:3;padding-bottom:76px}
.arcade .bill::after{content:"";position:absolute;bottom:0;left:calc(50% - 12px);width:24px;height:76px;background:#7a4524;box-shadow:inset -8px 0 0 #5c3119}
.arcade .bill img{width:clamp(8rem,15vw,14rem);aspect-ratio:1;object-fit:cover;image-rendering:pixelated;border:8px solid #7a4524;box-shadow:0 0 0 4px #14121f}
.arcade .blocks{position:absolute;z-index:2;display:flex;bottom:calc(112px + 8.4rem);left:clamp(15rem,30vw,34rem);gap:0}
.arcade .blocks i{width:48px;height:48px;background:var(--accent);box-shadow:inset 4px 4px 0 rgba(255,255,255,.5),inset -4px -4px 0 rgba(0,0,0,.28);outline:4px solid #14121f;outline-offset:-2px;display:grid;place-items:center;font-style:normal;color:#14121f}
.arcade .blocks i:nth-child(even){background:var(--primary);translate:0 -48px}
.arcade h2{font-size:clamp(1.6rem,4.2vw,3.7rem);line-height:1.25;margin-bottom:clamp(2rem,4vw,3.4rem);text-shadow:4px 4px 0 rgba(0,0,0,.25)}
.arcade h3{font-size:1.15rem;line-height:1.5}
.arcade .sec-projects{background:#1d1838;color:#fff;--textSecondary:#cfc8ee;--cardBorder:#6f64a8;background-image:radial-gradient(#fff 1.4px,transparent 1.6px),radial-gradient(#8f84c9 1.4px,transparent 1.6px);background-size:140px 120px,90px 100px;background-position:10px 20px,50px 70px}
.arcade .levels{display:grid;gap:4.5rem;max-width:80rem;margin:auto;position:relative}
.arcade .lv{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:2.4rem;align-items:center;position:relative}
.arcade .lv:nth-child(even) .screen{order:2}
.arcade .screen{background:#14121f;padding:18px 18px 46px;box-shadow:0 -6px 0 var(--k),0 6px 0 var(--k),-6px 0 0 var(--k),6px 0 0 var(--k);position:relative;margin:6px}
.arcade .screen .cover{aspect-ratio:16/10;background:var(--k)}
.arcade .screen .cover img{image-rendering:pixelated}
.arcade .screen .cover::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(transparent 0 3px,rgba(0,0,0,.22) 3px 5px);pointer-events:none}
.arcade .screen .hud{position:absolute;left:18px;right:18px;bottom:10px;display:flex;justify-content:space-between;color:var(--k);font-size:.86rem}
.arcade .lv:nth-child(3n+1){--k:var(--accent)}
.arcade .lv:nth-child(3n+2){--k:#ff8fa8}
.arcade .lv:nth-child(3n){--k:#7fe0b2}
.arcade .lv h3{font-size:clamp(1.15rem,1.9vw,1.75rem);margin-bottom:1rem;color:var(--k)}
.arcade .scene{width:100%;height:100%;display:block}
.arcade .sec-about{background:var(--secondary);background:color-mix(in srgb,var(--secondary),#fff 62%);color:#14121f;--textSecondary:#14121f}
.arcade .dialog{max-width:72rem;margin:auto;background:#fff;box-shadow:0 -6px 0 #14121f,0 6px 0 #14121f,-6px 0 0 #14121f,6px 0 0 #14121f;padding:clamp(1.3rem,3vw,2.6rem);display:grid;grid-template-columns:minmax(9rem,15rem) minmax(0,1fr);gap:2.4rem;align-items:start}
.arcade .dialog>img{width:100%;aspect-ratio:1;object-fit:cover;image-rendering:pixelated;border:6px solid #14121f}
.arcade .say{font-size:clamp(1.4rem,2.3vw,2rem);line-height:1.35}
.arcade .yrs b{font-family:var(--display),monospace;font-weight:400;font-size:2rem;color:var(--primary)}
.arcade .sec-skills{background:var(--cardBackground)}
.arcade .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,21rem),1fr));gap:1.6rem 4rem;max-width:80rem;margin:auto}
.arcade .stat{display:grid;grid-template-columns:1fr auto;gap:.4rem 1rem;align-items:center}
.arcade .stat small{color:var(--textSecondary);font-size:1.05rem}
.arcade .stat .hearts{grid-column:1/-1;display:flex;gap:6px}
.arcade .stat .hearts svg:not(.on){filter:grayscale(1);opacity:.22}
.arcade .sec-experience{background:color-mix(in srgb,var(--primary),#fff 62%);color:#14121f;--textSecondary:#14121f}
.arcade .stairs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));align-items:end;gap:0}
.arcade .stairs article{padding:0 1.4rem 0 0;display:grid;align-content:end}
.arcade .stairs article::after{content:"";height:calc(var(--i)*64px + 64px);margin-top:1.6rem;margin-right:-1.4rem;background:repeating-conic-gradient(#8f5630 0 25%,#a5663b 0 50%) 0 0/32px 32px;box-shadow:inset 0 16px 0 var(--secondary),inset 0 22px 0 rgba(0,0,0,.25)}
.arcade .sec-experience{padding-bottom:0}
.arcade .stairs time{font-family:var(--display),monospace;font-size:.92rem}
.arcade .sec-services .items{gap:2rem}
.arcade .svc{background:var(--cardBackground);color:var(--text);padding:1.8rem;margin:6px;box-shadow:0 -6px 0 #14121f,0 6px 0 #14121f,-6px 0 0 #14121f,6px 0 0 #14121f,inset 0 -12px 0 rgba(0,0,0,.12)}
.arcade .svc-price b{font-family:var(--display),monospace;font-weight:400;font-size:1.25rem;color:var(--primary)}
.arcade .sec-testimonials{background:#14121f;color:#fff;--textSecondary:#cfc8ee}
.arcade .quote blockquote{font-size:clamp(1.35rem,2vw,1.75rem);line-height:1.45}
.arcade .quote-pic{border-radius:0;image-rendering:pixelated;width:64px;height:64px}
.arcade .stars{color:var(--accent)}
.arcade .trio>.mini{background:var(--cardBackground);margin:6px;padding:1.7rem 1.6rem 2rem;box-shadow:0 -6px 0 #14121f,0 6px 0 #14121f,-6px 0 0 #14121f,6px 0 0 #14121f}
.arcade .mini>h2{font-size:1.25rem;line-height:1.5;text-shadow:none}
.arcade .mini>svg{margin-bottom:1rem}
.arcade .sec-contact{background:#1d1838;color:#fff;--textSecondary:#cfc8ee;--cardBorder:#6f64a8;text-align:left}
.arcade .sec-contact h2{color:var(--accent)}
.arcade .reach-mail{font-size:clamp(1.2rem,2vw,1.7rem);color:var(--accent)}
.arcade .form{--cardBackground:#fff;--formText:#14121f;--formMuted:#4b4666;--onPrimary:#fff}
.arcade .sec-contact>svg{display:block;margin-bottom:1.4rem}
@media(max-width:800px){
.arcade h1{font-size:min(12vw,calc(88vw/var(--w)))}
.arcade .title{padding-top:5.6rem;gap:1.1rem}
.arcade .player{left:1rem;scale:.72;transform-origin:0 100%}
.arcade .bill{right:1rem;padding-bottom:40px}.arcade .bill::after{height:40px}
.arcade .blocks{display:none}
.arcade .lv,.arcade .dialog{grid-template-columns:minmax(0,1fr)}
.arcade .lv:nth-child(even) .screen{order:0}
.arcade .dialog>img{width:9rem}
.arcade .stairs article::after{height:48px;margin-right:0}
.arcade .stairs article{padding:0 0 1.4rem}
.arcade .sec-hero{min-height:100svh}
}
@media(max-height:480px){.arcade .sec-hero{min-height:42rem}.arcade .blocks{display:none}}
/* testimonials */
.arcade .sec-testimonials .items{gap:3rem 2.6rem;padding:.5rem}
.arcade .sec-testimonials .quote{background:#fff;color:#14121f;--textSecondary:#3d3856;padding:1.6rem;position:relative;box-shadow:0 -6px 0 var(--accent),0 6px 0 var(--accent),-6px 0 0 var(--accent),6px 0 0 var(--accent)}
.arcade .sec-testimonials .quote::after{content:"";position:absolute;right:1.2rem;bottom:1.1rem;border:10px solid transparent;border-top:12px solid var(--primary);border-bottom:0}
.arcade .sec-testimonials .stars{color:var(--primary)}
.arcade :is(.copy p,.pb-text,.xb p,.xb li,.svc-text,.edu-text,.pub-text,.cred-text,.pb-case p,.sec-testimonials blockquote){font-family:ui-monospace,"SF Mono",Menlo,Consolas,"DejaVu Sans Mono",monospace;font-size:1.02rem;line-height:1.6;letter-spacing:-.01em}
.arcade .sec-testimonials blockquote{font-size:clamp(1.15rem,1.6vw,1.4rem)}
.arcade .cta,.arcade .form form button[type=submit]{background-color:color-mix(in srgb,var(--primary) 92%,#000)}`;

const hills = (seed, w, h) => {
  const rnd = seeded(seed);
  let y = h * 0.5;
  let path = `M0 ${h * 2}`;
  for (let x = 0; x < w; x++) { y = Math.max(h * 0.12, Math.min(h * 0.85, y + Math.round((rnd() - 0.5) * 3.4))); path += `V${Math.round(y)}H${x + 1}`; }
  return <path d={`${path}V${h * 2}Z`} />;
};
const Scene = ({ i }) => <svg className="scene" viewBox="0 0 48 30" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges"><rect width="48" height="30" fill={["#6ec6ff", "#ffb36b", "#2c2558"][i % 3]} /><rect x={30 - (i % 3) * 9} y="4" width="6" height="6" fill="#fff6c9" /><g fill="var(--secondary)">{hills(`l${i}`, 48, 26)}</g><g fill="color-mix(in srgb,var(--secondary),#000 35%)" transform="translate(0 9)">{hills(`m${i}`, 48, 26)}</g></svg>;

export function ArcadeTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const player = useRef(null);
  const jobs = [...d.experience].reverse();

  useEffect(() => {
    if (!merged.playable) return;
    let x = 0;
    const key = (e) => {
      if (e.target.closest?.("input,textarea,select") || window.scrollY > window.innerHeight * 0.6 || !player.current) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      x = Math.max(-120, Math.min(window.innerWidth * 0.7, x + (e.key === "ArrowRight" ? 28 : -28)));
      player.current.style.marginLeft = `${x}px`;
      player.current.style.scale = `${e.key === "ArrowRight" ? 1 : -1} 1`;
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [merged.playable]);

  const map = {
    ...listSections(d, { services: "Item shop", education: "Tutorial", credentials: "High scores", testimonials: "Player two says", publications: "Game manuals" }, { cta: "Buy" }),
    hero: (
      <Sec id="hero" d={d}>
        <div className="title">
          <h1 style={{ "--n": Math.max(8, d.name.length), "--w": Math.max(6, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1>
          <p className="role">{d.headline}</p>
          {d.tagline ? <p>{d.tagline}</p> : null}
          <Resume d={d} className="cta" /><Available d={d} />
        </div>
        <div className="cl" style={{ top: "13%" }}><Sprite rows={CLOUD} size={9} /></div><div className="cl" style={{ top: "38%", animationDelay: "-32s", animationDuration: "95s" }}><Sprite rows={CLOUD} size={6} /></div>
        <svg className="hills" viewBox="0 0 120 26" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true"><g fill="color-mix(in srgb,var(--secondary),var(--background) 55%)">{hills("far", 120, 24)}</g><g fill="color-mix(in srgb,var(--secondary),var(--background) 22%)" transform="translate(0 7)">{hills("near", 120, 24)}</g></svg>
        <div className="blocks" aria-hidden="true"><i /><i /><i /></div>
        <div className="player" ref={player}><Sprite rows={HERO} size={8} /></div>
        {d.avatar ? <div className="bill"><Pic src={d.avatar} alt={d.name} eager /></div> : null}
        <div className="ground" />
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Select a level">
        <div className="levels">{d.projects.map((p, i) => <article className="lv" key={i}><div className="screen"><Cover p={p} view={view} art={<Scene i={i} />} /><p className="hud px"><span>Level {i + 1}</span><span>{p.years}</span></p></div><div><h3>{p.title}</h3><ProjectBits p={p} view={view} skip="year" visit="Play" /></div></article>)}</div>
      </Sec>
    ) : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="Player one"><div className="dialog"><Pic src={d.photo} alt="" fallback={<Sprite rows={HERO} size={12} />} /><Story d={d} /></div></Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="Stats"><div className="stats">{d.skills.map((s, i) => <div className="stat" key={i}><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /><span className="hearts" aria-hidden="true">{Array.from({ length: 8 }, (_, n) => <Sprite key={n} rows={HEART} size={4} className={strength(s) * 8 > n + 0.4 ? "on" : ""} />)}</span></div>)}</div></Sec> : null,
    experience: jobs.length ? <Sec id="experience" d={d} title="Save points"><div className="stairs">{jobs.map((x, i) => <article key={i} style={{ "--i": Math.min(i, 4) }}><Sprite rows={i === jobs.length - 1 ? FLAG : COIN} size={6} /><time>{span(x)}</time><h3>{x.role}</h3><p>{x.company}</p><XpBits x={x} /></article>)}</div></Sec> : null,
    contact: <Contact send="Press start" d={d} title="Insert coin" look="flip" before={<Sprite rows={TROPHY} size={8} />} />,
  };

  return (
    <Shell name="arcade" css={CSS} fonts={["DotGothic16", merged.displayFont]} vars={displayVars(merged)} view={view} viewport={previewViewport}>
      <Nav d={d} max={4} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
