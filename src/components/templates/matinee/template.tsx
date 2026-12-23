// @ts-nocheck
"use client";

/** Matinee: film titles cut from paper with blunt scissors. Every shape is drawn from a seed, so no two are alike. */
import {
  Available, Contact, Cover, Level, Nav, Pic, ProjectBits, Resume, Sec, Sections, Shell, Story, XpBits,
  displayVars, hasAbout, listSections, r1, seeded, span, strength, usePortfolio, useViewer, words,
} from "@/components/template-kit";
import { TEMPLATE_DEFAULT_CUSTOMIZATION } from "./manifest";

const CSS = `
.matinee{--cardBorder:color-mix(in srgb,var(--text) 28%,var(--background))}
.matinee{font-family:"Josefin Sans",sans-serif;font-size:1.25rem;line-height:1.42;font-weight:500}
.matinee h1,.matinee h2,.matinee h3,.matinee .brand,.matinee .ht{font-family:var(--display),"Londrina Solid",sans-serif;font-weight:400;line-height:.9;letter-spacing:.005em}
.matinee .nav{position:absolute;inset:0 0 auto;z-index:6;padding:.6rem clamp(1rem,3vw,2.6rem);background:var(--text);color:var(--background)}
.matinee .nav-cta{background:var(--primary);color:var(--text)}
.matinee .nav-panel{color:var(--text)}
.matinee .brand{font-size:1.6rem}
.matinee .cta{background:var(--text);color:var(--background);padding:.75rem 1.5rem .6rem;display:inline-block;font-weight:700;clip-path:polygon(2% 9%,98% 0,100% 88%,3% 100%)}
.matinee .sec{padding:clamp(4.5rem,9vw,8.5rem) clamp(1rem,6vw,6rem);overflow:hidden}
.matinee .sec-hero{padding:0;min-height:max(100svh,42rem);background:var(--primary);color:var(--text)}
.matinee .sec-hero>svg{position:absolute;inset:0;width:100%;height:100%}
.matinee .bars{position:absolute;inset:0;display:flex}
.matinee .cut{position:absolute;right:7vw;top:15vh;width:min(37vw,64vh);aspect-ratio:.86;background:var(--cardBackground);clip-path:polygon(9% 3%,52% 0,94% 6%,100% 47%,93% 97%,48% 100%,4% 93%,0 41%);rotate:3deg}
.matinee .cut img{position:absolute;inset:5%;width:90%;height:90%;object-fit:cover;filter:grayscale(1) contrast(1.8) brightness(1.15);mix-blend-mode:multiply;clip-path:polygon(7% 5%,50% 0,95% 8%,100% 50%,91% 96%,46% 100%,5% 91%,0 44%)}
.matinee .hd{position:absolute;left:clamp(1rem,5vw,5rem);bottom:clamp(1.6rem,6vh,4rem);z-index:3;max-width:92vw}
.matinee h1{font-size:min(21vw,calc(112vw/var(--n)),42vh);line-height:.8;color:var(--cardBackground)}
.matinee h1 span{display:block;width:max-content}
.matinee h1 i{font-style:normal;display:inline-block}
.matinee .role{font-size:clamp(1.4rem,2.3vw,2.1rem);font-weight:700;line-height:1.1;margin-top:2.6rem}
.matinee .hd .row{display:flex;gap:1rem 2rem;flex-wrap:wrap;align-items:center;margin-top:1.1rem}
.matinee h2{font-size:clamp(4rem,12vw,11rem);line-height:.8;margin-bottom:clamp(1.8rem,4vw,3.4rem)}
.matinee h3{font-size:2.2rem}
.matinee .sec-projects{background:var(--text);color:var(--background);--textSecondary:var(--background)}
.matinee .bill{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(3rem,6vw,6rem) clamp(1.5rem,4vw,4rem)}
.matinee .film:nth-child(even){margin-top:clamp(0rem,8vw,8rem)}
.matinee .film .sheet{position:relative;aspect-ratio:3/4;background:var(--pc);color:var(--pi);overflow:hidden;margin-bottom:1.4rem}
.matinee .film .sheet>svg{position:absolute;inset:0;width:100%;height:100%}
.matinee .film .cover{position:absolute;inset:7% 8% 34%;width:auto;height:auto;background:var(--pi);clip-path:polygon(4% 8%,55% 0,97% 5%,100% 60%,94% 95%,40% 100%,2% 92%,0 40%)}
.matinee .film .cover img{filter:grayscale(1) contrast(1.6);mix-blend-mode:screen;opacity:.95}
.matinee .film .cover.ph{background:var(--pt)}
.matinee .film:nth-child(3n+2) .cover{inset:34% 8% 7%}
.matinee .film h3{position:absolute;left:8%;right:8%;bottom:6%;font-size:clamp(2.6rem,6.2vw,6rem);line-height:.82;color:var(--pt);z-index:2;pointer-events:none}
.matinee .film:nth-child(3n+2) h3{bottom:auto;top:6%}
.matinee .sec-about{background:var(--secondary);color:#fff}
.matinee .sec-about{--textSecondary:currentColor}
.matinee .sec-about .g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:3rem 5rem}
.matinee .sec-about .g>img{width:100%;aspect-ratio:.8;object-fit:cover;filter:grayscale(1) contrast(1.4);clip-path:polygon(6% 0,94% 5%,100% 55%,92% 100%,3% 95%,0 38%)}
.matinee .say{font-family:var(--display),sans-serif;font-size:clamp(2.2rem,4.3vw,4.2rem);line-height:.95}
.matinee .yrs b{font-family:var(--display),sans-serif;font-weight:400;font-size:4.6rem;line-height:.8}
.matinee .reel{display:grid;gap:.7rem}
.matinee .strip{display:flex;align-items:center;justify-content:space-between;gap:1rem;width:calc(38% + var(--s)*62%);background:var(--c);color:var(--ci);padding:.95rem clamp(1.2rem,3vw,2.6rem) .7rem;font-family:var(--display),sans-serif;font-size:clamp(1.7rem,3.8vw,3.5rem);line-height:1}
.matinee .strip small{font-family:"Josefin Sans",sans-serif;font-size:1.05rem;font-weight:600}
.matinee .sec-experience{background:var(--accent);color:var(--text);--textSecondary:var(--text);text-align:center}
.matinee .roll{display:grid;gap:3rem;max-width:44rem;margin:auto}
.matinee .roll .xb{justify-items:center}
.matinee .roll .xb ul{list-style:none;padding:0}
.matinee .roll h3{font-size:clamp(2.4rem,5vw,4.4rem)}
.matinee .sec-services .svc{padding:2.4rem 2rem 2rem;background:var(--cardBackground);clip-path:polygon(1% 3%,98% 0,100% 96%,3% 100%)}
.matinee .sec-services .svc:nth-child(even){clip-path:polygon(0 0,97% 4%,100% 100%,2% 95%)}
.matinee .svc-price b{font-family:var(--display),sans-serif;font-weight:400;font-size:2.3rem}
.matinee .sec-testimonials{background:var(--primary);color:var(--text);--textSecondary:var(--text)}
.matinee .quote blockquote{font-family:var(--display),sans-serif;font-size:clamp(2.1rem,3.7vw,3.5rem);line-height:.98}
.matinee .stars{color:var(--text)}
.matinee .trio{background:var(--text);color:var(--background);--textSecondary:var(--background);padding-block:4.5rem}
.matinee .mini>h2{font-size:3rem;color:var(--accent)}
.matinee .sec-contact{background:var(--text);color:var(--background);--textSecondary:var(--background);--cardBorder:var(--background)}
.matinee .sec-contact h2{color:var(--primary);font-size:clamp(5rem,20vw,19rem)}
.matinee .form{--cardBackground:var(--background);--formText:var(--text);--formMuted:var(--text);--onPrimary:var(--text)}
@media(max-width:800px){
.matinee .cut{right:-6vw;top:5.4rem;width:70vw}
.matinee h1{font-size:min(31vw,calc(150vw/var(--n)))}
.matinee .bill,.matinee .sec-about .g{grid-template-columns:minmax(0,1fr)}
.matinee .film h3{font-size:15vw}
.matinee .strip{width:calc(62% + var(--s)*38%)}
}
/* testimonials */
.matinee .sec-testimonials .items{grid-template-columns:minmax(0,1fr);gap:1.6rem}
.matinee .sec-testimonials .quote{background:var(--text);color:var(--cardBackground);--textSecondary:var(--cardBackground);padding:1.7rem clamp(1.6rem,5vw,5rem);clip-path:polygon(0 8%,99% 0,100% 90%,1.5% 100%);width:min(100%,64rem);rotate:-.7deg}
.matinee .sec-testimonials .quote:nth-child(even){margin-left:auto;background:var(--accent);color:#17110c;--textSecondary:#17110c;clip-path:polygon(1.5% 0,100% 7%,98.5% 100%,0 93%);rotate:.6deg}
.matinee .sec-testimonials .stars{color:inherit}
.matinee .sec-testimonials blockquote{font-size:clamp(1.8rem,4vw,3.4rem);line-height:1}
@media(max-height:480px){.matinee h1{font-size:min(14vw,30vh,calc(70vw/var(--n)))}.matinee .sec-hero{min-height:24rem}}
@media(max-height:480px){.matinee .sec-hero>svg{height:44%}.matinee .hd{max-width:62vw}}
/* contact form */
.matinee .sec-contact .form{background:var(--text);background:#f6e9cf;color:#17110c;--formText:#17110c;--formMuted:#17110c;--cardBackground:#fff;--cardBorder:#17110c;padding:3rem clamp(1.8rem,5vw,4rem);clip-path:polygon(0 2.5%,98.5% 0,100% 98%,1.5% 100%)}`;

