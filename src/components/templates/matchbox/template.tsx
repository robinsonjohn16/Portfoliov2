// @ts-nocheck
"use client";

/** Matchbox: every block is a printed matchbox label. Trays slide open, skills are matches in a row. */
import {
  Available, Cover, CredItem, EduItem, Foot, Form, Highlights, Languages, Level, Nav, Pic, ProjectBits, PubItem, Quote, Reach, Resume,
  Sec, Sections, Shell, Socials, SvcItem, XpBits, Years, colorVars, credits, r1, span, strength, usePortfolio, useViewer, Contact, canContact, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const ray = (i, n, r = 900) => {
  const a = (i / n) * Math.PI * 2;
  const b = ((i + 0.5) / n) * Math.PI * 2;
  return `M0 0L${r1(Math.cos(a) * r)} ${r1(Math.sin(a) * r)}L${r1(Math.cos(b) * r)} ${r1(Math.sin(b) * r)}Z`;
};
const RAYS = Array.from({ length: 28 }, (_, i) => ray(i, 28)).join("");
const PETALS = Array.from({ length: 24 }, (_, i) => i * 15);

const CSS = `
.matchbox{font-family:"Mukta",sans-serif;font-size:1.125rem;line-height:1.5}
.matchbox h1,.matchbox h2,.matchbox h3,.matchbox .brand,.matchbox .disp{font-family:var(--display),"Rozha One",serif;font-weight:400}
.matchbox .nav{padding:.4rem clamp(1rem,3vw,2.4rem);background:var(--text);color:var(--background);font-weight:600;position:relative;z-index:3}
.matchbox .brand{font-size:1.25rem}
.matchbox .brand-mark{background:var(--cardBackground);padding:3px;border-radius:3px}
.matchbox .cta{background:var(--primary);color:var(--cardBackground);padding:.55rem 1.2rem;font-weight:700}
.matchbox .nav .cta{background:var(--accent);color:var(--text)}
.matchbox .sec{padding:clamp(3.5rem,7vw,6rem) clamp(1rem,4vw,4rem)}
.matchbox .sec-hero{padding:clamp(.8rem,2vw,1.6rem);min-height:calc(100svh - 52px);display:grid;grid-template-columns:1fr clamp(1.6rem,5vw,5rem)}
.matchbox .label{position:relative;background:var(--accent);overflow:hidden;display:grid;isolation:isolate;border:clamp(6px,1vw,12px) solid var(--primary);outline:3px solid var(--text);outline-offset:-3px}
.matchbox .rays{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.matchbox .strike{background-color:#4b2418;background-image:radial-gradient(#2c120b 28%,transparent 30%),radial-gradient(#7c4331 22%,transparent 24%);background-size:9px 9px,9px 9px;background-position:0 0,4.5px 4.5px}
.matchbox .lab-in{display:grid;grid-template-columns:minmax(0,1fr) minmax(16rem,33vw) minmax(0,1fr);grid-template-rows:auto 1fr auto;gap:1rem 1.5rem;padding:clamp(1rem,2.4vw,2.2rem);align-items:center;text-align:center}
.matchbox h1{grid-column:1/-1;font-size:clamp(3rem,10.6vw,10.5rem);line-height:.86;color:var(--primary);text-shadow:-2px -2px 0 var(--cardBackground),2px -2px 0 var(--cardBackground),-2px 2px 0 var(--cardBackground),2px 2px 0 var(--cardBackground),7px 7px 0 var(--text)}
.matchbox .medal{position:relative;grid-column:2;aspect-ratio:1;max-height:50vh;justify-self:center;width:min(100%,50vh)}
.matchbox .medal svg{position:absolute;inset:0;width:100%;height:100%}
.matchbox .medal .face{position:absolute;inset:17%;border-radius:50%;overflow:hidden;background:var(--cardBackground);display:grid;place-items:center;font-size:7rem;color:var(--primary);border:5px solid var(--text)}
.matchbox .medal img{width:100%;height:100%;object-fit:cover;filter:contrast(1.12) saturate(1.2)}
.matchbox .side{background:var(--cardBackground);border:3px solid var(--text);box-shadow:inset 0 0 0 5px var(--cardBackground),inset 0 0 0 7px var(--primary);padding:1.5rem 1.3rem;font-weight:600;font-size:clamp(1.05rem,1.35vw,1.3rem);line-height:1.35;color:var(--text)}
.matchbox .side .disp{font-size:clamp(1.5rem,2.3vw,2.3rem);line-height:1.08;margin-bottom:.6rem}
.matchbox .side .cta{display:inline-block;margin-top:.8rem}
.matchbox .band{grid-column:1/-1;background:var(--secondary);color:var(--cardBackground);padding:.55rem 1.2rem;font-weight:600;display:flex;flex-wrap:wrap;justify-content:center;gap:.1rem 2.2rem;margin:0 calc(-1*clamp(1rem,2.4vw,2.2rem)) calc(-1*clamp(1rem,2.4vw,2.2rem))}
.matchbox h2{font-size:clamp(2.6rem,6.4vw,5.6rem);line-height:.95;color:var(--primary);margin-bottom:clamp(1.8rem,4vw,3rem)}
.matchbox h3{font-size:1.65rem;line-height:1.08}
.matchbox .boxes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(2.5rem,5vw,4.5rem) clamp(1.5rem,4vw,4rem)}
.matchbox .box{--c:var(--primary);--k:var(--accent)}
.matchbox .box:nth-child(4n+2){--c:var(--secondary);--k:var(--accent)}
.matchbox .box:nth-child(4n+3){--c:var(--text);--k:var(--primary)}
.matchbox .box:nth-child(4n){--c:var(--accent);--k:var(--secondary)}
.matchbox .tray{position:relative;aspect-ratio:3/2;margin-right:9%;margin-bottom:1.4rem}
.matchbox .tray .inside{position:absolute;inset:4% -4% 4% 10%;background:var(--cardBackground);border:3px solid var(--text);transition:transform .45s cubic-bezier(.2,.8,.2,1);display:grid;align-content:space-evenly;padding:4% 2% 4% 70%}
.matchbox .tray .inside i{height:7px;background:#e7c188;position:relative}
.matchbox .tray .inside i::after{content:"";position:absolute;right:0;top:-3px;width:18px;height:13px;border-radius:50%;background:var(--primary)}
.matchbox .tray .cover{position:absolute;inset:0;background:var(--c);padding:5.2%;border:3px solid var(--text);transition:transform .45s cubic-bezier(.2,.8,.2,1)}
.matchbox .tray .cover img{border:4px solid var(--k);filter:contrast(1.08) saturate(1.15)}
.matchbox .tray:is(:hover,:focus-within) .inside{transform:translateX(3.5%)}
.matchbox .tray:is(:hover,:focus-within) .cover{transform:translateX(-7%)}
.matchbox .tray .motif{width:100%;height:100%;display:block;background:var(--k)}
.matchbox .box .no{position:absolute;right:0;bottom:0;background:var(--k);color:var(--text);padding:.15rem .9rem;font-weight:700;border:3px solid var(--text);border-width:3px 0 0 3px;pointer-events:none}
.matchbox .box:nth-child(4n+2) .no,.matchbox .box:nth-child(4n+1) .no{color:var(--text)}
.matchbox .box:nth-child(4n) .no,.matchbox .box:nth-child(4n+3) .no{color:var(--cardBackground)}
.matchbox .box h3{font-size:clamp(1.7rem,2.8vw,2.5rem);margin-bottom:.7rem}
.matchbox .thumbs button{border:3px solid var(--text)}
.matchbox .sec-about{background:var(--primary);color:var(--cardBackground)}
.matchbox .sec-about h2{color:var(--accent)}
.matchbox .sec-about .g{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:3rem 5rem;align-items:start}
.matchbox .sec-about img{width:100%;aspect-ratio:4/5;object-fit:cover;border:12px solid var(--accent);outline:3px solid var(--text);filter:contrast(1.1) saturate(1.15)}
.matchbox .side:not(:has(p:not(:empty),a)){visibility:hidden}
.matchbox .seal .motif{width:100%;height:100%;display:block}
.matchbox .seal{--c:var(--primary);--k:var(--accent);aspect-ratio:1;border:12px solid var(--accent);outline:3px solid var(--text);animation:none}
.matchbox .say{font-size:clamp(1.6rem,3vw,2.6rem);line-height:1.18;margin-bottom:1.5rem}
.matchbox .copy{display:grid;gap:1rem;max-width:58ch;margin-bottom:1.6rem}
.matchbox .yrs b{font-family:var(--display),serif;font-weight:400;font-size:3rem;color:var(--accent);line-height:1.2}
.matchbox .sec-skills{background:var(--secondary);color:var(--cardBackground)}
.matchbox .sec-skills h2{color:var(--accent)}
.matchbox .sec-skills .lvl{color:inherit}
.matchbox .sticks{display:flex;flex-wrap:wrap;gap:2.2rem clamp(1rem,2vw,2rem);align-items:flex-end}
.matchbox .stick{flex:1 1 7rem;max-width:11rem;text-align:center;line-height:1.25}
.matchbox .stick svg{display:block;margin:0 auto .7rem;overflow:visible}
.matchbox .stick b{display:block}
.matchbox .stick small{display:block;font-size:.95rem;color:var(--textSecondary)}
.matchbox .flame{transform-box:fill-box;transform-origin:50% 100%;opacity:0;transform:scale(.2);transition:.3s}
.matchbox .stick:hover .flame,.matchbox .stick.hot .flame{opacity:1;transform:none}
.matchbox .stick.hot .flame{animation:matchbox-flame 1.1s ease-in-out infinite alternate}
@keyframes matchbox-flame{to{transform:scale(.93,1.08) skewX(3deg)}}
.matchbox .packs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:1.6rem}
.matchbox .packs .packs{gap:0}
.matchbox .trio{background:var(--accent)}
.matchbox .packs>*{background:var(--cardBackground);border:3px solid var(--text);box-shadow:inset 0 0 0 6px var(--cardBackground),inset 0 0 0 9px var(--primary);padding:2rem 1.8rem}
.matchbox .packs>:nth-child(3n+2){box-shadow:inset 0 0 0 6px var(--cardBackground),inset 0 0 0 9px var(--secondary)}
.matchbox .packs>:nth-child(3n){box-shadow:inset 0 0 0 6px var(--cardBackground),inset 0 0 0 9px var(--accent)}
.matchbox .jobs{border-top:3px solid var(--text)}
.matchbox .job{display:grid;grid-template-columns:minmax(8rem,14rem) 1fr;gap:.5rem 2.5rem;padding:1.8rem 0;border-bottom:3px solid var(--text)}
.matchbox .job time{font-family:var(--display),serif;font-size:1.6rem;color:var(--primary);line-height:1.1}
.matchbox .quote blockquote{font-size:1.3rem;line-height:1.4;font-weight:500}
.matchbox .quote-pic{border:3px solid var(--text)}
.matchbox .sec-contact{background:var(--text);color:var(--cardBackground);--textSecondary:var(--cardBackground)}
.matchbox .sec-contact h2{color:var(--accent)}
.matchbox .sec-contact .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,21rem),1fr));gap:3rem 5rem}
.matchbox .reach{margin-bottom:1.8rem}
.matchbox .reach-mail{font-family:var(--display),serif;font-size:clamp(1.4rem,2.6vw,2.2rem);color:var(--accent)}
.matchbox .form{--formText:var(--text);--formMuted:var(--text);--onPrimary:var(--cardBackground)}
@media(max-width:800px){
.matchbox .sec-hero{grid-template-columns:1fr 1.1rem}
.matchbox .lab-in{grid-template-columns:1fr;grid-template-rows:auto}
.matchbox .medal{grid-column:1;width:min(78vw,42vh)}
.matchbox h1{font-size:min(clamp(3rem,17vw,6rem),calc(140vw/var(--n)));text-shadow:-1px -1px 0 var(--cardBackground),1px -1px 0 var(--cardBackground),-1px 1px 0 var(--cardBackground),1px 1px 0 var(--cardBackground),4px 4px 0 var(--text)}
.matchbox .boxes,.matchbox .sec-about .g,.matchbox .job{grid-template-columns:1fr}
.matchbox .stick{flex-basis:26%}
}
.matchbox .stick small{color:inherit}
.matchbox .cta{min-height:44px}
/* contact form */
.matchbox .sec-contact .form{background:var(--cardBackground);color:var(--text);--formText:var(--text);--formMuted:var(--text);--cardBackground:#fff;--cardBorder:var(--text);padding:clamp(1.5rem,3vw,2.6rem);border:4px solid var(--primary);outline:3px solid var(--accent);outline-offset:6px;margin:9px}`;

const Motif = ({ n }) => (
  <svg className="motif" viewBox="-150 -100 300 200" preserveAspectRatio="xMidYMid slice">
    <g fill="var(--c)">{PETALS.filter((_, i) => i % (2 + (n % 2)) === 0).map((a) => <ellipse key={a} cx="0" cy="-58" rx={9 + (n % 3) * 3} ry="30" transform={`rotate(${a})`} />)}</g>
    <circle r="24" fill="var(--cardBackground)" stroke="var(--text)" strokeWidth="4" /><circle r="9" fill="var(--c)" />
  </svg>
);

function Stick({ s, hot }) {
  const h = Math.round(80 + strength(s) * 130);
  return (
    <div className={`stick ${hot ? "hot" : ""}`}>
      <svg width="60" height={h + 46} viewBox={`-30 ${-h - 46} 60 ${h + 46}`} aria-hidden="true">
        <rect x="-5" y={-h} width="10" height={h} fill="#e7c188" /><rect x="1" y={-h} width="4" height={h} fill="#c99a58" />
        <ellipse cx="0" cy={-h} rx="9" ry="13" fill="var(--primary)" />
        <g className="flame"><path d={`M0 ${-h - 46}C16 ${-h - 22} 16 ${-h - 4} 0 ${-h + 4}C-16 ${-h - 4} -14 ${-h - 20} 0 ${-h - 46}Z`} fill="var(--accent)" /><path d={`M0 ${-h - 24}C7 ${-h - 12} 7 ${-h - 3} 0 ${-h + 1}C-7 ${-h - 3} -7 ${-h - 12} 0 ${-h - 24}Z`} fill="var(--cardBackground)" /></g>
      </svg>
      <b>{s.name}</b>{s.category ? <small>{s.category}</small> : null}<Level s={s} bar={false} />
    </div>
  );
}

export function MatchboxTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();

  const map = {
    hero: (
      <Sec id="hero" d={d}>
        <div className="label">
          {merged.sunRays ? <svg className="rays" viewBox="-720 -420 1440 840" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d={RAYS} fill="var(--cardBackground)" opacity=".75" /></svg> : null}
          <div className="lab-in">
            <h1 style={{ "--n": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1>
            <div className="side"><p className="disp">{d.headline}</p></div>
            <div className="medal">
              <svg viewBox="-100 -100 200 200" aria-hidden="true">
                <g fill="var(--secondary)" stroke="var(--text)" strokeWidth="1.5">{PETALS.map((a) => <path key={a} d="M-11 -70Q0 -112 11 -70Z" transform={`rotate(${a})`} />)}</g>
                <circle r="78" fill="var(--primary)" stroke="var(--text)" strokeWidth="2" /><g fill="var(--accent)">{PETALS.map((a) => <circle key={a} cy="-72" r="2.6" transform={`rotate(${a + 7})`} />)}</g>
              </svg>
              <div className="face disp"><Pic src={d.avatar} alt={d.name} eager fallback={<span>{(d.name || "").trim()[0]}</span>} /></div>
            </div>
            <div className="side">{d.tagline ? <p>{d.tagline}</p> : null}<Resume d={d} className="cta" /></div>
            {d.profile.location || d.profile.availability ? <div className="band">{d.profile.location ? <p>{d.profile.location}</p> : null}<Available d={d} /></div> : null}
          </div>
        </div>
        <div className="strike" aria-hidden="true" />
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Open a box">
        <div className="boxes">
          {d.projects.map((p, i) => (
            <article className="box" key={i}>
              <div className="tray">
                <div className="inside" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
                <Cover p={p} view={view} art={<Motif n={i} />}>{p.category || p.years ? <span className="no">{[p.category, p.years].filter(Boolean).join(" ")}</span> : null}</Cover>
              </div>
              <h3>{p.title}</h3>
              <ProjectBits p={p} view={view} skip="type year" />
            </article>
          ))}
        </div>
      </Sec>
    ) : null,
    about: d.about.summary || d.paragraphs.length || d.about.aboutImage ? (
      <Sec id="about" d={d} title="The spark">
        <div className="g">
          <div>
            {d.about.summary ? <p className="say disp">{d.about.summary}</p> : null}
            <div className="copy">{d.paragraphs.map((x, i) => <p key={i}>{x}</p>)}</div>
            <Highlights d={d} /><Years d={d} /><Languages d={d} />
          </div>
          {d.about.aboutImage && d.about.aboutImage !== d.avatar ? <Pic src={d.about.aboutImage} alt="" /> : <div className="seal" style={{ "--c": "var(--secondary)" }}><Motif n={2} /></div>}
        </div>
      </Sec>
    ) : null,
    skills: d.skills.length ? (
      <Sec id="skills" d={d} title="What burns brightest">
        <div className="sticks">{d.groups.flatMap((g) => g.items.map((s, i) => <Stick key={`${g.name}${i}`} s={s} hot={strength(s) > 0.9} />))}</div>
      </Sec>
    ) : null,
    experience: d.experience.length ? (
      <Sec id="experience" d={d} title="Kept alight">
        <div className="jobs">{d.experience.map((x, i) => <article className="job" key={i}><time>{span(x)}</time><div><h3>{x.role}</h3><p><b>{x.company}</b></p><XpBits x={x} /></div></article>)}</div>
      </Sec>
    ) : null,
    services: d.services.length ? <Sec id="services" d={d} title="By the carton"><div className="packs">{d.services.map((x, i) => <SvcItem key={i} x={x} />)}</div></Sec> : null,
    education: d.education.length ? <Sec id="education" className="mini" d={d} title="First match"><div className="packs">{d.education.map((x, i) => <EduItem key={i} x={x} />)}</div></Sec> : null,
    credentials: credits(d).length ? <Sec id="credentials" className="mini" d={d} title="Marks of quality"><div className="packs">{credits(d).map((c, i) => <CredItem key={i} c={c} />)}</div></Sec> : null,
    testimonials: d.testimonials.length ? <Sec id="testimonials" d={d} title="Warm words"><div className="packs">{d.testimonials.map((x, i) => <Quote key={i} x={x} />)}</div></Sec> : null,
    publications: d.publications.length ? <Sec id="publications" className="mini" d={d} title="In print"><div className="packs">{d.publications.map((x, i) => <PubItem key={i} x={x} />)}</div></Sec> : null,
    contact: !canContact(d) ? <Contact d={d} /> : (
      <Sec id="contact" d={d} title="Strike here">
        <div className="g"><div><Reach d={d} /><Socials d={d} /></div><Form d={d} send="Strike up a chat" /></div>
        <Foot d={d} />
      </Sec>
    ),
  };

  return (
    <Shell name="matchbox" css={CSS} fonts={["Mukta", merged.displayFont]} vars={{ ...colorVars(merged), "--display": `"${merged.displayFont}"` }} view={view} viewport={previewViewport}>
      <Nav d={d} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
