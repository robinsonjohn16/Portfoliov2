// @ts-nocheck
"use client";

/** Risograph: three spot inks, printed slightly out of line. Colours mix where they overlap. */
import {
  Available, Cover, CredItem, EduItem, Foot, Form, Highlights, Languages, Level, Nav, Pic, ProjectBits, PubItem, Quote, Reach, Resume,
  Sec, Sections, Shell, Socials, SvcItem, XpBits, Years, colorVars, credits, fitWords, seeded, r1, span, strength, usePortfolio, useViewer, words, Contact, canContact,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const CSS = `
.risograph{--cardBackground:color-mix(in srgb,var(--text) 6%,var(--background))}
.risograph{font-family:"Work Sans",sans-serif;font-size:1.0625rem;--mis:clamp(4px,.55vw,9px)}
.risograph h1,.risograph h2,.risograph .disp,.risograph .brand{font-family:var(--display),"Bagel Fat One",sans-serif;font-weight:400;letter-spacing:-.02em}
.risograph .nav{position:absolute;inset:0 0 auto;z-index:5;padding:1rem clamp(1rem,3.5vw,3.4rem);font-weight:600;color:var(--secondary)}
.risograph .cta{background:var(--secondary);color:var(--background);padding:.7rem 1.3rem;border-radius:99px;font-weight:700}
.risograph .sec{padding:clamp(4rem,8vw,7rem) clamp(1rem,5vw,5rem)}
.risograph .ink{mix-blend-mode:multiply}
.risograph .sec-hero,.risograph .sec-about,.risograph .plate,.risograph .blobs{background:var(--background)}
.risograph .sec-hero{min-height:max(100svh,40rem);padding:0;overflow:hidden;isolation:isolate}
.risograph .shapes{position:absolute;inset:0;width:100%;height:100%}
.risograph .ht{position:absolute;isolation:isolate;mix-blend-mode:multiply;overflow:hidden;background:#fff}
.risograph .ht{-webkit-mask:radial-gradient(ellipse 62% 66% at 50% 42%,#000 72%,#0000 100%);mask:radial-gradient(ellipse 62% 66% at 50% 42%,#000 72%,#0000 100%)}
.risograph .ht .dots{position:absolute;inset:0;background:#fff;filter:contrast(14);overflow:hidden}
.risograph .ht img{width:100%;height:100%;object-fit:cover;object-position:50% 20%;filter:grayscale(1) brightness(.98) contrast(1.05) blur(.6px)}
.risograph .ht .dots::after{content:"";position:absolute;inset:-60%;background:radial-gradient(circle,#000 0,#fff 72%) 0 0/7px 7px;mix-blend-mode:screen;opacity:.62;transform:rotate(22deg)}
.risograph .ht::after{content:"";position:absolute;inset:0;background:var(--c);mix-blend-mode:screen}
.risograph .sec-hero .ht{right:9vw;top:9vh;width:min(41vw,76vh);aspect-ratio:4/5;border-radius:999px 999px 0 0;--c:var(--secondary)}
.risograph h1{position:absolute;left:clamp(.7rem,3vw,3rem);bottom:clamp(8.5rem,21vh,12rem);line-height:.8;color:var(--primary);mix-blend-mode:multiply}
.risograph h1 span{display:block}
.risograph .hero-foot{position:absolute;left:clamp(1rem,3.5vw,3.4rem);right:clamp(1rem,3.5vw,3.4rem);bottom:1.6rem;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr) auto;gap:2rem;align-items:end;color:var(--secondary);font-weight:500}
.risograph .hero-foot .disp{font-size:clamp(1.4rem,2.3vw,2.1rem);line-height:1.05}
.risograph h2{font-size:clamp(3rem,10vw,9rem);line-height:.86;color:var(--primary);position:relative;margin-bottom:clamp(2rem,5vw,4rem);text-shadow:var(--mis) var(--mis) 0 color-mix(in srgb,var(--accent) 85%,transparent)}
.risograph .mini>h2{text-shadow:calc(var(--mis)*.5) calc(var(--mis)*.5) 0 color-mix(in srgb,var(--accent) 85%,transparent)}
.risograph h3{font-size:1.4rem;font-weight:700;line-height:1.15;letter-spacing:-.01em}
.risograph .sheet{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(3rem,7vw,6rem) 2.5rem}
.risograph .print{grid-column:span 7}
.risograph .print:nth-child(4n+2){grid-column:8/13;margin-top:7rem}
.risograph .print:nth-child(4n+3){grid-column:1/6}
.risograph .print:nth-child(4n){grid-column:6/13;margin-top:-3rem}
.risograph .plate{position:relative;isolation:isolate;margin-bottom:1.6rem}
.risograph .plate::before{content:"";position:absolute;inset:0;transform:translate(calc(var(--mis)*2),calc(var(--mis)*2));background:var(--c2)}
.risograph .plate .cover{aspect-ratio:5/4;mix-blend-mode:multiply;isolation:isolate;background:#fff}
.risograph .plate .cover::after{content:"";position:absolute;inset:0;background:var(--c1);mix-blend-mode:screen;pointer-events:none}
.risograph .plate .cover img{filter:grayscale(1) contrast(1.35) brightness(1.12);transition:transform .5s}
.risograph .plate .cover:hover img{transform:scale(1.04)}
.risograph .print:nth-child(3n+1){--c1:var(--secondary);--c2:var(--accent)}
.risograph .print:nth-child(3n+2){--c1:var(--primary);--c2:color-mix(in srgb,var(--secondary) 45%,var(--background))}
.risograph .print:nth-child(3n){--c1:var(--secondary);--c2:var(--primary)}
.risograph .art{position:absolute;inset:0;width:100%;height:100%;background:#fff}
.risograph .print .disp{font-size:clamp(1.8rem,3.2vw,3rem);line-height:.95;margin-bottom:.8rem;color:var(--secondary)}
.risograph .sec-about{isolation:isolate}
.risograph .sec-about .g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:3rem 5rem;align-items:center}
.risograph .sec-about .ph{position:relative;aspect-ratio:1;isolation:isolate}
.risograph .sec-about .ph::before{content:"";position:absolute;inset:8% -6% -6% 8%;background:var(--accent);border-radius:50%}
.risograph .sec-about .ht{inset:0;border-radius:50%;--c:var(--primary)}
.risograph .say{font-size:clamp(1.6rem,3vw,2.7rem);line-height:1.12;color:var(--secondary);margin-bottom:1.6rem}
.risograph .copy{display:grid;gap:1rem;max-width:58ch;margin-bottom:1.6rem}
.risograph .yrs b{font-family:var(--display),sans-serif;font-weight:400;font-size:3.4rem;line-height:1.1;color:var(--primary)}
.risograph .blobs{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;isolation:isolate;gap:0;margin:0 -1rem}
.risograph .blob{width:calc(8.5rem + var(--s)*7rem);aspect-ratio:1;border-radius:50%;margin:-.7rem;display:grid;place-content:center;text-align:center;padding:1rem;mix-blend-mode:multiply;font-weight:700;line-height:1.15;color:#111}
.risograph .blob:nth-child(3n+1){background:color-mix(in srgb,var(--primary) 78%,#fff)}
.risograph .blob:nth-child(3n+2){background:var(--accent)}
.risograph .blob:nth-child(3n){background:color-mix(in srgb,var(--secondary) 42%,#fff)}
.risograph .blob .lvl,.risograph .blob small{color:#111;font-weight:500;font-size:.85rem;justify-content:center}
.risograph .jobs{display:grid;gap:2.6rem}
.risograph .job{display:grid;grid-template-columns:minmax(8rem,17rem) 1fr;gap:.6rem 3rem}
.risograph .job time{font-weight:800;letter-spacing:-.03em;font-size:clamp(1.6rem,2.8vw,2.5rem);line-height:1;color:var(--primary)}
.risograph .trio>.mini:nth-child(3n+1)>.row>*{background:var(--accent)}
.risograph .trio>.mini:nth-child(3n+2)>.row>*{background:color-mix(in srgb,var(--primary) 60%,var(--background))}
.risograph .trio>.mini:nth-child(3n)>.row>*{background:color-mix(in srgb,var(--secondary) 26%,var(--background))}
.risograph .trio .row{--textSecondary:var(--text);gap:0}
.risograph .trio .row>*{padding:1.6rem;border-radius:1.8rem;margin-bottom:-.7rem;mix-blend-mode:multiply}
.risograph .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:2.6rem 3rem}
.risograph .sec-services{background:var(--accent);--textSecondary:var(--text)}
.risograph .sec-services h2{text-shadow:none;color:var(--secondary)}
.risograph .sec-testimonials{background:var(--primary);--textSecondary:var(--text)}
.risograph .sec-testimonials h2{color:var(--background);text-shadow:var(--mis) var(--mis) 0 var(--secondary)}
.risograph .sec-testimonials .stars{color:var(--text)}
.risograph .quote blockquote{font-size:1.35rem;line-height:1.35;font-weight:600}
.risograph .sec-contact{background:var(--secondary);color:var(--background);--textSecondary:var(--background)}
.risograph .sec-contact h2{color:var(--accent);text-shadow:var(--mis) var(--mis) 0 var(--primary)}
.risograph .sec-contact .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,21rem),1fr));gap:3rem 5rem}
.risograph .reach{margin-bottom:1.8rem;font-size:1.1rem}
.risograph .reach-mail{font-size:clamp(1.3rem,2.3vw,1.9rem);font-weight:700}
.risograph .form{--cardBackground:var(--background);--formText:var(--text);--formMuted:var(--text);--formRadius:14px;--onPrimary:var(--text)}
.risograph .socials a{border-radius:99px;border-color:currentColor}
@media(max-width:800px){
.risograph .sheet{column-gap:0}
.risograph .sec-hero{display:flex;flex-direction:column;justify-content:flex-end;padding:6rem 1rem 1.6rem;min-height:100svh}
.risograph .sec-hero .ht{position:absolute;right:1rem;top:5rem;width:74vw;max-height:58svh}
.risograph h1{position:relative;left:0;bottom:0;margin:36svh 0 1.4rem}
.risograph .hero-foot{position:relative;inset:auto;grid-template-columns:1fr;gap:1rem;justify-items:start}
.risograph .print,.risograph .print:nth-child(n){grid-column:1/-1;margin-top:0}
.risograph .sec-about .g,.risograph .job{grid-template-columns:1fr}
.risograph .blob{width:calc(6.6rem + var(--s)*4.4rem);font-size:.92rem;padding:.5rem}
}
/* testimonials */
.risograph .sec-testimonials .items{gap:2rem 0;padding:1rem 0 2rem}
.risograph .sec-testimonials .quote{background:#ffe94a;color:var(--text);--textSecondary:var(--text);padding:clamp(1.8rem,3.4vw,3rem);rotate:-2deg}
.risograph .sec-testimonials .quote:nth-child(even){background:#fff;rotate:1.6deg;margin-left:-1rem;margin-top:2.4rem}
.risograph .sec-testimonials blockquote{font-family:var(--display),"Bagel Fat One",sans-serif;font-size:clamp(1.6rem,2.7vw,2.4rem);line-height:1.05}
@media(max-width:800px){.risograph .sec-hero:not(:has(.ht img)) .shapes{height:62svh;top:0;bottom:auto}}
@media(max-height:480px){.risograph .sec-hero{display:block;padding:0;min-height:24rem}.risograph .sec-hero .ht{height:88vh;width:auto;max-height:none;top:6vh;right:5vw}.risograph h1{position:absolute;left:1rem;bottom:8.5rem;margin:0;font-size:min(13vw,30vh)!important}.risograph .hero-foot{position:absolute;inset:auto 1rem 1rem;grid-template-columns:1fr 1fr auto}}
.risograph .sec-experience time,.risograph .yrs b{color:var(--secondary)}
/* contact form */
.risograph .sec-contact .form{background:var(--accent);color:#17164a;--formText:#17164a;--formMuted:#17164a;--cardBackground:#fff;--cardBorder:#17164a;padding:clamp(1.5rem,3vw,2.6rem);rotate:-1.2deg;box-shadow:12px 12px 0 var(--primary)}`;

function Art({ seed }) {
  const rnd = seeded(seed);
  return (
    <svg className="art" viewBox="0 0 500 400" preserveAspectRatio="xMidYMid slice">
      {Array.from({ length: 7 }).map((_, i) => {
        const [x, y, s] = [r1(rnd() * 500), r1(rnd() * 400), r1(60 + rnd() * 110)];
        return i % 2 ? <circle key={i} cx={x} cy={y} r={s} fill="#000" opacity={r1(0.3 + rnd() * 0.7)} /> : <rect key={i} x={x} y={y} width={s * 1.6} height={s} fill="#000" opacity={r1(0.3 + rnd() * 0.6)} transform={`rotate(${r1(rnd() * 90)} ${x} ${y})`} />;
      })}
    </svg>
  );
}
const Halftone = ({ src, alt }) => (src ? <div className="ht"><div className="dots"><Pic src={src} alt={alt} eager /></div></div> : null);

export function RisographTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();

  const map = {
    hero: (
      <Sec id="hero" d={d}>
        <svg className="shapes ink" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <circle cx="1010" cy="430" r="350" fill="var(--accent)" />
          <path d="M-20 0H430L-20 560Z" fill="var(--secondary)" opacity=".16" />
          {d.avatar ? null : <><circle cx="850" cy="420" r="250" fill="var(--secondary)" className="ink" /><rect x="960" y="130" width="330" height="560" rx="165" fill="var(--primary)" className="ink" /></>}
        </svg>
        <Halftone src={d.avatar} alt={d.name} />
        <h1 style={fitWords(d.name, { w: 78, ratio: 0.62, h: 58, max: 21 })}>{words(d.name).map((w, i) => <span key={i}>{w} </span>)}</h1>
        <div className="hero-foot"><p className="disp">{d.headline}</p><div>{d.tagline ? <p>{d.tagline}</p> : null}<Available d={d} /></div><Resume d={d} className="cta" /></div>
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Prints">
        <div className="sheet">
          {d.projects.map((p, i) => <article className="print" key={i}><div className="plate"><Cover p={p} view={view} art={<Art seed={p.title} />} /></div><h3 className="disp">{p.title}</h3><ProjectBits p={p} view={view} /></article>)}
        </div>
      </Sec>
    ) : null,
    about: d.about.summary || d.paragraphs.length || d.about.aboutImage ? (
      <Sec id="about" d={d} title="Hello">
        <div className="g">
          {d.photo ? <div className="ph"><Halftone src={d.photo} alt={d.name} /></div> : null}
          <div>
            {d.about.summary ? <p className="say disp">{d.about.summary}</p> : null}
            <div className="copy">{d.paragraphs.map((x, i) => <p key={i}>{x}</p>)}</div>
            <Highlights d={d} /><Years d={d} /><Languages d={d} />
          </div>
        </div>
      </Sec>
    ) : null,
    skills: d.skills.length ? (
      <Sec id="skills" d={d} title="Mixes well">
        <div className="blobs">{d.skills.map((s, i) => <div className="blob" key={i} style={{ "--s": strength(s) }}><span>{s.name}</span><small>{s.category}</small><Level s={s} bar={false} /></div>)}</div>
      </Sec>
    ) : null,
    experience: d.experience.length ? (
      <Sec id="experience" d={d} title="Runs">
        <div className="jobs">{d.experience.map((x, i) => <article className="job" key={i}><time>{span(x)}</time><div><h3>{x.role}</h3><p>{x.company}</p><XpBits x={x} /></div></article>)}</div>
      </Sec>
    ) : null,
    services: d.services.length ? <Sec id="services" d={d} title="Order a run"><div className="row">{d.services.map((x, i) => <SvcItem key={i} x={x} />)}</div></Sec> : null,
    education: d.education.length ? <Sec id="education" className="mini" d={d} title="Learned"><div className="row">{d.education.map((x, i) => <EduItem key={i} x={x} />)}</div></Sec> : null,
    credentials: credits(d).length ? <Sec id="credentials" className="mini" d={d} title="Stamped"><div className="row">{credits(d).map((c, i) => <CredItem key={i} c={c} />)}</div></Sec> : null,
    testimonials: d.testimonials.length ? <Sec id="testimonials" d={d} title="They said"><div className="row">{d.testimonials.map((x, i) => <Quote key={i} x={x} />)}</div></Sec> : null,
    publications: d.publications.length ? <Sec id="publications" className="mini" d={d} title="Zines"><div className="row">{d.publications.map((x, i) => <PubItem key={i} x={x} />)}</div></Sec> : null,
    contact: !canContact(d) ? <Contact d={d} /> : (
      <Sec id="contact" d={d} title="Say hi">
        <div className="g"><div><Reach d={d} /><Socials d={d} /></div><Form d={d} send="Print it and send" /></div>
        <Foot d={d} />
      </Sec>
    ),
  };

  return (
    <Shell name="risograph" css={CSS} fonts={["Work Sans", merged.displayFont]} vars={{ ...colorVars(merged), "--display": `"${merged.displayFont}"`, ...(merged.printShift ? {} : { "--mis": "0px" }) }} view={view} viewport={previewViewport}>
      <Nav d={d} max={5} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
