// @ts-nocheck
"use client";

/** Airmail: an envelope, a sheet of perforated stamps and postcards from every job. */
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const CSS = `
.airmail{--textSecondary:color-mix(in srgb,var(--text) 82%,var(--background))}
.airmail{font-family:"Libre Franklin",sans-serif;font-size:1.125rem;line-height:1.5;--stripe:repeating-linear-gradient(115deg,var(--primary) 0 26px,var(--cardBackground) 26px 44px,var(--secondary) 44px 70px,var(--cardBackground) 70px 88px);--r:7px}
.airmail h1,.airmail h2,.airmail h3,.airmail .brand{font-family:var(--display),"Oleo Script",serif;font-weight:700;letter-spacing:0}
.airmail .nav{padding:1rem clamp(1rem,3vw,2.6rem)}
.airmail .brand{font-size:1.45rem}
.airmail .cta{background:var(--primary);color:#fff;padding:.7rem 1.4rem;font-weight:700;display:inline-block}
.airmail .sec{padding:clamp(3.6rem,7vw,6.5rem) clamp(1rem,5vw,5rem)}
.airmail .stamp{--p:var(--cardBackground);background:var(--p);color:var(--ink);--ink:#15223a;--textSecondary:#475470;padding:20px;-webkit-mask:linear-gradient(#000 0 0) 50%/calc(100% - 14px) calc(100% - 14px) no-repeat,radial-gradient(farthest-side,#000 94%,#0000) 0 0/16px 16px round;mask:linear-gradient(#000 0 0) 50%/calc(100% - 14px) calc(100% - 14px) no-repeat,radial-gradient(farthest-side,#000 94%,#0000) 0 0/16px 16px round}
.airmail .drop{filter:drop-shadow(0 7px 9px rgba(20,30,60,.28))}
.airmail .sec-hero{padding:0 clamp(.8rem,2.4vw,2.4rem) clamp(2rem,4vw,4rem)}
.airmail .env{min-height:min(calc(100svh - 104px),58rem);background:var(--stripe);padding:22px;box-shadow:0 18px 40px rgba(20,30,60,.22)}
.airmail .face{background:var(--cardBackground);color:#15223a;min-height:inherit;height:100%;min-height:calc(min(100svh - 104px,58rem) - 44px);position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto 1fr auto;gap:1rem 2rem;padding:clamp(1.2rem,3vw,2.6rem);overflow:hidden}
.airmail .from{font-size:1.05rem;line-height:1.4;max-width:20rem}
.airmail .hs{width:clamp(11rem,21vw,21rem);rotate:2deg;grid-row:1/3;grid-column:2;position:relative;z-index:1}
.airmail .hs .stamp{padding:24px}
.airmail .hs img,.airmail .hs .none{display:block;width:100%;aspect-ratio:4/4.9;object-fit:cover;background:var(--accent)}
.airmail .hs img{filter:grayscale(1) brightness(1.55) contrast(1.1);mix-blend-mode:multiply}
.airmail .hs .duo{background:color-mix(in srgb,var(--secondary),#fff 45%)}
.airmail .hs p{display:flex;justify-content:space-between;gap:1rem;font-weight:800;margin-top:.7rem;line-height:1.1}
.airmail .mark{position:absolute;z-index:2;right:clamp(8rem,17vw,17rem);top:clamp(.5rem,2vw,2rem);width:clamp(13rem,30vw,30rem);color:#15223a;opacity:.82;pointer-events:none;rotate:-9deg}
.airmail .mark text{font:800 22px "Libre Franklin",sans-serif;fill:currentColor;letter-spacing:.04em}
.airmail h1{grid-column:1/-1;align-self:end;font-size:min(15.5vw,calc(150vw/var(--n)),36vh);line-height:.86;color:var(--secondary);position:relative;z-index:1;padding-bottom:.1em}
.airmail .to{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:1rem 3rem;align-items:center;border-top:3px solid var(--secondary);padding-top:1rem}
.airmail .role{font-size:clamp(1.3rem,2.2vw,2rem);font-weight:700;line-height:1.15;margin-right:auto}
.airmail h2{font-size:clamp(3rem,8vw,7rem);line-height:.9;color:var(--secondary);margin-bottom:clamp(1.8rem,4vw,3.2rem)}
.airmail h3{font-size:1.75rem;line-height:1.05}
.airmail .sheet{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:0;gap:1.4rem;align-items:start}
.airmail .sheet>*{grid-column:span 4}
.airmail .sheet>.big{grid-column:span 8}
.airmail .sheet .stamp{display:flex;flex-direction:column;height:100%}
.airmail .sheet .cover{aspect-ratio:4/3.2;background:var(--ac)}
.airmail .sheet .big .cover{aspect-ratio:16/7.95}
.airmail .sheet .cover svg{width:100%;height:100%;display:block}
.airmail .sheet h3{font-size:clamp(1.7rem,2.5vw,2.4rem);margin:1rem 0 .5rem;color:var(--ac)}
.airmail .sec-about{background:var(--secondary);color:#fff;--textSecondary:#fff}
.airmail .sec-about h2{color:var(--accent)}
.airmail .sec-about .g{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:2.6rem 5rem;align-items:start}
.airmail .say{font-size:clamp(1.6rem,2.7vw,2.5rem);line-height:1.2;font-weight:600}
.airmail .yrs b{font-family:var(--display),serif;font-size:3.4rem;line-height:1;color:var(--accent)}
.airmail .shots{position:relative}
.airmail .shots .stamp img{display:block;width:100%;aspect-ratio:1.15;object-fit:cover}
.airmail .set{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.6rem,1fr));gap:1rem}
.airmail .set .stamp{padding:18px;text-align:center;line-height:1.2;height:100%}
.airmail .set svg{display:block;width:100%;background:var(--ac);margin-bottom:.8rem}
.airmail .set b{display:block;font-weight:800}
.airmail .cards{display:grid;gap:1.8rem}
.airmail .pc{background:var(--cardBackground);color:#15223a;--textSecondary:#475470;box-shadow:0 10px 24px rgba(20,30,60,.18);display:grid;grid-template-columns:minmax(0,1.5fr) 2px minmax(0,1fr);gap:2rem;padding:clamp(1.4rem,3vw,2.4rem);width:min(100%,62rem)}
.airmail .pc:nth-child(even){margin-left:auto}
.airmail .pc::before{content:"";background:var(--secondary);order:1}
.airmail .pc .xb{order:0}
.airmail .pc .addr{order:2;position:relative;padding-top:6.4rem}
.airmail .pc .addr p,.airmail .pc .addr h3{border-bottom:1px solid #9aa6bd;padding:.35rem 0}
.airmail .pc .addr svg{position:absolute;right:0;top:-.6rem;width:7rem;color:var(--ac);rotate:12deg}
.airmail .pc .addr svg text{font:800 30px "Libre Franklin",sans-serif;fill:currentColor}
.airmail .sec-services{background:var(--accent);color:#15223a;--textSecondary:#15223a}
.airmail .sec-services .items{gap:0 4rem}
.airmail .svc{border-top:3px solid currentColor;padding:1.4rem 0 2rem}
.airmail .svc-price b{font-size:1.7rem}
.airmail .quote blockquote{font-family:var(--display),serif;font-size:clamp(1.8rem,3vw,2.7rem);line-height:1.15;color:var(--secondary)}
.airmail .trio>.mini{background:var(--cardBackground);color:#15223a;--textSecondary:#475470;padding:2.4rem 1.7rem 1.8rem;border:0;position:relative}
.airmail .trio>.mini::before{content:"";position:absolute;inset:0 0 auto;height:12px;background:var(--stripe)}
.airmail .mini>h2{font-size:2.1rem}
.airmail .sec-contact{background:var(--cardBackground);color:#15223a;--textSecondary:#475470;padding-top:clamp(9rem,20vw,19rem)}
.airmail .flap{position:absolute;inset:0 0 auto;width:100%;height:clamp(7rem,17vw,16rem);filter:drop-shadow(0 6px 8px rgba(20,30,60,.25))}
.airmail .seal{position:absolute;left:50%;top:clamp(3.4rem,10vw,9.6rem);width:clamp(5.500rem,12vw,11rem);translate:-50% 0}
.airmail .form{--onPrimary:#fff;--cardBackground:#fff;--cardBorder:#7d8aa5}
@media(max-width:800px){
.airmail .env,.airmail .face{min-height:0}
.airmail .env{padding:14px}
.airmail .face{grid-template-columns:minmax(0,1fr);min-height:78svh}
.airmail .hs{grid-column:1;grid-row:2;justify-self:end;width:62vw}
.airmail .mark{right:auto;left:-1rem;top:7.5rem;width:16rem}
.airmail h1{font-size:min(21vw,calc(76vw/(var(--w)*.56)))}
.airmail .sheet>*,.airmail .sheet>.big{grid-column:1/-1}
.airmail .sheet .big .cover{aspect-ratio:4/3.2}
.airmail .sec-about .g{grid-template-columns:minmax(0,1fr)}
.airmail .pc{grid-template-columns:minmax(0,1fr)}.airmail .pc::before{display:none}.airmail .pc .addr{order:-1}
.airmail .set{grid-template-columns:repeat(2,minmax(0,1fr))}
}
/* testimonials */
.airmail .sec-testimonials .items{gap:2.5rem 3rem;padding-top:.5rem}
.airmail .sec-testimonials .quote{background:#fffdf6;color:#22283a;--textSecondary:#4a5063;padding:1.8rem;box-shadow:0 14px 30px rgba(30,40,70,.18);rotate:-1.3deg;grid-template-columns:minmax(0,1fr);position:relative;border:10px solid #fff;min-height:17rem;align-content:space-between;background-image:linear-gradient(#cfd5e2 0 0),linear-gradient(#cfd5e2 0 0);background-size:42% 1px,42% 1px;background-position:92% calc(100% - 2rem),92% calc(100% - 4.2rem);background-repeat:no-repeat}
.airmail .sec-testimonials .quote:nth-child(even){rotate:1.4deg;margin-top:1.6rem}
@media(max-width:800px){.airmail .sec-testimonials .quote{background-image:none}}`;

