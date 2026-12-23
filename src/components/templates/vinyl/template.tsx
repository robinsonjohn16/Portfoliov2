// @ts-nocheck
"use client";

/** Vinyl: a 1970s record shop. The stripes run into the record, projects are sleeves, jobs are a track list. */
import {
  Available, Cover, CredItem, EduItem, Foot, Form, Highlights, Languages, Level, Nav, Pic, ProjectBits, PubItem, Quote, Reach, Resume,
  Sec, Sections, Shell, Socials, SvcItem, XpBits, Years, colorVars, credits, span, strength, usePortfolio, useViewer, Contact, canContact, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const BANDS = ["var(--primary)", "var(--accent)", "var(--secondary)", "var(--cardBackground)"];

const CSS = `
.vinyl{font-family:"Outfit",sans-serif;font-size:1.0625rem}
.vinyl h1,.vinyl h2,.vinyl .disp,.vinyl .brand{font-family:var(--display),"Shrikhand",serif;font-weight:400}
.vinyl .nav{position:absolute;inset:0 0 auto;z-index:5;padding:1.1rem clamp(1rem,4vw,4rem);font-weight:500}
.vinyl .brand{font-size:1.3rem}
.vinyl .brand-mark{background:var(--cardBackground);padding:3px;border-radius:5px}
.vinyl .cta{background:var(--accent);color:var(--background);padding:.75rem 1.4rem;border-radius:99px;font-weight:700}
.vinyl .sec{padding:clamp(4rem,8vw,7rem) clamp(1rem,5vw,5rem)}
.vinyl .sec-hero{min-height:max(100svh,42rem);padding-top:7rem;padding-bottom:3rem;overflow:hidden;display:grid;align-items:end}
.vinyl .stage{position:absolute;inset:0;width:100%;height:100%}
.vinyl .disc{position:absolute;width:min(52vw,84vh);aspect-ratio:1;right:-4vw;top:55%;translate:0 -50%;border-radius:50%;background:radial-gradient(circle,transparent 0 44%,rgba(255,255,255,.10) 44.3% 44.6%,transparent 45% 54%,rgba(255,255,255,.09) 54.3% 54.6%,transparent 55% 62%,rgba(255,255,255,.10) 62.3% 62.7%,transparent 63%),repeating-radial-gradient(circle,#17110e 0 2px,#2e2620 2.6px 4px);box-shadow:0 30px 80px rgba(0,0,0,.45)}
.vinyl .disc::before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 20deg,transparent 0 6%,rgba(255,255,255,.17) 10%,transparent 15% 50%,transparent 56%,rgba(255,255,255,.13) 60%,transparent 66%);animation:vinyl-spin 9s linear infinite}
.vinyl .still::before{animation:none}
.vinyl .disc .lab{position:absolute;inset:31%;border-radius:50%;overflow:hidden;background:var(--primary);border:.7vw solid var(--accent)}
.vinyl .disc .lab img{width:100%;height:100%;object-fit:cover;filter:sepia(.45) saturate(1.5) contrast(1.05)}
@keyframes vinyl-spin{to{rotate:360deg}}
.vinyl .intro{position:relative;max-width:min(46rem,56vw);display:grid;gap:1.1rem;justify-items:start}
.vinyl h1{font-size:min(clamp(3.6rem,10.4vw,10.5rem),calc(104vw/var(--n)));line-height:.86;color:var(--cardBackground);margin-left:-.04em}
.vinyl .intro .role{font-size:clamp(1.3rem,2.2vw,1.9rem);font-weight:600;line-height:1.2}
.vinyl .intro .row{display:flex;flex-wrap:wrap;gap:1rem 1.6rem;align-items:center}
.vinyl h2{font-size:clamp(2.7rem,7vw,6.2rem);line-height:.95;margin-bottom:clamp(2rem,4vw,3.5rem);color:var(--accent)}
.vinyl h3{font-size:1.4rem;font-weight:700;line-height:1.15}
.vinyl .crate{display:grid;gap:clamp(3.5rem,8vw,7rem)}
.vinyl .rec{display:grid;grid-template-columns:minmax(0,34rem) minmax(0,1fr);gap:2rem clamp(6rem,14vw,13rem);align-items:center}
.vinyl .rec:nth-child(even){grid-template-columns:minmax(0,1fr) minmax(0,34rem);gap:2rem clamp(3rem,6vw,5rem)}
.vinyl .rec:nth-child(even) .sleeve{order:2}
.vinyl .sleeve{position:relative;aspect-ratio:1}
.vinyl .sleeve .lp{position:absolute;inset:3%;border-radius:50%;background:radial-gradient(circle,var(--background) 0 2.5%,var(--c) 2.8% 17%,transparent 17.5%),repeating-radial-gradient(circle,#17110e 0 2px,#262019 2.6px 4px);translate:27% 0;transition:translate .6s cubic-bezier(.2,.8,.2,1),rotate .9s cubic-bezier(.2,.8,.2,1)}
.vinyl .rec:nth-child(even) .lp{translate:-27% 0}
.vinyl .sleeve:is(:hover,:focus-within) .lp{translate:38% 0;rotate:140deg}
.vinyl .rec:nth-child(even) .sleeve:is(:hover,:focus-within) .lp{translate:-38% 0;rotate:-140deg}
.vinyl .sleeve .cover{position:absolute;inset:0;height:100%;box-shadow:0 14px 40px rgba(0,0,0,.4);background:var(--c)}
.vinyl .sleeve .spine{position:absolute;left:0;right:0;top:0;height:12.5%;pointer-events:none;background:linear-gradient(var(--primary) 0 25%,var(--accent) 25% 50%,var(--secondary) 50% 75%,var(--cardBackground) 75%)}
.vinyl .art{position:absolute;inset:0;width:100%;height:100%}
.vinyl .rec .disp{font-size:clamp(2rem,3.8vw,3.5rem);line-height:.98;margin-bottom:1rem;color:var(--cardBackground)}
.vinyl .pb{max-width:34rem}
.vinyl .sec-about{background:var(--cardBackground);color:var(--background);--textSecondary:var(--background)}
.vinyl .sec-about h2{color:var(--primary)}
.vinyl .sec-about .g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:3rem 5rem;align-items:center}
.vinyl .arch{position:relative;aspect-ratio:4/5;border-radius:999px 999px 0 0;padding:min(5.4vw,4.6rem) min(5.4vw,4.6rem) 0;background:var(--primary);background:radial-gradient(circle at 50% 100%,transparent 0),var(--primary);box-shadow:inset 0 0 0 min(1.8vw,1.5rem) var(--primary),inset 0 0 0 min(3.6vw,3.05rem) var(--accent),inset 0 0 0 min(5.4vw,4.6rem) var(--secondary)}
.vinyl .arch img{filter:sepia(.45) saturate(1.5) contrast(1.05);width:100%;height:100%;object-fit:cover;border-radius:999px 999px 0 0;position:relative}
.vinyl .say{font-size:clamp(1.7rem,3.1vw,2.8rem);line-height:1.1;margin-bottom:1.5rem}
.vinyl .copy{display:grid;gap:1rem;max-width:58ch;margin-bottom:1.6rem}
.vinyl .yrs b{font-family:var(--display),serif;font-weight:400;font-size:3.2rem;line-height:1.1;color:var(--primary)}
.vinyl .faders{display:grid;grid-template-columns:repeat(auto-fit,minmax(6.6rem,1fr));gap:2rem 1rem}
.vinyl .fader{display:grid;justify-items:center;text-align:center;gap:.7rem;align-content:start;line-height:1.2}
.vinyl .slot{position:relative;width:8px;height:13rem;border-radius:9px;background:rgba(0,0,0,.45)}
.vinyl .slot::before{content:"";position:absolute;inset:calc(100% - var(--v)) 0 0;border-radius:9px;background:linear-gradient(var(--accent),var(--primary))}
.vinyl .slot::after{content:"";position:absolute;left:-21px;width:50px;height:24px;bottom:calc(var(--v) - 12px);border-radius:5px;background:linear-gradient(var(--cardBackground) 44%,var(--background) 44% 56%,var(--cardBackground) 56%);box-shadow:0 5px 10px rgba(0,0,0,.4)}
.vinyl .sec-experience{background:var(--primary);color:var(--cardBackground);--textSecondary:var(--cardBackground)}
.vinyl .sec-experience h2{color:var(--cardBackground)}
.vinyl .track{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1.4fr) auto;gap:.6rem 2.5rem;padding:1.7rem 0;border-top:2px solid var(--cardBackground)}
.vinyl .track .disp{font-size:clamp(1.5rem,2.5vw,2.2rem);line-height:1.05}
.vinyl .track time{font-weight:600;font-variant-numeric:tabular-nums}
.vinyl .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:2.6rem 3.4rem}
.vinyl .trio{padding-bottom:clamp(4rem,8vw,7rem)}
.vinyl .trio>.mini{aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,transparent 0 0),var(--c);display:grid;align-content:center;justify-items:center;text-align:center;padding:15%;box-shadow:0 0 0 14px #211914,0 0 0 16px #3a2e26,0 0 0 34px #211914;margin:34px;--textSecondary:currentColor}
.vinyl .trio{gap:0;justify-items:center;grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr))}
.vinyl .trio>.mini{width:calc(100% - 68px);max-width:27rem}
.vinyl .trio>:nth-child(1){--c:var(--primary)}
.vinyl .trio>:nth-child(2){--c:var(--accent);color:var(--background)}
.vinyl .trio>:nth-child(3){--c:var(--cardBackground);color:var(--background)}
.vinyl .trio>:nth-child(1) h2{color:var(--cardBackground)}
.vinyl .trio>:nth-child(n+2) h2{color:inherit}
.vinyl .mini>h2{text-align:center;margin-bottom:.8rem}
.vinyl .mini .row{gap:.9rem}
.vinyl .sec-services{background:var(--secondary);color:var(--cardBackground);--textSecondary:var(--cardBackground)}
.vinyl .sec-services h2{color:var(--accent)}
.vinyl .quote blockquote{font-size:1.4rem;line-height:1.35;font-weight:500}
.vinyl .stars{color:var(--accent)}
.vinyl .sec-contact{overflow:hidden}
.vinyl .sec-contact .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,21rem),1fr));gap:3rem 5rem}
.vinyl .reach{margin-bottom:1.8rem;font-size:1.1rem}
.vinyl .reach-mail{font-size:clamp(1.3rem,2.4vw,2rem);font-weight:700}
.vinyl .socials a{border-radius:99px}
.vinyl .form{--formText:var(--background);--formMuted:var(--background);--formRadius:12px;--onPrimary:var(--cardBackground)}
@media(max-width:800px){
.vinyl .disc{width:112vw;top:0;right:-34vw;translate:0 -4%}
.vinyl .stage{height:46%}
.vinyl .stage path:nth-child(n){opacity:0}
.vinyl .sec-hero{padding-top:92vw}
.vinyl .intro{max-width:none}
.vinyl h1{font-size:min(clamp(3.4rem,18vw,6rem),calc(150vw/var(--n)))}
.vinyl .rec,.vinyl .rec:nth-child(even),.vinyl .sec-about .g,.vinyl .track{grid-template-columns:1fr}
.vinyl .rec:nth-child(even) .sleeve{order:0}
.vinyl .sleeve,.vinyl .rec:nth-child(even) .sleeve{width:78%}
.vinyl .rec:nth-child(even) .lp{translate:27% 0}
.vinyl .sec-projects{overflow:hidden}
.vinyl .slot{height:9rem}
}
/* testimonials */
.vinyl .sec-testimonials .items{grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr));gap:3rem clamp(3rem,9vw,9rem);padding-right:clamp(2.5rem,7vw,7rem)}
.vinyl .sec-testimonials .quote{position:relative;background:var(--cardBackground);color:var(--background);--textSecondary:var(--background);padding:clamp(1.6rem,3vw,2.6rem);min-height:19rem;align-content:space-between}
.vinyl .sec-testimonials .quote::before{content:"";position:absolute;z-index:-1;top:4%;right:-19%;height:92%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,var(--primary) 0 16%,transparent 16.5%),repeating-radial-gradient(circle,#0c0806 0 3px,#57483d 3px 4px);box-shadow:0 0 0 2px #6b5a4c}
.vinyl .sec-testimonials .stars{color:currentColor}
.vinyl .sec-testimonials .quote:nth-child(even){background:var(--accent)}
.vinyl .sec-testimonials{z-index:0}
.vinyl .sec-testimonials blockquote{font-family:var(--display),"Shrikhand",serif;font-size:clamp(1.5rem,2.3vw,2.1rem);line-height:1.15}
.vinyl .sec-experience{background:color-mix(in srgb,var(--primary) 80%,#000)}
@media(max-height:480px){.vinyl .sec-hero{padding-top:4.5rem;min-height:0;align-items:end}.vinyl h1{font-size:min(13vw,34vh,calc(80vw/var(--n)))}}
@media(max-height:480px){.vinyl .sec-hero{padding-top:5.5rem}.vinyl .stage path{opacity:.35}.vinyl h1{font-size:min(9vw,21vh)}}
.vinyl .form form button[type=submit]{background-color:color-mix(in srgb,var(--primary) 82%,#000)}
/* contact form */
.vinyl .sec-contact .form{color:var(--background);--formText:var(--background);--formMuted:var(--background);--cardBackground:#fff;--cardBorder:var(--background);padding:4.6rem clamp(1.4rem,3vw,2.6rem) 2rem;background:linear-gradient(var(--primary) 0 25%,var(--accent) 25% 50%,var(--secondary) 50% 75%,#fff0 75%) 0 0/100% 3.2rem no-repeat,#ffe9c9}`;

const Art = ({ i }) => (
  <svg className="art" viewBox="0 0 400 400" aria-hidden="true">
    <rect width="400" height="400" fill="var(--c)" />
    {[170, 135, 100, 65, 30].map((r, n) => <circle key={r} cx={[200, 0, 400, 200][i % 4]} cy={[400, 400, 400, 230][i % 4]} r={r * (i % 4 === 3 ? 0.9 : 1.75)} fill={BANDS[(n + i) % 4]} />)}
  </svg>
);

export function VinylTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const tone = (i) => BANDS[i % 3];

  const map = {
    hero: (
      <Sec id="hero" d={d}>
        <svg className="stage" viewBox="0 0 1440 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
          {BANDS.map((c, i) => <path key={c} d={`M-20 ${175 + i * 40}H1010A${275 + 150 - i * 40 - 0} ${425 - i * 40} 0 0 1 ${1010} ${1025 - i * 40}H-20`} fill="none" stroke={c} strokeWidth="41" />)}
        </svg>
        <div className={`disc ${merged.spin ? "" : "still"}`} aria-hidden="true"><div className="lab"><Pic src={d.avatar} eager /></div></div>
        <div className="intro">
          <h1 style={{ "--n": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1>
          <p className="role">{d.headline}</p>
          {d.tagline ? <p>{d.tagline}</p> : null}
          <div className="row"><Resume d={d} className="cta" /><Available d={d} /></div>
        </div>
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Pull one out">
        <div className="crate">
          {d.projects.map((p, i) => (
            <article className="rec" key={i} style={{ "--c": tone(i) }}>
              <div className="sleeve"><div className="lp" aria-hidden="true" /><Cover p={p} view={view} art={<Art i={i} />}>{p.cover ? <span className="spine" /> : null}</Cover></div>
              <div><h3 className="disp">{p.title}</h3><ProjectBits p={p} view={view} /></div>
            </article>
          ))}
        </div>
      </Sec>
    ) : null,
    about: d.about.summary || d.paragraphs.length || d.about.aboutImage ? (
      <Sec id="about" d={d} title="Liner notes">
        <div className="g">
          {d.photo ? <div className="arch"><Pic src={d.photo} alt={d.name} /></div> : null}
          <div>
            {d.about.summary ? <p className="say disp">{d.about.summary}</p> : null}
            <div className="copy">{d.paragraphs.map((x, i) => <p key={i}>{x}</p>)}</div>
            <Highlights d={d} /><Years d={d} /><Languages d={d} />
          </div>
        </div>
      </Sec>
    ) : null,
    skills: d.skills.length ? (
      <Sec id="skills" d={d} title="On the desk">
        <div className="faders">{d.skills.map((s, i) => <div className="fader" key={i}><div className="slot" style={{ "--v": `${Math.round(strength(s) * 88)}%` }} /><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div>)}</div>
      </Sec>
    ) : null,
    experience: d.experience.length ? (
      <Sec id="experience" d={d} title="Track list">
        {d.experience.map((x, i) => <article className="track" key={i}><div><h3 className="disp">{x.role}</h3><p>{x.company}</p></div><XpBits x={x} /><time>{span(x)}</time></article>)}
      </Sec>
    ) : null,
    services: d.services.length ? <Sec id="services" d={d} title="Book a session"><div className="row">{d.services.map((x, i) => <SvcItem key={i} x={x} />)}</div></Sec> : null,
    education: d.education.length ? <Sec id="education" className="mini" d={d} title="Early demos"><div className="row">{d.education.map((x, i) => <EduItem key={i} x={x} />)}</div></Sec> : null,
    credentials: credits(d).length ? <Sec id="credentials" className="mini" d={d} title="Gold discs"><div className="row">{credits(d).map((c, i) => <CredItem key={i} c={c} />)}</div></Sec> : null,
    testimonials: d.testimonials.length ? <Sec id="testimonials" d={d} title="Fan mail"><div className="row">{d.testimonials.map((x, i) => <Quote key={i} x={x} />)}</div></Sec> : null,
    publications: d.publications.length ? <Sec id="publications" className="mini" d={d} title="Press"><div className="row">{d.publications.map((x, i) => <PubItem key={i} x={x} />)}</div></Sec> : null,
    contact: !canContact(d) ? <Contact d={d} /> : (
      <Sec id="contact" d={d} title="Request line">
        <div className="g"><div><Reach d={d} /><Socials d={d} /></div><Form d={d} send="Send the request" /></div>
        <Foot d={d} />
      </Sec>
    ),
  };

  return (
    <Shell name="vinyl" css={CSS} fonts={["Outfit", merged.displayFont]} vars={{ ...colorVars(merged), "--display": `"${merged.displayFont}"` }} view={view} viewport={previewViewport}>
      <Nav d={d} max={5} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