const PAPERS = [["var(--primary)", "var(--text)", "var(--cardBackground)"], ["var(--accent)", "var(--text)", "var(--text)"], ["var(--cardBackground)", "var(--text)", "var(--primary)"], ["var(--secondary)", "var(--text)", "var(--cardBackground)"]];
/** Uneven bars that hang down or stand up, like a title sequence. */
const Bars = ({ seed, w = 1440, h = 900, n = 9, from = 0, fill }) => {
  const rnd = seeded(seed);
  return Array.from({ length: n }, (_, i) => { const x = (i / n) * w + rnd() * 20; const y = h * (0.12 + rnd() * 0.42); const b = (w / n) * (0.42 + rnd() * 0.3); const a = [x + rnd() * 9, x + b - rnd() * 9]; return <path key={i} fill={typeof fill === "function" ? fill(i) : fill} d={from ? `M${r1(x)} ${h}L${r1(a[0])} ${r1(h - y)}L${r1(a[1])} ${r1(h - y + rnd() * 26)}L${r1(x + b)} ${h}Z` : `M${r1(x)} 0L${r1(a[0])} ${r1(y)}L${r1(a[1])} ${r1(y - rnd() * 30)}L${r1(x + b)} 0Z`} />; });
};
const Figure = ({ i, c, k }) => [
  <g key="a"><Bars seed={`f${i}`} w={300} h={400} n={6} fill={c} /><circle cx="196" cy="214" r="62" fill={k} /></g>,
  <g key="b"><path d="M150 380L128 210L36 160L48 138L134 176L132 96L112 60L148 34L188 62L170 98L172 178L262 122L276 142L176 214L198 380L176 384L160 262L170 384Z" fill={c} /></g>,
  <g key="c">{[150, 122, 94, 66, 38].map((r, j) => <path key={r} d={`M${150 + r} 190L${150 + r * 0.6} ${190 + r * 0.86}L${150 - r * 0.45} ${190 + r}L${150 - r} ${190 + r * 0.1}L${150 - r * 0.62} ${190 - r * 0.8}L${150 + r * 0.35} ${190 - r}Z`} transform={`rotate(${j * 17} 150 190)`} fill={j % 2 ? k : c} />)}</g>,
  <g key="d"><path d="M0 400L66 60L120 74L104 400ZM140 400L150 150L206 138L200 400ZM232 400L226 220L290 206L300 400Z" fill={c} /><path d="M70 120l30 6-2 22-32-5ZM162 200l28-5v24l-29 2ZM240 262l30-6 1 24-30 4Z" fill={k} /></g>,
][i % 4];