const INKS = ["var(--primary)", "var(--secondary)", "#0f6b5c"];
/** Engraved rosette, like the security pattern on old stamps. */
const Rosette = ({ seed = "x", k = 0.6, c = "#fff" }) => {
  const rnd = seeded(seed);
  rnd();
  const lobes = 4 + (([...seed].reduce((t, c) => t + c.charCodeAt(0), 0) * 7) % 9);
  const depth = 0.16 + rnd() * 0.2;
  const ring = (R, ph) => `M${Array.from({ length: 121 }, (_, i) => { const a = (i / 120) * Math.PI * 2; const r = R * (1 + depth * Math.cos(a * lobes + ph)); return `${r1(Math.cos(a) * r)} ${r1(Math.sin(a) * r)}`; }).join("L")}Z`;
  const n = Math.round(5 + k * 13);
  return <g fill="none" stroke={c} strokeWidth="1.3">{Array.from({ length: n }, (_, i) => <path key={i} d={ring(12 + i * (72 / n), i * 0.42)} />)}</g>;
};
const Postmark = ({ year, place }) => <svg viewBox="-62 -62 124 124" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="3.4"><circle r="58" /><circle r="42" /></g><text textAnchor="middle" y="11">{year}</text>{Array.from({ length: 16 }, (_, i) => <circle key={i} r="2.6" cx={r1(Math.cos(i * 0.3927) * 50)} cy={r1(Math.sin(i * 0.3927) * 50)} fill="currentColor" />)}</svg>;

