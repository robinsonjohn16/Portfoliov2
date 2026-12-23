// @ts-nocheck
"use client";

/** Summit: a contour map drawn from the customer's name. Projects are camps on one route. */
import {
  Available, Contact, Cover, Go, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const ring = (cx, cy, r, ph) => {
  const pts = Array.from({ length: 26 }, (_, i) => {
    const a = (i / 26) * Math.PI * 2;
    const k = 1 + 0.17 * Math.sin(2 * a + ph) + 0.1 * Math.sin(3 * a + ph * 2.3) + 0.05 * Math.sin(5 * a + ph * 1.7 + r / 90);
    return [r1(cx + Math.cos(a) * r * k * 1.22), r1(cy + Math.sin(a) * r * k)];
  });
  const mid = (p, q) => `${r1((p[0] + q[0]) / 2)} ${r1((p[1] + q[1]) / 2)}`;
  return `M${mid(pts[25], pts[0])}${pts.map((p, i) => `Q${p[0]} ${p[1]} ${mid(p, pts[(i + 1) % 26])}`).join("")}Z`;
};
/** Contours as true unions: for each height draw every outline, then fill every shape over it. */
function Contours({ seed, peaks, levels = 11, w = 1440, h = 900 }) {
  const rnd = seeded(seed);
  const tops = peaks || Array.from({ length: 5 }, () => [r1(rnd() * w), r1(rnd() * h), r1(260 + rnd() * 260), r1(rnd() * 6)]);
  return Array.from({ length: levels }, (_, l) => {
    const paths = tops.map(([x, y, r, ph]) => (r * (1 - l / levels) - l * 3 > 8 ? ring(x + l * 4, y - l * 3, r * (1 - l / levels), ph) : "")).join("");
    return (
      <g key={l}>
        <path d={paths} fill="none" stroke="var(--secondary-line)" strokeWidth={l % 4 === 0 ? 5 : 2.6} />
        <path d={paths} fill={`color-mix(in oklab,var(--accent) ${Math.round(l * (70 / levels))}%,var(--background))`} />
      </g>
    );
  });
}
const PEAKS = [[1050, 300, 470, 0.6], [560, 640, 380, 2.2], [150, 180, 330, 4], [1370, 800, 330, 1.2], [700, 60, 230, 5.2]];
const CAMPS = [[500, 490], [680, 400], [860, 320], [1050, 250], [1240, 340], [1310, 490]];
const ROUTE = "M250 560C340 560 430 530 500 490S610 425 680 400S790 350 860 320S960 250 1050 250S1200 270 1240 340S1310 420 1310 490";

const CSS = `
.summit{font-family:"Hanken Grotesk",sans-serif;font-size:1.125rem;--secondary-line:color-mix(in srgb,var(--accent),var(--text) 34%)}
.summit h1,.summit h2,.summit h3,.summit .brand{font-family:var(--display),"Bricolage Grotesque",sans-serif;font-weight:800;letter-spacing:-.035em}
.summit .nav{position:absolute;z-index:6;left:clamp(1rem,2.5vw,2.2rem);top:clamp(1rem,2.5vw,2.2rem);bottom:auto;width:13rem;flex-direction:column;align-items:flex-start;gap:0;background:var(--cardBackground);padding:1rem 1.2rem 1.2rem;border-radius:4px;box-shadow:0 0 0 2px var(--text)}
.summit .nav-links{flex-direction:column;gap:0;margin:.5rem 0 .8rem;width:100%}
.summit .nav-links a{padding:.38rem 0;border-top:1px solid var(--cardBorder);font-weight:600}
.summit .nav-btn{padding:0;min-height:36px;font-weight:600}
.summit .nav-cta{order:3;width:100%;text-align:center}
.summit .cta{background:var(--primary);color:var(--onp,#fff);padding:.7rem 1.2rem;border-radius:4px;font-weight:700;display:inline-block}
.summit .sec-hero{min-height:max(100svh,46rem);overflow:hidden;display:grid;align-content:end}
.summit .chart{position:absolute;inset:0;width:100%;height:100%}
.summit .route{fill:none;stroke:var(--primary);stroke-width:7;stroke-linecap:round;stroke-dasharray:1 15}
.summit .draw{stroke-dasharray:1700;stroke-dashoffset:1700;animation:summit-draw 3s .2s ease-out forwards}
@keyframes summit-draw{to{stroke-dashoffset:0}}
.summit .camp path{fill:var(--primary);stroke:var(--cardBackground);stroke-width:3}
.summit .camp text{font:700 20px "Hanken Grotesk",sans-serif;fill:var(--text);paint-order:stroke;stroke:var(--cardBackground);stroke-width:7px;stroke-linejoin:round}
.summit .camp:hover path{fill:var(--secondary)}
.summit .plate{position:relative;padding:0 clamp(1rem,2.5vw,2.2rem) clamp(1rem,2.5vw,2.2rem)}
.summit h1{font-size:min(15.5vw,calc(96vw/(var(--n)*.53)));line-height:.78;letter-spacing:-.045em;color:var(--text);margin-left:-.05em;white-space:nowrap}
.summit .under{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) auto;gap:1rem 2.5rem;align-items:center;margin-top:1.8rem;background:var(--cardBackground);box-shadow:0 0 0 2px var(--text);border-radius:4px;padding:1.2rem 1.5rem}
.summit .me{display:flex;align-items:center;gap:1.1rem}
.summit .me img{width:72px;height:72px;border-radius:50%;object-fit:cover;flex:none}
.summit .under .role{font-size:clamp(1.2rem,1.9vw,1.7rem);line-height:1.18;font-weight:700}
.summit .sec{padding:clamp(4rem,8vw,7rem) clamp(1rem,5vw,5rem)}
.summit .sec-hero.sec{padding:0}
.summit h2{font-size:clamp(2.7rem,7vw,6.4rem);line-height:.9;margin-bottom:clamp(1.8rem,4vw,3.4rem)}
.summit h3{font-size:1.5rem;line-height:1.08}
.summit .sec-projects{background:var(--cardBackground)}
.summit .trail{position:relative;display:grid;gap:clamp(3.5rem,7vw,6rem)}
.summit .camp-row{display:grid;grid-template-columns:minmax(0,1fr) 5rem minmax(0,1fr);align-items:center;position:relative}
.summit .camp-row>svg{grid-column:2;grid-row:1;width:100%;height:calc(100% + clamp(3.5rem,7vw,6rem));align-self:start;overflow:visible}
.summit .camp-row .cover{grid-column:1;grid-row:1;aspect-ratio:4/3;border-radius:4px}
.summit .camp-row .txt{grid-column:3;grid-row:1}
.summit .camp-row:nth-child(even) .cover{grid-column:3}
.summit .camp-row:nth-child(even) .txt{grid-column:1}
.summit .camp-row h3{font-size:clamp(2rem,3.6vw,3.3rem);line-height:.95;margin-bottom:1rem}
.summit .cover svg{width:100%;height:100%;display:block}
.summit .sec-about{overflow:hidden}
.summit .sec-about>svg{position:absolute;inset:0;width:100%;height:100%;opacity:.8}
.summit .sec-about .g{position:relative;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:2rem;align-items:end}
.summit .sec-about .story{background:var(--cardBackground);padding:clamp(1.5rem,3.5vw,3.2rem);border-radius:4px;box-shadow:0 0 0 2px var(--text)}
.summit .sec-about h2{position:relative}
.summit .sec-about .g>img{width:100%;aspect-ratio:3/4;object-fit:cover;border:12px solid var(--cardBackground);rotate:2deg;box-shadow:0 12px 30px rgba(0,0,0,.28)}
.summit .say{font-size:clamp(1.5rem,2.6vw,2.4rem);line-height:1.15;font-weight:700;letter-spacing:-.025em}
.summit .yrs b{font-size:3rem;line-height:1;color:var(--primary);font-weight:800}
.summit .range{display:flex;align-items:flex-end;margin:0 0 0;padding-right:4%}
.summit .mt{flex:1 1 0;min-width:0;margin-right:-4%;text-align:center}
.summit .mt svg{width:100%;height:auto;display:block;overflow:visible}
.summit .mts{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:1rem 1.2rem;margin-top:1.4rem}
.summit .mts b{display:block;line-height:1.2}
.summit .sec-skills{background:var(--secondary);color:var(--cardBackground);--textSecondary:var(--cardBackground);--accent2:var(--cardBackground)}
.summit .sec-experience{padding-bottom:0}
.summit .climb{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:2rem;align-items:end}
.summit .climb article{padding-bottom:calc(var(--i)*3.2rem + 2.2rem);position:relative}
.summit .climb time{font-weight:800;color:var(--primary);font-size:1.15rem}
.summit .profile{display:block;width:calc(100% + 2*clamp(1rem,5vw,5rem));margin:0 calc(-1*clamp(1rem,5vw,5rem));height:clamp(7rem,14vw,13rem)}
.summit .sec-services{background:var(--text);color:var(--background);--textSecondary:var(--background);--cardBorder:color-mix(in srgb,var(--background) 35%,transparent)}
.summit .sec-services .items{gap:0;grid-template-columns:minmax(0,1fr)}
.summit .sec-services .svc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr) minmax(8rem,.7fr) auto;gap:.6rem 2rem;align-items:baseline;border-top:2px solid var(--cardBorder);padding:1.4rem 0}
.summit .sec-services .svc-icon{display:none}
.summit .sec-services .svc h3{font-size:1.9rem}
.summit .sec-services .svc-cta{grid-column:4}
.summit .sec-services .svc-price{grid-column:3}
.summit .sec-testimonials .items{gap:clamp(2rem,5vw,5rem)}
.summit .quote blockquote{font-size:clamp(1.4rem,2.2vw,2rem);line-height:1.22;font-weight:600;letter-spacing:-.02em}
.summit .trio{background:var(--cardBackground)}
.summit .trio>.mini{border:2px solid var(--text);border-radius:4px;padding:1.5rem 1.6rem 1.8rem}
.summit .mini .items>*{padding-left:2.6rem;position:relative}
.summit .mini .items>*::before{content:"";position:absolute;left:0;top:.2rem;border:12px solid transparent;border-top:0;border-bottom:21px solid var(--primary)}
.summit .sec-credentials .items>*::before{border:0;width:22px;height:22px;border-radius:50%;background:var(--secondary)}
.summit .sec-publications .items>*::before{border:0;width:22px;height:22px;background:var(--accent)}
.summit .under:not(:has(p:not(:empty),img,a)){display:none}
.summit .sec-contact{overflow:hidden;padding-bottom:.5rem}
.summit .sec-contact>svg{position:absolute;inset:0;width:100%;height:100%}
.summit .sec-contact>:not(svg){position:relative}
.summit .contact-grid{background:var(--cardBackground);box-shadow:0 0 0 2px var(--text);border-radius:4px;padding:clamp(1.4rem,3.4vw,3rem)}
.summit .reach-mail{font-size:clamp(1.3rem,2.3vw,2rem);font-weight:700}
.summit .form{--formRadius:4px;--onPrimary:#fff}
@media(max-width:900px){
.summit .nav{position:relative;left:auto;top:auto;width:auto;flex-direction:row;align-items:center;margin:1rem 1rem 0;padding:.3rem 1rem}
.summit .sec-hero{min-height:86svh;margin-top:-4.5rem}
.summit h1{font-size:min(30vw,max(calc(100vw/(var(--n)*.58)),min(3.4rem,calc(88vw/(var(--w)*.58)))));white-space:normal;line-height:.82}
.summit .under{grid-template-columns:1fr}
.summit .chart{left:-60%;width:170%;height:72%}
.summit .camp text{display:none}
.summit .camp-row{grid-template-columns:2.4rem minmax(0,1fr)}
.summit .camp-row>svg{grid-column:1;grid-row:1/3}
.summit .camp-row .cover,.summit .camp-row:nth-child(even) .cover{grid-column:2;grid-row:1}
.summit .camp-row .txt,.summit .camp-row:nth-child(even) .txt{grid-column:2;grid-row:2;padding-top:1.2rem}
.summit .sec-about .g,.summit .climb,.summit .sec-services .svc{grid-template-columns:minmax(0,1fr)}
.summit .climb article{padding-bottom:0}
.summit .sec-services .svc>*{grid-column:1!important}
}
@media(max-height:480px){.summit .sec-hero{margin-top:0;min-height:26rem}}
/* testimonials */
.summit .sec-testimonials .items{gap:2.5rem 3rem;align-items:end}
.summit .sec-testimonials .quote{position:relative;background:var(--cardBackground);border:2px solid var(--text);border-radius:4px;padding:2.4rem 1.7rem 1.6rem;margin-top:4.5rem}
.summit .sec-testimonials .quote:nth-child(3n+2){margin-bottom:3.5rem;margin-top:1rem}
.summit .sec-testimonials .quote::before{content:"";position:absolute;left:1.5rem;top:-46px;width:64px;height:48px;background:var(--primary);clip-path:polygon(50% 0,100% 100%,0 100%)}
.summit .sec-testimonials blockquote{font-size:clamp(1.35rem,2vw,1.8rem);line-height:1.2;font-weight:700}
.summit .climb time{color:color-mix(in srgb,var(--primary) 62%,#000)}
.summit .sec-hero .camp text{paint-order:stroke;stroke:var(--background);stroke-width:5px}
@media(max-height:480px){.summit .sec-hero{margin-top:1rem}.summit h1{font-size:min(15vw,34vh);white-space:nowrap}}
.summit .cta,.summit .form form button[type=submit]{background-color:color-mix(in srgb,var(--primary) 86%,#000)}
.summit .nav-btn{min-height:44px}
.summit .sec-skills{background-color:color-mix(in srgb,var(--secondary) 86%,#000)}`;

export function SummitTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const jobs = [...d.experience].reverse();
  const longest = Math.max(4, d.name.length);

  const map = {
    ...listSections(d, { services: "Hire a guide", education: "Base camp", credentials: "Summits", testimonials: "From the rope team", publications: "Field notes" }, { cta: "Plan this" }),
    hero: (
      <Sec id="hero" d={d}>
        <svg className="chart" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-label="Map of projects">
          <Contours seed={d.name} peaks={PEAKS} />
          <defs><mask id="summit-route" maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="1000"><path d={ROUTE} fill="none" stroke="#fff" strokeWidth="14" className={merged.drawRoute ? "draw" : ""} /></mask></defs>
          <path className="route" d={ROUTE} mask="url(#summit-route)" />
          {d.projects.slice(0, 6).map((p, i) => <Go key={i} href={`#camp-${i}`} className="camp" aria-label={p.title}><circle cx={CAMPS[i][0]} cy={CAMPS[i][1] - 12} r="52" fill="transparent" /><path d={`M${CAMPS[i][0]} ${CAMPS[i][1] - 30}l22 34h-44z`} /><text x={CAMPS[i][0] + (i > 3 ? -30 : 32)} y={CAMPS[i][1]} textAnchor={i > 3 ? "end" : "start"}>{p.title.length > 24 ? `${p.title.slice(0, 23)}…` : p.title}</text></Go>)}
        </svg>
        <div className="plate">
          <h1 style={{ "--n": longest, "--w": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1>
          <div className="under"><div className="me"><Pic src={d.avatar} alt={d.name} eager /><p className="role">{d.headline}</p></div><div>{d.tagline ? <p>{d.tagline}</p> : null}<Available d={d} /></div><Resume d={d} className="cta" /></div>
        </div>
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Camps on the route">
        <div className="trail">
          {d.projects.map((p, i) => (
            <article className="camp-row" id={`camp-${i}`} key={i}>
              <svg viewBox="0 0 80 400" preserveAspectRatio="none" aria-hidden="true"><path d={i % 2 ? "M40 0C78 120 4 260 40 400" : "M40 0C2 120 76 260 40 400"} fill="none" stroke="var(--primary)" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 14" vectorEffect="non-scaling-stroke" /></svg>
              <Cover p={p} view={view} art={<svg viewBox="0 0 1440 1080" preserveAspectRatio="xMidYMid slice"><rect width="1440" height="1080" fill="var(--background)" /><Contours seed={p.title} h={1080} /></svg>} />
              <div className="txt"><h3>{p.title}</h3><ProjectBits p={p} view={view} visit="Open the trip" /></div>
            </article>
          ))}
        </div>
      </Sec>
    ) : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="Your guide" before={<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Contours seed={`${d.name}b`} levels={8} /></svg>}><div className="g"><Story d={d} /><Pic src={d.photo} alt={d.name} /></div></Sec> : null,
    skills: d.skills.length ? (
      <Sec id="skills" d={d} title="Strong ground">
        <div className="range" aria-hidden="true">{d.skills.map((s, i) => { const h = 60 + strength(s) * strength(s) * 190; return <div className="mt" key={i}><svg viewBox={`0 ${-h} 200 ${h}`}><path d={`M0 0L${84 + (i % 3) * 14} ${-h}L200 0Z`} fill={i % 2 ? "var(--accent)" : "var(--background)"} /><path d={`M${84 + (i % 3) * 14} ${-h}L200 0H${120}L${100 + (i % 3) * 8} ${-h * 0.55}Z`} fill="var(--text)" opacity=".28" /></svg></div>; })}</div>
        <div className="mts">{d.skills.map((s, i) => <div key={i}><b>{s.name}</b><small>{s.category}</small> <Level s={s} bar={false} /></div>)}</div>
      </Sec>
    ) : null,
    experience: jobs.length ? (
      <Sec id="experience" d={d} title="The climb so far">
        <div className="climb" style={{ "--c": Math.min(jobs.length, 4) }}>{jobs.map((x, i) => <article key={i} style={{ "--i": i % 4 }}><time>{span(x)}</time><h3>{x.role}</h3><p>{x.company}</p><XpBits x={x} /></article>)}</div>
        <svg className="profile" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200V170L180 150L330 165L520 112L640 128L820 76L960 92L1180 26L1290 48L1440 8V200Z" fill="var(--accent)" /><path d="M0 170L180 150L330 165L520 112L640 128L820 76L960 92L1180 26L1290 48L1440 8" fill="none" stroke="var(--primary)" strokeWidth="6" vectorEffect="non-scaling-stroke" /></svg>
      </Sec>
    ) : null,
    contact: <Contact send="Send from base camp" d={d} title="Meet at the trailhead" before={<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Contours seed={`${d.name}c`} levels={8} /></svg>} />,
  };

  return (
    <Shell name="summit" css={CSS} fonts={["Hanken Grotesk", merged.displayFont]} vars={displayVars(merged)} view={view} viewport={previewViewport}>
      <Nav d={d} max={5} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
