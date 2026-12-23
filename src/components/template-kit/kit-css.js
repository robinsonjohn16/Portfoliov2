/** Resets and working parts only. Colours come from the template's variables. */
export const KIT_CSS = `
.tk{position:relative;min-height:100vh;background:var(--background);color:var(--text);overflow-x:clip;-webkit-font-smoothing:antialiased;line-height:1.55}
.tk *,.tk *::before,.tk *::after{box-sizing:border-box}
.tk :where(h1,h2,h3){text-wrap:balance;overflow-wrap:break-word;margin:0}
.tk :where(p,li,dd,blockquote){overflow-wrap:anywhere}
.tk :where(p,ul,ol,dl,dd,figure,blockquote){margin:0;padding:0}
.tk :where(ul,ol){list-style:none}
.tk :where(a){color:inherit;text-decoration:none}
.tk :where(button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
.tk :where(address){font-style:normal}
.tk :where(img){display:block;max-width:100%}
.tk :where(a,button,summary,input,textarea,select):focus-visible{outline:3px solid var(--primary);outline-offset:3px}
.tk section[id]{scroll-margin-top:80px;position:relative}
.tk .nav{display:flex;align-items:center;gap:1.5rem}
.tk .brand{display:inline-flex;align-items:center;gap:.6rem;min-height:44px}
.tk .brand-mark{height:26px;width:auto;max-width:90px;object-fit:contain}
.tk .nav-links{display:flex;gap:1.4rem;margin-left:auto}
.tk .nav-links a{padding:.6rem 0;white-space:nowrap}
.tk .nav-cta{white-space:nowrap}
.tk .nav-btn{display:none;min-height:44px;padding:0 .4rem}
.tk .nav-more .nav-btn{display:inline-block}
.tk .nav-panel{position:fixed;inset:0;z-index:90;background:var(--background);color:var(--text);padding:1.25rem;overflow:auto;display:flex;flex-direction:column}
.tk .nav-close{align-self:flex-end;min-height:44px;padding:0 .6rem}
.tk .nav-list{margin:auto 0;display:grid;gap:.35rem;justify-items:start;font-size:clamp(1.6rem,7vw,2.6rem);line-height:1.2}
.tk .nav-list a{padding:.25rem 0}
.tk .nav-list .cta{margin-top:1.2rem;font-size:1.05rem;padding:.8rem 1.3rem}
@media(max-width:900px){.tk .nav-links,.tk .nav-cta{display:none}.tk .nav-btn{display:inline-block;margin-left:auto}}
.tk .cover{display:block;position:relative;overflow:hidden;width:100%}
.tk .cover img{width:100%;height:100%;object-fit:cover}
.tk .play{position:absolute;inset:auto auto 14px 14px;width:44px;height:44px;border-radius:50%;background:var(--background);pointer-events:none}
.tk .play::after{content:"";position:absolute;left:17px;top:13px;border:9px solid transparent;border-left:14px solid var(--text);border-right:0}
.tk .thumbs{display:flex;flex-wrap:wrap;gap:8px}
.tk .thumbs button{width:72px;height:54px;overflow:hidden}
.tk .thumbs img{width:100%;height:100%;object-fit:cover}
.tk .pb{display:grid;gap:.95rem;justify-items:start}
.tk .pb-facts{display:flex;flex-wrap:wrap;gap:.4rem 1.6rem;font-size:.92em}
.tk .pb-facts dt{color:var(--textSecondary);font-size:.86em}
.tk .pb-tags{display:flex;flex-wrap:wrap;gap:.35rem .9rem;font-size:.9em}
.tk .pb-tags li{display:inline-flex;align-items:center;gap:.35rem}
.tk .pb-feat{font-weight:700}
.tk .pb-links{display:flex;flex-wrap:wrap;gap:.4rem 1.2rem}
.tk .pb-links a,.tk .cred-link{text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:2px;text-decoration-color:var(--primary);padding:.35rem 0;font-weight:600}
.tk .pb-case summary{cursor:pointer;padding:.3rem 0}
.tk .pb-case p{white-space:pre-line;margin-top:.5rem}
.tk .xb{display:grid;gap:.6rem}
.tk .xb ul{display:grid;gap:.35rem;padding-left:1.1rem;list-style:disc}
.tk .xb-meta,.tk .edu-meta,.tk .cred-by,.tk .pub-by{color:var(--textSecondary)}
.tk .logo{display:inline-grid;place-items:center;overflow:hidden;flex:none}
.tk .logo img{width:100%;height:100%;object-fit:contain}
.tk .lvl{display:inline-flex;align-items:center;gap:.5rem;color:var(--textSecondary);font-size:.88em}
.tk .lvl-bar{display:inline-block;width:70px;height:5px;background:var(--cardBorder)}
.tk .lvl-bar i{display:block;height:100%;background:var(--primary)}
.tk .pub{display:flex;gap:1.1rem}
.tk .pub-pic{width:96px;height:96px;object-fit:cover;flex:none}
.tk .svc{display:flex;flex-direction:column;align-items:flex-start;gap:.7rem}
.tk .svc-price em{display:block;font-style:normal;color:var(--textSecondary);font-size:.92em}
.tk .svc-price b{font-size:1.3em}
.tk .svc-cta{margin-top:auto;padding:.4rem 0;font-weight:600;text-decoration:underline;text-underline-offset:4px;text-decoration-color:var(--primary);text-decoration-thickness:2px}
.tk .stars{display:inline-flex;gap:2px;color:var(--primary)}
.tk .stars svg:not(.on){opacity:.25}
.tk .quote{display:grid;gap:1rem;align-content:start}
.tk .quote figcaption{display:flex;align-items:center;gap:.8rem}
.tk .quote figcaption b,.tk .quote figcaption span span{display:block}
.tk .quote figcaption span span{color:var(--textSecondary);font-size:.92em}
.tk .quote-pic{width:48px;height:48px;object-fit:cover;border-radius:50%}
.tk .hl{display:grid;gap:.6rem}
.tk .hl li{display:flex;gap:.7rem;align-items:center}
.tk .socials{display:flex;flex-wrap:wrap;gap:.5rem}
.tk .socials a{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-width:44px;height:44px;border:1px solid var(--cardBorder)}
.tk .socials .wide a{padding:0 .9rem}
.tk .reach{display:grid;gap:.35rem;justify-items:start}
.tk .reach a{padding:.3rem 0}
.tk .foot{padding:2rem 0;font-size:.92rem}
.tk .form form label{color:inherit;font-size:.95rem;font-family:inherit}
.tk .form form label span{color:inherit}
.tk .form form input:not([type=radio]):not([type=checkbox]),.tk .form form textarea,.tk .form form select,.tk .form form label[class*=border-dashed]{background:var(--cardBackground);color:var(--formText,var(--text));border:1px solid var(--cardBorder);border-radius:var(--formRadius,0);font-size:1rem;font-family:inherit;min-height:46px;box-shadow:none}
.tk .form form label[class*=border-dashed]{border-style:dashed}
.tk .form form label svg{color:var(--primary)}
.tk .form form ::placeholder{color:var(--formMuted,var(--textSecondary));opacity:1}
.tk .form form :is(input,textarea,select):focus{border-color:var(--primary);outline:2px solid var(--primary);outline-offset:1px}
.tk .form form :is([type=radio],[type=checkbox]){accent-color:var(--primary);width:18px;height:18px}
.tk .form form button[type=submit]{background:var(--primary);color:var(--onPrimary,var(--background));border-radius:var(--formRadius,0);min-height:48px;font:inherit;font-weight:700;box-shadow:none;padding:.75rem 1.5rem}
.tk .form form label[class*=border-dashed]{padding:.6rem .9rem}
.tk .form form :is(input:not([type=radio]):not([type=checkbox]),textarea,select){padding:.6rem .85rem}
/* short sections: heading beside a compact list */
.tk .mini{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:1.4rem clamp(2rem,5vw,5rem);align-items:start;padding-block:clamp(2.2rem,4vw,3.6rem)}
.tk .mini>h2{font-size:clamp(1.9rem,3.4vw,3rem);line-height:1;margin:0;text-align:left}
@media(max-width:800px){.tk .mini{grid-template-columns:minmax(0,1fr)}}
.tk .viewer{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.92);color:#fff;display:grid;grid-template-rows:1fr auto;padding:1rem;gap:1rem;outline:0}
.tk .viewer img{max-width:100%;max-height:calc(100dvh - 100px);margin:auto;object-fit:contain;pointer-events:none}
.tk .viewer p{margin:auto}
.tk .viewer-bar{display:flex;justify-content:center;align-items:center;gap:1.5rem;font:500 1rem system-ui,sans-serif}
.tk .viewer-bar button{min-height:44px;padding:0 .8rem}
@media(prefers-reduced-motion:reduce){.tk *,.tk *::before,.tk *::after{animation:none!important;transition:none!important}}
`;
