// @ts-nocheck
"use client";

/** Deskmate: a 1990s computer desktop. Sections are windows you can drag, the menu is the task bar. */
import { useEffect, useRef, useState } from "react";
import {
  Available, Contact, Cover, Cta, Go, Level, Pic, ProjectBits, Resume, Sec, Sections, Shell, SkillIcon, Story, XpBits, Brand,
  displayVars, hasAbout, listSections, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const UP = "box-shadow:inset -2px -2px 0 #000,inset 2px 2px 0 #fff,inset -4px -4px 0 var(--cardBorder)";
const IN = "box-shadow:inset 2px 2px 0 #000,inset -2px -2px 0 #fff";
const CSS = `
.deskmate{--textSecondary:color-mix(in srgb,var(--text) 82%,var(--background))}
.deskmate{font-family:"IBM Plex Sans",sans-serif;font-size:1.0625rem;background-color:var(--background);background-image:radial-gradient(color-mix(in srgb,var(--background),#fff 22%) 18%,transparent 20%);background-size:6px 6px;padding-bottom:56px;--ink:#111}
.deskmate h1,.deskmate h2,.deskmate .bar,.deskmate .px{font-family:var(--display),"Pixelify Sans",monospace;font-weight:600}
.deskmate .sec{padding:clamp(1.4rem,3vw,2.6rem) clamp(.7rem,4vw,4rem)}
.deskmate .win{background:var(--cardBackground);color:var(--ink);padding:5px;${UP};position:relative}
.deskmate .bar{background:var(--primary);color:#fff;display:flex;align-items:center;gap:.6rem;padding:.25rem .35rem .25rem .7rem;font-size:1.25rem;line-height:1.5;user-select:none}
.deskmate .bar h2,.deskmate .bar span{font-size:1.25rem;flex:1;min-width:0}
.deskmate .drag .bar{cursor:grab;touch-action:pan-y}
.deskmate .bar i{width:22px;height:20px;background:var(--cardBackground);${UP};flex:none;position:relative}
.deskmate .bar i::after{content:"";position:absolute;background:#111}
.deskmate .lbl{width:max-content;max-width:100%;background:var(--cardBackground);color:var(--ink);${UP};padding:.6rem 1.3rem .7rem;font-size:clamp(1.5rem,2.4vw,2.2rem);line-height:1.1;margin-bottom:1.6rem}
.deskmate .bar i:nth-of-type(1)::after{left:6px;bottom:5px;width:8px;height:3px}
.deskmate .bar i:nth-of-type(2)::after{left:5px;top:4px;width:11px;height:10px;background:none;border:2px solid #111;border-top-width:3px}
.deskmate .menu{display:flex;gap:1.3rem;padding:.35rem .7rem;font-size:.98rem}
.deskmate .pane{background:#fff;${IN};padding:clamp(1rem,2.4vw,2rem)}
.deskmate .sec-hero{min-height:calc(100svh - 56px);display:grid;align-items:center;padding-top:2rem}
.deskmate .desk{position:relative;display:grid;grid-template-columns:7rem minmax(0,1fr);gap:1.5rem;align-items:start}
.deskmate .icons{display:grid;gap:1.5rem;padding-top:1rem}
.deskmate .icons a{display:grid;justify-items:center;gap:.35rem;text-align:center;color:var(--text);font-weight:500;line-height:1.15;font-size:.98rem;padding:.3rem}
.deskmate .icons a:hover span{background:var(--primary);color:#fff}
.deskmate .icons svg{image-rendering:pixelated}
.deskmate .wins{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));position:relative}
.deskmate .w-main{grid-area:1/1/2/10;z-index:2;margin-top:3.5rem}
.deskmate .w-pic{grid-area:1/8/2/13;z-index:3;align-self:start;margin-top:0;width:min(100%,24rem);justify-self:end}
.deskmate .w-pic .pane{padding:0;aspect-ratio:1}
.deskmate .w-pic img{width:100%;height:100%;object-fit:cover;image-rendering:pixelated}
.deskmate .w-note{grid-area:1/7/2/13;z-index:4;align-self:end;margin:0 2rem -3.5rem 0;width:min(100%,23rem);justify-self:end}
.deskmate .w-note .pane{background:#FFFBC2;font-size:1.12rem}
.deskmate .w-main .pane{min-height:min(60vh,31rem);display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(1.2rem,3vw,2.6rem);padding-right:30%}
.deskmate h1{font-size:clamp(3.4rem,9vw,9rem);line-height:.8;color:var(--primary);letter-spacing:-.03em;margin-bottom:1.4rem}
.deskmate .w-main .role{font-size:clamp(1.2rem,1.9vw,1.6rem);font-weight:600;line-height:1.25}
.deskmate .btn,.deskmate .cta,.deskmate .svc-cta,.deskmate .thumbs button{background:var(--cardBackground);color:var(--ink);${UP};padding:.6rem 1.2rem .65rem;font-weight:600;text-decoration:none;display:inline-block}
.deskmate :is(.btn,.cta,.svc-cta):active{${IN}}
.deskmate .thumbs button{padding:4px}
.deskmate .task{position:fixed;inset:auto 0 0;height:52px;z-index:60;background:var(--cardBackground);color:var(--ink);box-shadow:inset 0 2px 0 #fff;display:flex;align-items:center;gap:.4rem;padding:6px}
.deskmate .task .brand{line-height:1.1;${UP};padding:0 .9rem;min-height:40px;font-weight:700}
.deskmate .task .brand-mark{height:20px}
.deskmate .task .tabs{display:flex;gap:.4rem;flex:1;min-width:0;overflow:hidden}
.deskmate .task .tabs a{${UP};padding:0 1rem;line-height:40px;white-space:nowrap}
.deskmate .task .clock{white-space:nowrap;${IN};padding:0 1rem;line-height:40px;font-variant-numeric:tabular-nums}
.deskmate .start{position:absolute;left:6px;bottom:52px;width:min(20rem,92vw);padding:6px;display:flex;background:var(--cardBackground);${UP}}
.deskmate .start::before{content:"";width:2.2rem;background:linear-gradient(var(--secondary),var(--primary))}
.deskmate .start div{flex:1;display:grid;max-height:70vh;overflow:auto}
.deskmate .start a{padding:.6rem 1rem;font-weight:500}
.deskmate .start a:hover{background:var(--primary);color:#fff}
.deskmate .start .cta{box-shadow:none;border-top:2px solid var(--cardBorder);font-weight:700}
.deskmate .files{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:1.6rem}
.deskmate .file{grid-column:span 7;display:flex;flex-direction:column}
.deskmate .file:nth-child(4n+2),.deskmate .file:nth-child(4n+3){grid-column:span 5}
.deskmate .file:nth-child(odd):last-child{grid-column:1/-1}
.deskmate .file .cover{aspect-ratio:16/9;${IN};padding:2px;background:var(--accent)}
.deskmate .file .pane{margin-top:5px;flex:1}
.deskmate .file h3{font-size:1.7rem;line-height:1.05;margin-bottom:.8rem}
.deskmate .art{width:100%;height:100%;display:block;image-rendering:pixelated}
.deskmate .sec-about .win{max-width:74rem;margin-inline:auto}
.deskmate .sec-about .pane{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:2.4rem;align-items:start}
.deskmate .sec-about .pane>img{width:100%;aspect-ratio:4/5;object-fit:cover}
.deskmate .say{font-size:clamp(1.4rem,2.3vw,2rem);line-height:1.25;font-weight:600}
.deskmate .hl svg,.deskmate .yrs b{color:var(--primary)}
.deskmate .yrs b{font-size:2.4rem}
.deskmate .sec-skills .win{max-width:56rem;margin-left:auto}
.deskmate .prog{display:grid;grid-template-columns:minmax(8rem,14rem) 1fr 6.5rem;gap:.5rem 1rem;align-items:center;padding:.45rem 0}
.deskmate .prog b{display:flex;gap:.5rem;align-items:center}
.deskmate .prog i{display:block;height:24px;${IN};padding:4px}
.deskmate .prog i i{height:16px;padding:0;box-shadow:none;background:repeating-linear-gradient(90deg,var(--primary) 0 12px,transparent 12px 15px)}
.deskmate .prog-h{grid-column:1/-1;font-size:1.3rem;margin-top:.8rem}
.deskmate .sec-experience .win{max-width:66rem}
.deskmate .tree{display:grid;gap:0}
.deskmate .tree article{border-left:2px dotted #777;padding:0 0 1.8rem 2rem;position:relative;margin-left:.8rem}
.deskmate .tree article::before{content:"";position:absolute;left:-13px;top:2px;width:24px;height:20px;background:var(--accent);border:2px solid #111;box-shadow:inset 0 5px 0 rgba(255,255,255,.5)}
.deskmate .tree h3{font-size:1.35rem}
.deskmate .items{gap:1.2rem}
.deskmate .mini{display:block}
.deskmate .sec:is(.sec-services,.sec-testimonials,.sec-education,.sec-credentials,.sec-publications)>h2{font-size:1.5rem;background:var(--primary);color:#fff;padding:.3rem .8rem;margin:0;border:5px solid var(--cardBackground);border-bottom:0;box-shadow:-2px 0 0 #000,2px -1px 0 #000,0 -2px 0 #000}
.deskmate .sec:is(.sec-services,.sec-testimonials,.sec-education,.sec-credentials,.sec-publications)>.items{background:#fff;color:var(--ink);border:5px solid var(--cardBackground);box-shadow:-2px 0 0 #000,2px 0 0 #000,0 2px 0 #000;padding:clamp(1rem,2.4vw,2rem);gap:1.6rem 2.6rem}
.deskmate .sec-education,.deskmate .sec-credentials,.deskmate .sec-publications{padding-block:1rem;max-width:62rem}
.deskmate .sec-credentials{margin-left:auto}
.deskmate :is(h3){font-weight:700;font-size:1.25rem;line-height:1.2}
.deskmate .quote blockquote{font-size:1.25rem;line-height:1.4}
.deskmate .quote-pic{border-radius:0}
.deskmate .stars,.deskmate .svc-icon{color:var(--primary)}
.deskmate .sec-contact>h2{font-size:clamp(2.6rem,7vw,6rem);line-height:.9;color:var(--text);margin-bottom:1.5rem}
.deskmate .contact-grid{background:var(--cardBackground);color:var(--ink);${UP};padding:clamp(1.3rem,3vw,2.6rem)}
.deskmate .reach-mail{font-weight:700;font-size:1.4rem}
.deskmate .socials a{border:0;${UP}}
.deskmate .form{--cardBackground:#fff;--formText:var(--ink);--formMuted:#555;--cardBorder:#111;--onPrimary:#fff}
.deskmate :is(.win,.items,.contact-grid){--textSecondary:#4a4a4a}
.deskmate .foot{color:var(--text)}
@media(max-width:800px){
.deskmate .desk{grid-template-columns:1fr}
.deskmate .icons{display:none}
.deskmate .wins{display:block}
.deskmate .w-main{margin:0}
.deskmate .w-main .pane{padding:1.2rem;min-height:0}
.deskmate .w-pic{margin:-.6rem 0 0 auto;width:62%}
.deskmate .w-note{margin:-2.5rem 0 0;width:74%}
.deskmate .files,.deskmate .sec-about .pane{display:grid;grid-template-columns:minmax(0,1fr)}
.deskmate .file:nth-child(n){grid-column:auto}
.deskmate .prog{grid-template-columns:1fr 6rem}
.deskmate .prog b{grid-column:1/-1}
.deskmate .task .tabs{visibility:hidden}
.deskmate .task .nav-cta{display:none}
.deskmate .task .brand{min-width:0;padding:0 .5rem;font-size:.95rem}
.deskmate .task .brand span{min-width:0;overflow-wrap:anywhere}
.deskmate .task .clock{padding:0 .6rem}
}`;

function Win({ title, as: T = "h2", className = "", drag, menu, children }) {
  const box = useRef(null);
  const down = (e) => {
    if (!drag || e.button || window.innerWidth < 800) return;
    const el = box.current;
    const [ox, oy] = (el.style.translate || "0px 0px").split(" ").map((v) => parseFloat(v) || 0);
    const { clientX: x, clientY: y } = e;
    el.style.zIndex = 9;
    const move = (m) => { el.style.translate = `${ox + m.clientX - x}px ${oy + m.clientY - y}px`; };
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); el.style.zIndex = 5; };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
  };
  return (
    <div className={`win ${drag ? "drag" : ""} ${className}`} ref={box}>
      <div className="bar" onPointerDown={down}><T>{title}</T><i aria-hidden="true" /><i aria-hidden="true" /></div>
      {menu ? <div className="menu" aria-hidden="true">{menu.map((m) => <span key={m}>{m}</span>)}</div> : null}
      <div className="pane">{children}</div>
    </div>
  );
}
const Folder = ({ c = "var(--accent)" }) => <svg width="48" height="40" viewBox="0 0 24 20" aria-hidden="true"><path d="M1 3h8l2 2h12v14H1z" fill={c} stroke="#111" strokeWidth="1.500" /><path d="M2 8h20" stroke="#fff" strokeWidth="1" opacity=".7" /></svg>;
const Art = ({ i }) => <svg className="art" viewBox="0 0 32 18" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges"><rect width="32" height="18" fill={["var(--accent)", "var(--secondary)", "var(--primary)"][i % 3]} />{Array.from({ length: 32 * 18 }, (_, n) => ((n % 32) * (i + 3) + Math.floor(n / 32) * (i + 5)) % 11 < 3 ? <rect key={n} x={n % 32} y={Math.floor(n / 32)} width="1" height="1" fill={["#fff", "#111"][(n + i) % 2]} /> : null)}</svg>;