export function MatineeTemplateView({ portfolio, customization, previewViewport }: any) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const d = usePortfolio(portfolio);
  const view = useViewer();
  const rnd = seeded(d.name);
  const longest = Math.max(5, ...words(d.name).map((w) => w.length));

  const map = {
    ...listSections(d, { services: "Tickets", education: "Prequel", credentials: "Awards", testimonials: "Reviews", publications: "Scripts" }, { cta: "Reserve" }),
    hero: (
      <Sec id="hero" d={d}>
        <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><Bars seed={`${d.name}bars`} n={10} fill={(i) => (i % 4 === 2 ? "var(--accent)" : "var(--text)")} /></svg>
        {d.avatar ? <div className="cut"><Pic src={d.avatar} alt={d.name} eager /></div> : null}
        <div className="hd">
          <h1 style={{ "--n": longest }} aria-label={d.name}>{words(d.name).map((w, i) => <span key={i} aria-hidden="true">{[...w].map((c, k) => <i key={k} style={merged.jitter ? { transform: `rotate(${r1((rnd() - 0.5) * 9)}deg) translateY(${r1((rnd() - 0.5) * 0.09)}em)` } : undefined}>{c}</i>)}</span>)}</h1>
          <p className="role">{d.headline}</p>
          <div className="row">{d.tagline ? <p>{d.tagline}</p> : null}<Resume d={d} className="cta" /><Available d={d} /></div>
        </div>
      </Sec>
    ),
    projects: d.projects.length ? (
      <Sec id="projects" d={d} title="Now showing">
        <div className="bill">{d.projects.map((p, i) => { const [pc, pi, pt] = PAPERS[i % 4]; return <article className="film" key={i} style={{ "--pc": pc, "--pi": pi, "--pt": pt }}><div className="sheet">{p.cover ? <Cover p={p} view={view} /> : <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Figure i={i} c="var(--pi)" k={PAPERS[(i + 1) % 4][0]} /></svg>}<h3>{p.title}</h3></div><ProjectBits p={p} view={view} visit="See the film" /></article>; })}</div>
      </Sec>
    ) : null,
    about: hasAbout(d) ? <Sec id="about" d={d} title="The plot"><div className={d.about.aboutImage && d.about.aboutImage !== d.avatar ? "g" : ""}>{d.about.aboutImage && d.about.aboutImage !== d.avatar ? <Pic src={d.about.aboutImage} alt="" /> : null}<Story d={d} /></div></Sec> : null,
    skills: d.skills.length ? <Sec id="skills" d={d} title="The cast"><div className="reel">{d.skills.map((s, i) => { const [c, , ci] = PAPERS[(i * 3) % 4]; const q = seeded(s.name); return <div className="strip" key={i} style={{ "--s": strength(s), "--c": i % 4 === 2 ? "var(--text)" : c, "--ci": i % 4 === 2 ? "var(--background)" : c === "var(--secondary)" ? "#fff" : "var(--text)", clipPath: `polygon(${r1(q() * 1.4)}% ${r1(q() * 12)}%,${r1(98.6 + q() * 1.4)}% ${r1(q() * 9)}%,${r1(97 + q() * 3)}% ${r1(90 + q() * 10)}%,${r1(q() * 1.5)}% ${r1(88 + q() * 12)}%)` }}><span>{s.name}</span><small>{s.category}</small><Level s={s} bar={false} /></div>; })}</div></Sec> : null,
    experience: d.experience.length ? <Sec id="experience" d={d} title="Credits"><div className="roll">{d.experience.map((x, i) => <article key={i}><p>{x.role}</p><h3>{x.company}</h3><p>{span(x)}</p><XpBits x={x} /></article>)}</div></Sec> : null,
    contact: <Contact send="Send to the director" d={d} title="The end" look="flip" />,
  };

  return (
    <Shell name="matinee" css={CSS} fonts={["Josefin Sans", merged.displayFont]} vars={displayVars(merged)} view={view} viewport={previewViewport}>
      <Nav d={d} max={4} />
      <Sections d={d} map={map} />
    </Shell>
  );
}