export function AirmailTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const place = d.profile.location || "";

  const map = {
    ...listSections(d, { services: "Postage", education: "Schooling", credentials: "Special delivery", testimonials: "Return post", publications: "Printed matter" }, { cta: "Send for this" }),
    hero: (
      <Sec id="hero" d={d}>
        <div className="env"><div className="face">
          <div className="from">{d.tagline ? <p>{d.tagline}</p> : null}<Available d={d} /></div>
          <div className="hs drop"><div className="stamp"><div className="duo">{d.avatar ? <Pic src={d.avatar} alt={d.name} eager /> : <svg className="none" viewBox="-100 -120 200 240" aria-hidden="true"><Rosette seed={d.name} k={1} c="var(--secondary)" /></svg>}</div><p><span>{place}</span>{d.about.yearsOfExperience ? <span>{d.about.yearsOfExperience}</span> : null}</p></div></div>
          {merged.showPostmark ? <svg className="mark" viewBox="0 0 420 190" aria-hidden="true"><defs><path id="airmail-arc" d="M28 95a67 67 0 0 1 134 0" /></defs><g fill="none" stroke="currentColor" strokeWidth="4"><circle cx="95" cy="95" r="88" /><circle cx="95" cy="95" r="54" strokeWidth="2.5" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M186 ${45 + i * 25}q28-16 56 0t56 0 56 0 56 0`} />)}</g><text><textPath href="#airmail-arc" startOffset="50%" textAnchor="middle">{place.split(",")[0].slice(0, 18)}</textPath></text><text x="95" y="103" textAnchor="middle" style={{ fontSize: 26 }}>{new Date().getFullYear()}</text></svg> : null}
          <h1 style={{ "--n": Math.max(9, d.name.length), "--w": Math.max(4, ...words(d.name).map((w) => w.length)) }}>{d.name}</h1>
          <div className="to"><p className="role">{d.headline}</p><Resume d={d} className="cta" /></div>
        </div></div>
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="A sheet of work">
        <div className="sheet">{d.projects.map((p, i) => <article key={i} className={`drop ${i % 4 === 0 || i % 4 === 3 ? "big" : ""}`} style={{ "--ac": INKS[i % 3] }}><div className="stamp"><Cover p={p} view={view} art={<svg viewBox="-150 -80 300 160" preserveAspectRatio="xMidYMid slice"><g transform="scale(1.7)"><Rosette seed={p.title} k={1} /></g></svg>} /><h3>{p.title}</h3><ProjectBits p={p} view={view} visit="Open" /></div></article>)}</div>
      </Sec>
    ) : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="Dear reader,"><div className={d.photo ? "g" : ""}><Story d={d} />{d.photo ? <div className="shots drop"><div className="stamp"><Pic src={d.photo} alt="" /></div></div> : null}</div></Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="The full set"><div className="set">{d.skills.map((s, i) => <div className="drop" key={i} style={{ "--ac": INKS[i % 3] }}><div className="stamp"><svg viewBox="-104 -104 208 208" aria-hidden="true"><Rosette seed={s.name} k={strength(s)} /></svg><b>{s.name}</b><small>{s.category}</small><Level s={s} bar={false} /></div></div>)}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Postcards"><div className="cards">{d.experience.map((x, i) => <article className="pc" key={i} style={{ "--ac": INKS[i % 3] }}><XpBits x={x} /><div className="addr"><Postmark year={(String(x.startDate || "").match(/\d{4}/) || [""])[0]} /><h3>{x.role}</h3><p>{x.company}</p><p>{span(x)}</p></div></article>)}</div></Sec> : null,
    contact: <Contact send="Post it" d={d} title="Write back" before={<><svg className="flap" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H1440L760 240Q720 262 680 240Z" fill="var(--background)" /></svg><svg className="seal" viewBox="-100 -100 200 200" aria-hidden="true"><path d="M0-92C30-98 52-78 74-60C100-40 90-10 92 14C94 44 66 60 48 78C26 98-8 90-34 86C-66 82-78 54-90 28C-102-4-84-32-66-56C-48-80-26-88 0-92Z" fill="var(--primary)" /><circle r="62" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="5" /><text textAnchor="middle" y="27" fill="#fff" style={{ font: "700 78px var(--display),serif" }}>{(d.name.trim()[0] || "").toUpperCase()}</text></svg></>} />,
  };

  return (
    <Shell name="airmail" css={CSS} fonts={["Libre Franklin", merged.displayFont]} vars={displayVars(merged)} view={view} viewport={previewViewport}>
      <Nav d={d} max={5} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