function Task({ d }) {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState("");
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 20000);
    const key = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => { clearInterval(id); window.removeEventListener("keydown", key); };
  }, []);
  const links = d.nav.navLinks;
  return (
    <header className="task">
      {open ? <div className="start"><div onClick={() => setOpen(false)}>{links.map((l) => <Go key={l.id} href={l.href} tab={l.openInNewTab}>{l.label}</Go>)}{d.nav.showCta ? <Go href={d.nav.ctaHref} tab={d.nav.ctaOpenInNewTab} className="cta" event="contact_click" label="Menu">{d.nav.ctaLabel}</Go> : null}</div></div> : null}
      <button type="button" className="btn px" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
      <Brand d={d} />
      <nav className="tabs" aria-label="Main">{links.slice(0, 7).map((l) => <Go key={l.id} href={l.href} tab={l.openInNewTab}>{l.label}</Go>)}</nav>
      <Cta d={d} className="btn px nav-cta" />
      <span className="clock">{now || "--:--"}</span>
    </header>
  );
}

export function DeskmateTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const drag = merged.dragWindows;

  const map = {
    ...listSections(d, { services: "price_list", education: "school", credentials: "certificates", testimonials: "inbox", publications: "articles" }),
    hero: (
      <Sec id="hero" d={d}>
        <div className="desk">
          <nav className="icons" aria-label="Shortcuts">{d.nav.navLinks.slice(0, 3).map((l, i) => <Go key={l.id} href={l.href} tab={l.openInNewTab}><Folder c={["var(--accent)", "var(--cardBackground)", "var(--secondary)"][i]} /><span>{l.label}</span></Go>)}</nav>
          <div className="wins">
            <Win title="hello" as="span" className="w-main" drag={drag} menu={["File", "Edit", "View", "Help"]}>
              <h1 style={{ "--n": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1>
              <p className="role">{d.headline}</p>
              {d.profile.resumeUrl ? <p style={{ marginTop: "1.2rem" }}><Resume d={d} className="btn" /></p> : null}
            </Win>
            {d.avatar ? <Win title="me.bmp" as="span" className="w-pic" drag={drag}><Pic src={d.avatar} alt={d.name} eager /></Win> : null}
            {d.tagline || d.profile.availability ? <Win title="note" as="span" className="w-note" drag={drag}><p>{d.tagline}</p><Available d={d} /></Win> : null}
          </div>
        </div>
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d}>
        <h2 className="lbl px">{d.t("projects", "Projects")}</h2>
        <div className="files">
          {d.projects.map((p, i) => (
            <article className="win file" key={i}>
              <div className="bar"><span>{p.title}</span><i aria-hidden="true" /><i aria-hidden="true" /></div>
              <div style={{ paddingTop: 5 }}><Cover p={p} view={view} art={<Art i={i} />} /></div>
              <div className="pane"><h3>{p.title}</h3><ProjectBits p={p} view={view} /></div>
            </article>
          ))}
        </div>
      </Sec>
    ) : null,
    about: hasAbout(d) ? <Sec id="about" d={d}><Win title={d.t("about", "about_me")} menu={["File", "Edit", "Format"]}><Pic src={d.photo} alt={d.name} /><Story d={d} /></Win></Sec> : null,
    skills: d.skills.length ? (
      <Sec id="skills" d={d}>
        <Win title={d.t("skills", "installing skills")}>
          {d.groups.map((g) => <div key={g.name}><h3 className="prog-h px">{g.name}</h3>{g.items.map((s, i) => <div className="prog" key={i}><b><SkillIcon s={s} />{s.name}</b><i aria-hidden="true"><i style={{ width: `${strength(s) * 100}%` }} /></i><Level s={s} bar={false} /></div>)}</div>)}
        </Win>
      </Sec>
    ) : null,
    experience: d.experience.length ? <Sec id="experience" d={d}><Win title={d.t("experience", "work_history")} menu={["File", "Tree", "Window"]}><div className="tree">{d.experience.map((x, i) => <article key={i}><h3>{x.role}</h3><p>{[x.company, span(x)].filter(Boolean).join(", ")}</p><XpBits x={x} /></article>)}</div></Win></Sec> : null,
    contact: <Contact send="Send" d={d} title="New message" />,
  };

  return (
    <Shell name="deskmate" css={CSS} fonts={["IBM Plex Sans", merged.displayFont]} vars={displayVars(merged)} view={view} viewport={previewViewport}>
      <Sections d={d} map={map} />
      <Task d={d} />
    </Shell>
  );
}
