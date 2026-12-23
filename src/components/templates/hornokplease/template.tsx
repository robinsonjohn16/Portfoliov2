// @ts-nocheck
"use client";

/** Horn OK Please: a painted Indian truck. Loud lettering, lotus borders and tailgates for projects. */
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const Lotus = ({ x = 0, y = 0, s = 1, a = "var(--primary)", b = "var(--accent)" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke="var(--ink)" strokeWidth="2.5">
    {[-68, 68, -44, 44].map((r) => <path key={r} d="M0 0C-22-20-20-52 0-70C20-52 22-20 0 0Z" transform={`rotate(${r})`} fill={a} />)}
    {[-22, 22].map((r) => <path key={r} d="M0 0C-20-20-18-56 0-76C18-56 20-20 0 0Z" transform={`rotate(${r})`} fill="#fff" />)}
    <path d="M0 0C-18-20-16-58 0-80C16-58 18-20 0 0Z" fill={b} /><path d="M-50 4Q0 24 50 4Q0-10-50 4Z" fill="var(--secondary)" />
  </g>
);
const Peacock = ({ flip }) => (
  <svg viewBox="-195 -200 390 320" style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden="true">
    <g stroke="var(--ink)" strokeWidth="3">
      {[-70, -47, -24, 0, 24, 47, 70].map((r) => <g key={r} transform={`rotate(${r} 0 30)`}><path d="M-8 30L-17-120Q0-196 17-120L8 30Z" fill="var(--secondary)" /><circle cy="-134" r="19" fill="var(--accent)" /><circle cy="-131" r="11" fill="var(--blue)" /><circle cy="-129" r="4.5" fill="var(--ink)" /></g>)}
      <path d="M-34 100C-52 40-24 10-8-14C-18-50 8-66 22-50L42-40L24-34C26-8 48 20 36 100Z" fill="var(--blue)" /><circle cx="14" cy="-42" r="4" fill="#fff" />
      <path d="M8-60L2-80M14-62L14-84M20-59L27-78" fill="none" /><circle cx="2" cy="-82" r="4" fill="var(--accent)" /><circle cx="14" cy="-87" r="4" fill="var(--accent)" /><circle cx="28" cy="-81" r="4" fill="var(--accent)" />
      <path d="M-20 60Q0 40 22 60Q0 84-20 60Z" fill="var(--accent)" />
    </g>
  </svg>
);
const enc = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;

const CSS = `
.hornokplease{--cardBorder:color-mix(in srgb,var(--text) 28%,var(--background));--cardBackground:color-mix(in srgb,var(--text) 6%,var(--background));--textSecondary:color-mix(in srgb,var(--text) 82%,var(--background))}
.hornokplease{--ink:#17100c;--blue:#1456b8;font-family:"Mukta",sans-serif;font-size:1.1875rem;font-weight:500}
.hornokplease h1,.hornokplease h2,.hornokplease h3,.hornokplease .brand,.hornokplease .pt{font-family:var(--display),"Chango",sans-serif;font-weight:400}
.hornokplease .nav{background:var(--ink);color:#fff;padding:.4rem clamp(1rem,3vw,2.6rem);font-weight:600}
.hornokplease .brand{font-size:1.1rem}
.hornokplease .cta{background:var(--accent);color:var(--ink);padding:.6rem 1.3rem;font-weight:800;border:3px solid var(--ink);border-radius:99px;display:inline-block}
.hornokplease .trim{height:46px;background:var(--trim) 0 0/60px 46px;border-block:4px solid var(--ink)}
.hornokplease .check{height:30px;background:repeating-conic-gradient(var(--ink) 0 25%,#fff 0 50%) 0 0/30px 30px}
.hornokplease .sec{padding:clamp(3.5rem,7vw,6rem) clamp(1rem,4.5vw,4.5rem)}
.hornokplease .sec-hero{padding:0;min-height:calc(100svh - 54px);display:grid;grid-template-rows:auto 1fr auto auto}
.hornokplease .body{background:radial-gradient(circle at 50% 48%,color-mix(in srgb,var(--primary),#fff 14%),var(--primary) 62%);display:grid;grid-template-columns:minmax(0,23vw) minmax(0,1fr) minmax(0,23vw);align-items:end;gap:1rem;padding:1.6rem clamp(1rem,2.5vw,2.4rem);text-align:center}
.hornokplease h1{font-size:min(9.5vw,calc(48vw/(var(--n)*.7)),22vh);line-height:.92;color:var(--accent);-webkit-text-stroke:.045em var(--ink);paint-order:stroke fill;text-shadow:.03em .035em 0 #fff,.06em .07em 0 var(--blue),.09em .105em 0 var(--ink)}
.hornokplease h1 span{display:block}
.hornokplease .mid{display:grid;justify-items:center;gap:1.1rem}
.hornokplease .plate{background:#fff;color:var(--ink);border:4px solid var(--ink);box-shadow:inset 0 0 0 4px #fff,inset 0 0 0 7px var(--secondary);padding:.9rem 1.8rem;font-weight:700;font-size:clamp(1.15rem,1.9vw,1.6rem);line-height:1.2;border-radius:12px}
.hornokplease .face{width:clamp(7rem,12vw,11rem);aspect-ratio:1;border-radius:50%;overflow:hidden;border:6px solid var(--ink);box-shadow:0 0 0 9px var(--accent),0 0 0 13px var(--ink),0 0 0 21px #fff,0 0 0 24px var(--ink);margin:1.8rem}
.hornokplease .face img{width:100%;height:100%;object-fit:cover;filter:saturate(1.35) contrast(1.08)}
.hornokplease .bird{margin-bottom:-1.6rem}
.hornokplease .bird svg{width:100%;height:auto;display:block}
.hornokplease .bumper{background:var(--ink);color:#fff;display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:.8rem clamp(1rem,3vw,2.6rem)}
.hornokplease .bumper .pt{color:var(--accent);font-size:clamp(1.05rem,2vw,1.7rem);line-height:1.15;text-align:center}
.hornokplease .lamp{width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--primary) 45%);border:5px solid #c9c4bb;flex:none;animation:hornokplease-lamp 1.2s steps(1) infinite}
.hornokplease .lamp:last-child{animation-delay:.6s}
@keyframes hornokplease-lamp{50%{filter:brightness(1.7) saturate(.8)}}
.hornokplease h2{font-size:clamp(2.6rem,7vw,6.2rem);line-height:.95;color:var(--primary);-webkit-text-stroke:.05em var(--ink);paint-order:stroke fill;text-shadow:.05em .055em 0 var(--accent),.075em .085em 0 var(--ink);margin-bottom:clamp(2rem,4vw,3.2rem);text-align:center}
.hornokplease h3{font-size:1.5rem;line-height:1.1}
.hornokplease .convoy{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(2rem,4vw,3.6rem)}
.hornokplease .gate{--g:var(--primary);--t:#fff;background:var(--g);color:var(--t);--textSecondary:var(--t);border:5px solid var(--ink);border-radius:14px;overflow:hidden;box-shadow:0 0 0 7px var(--accent),0 0 0 11px var(--ink);display:flex;flex-direction:column}
.hornokplease .gate:nth-child(4n+2){--g:var(--secondary)}
.hornokplease .gate:nth-child(4n+3){--g:var(--blue)}
.hornokplease .gate:nth-child(4n){--g:var(--accent);--t:var(--ink)}
.hornokplease .gate:nth-child(odd):last-child{grid-column:1/-1}
.hornokplease .gate .top{padding:1.1rem 1rem;text-align:center}
.hornokplease .gate h3{font-size:clamp(1.6rem,2.7vw,2.5rem);color:#fff;-webkit-text-stroke:.09em var(--ink);paint-order:stroke fill}
.hornokplease .gate .cover{aspect-ratio:16/9;border-block:5px solid var(--ink);background:#fff}
.hornokplease .gate .cover img{filter:saturate(1.35) contrast(1.06)}
.hornokplease .gate .cover svg{width:100%;height:100%;display:block}
.hornokplease .gate .txt{padding:1.5rem 1.6rem 1.8rem;flex:1}
.hornokplease .gate .check{height:20px;background-size:20px 20px}
.hornokplease .pb-links a{background:#fff;color:var(--ink);padding:.35rem 1.1rem;border:3px solid var(--ink);border-radius:99px;text-decoration:none;font-weight:800}
.hornokplease .thumbs button{border:3px solid var(--ink);border-radius:8px}
.hornokplease .sec-about{background:var(--secondary);color:#fff;--textSecondary:#fff}
.hornokplease .sec-about h2,.hornokplease .sec-experience h2,.hornokplease .sec-contact h2{color:var(--accent);text-shadow:.05em .055em 0 var(--primary),.075em .085em 0 var(--ink)}
.hornokplease .sec-about .g{max-width:66rem;margin:auto}
.hornokplease .sec-about .g.two{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:3.4rem;align-items:center}
.hornokplease .g.two>img{width:100%;aspect-ratio:1;object-fit:cover;border:6px solid var(--ink);border-radius:14px;box-shadow:0 0 0 8px var(--accent),0 0 0 12px var(--ink)}
.hornokplease .say{font-size:clamp(1.6rem,2.9vw,2.6rem);line-height:1.18;font-weight:700}
.hornokplease .yrs b{font-family:var(--display),sans-serif;font-weight:400;font-size:2.8rem;color:var(--accent)}
.hornokplease .tins{display:grid;grid-template-columns:repeat(auto-fit,minmax(8.5rem,1fr));gap:2rem 1.2rem;text-align:center}
.hornokplease .tin svg{display:block;width:100%;max-width:9.5rem;margin:0 auto .5rem}
.hornokplease .tin b{display:block;line-height:1.2;font-weight:800}
.hornokplease .sec-experience{background:var(--blue);color:#fff;--textSecondary:#fff}
.hornokplease .stones{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:1.8rem;align-items:end}
.hornokplease .stone{background:#fff;color:var(--ink);--textSecondary:#4a3a30;border:5px solid var(--ink);border-bottom-width:12px;border-radius:9rem 9rem 0 0;padding:0 1.7rem 1.8rem;overflow:hidden;text-align:center}
.hornokplease .stone time{display:block;background:var(--accent);margin:0 -1.7rem 1.2rem;padding:2.7rem 1rem .8rem;border-bottom:5px solid var(--ink);font-weight:800;font-size:1.3rem}
.hornokplease .stone .xb ul{list-style:none;padding:0}
.hornokplease .sec-services .items{gap:2rem}
.hornokplease .svc,.hornokplease .quote,.hornokplease .trio>.mini{background:#fff;color:var(--ink);--textSecondary:#4a3a30;border:5px solid var(--ink);border-radius:14px;box-shadow:inset 0 0 0 5px #fff,inset 0 0 0 9px var(--primary);padding:2.2rem 1.9rem}
.hornokplease .svc:nth-child(3n+2),.hornokplease .trio>.mini:nth-child(2){box-shadow:inset 0 0 0 5px #fff,inset 0 0 0 9px var(--secondary)}
.hornokplease .svc:nth-child(3n),.hornokplease .trio>.mini:nth-child(3){box-shadow:inset 0 0 0 5px #fff,inset 0 0 0 9px var(--blue)}
.hornokplease .quote blockquote{font-size:1.45rem;line-height:1.3;font-weight:700}
.hornokplease .mini>h2{font-size:1.9rem;-webkit-text-stroke:.07em var(--ink)}
.hornokplease .sec-contact{background:var(--primary);color:#fff;--textSecondary:#fff;--cardBorder:#fff;padding-bottom:0}
.hornokplease .reach-mail{font-size:clamp(1.3rem,2.5vw,2.1rem);font-weight:800}
.hornokplease .socials a{border-radius:50%;border-width:2px}.hornokplease .socials .wide a{border-radius:99px}
.hornokplease .form{--cardBackground:#fff;--formText:var(--ink);--formMuted:#5c4b40;--formRadius:12px;--cardBorder:var(--ink)}
.hornokplease .form form button[type=submit]{background:var(--accent);color:var(--ink);border:3px solid var(--ink)}
@media(max-width:800px){
.hornokplease .body{grid-template-columns:1fr 1fr;gap:0 1rem;padding-block:1.4rem}
.hornokplease .mid{grid-column:1/3;grid-row:1}
.hornokplease .bird{width:min(34vw,9rem);margin:auto}
.hornokplease h1{font-size:min(21vw,calc(90vw/(var(--n)*.72)))}
.hornokplease .face{width:8.5rem;margin:1.5rem}
.hornokplease .lamp{width:30px;height:30px;border-width:3px}
.hornokplease .convoy,.hornokplease .sec-about .g.two{grid-template-columns:minmax(0,1fr)}
}
@media(max-width:520px){.hornokplease .bumper{grid-template-columns:auto minmax(0,1fr) auto;flex-wrap:wrap;row-gap:.2rem}.hornokplease .bumper .pt{flex:1 1 0;min-width:0}.hornokplease .bumper .avail{order:9;flex:1 0 100%;grid-column:1/-1;text-align:center}}`;

const Art = ({ i }) => <svg viewBox="-200 -112 400 225" preserveAspectRatio="xMidYMid slice"><rect x="-200" y="-112" width="400" height="225" fill={["var(--accent)", "#fff"][i % 2]} />{Array.from({ length: 24 }, (_, n) => <path key={n} d="M0 0L-26-300H26Z" transform={`translate(0 40) rotate(${n * 15})`} fill={n % 2 ? "transparent" : "color-mix(in srgb,var(--primary) 32%,#fff)"} />)}<Lotus y={52} s={1.55} a={["var(--primary)", "var(--blue)", "var(--secondary)"][i % 3]} /><Lotus x={-150} y={80} s={0.6} /><Lotus x={150} y={80} s={0.6} /></svg>;

export function HornokpleaseTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const trim = enc(`<svg xmlns='http://www.w3.org/2000/svg' width='60' height='46'><rect width='60' height='46' fill='${merged.accentColor}'/><path d='M0 46L15 0H45L60 46Z' fill='${merged.secondaryColor}'/><circle cx='30' cy='24' r='13' fill='#fff'/><circle cx='30' cy='24' r='7' fill='${merged.primaryColor}'/><circle cx='0' cy='23' r='7' fill='#fff'/><circle cx='60' cy='23' r='7' fill='#fff'/></svg>`);
  const longest = Math.max(4, ...words(d.name).map((w) => w.length));

  const map = {
    ...listSections(d, { services: "Goods carrier", education: "First gear", credentials: "National permit", testimonials: "Honk if you agree", publications: "Road stories" }, { cta: "Book this" }),
    hero: (
      <Sec id="hero" d={d}>
        <div className="trim" aria-hidden="true" />
        <div className="body">
          <div className="bird"><Peacock /></div>
          <div className="mid"><h1 style={{ "--n": longest }}>{words(d.name).map((w, i) => <span key={i}>{w} </span>)}</h1>{d.avatar ? <div className="face"><Pic src={d.avatar} alt={d.name} eager /></div> : null}<p className="plate">{d.headline}</p><Resume d={d} className="cta" /></div>
          <div className="bird"><Peacock flip /></div>
        </div>
        <div className="trim" aria-hidden="true" />
        <div className="bumper"><i className="lamp" style={merged.blinkers ? undefined : { animation: "none" }} /><div className="pt">{d.tagline ? <p>{d.tagline}</p> : null}</div><Available d={d} /><i className="lamp" style={merged.blinkers ? undefined : { animation: "none" }} /></div>
      </Sec>
    ),
    projects: d.projects.length ? <Sec id="projects" d={d} title="On the highway"><div className="convoy">{d.projects.map((p, i) => <article className="gate" key={i}><div className="top"><h3>{p.title}</h3></div><Cover p={p} view={view} art={<Art i={i} />} /><div className="txt"><ProjectBits p={p} view={view} visit="Take a look" /></div><div className="check" aria-hidden="true" /></article>)}</div></Sec> : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="At the wheel"><div className={d.about.aboutImage && d.about.aboutImage !== d.avatar ? "g two" : "g"}><Story d={d} />{d.about.aboutImage && d.about.aboutImage !== d.avatar ? <Pic src={d.about.aboutImage} alt="" /> : null}</div></Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="Full load"><div className="tins">{d.skills.map((s, i) => { const n = Math.max(3, Math.round(strength(s) * 12)); const c = ["var(--primary)", "var(--blue)", "var(--secondary)"][i % 3]; return <div className="tin" key={i}><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="96" fill="var(--accent)" stroke="var(--ink)" strokeWidth="5" />{Array.from({ length: 12 }, (_, k) => <path key={k} d="M0-28C-18-44-14-74 0-86C14-74 18-44 0-28Z" transform={`rotate(${k * 30})`} fill={k < n ? c : "#fff"} opacity={k < n ? 1 : 0.55} stroke="var(--ink)" strokeWidth="3" />)}<circle r="26" fill="#fff" stroke="var(--ink)" strokeWidth="4" /><circle r="12" fill={c} /></svg><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div>; })}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Milestones"><div className="stones">{d.experience.map((x, i) => <article className="stone" key={i}><time>{span(x)}</time><h3>{x.role}</h3><p>{x.company}</p><XpBits x={x} /></article>)}</div></Sec> : null,
    contact: <Contact send="Send it down the road" d={d} title="Horn please" look="center" />,
  };

  return (
    <Shell name="hornokplease" css={CSS} fonts={["Mukta", merged.displayFont]} vars={{ ...displayVars(merged), "--trim": trim }} view={view} viewport={previewViewport}>
      <Nav d={d} />
      <Sections d={d} map={map} />
      <div className="trim" aria-hidden="true" />
    </Shell>
  );
}
