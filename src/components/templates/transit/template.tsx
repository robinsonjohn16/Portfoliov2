// @ts-nocheck
"use client";

/** Transit: a city metro map drawn from the customer's own projects. Jobs are stops, services are lines. */
import {
  Available, Cover, CredItem, EduItem, Foot, Form, Go, Highlights, Languages, Level, Nav, Pic, ProjectBits, PubItem, Quote, Reach, Resume,
  Sec, Sections, Shell, SkillIcon, Socials, SvcItem, XpBits, Years, colorVars, credits, span, strength, usePortfolio, useViewer, Contact, canContact, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const LINES = [
  { c: "var(--primary)", d: "M-40 520 H250 L400 370 H760 L900 230 H1480" },
  { c: "var(--secondary)", d: "M130 -40 V170 L330 370 H560 L720 530 H1090 L1190 630 V820" },
  { c: "var(--accent)", d: "M-40 690 H620 L760 550 V270 L880 150 V-40" },
];
// x, y, label side
const STOPS = [[900, 230, "n"], [600, 370, "n"], [1090, 530, "n"], [330, 370, "w"], [1250, 230, "s"], [880, 90, "e"], [250, 690, "n"], [130, 170, "e"], [100, 520, "ne"]];

const CSS = `
.transit{font-family:"Overpass",sans-serif;font-size:1.0625rem}
.transit h1,.transit h2,.transit h3,.transit .brand{font-family:var(--display),"Overpass",sans-serif;font-weight:800;letter-spacing:-.02em}
.transit .nav{position:sticky;top:0;z-index:20;background:var(--text);color:var(--background);padding:.35rem clamp(1rem,3vw,2.5rem);font-weight:600}
.transit .brand-mark{background:var(--background);border-radius:4px;padding:3px}
.transit .cta{background:var(--accent);color:var(--text);padding:.6rem 1.1rem;border-radius:99px;font-weight:700}
.transit .sec{padding:clamp(4rem,8vw,7rem) clamp(1rem,5vw,5rem)}
.transit .sec-hero{padding:0;min-height:calc(100svh - 52px);display:grid;overflow:hidden}
.transit .map{position:absolute;inset:0;width:100%;height:100%}
.transit .map path{fill:none;stroke-width:20;stroke-linejoin:round;stroke-linecap:round}
.transit .map .stop circle{fill:var(--background);stroke:var(--text);stroke-width:7}
.transit .map .stop text{font:700 19px "Overpass",sans-serif;fill:var(--text);paint-order:stroke;stroke:var(--background);stroke-width:7px;stroke-linejoin:round}
.transit .map .stop .tap{fill:transparent;stroke:none}
.transit .map a:hover circle:not(.tap){fill:var(--accent)}
.transit .train{offset-rotate:0deg;animation:transit-run 16s linear infinite}
.transit .train:nth-of-type(2){animation-duration:21s;animation-delay:-8s}
.transit .train:nth-of-type(3){animation-duration:19s;animation-delay:-4s}
@keyframes transit-run{from{offset-distance:0%}to{offset-distance:100%}}
.transit .sign{position:relative;align-self:end;margin:clamp(1rem,3vw,2.5rem);max-width:43rem;background:var(--primary);color:var(--background);border-radius:14px;padding:1.6rem 1.9rem 1.7rem;display:grid;gap:.8rem;justify-self:start;box-shadow:0 0 0 7px var(--background)}
.transit h1{font-size:clamp(2.9rem,7.2vw,6.4rem);line-height:.92;letter-spacing:-.045em}
.transit .sign .role{font-size:clamp(1.15rem,1.8vw,1.5rem);font-weight:600;line-height:1.25}
.transit .sign .row{display:flex;flex-wrap:wrap;gap:.8rem 1.4rem;align-items:center}
.transit .avail{font-weight:600}
.transit h2{font-size:clamp(2.2rem,4.6vw,4.2rem);line-height:1;margin-bottom:clamp(2rem,4vw,3.5rem)}
.transit h3{font-size:1.4rem;line-height:1.15}
.transit .line{position:relative;padding-left:clamp(3rem,8vw,8rem)}
.transit .line::before{content:"";position:absolute;left:clamp(.6rem,3vw,3rem);top:-14rem;bottom:-7rem;width:20px;background:var(--c)}
.transit h2:has(+.line){margin-left:clamp(3rem,8vw,8rem)}
.transit .stop-row{position:relative;padding-bottom:clamp(3.5rem,7vw,6rem)}
.transit .stop-row::before{content:"";position:absolute;left:calc(clamp(.6rem,3vw,3rem) - clamp(3rem,8vw,8rem) - 8px);top:.1rem;width:36px;height:36px;border-radius:50%;background:var(--background);border:7px solid var(--text);box-sizing:border-box}
.transit .sec-projects,.transit .sec-experience{overflow:clip}
.transit .proj{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:1.5rem 3rem;align-items:start}
.transit .proj h3{font-size:clamp(1.7rem,3vw,2.7rem);margin-bottom:1rem}
.transit .proj .cover{aspect-ratio:16/10;border-radius:14px;background:var(--cardBackground)}
.transit .thumbs button{border-radius:6px}
.transit .art{position:absolute;inset:0;width:100%;height:100%}
.transit .art path{fill:none;stroke-width:22;stroke-linejoin:round}
.transit .pb-tags li{background:var(--cardBackground);padding:.2rem .7rem;border-radius:99px}
.transit .sec-about{background:var(--secondary);color:var(--background)}
.transit .sec-about .g{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:3rem 5rem;align-items:start}
.transit .sec-about img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:50%;border:14px solid var(--background)}
.transit .sec-about .me{width:110px;border-width:6px;margin-bottom:1.4rem}
.transit .say{font-size:clamp(1.5rem,2.7vw,2.3rem);line-height:1.22;font-weight:700;margin-bottom:1.6rem}
.transit .copy{display:grid;gap:1rem;max-width:60ch;margin-bottom:1.8rem}
.transit .yrs b{font-size:2.4rem;font-weight:900}
.transit .job{display:grid;grid-template-columns:9rem 1fr;gap:.5rem 2rem}
.transit .job time{font-weight:800;font-size:1.2rem;padding-top:.15rem}
.transit .job .at{color:var(--textSecondary);font-weight:600;margin-bottom:.6rem}
.transit .zones{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:1.2rem}
.transit .zone{background:color-mix(in srgb,var(--c) 14%,var(--background));border-radius:999px 999px 14px 14px;padding:4.5rem 1.8rem 1.8rem;box-shadow:inset 0 0 0 12px var(--c)}
.transit .zone h3{margin-bottom:1.2rem;text-align:center;font-size:1.7rem}
.transit .zone li{display:flex;align-items:center;gap:.6rem;padding:.5rem 0;border-top:1px solid var(--cardBorder)}
.transit .zone li .lvl{margin-left:auto}
.transit .fares{display:grid;gap:0;border-top:3px solid var(--text)}
.transit .fares .svc{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1.7fr) minmax(0,.9fr) auto;gap:.8rem 2rem;align-items:center;padding:1.5rem 0;border-bottom:3px solid var(--text)}
.transit .fares .svc-icon{display:none}
.transit .fares .svc-cta{margin:0;grid-column:-2}
.transit .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr));gap:2.4rem 3rem}
.transit .cards h3{font-size:1.25rem}
.transit .trio{background:var(--cardBackground)}
.transit .trio>.mini{background:var(--background);border-radius:16px;padding:0 0 1.6rem;overflow:hidden}
.transit .mini>h2{color:var(--background);padding:.9rem 1.4rem 1rem;background:var(--primary);font-size:1.7rem}
.transit .mini:nth-child(2)>h2{background:var(--secondary)}
.transit .mini:nth-child(3)>h2{background:var(--accent);color:var(--text)}
.transit .mini .cards{grid-template-columns:1fr;gap:1.6rem;padding:0 1.4rem 0 3.4rem;position:relative}
.transit .mini .cards::before{content:"";position:absolute;left:1.6rem;top:.5rem;bottom:.2rem;width:8px;border-radius:9px;background:var(--text)}
.transit .mini .cards>*{position:relative}
.transit .mini .cards>*::before{content:"";position:absolute;left:-2.25rem;top:.2rem;width:20px;height:20px;border-radius:50%;background:var(--background);border:5px solid var(--text)}
.transit .seg{display:flex;gap:4px;margin-left:auto}
.transit .seg i{width:13px;height:13px;border-radius:50%;border:3px solid var(--c)}
.transit .seg i.on{background:var(--c)}
.transit .quote blockquote{font-size:1.25rem;line-height:1.45;font-weight:600}
.transit .sec-testimonials{background:var(--accent);color:var(--text)}
.transit .sec-testimonials .stars{color:var(--text)}
.transit .sec-testimonials .quote span span{color:var(--text)}
.transit .sec-contact{background:var(--text);color:var(--background);--cardBorder:var(--textSecondary)}
.transit .sec-contact .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,21rem),1fr));gap:3rem 6rem}
.transit .reach{font-size:1.15rem;margin-bottom:1.8rem}
.transit .reach-mail{font-size:clamp(1.3rem,2.4vw,2rem);font-weight:800}
.transit .socials a{border-radius:99px}
.transit .form{--cardBackground:var(--background);--formText:var(--text);--formRadius:10px}
@media(max-width:800px){
.transit .map{height:58%;inset:0 0 auto}
.transit .map .stop text{font-size:26px;stroke-width:10px}
.transit .map a:nth-of-type(n+3){display:none}
.transit .sign{margin:1rem;padding:1.3rem 1.3rem 1.4rem}
.transit .proj,.transit .job,.transit .sec-about .g,.transit .fares .svc{grid-template-columns:1fr}
.transit .proj .cover{order:-1}
.transit .fares .svc-cta{grid-column:auto}
.transit .stop-row{padding-top:.2rem}
}
/* testimonials */
.transit .sec-testimonials .items{gap:0;padding-top:.5rem}
.transit .sec-testimonials .quote{position:relative;padding:3.4rem 2.4rem 0 0;border-top:14px solid var(--primary)}
.transit .sec-testimonials .quote:nth-child(even){border-color:var(--secondary)}
.transit .sec-testimonials .quote::before{content:"";position:absolute;left:0;top:-29px;width:44px;height:44px;border-radius:50%;background:var(--background);border:8px solid var(--text)}
.transit .sec-testimonials blockquote{font-size:clamp(1.4rem,2.2vw,2rem);line-height:1.2;font-weight:700;letter-spacing:-.02em}
/* contact form */
.transit .sec-contact .form{background:#fff;color:#14161c;--formText:#14161c;--formMuted:#14161c;--cardBackground:#f1f3f7;--cardBorder:#14161c;padding:clamp(1.5rem,3vw,2.6rem);border-radius:0 0 18px 18px;border-top:14px solid var(--accent);position:relative}
.transit .sec-contact .form::before{content:"";position:absolute;left:clamp(1.5rem,3vw,2.6rem);top:-29px;width:44px;height:44px;border-radius:50%;background:#fff;border:8px solid #14161c}
.transit .sec-contact .form form{padding-top:1.2rem}`;

const short = (s, n = 22) => (s.length > n ? `${s.slice(0, n - 1).trim()}…` : s);
const place = { ne: [-20, -28, "start"], n: [0, -28, "middle"], s: [0, 44, "middle"], e: [28, 7, "start"], w: [-28, 7, "end"] };

export function TransitTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const col = (i) => LINES[i % 3].c;
  const stops = d.projects.slice(0, STOPS.length);

  const map = {
    hero: (
      <Sec id="hero" d={d}>
        <svg className="map" viewBox="0 0 1440 780" preserveAspectRatio="xMidYMid slice" aria-label="Map of projects">
          {LINES.map((l) => <path key={l.c} d={l.d} stroke={l.c} />)}
          {merged.trains ? LINES.map((l) => <rect key={l.c} className="train" x="-26" y="-5" width="52" height="10" rx="5" fill="var(--background)" style={{ offsetPath: `path("${l.d}")`, offsetRotate: "auto" }} />) : null}
          {stops.map((p, i) => {
            const [x, y, side] = STOPS[i];
            const [dx, dy, anchor] = place[side];
            return (
              <Go key={i} href={`#stop-${i}`} className="stop" aria-label={p.title}>
                <circle cx={x} cy={y} r="15" /><circle className="tap" cx={x} cy={y} r="34" />
                <text x={x + dx} y={y + dy} textAnchor={anchor}>{short(p.title)}</text>
              </Go>
            );
          })}
        </svg>
        <div className="sign">
          <h1 style={{ "--n": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1>
          <p className="role">{d.headline}</p>
          {d.tagline ? <p>{d.tagline}</p> : null}
          <div className="row"><Resume d={d} className="cta" /><Available d={d} /></div>
        </div>
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Stops on the map">
        <div className="line" style={{ "--c": col(0) }}>
          {d.projects.map((p, i) => (
            <article className="stop-row proj" id={`stop-${i}`} key={i}>
              <div><h3>{p.title}</h3><ProjectBits p={p} view={view} /></div>
              <Cover p={p} view={view} art={<svg className="art" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice"><path d={`M-20 ${60 + i * 12} H120 L${200 + i * 10} 170 H420`} stroke={col(i)} /><path d="M90 -20 V80 L230 220 V280" stroke={col(i + 1)} /><circle cx="130" cy="120" r="20" fill="var(--background)" stroke="var(--text)" strokeWidth="9" /></svg>} />
            </article>
          ))}
        </div>
      </Sec>
    ) : null,
    about: d.about.summary || d.paragraphs.length || d.about.aboutImage ? (
      <Sec id="about" d={d} title="You are here">
        <div className="g">
          <div>
            {d.avatar && d.avatar !== d.photo ? <Pic src={d.avatar} alt={d.name} className="me" /> : null}
            {d.about.summary ? <p className="say">{d.about.summary}</p> : null}
            <div className="copy">{d.paragraphs.map((x, i) => <p key={i}>{x}</p>)}</div>
            <Highlights d={d} /><Years d={d} /><Languages d={d} />
          </div>
          <Pic src={d.photo} alt={d.name} />
        </div>
      </Sec>
    ) : null,
    experience: d.experience.length ? (
      <Sec id="experience" d={d} title="Route so far">
        <div className="line" style={{ "--c": col(1) }}>
          {d.experience.map((x, i) => <article className="stop-row job" key={i}><time>{span(x)}</time><div><h3>{x.role}</h3><p className="at">{x.company}</p><XpBits x={x} /></div></article>)}
        </div>
      </Sec>
    ) : null,
    skills: d.skills.length ? (
      <Sec id="skills" d={d} title="Zones">
        <div className="zones">{d.groups.map((g, i) => <div className="zone" key={g.name} style={{ "--c": col(i) }}><h3>{g.name}</h3><ul>{g.items.map((s, n) => <li key={n}><SkillIcon s={s} />{s.name}{Number.isFinite(Number(s.level)) ? <span className="seg" aria-hidden="true">{[0.2, 0.4, 0.6, 0.8, 0.95].map((n) => <i key={n} className={strength(s) >= n ? "on" : ""} />)}</span> : null}<Level s={s} bar={false} /></li>)}</ul></div>)}</div>
      </Sec>
    ) : null,
    services: d.services.length ? <Sec id="services" d={d} title="Fares"><div className="fares">{d.services.map((x, i) => <SvcItem key={i} x={x} />)}</div></Sec> : null,
    education: d.education.length ? <Sec id="education" className="mini" d={d} title="Where the line began"><div className="cards">{d.education.map((x, i) => <EduItem key={i} x={x} />)}</div></Sec> : null,
    credentials: credits(d).length ? <Sec id="credentials" className="mini" d={d} title="Passes"><div className="cards">{credits(d).map((c, i) => <CredItem key={i} c={c} />)}</div></Sec> : null,
    testimonials: d.testimonials.length ? <Sec id="testimonials" d={d} title="Fellow passengers"><div className="cards">{d.testimonials.map((x, i) => <Quote key={i} x={x} />)}</div></Sec> : null,
    publications: d.publications.length ? <Sec id="publications" className="mini" d={d} title="Reading for the ride"><div className="cards">{d.publications.map((x, i) => <PubItem key={i} x={x} />)}</div></Sec> : null,
    contact: !canContact(d) ? <Contact d={d} /> : (
      <Sec id="contact" d={d} title="Get on">
        <div className="g"><div><Reach d={d} /><Socials d={d} /></div><Form d={d} send="Send down the line" /></div>
        <Foot d={d} />
      </Sec>
    ),
  };

  return (
    <Shell name="transit" css={CSS} fonts={["Overpass", merged.displayFont]} vars={{ ...colorVars(merged), "--display": `"${merged.displayFont}"` }} view={view} viewport={previewViewport}>
      <Nav d={d} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
