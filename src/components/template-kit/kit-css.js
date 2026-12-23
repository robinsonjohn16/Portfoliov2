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
.tk .brand{display:inline-flex;align-items:center;gap:.6rem;min-height:44px;line-height:1.1;min-width:0}
.tk .brand>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-block:.25em}
.tk .brand-mark{height:26px;width:auto;max-width:90px;object-fit:contain}
.tk .nav-links{display:flex;gap:1.4rem;margin-left:auto}
.tk .nav-links a{padding:.6rem 0;white-space:nowrap}
.tk .nav-cta{white-space:nowrap}
.tk .nav-btn{display:none;min-height:44px;padding:0 .4rem}
.tk .nav-more .nav-btn{display:inline-block}
.tk .nav-panel{position:fixed;inset:0;z-index:90;background:var(--background);color:var(--text);padding:1.25rem;overflow:auto;display:flex;flex-direction:column}
.tk .nav-close{align-self:flex-end;min-height:44px;padding:0 .6rem}
.tk .nav-list{margin:auto 0;display:grid;gap:.35rem;justify-items:start;font-size:clamp(1.6rem,7vw,2.6rem);line-height:1.2}
.tk .nav-list a{padding:.25rem 0;min-height:44px}
.tk .nav-list .cta{margin-top:1.2rem;font-size:1.05rem;padding:.8rem 1.3rem}
@media(max-width:900px){.tk .nav .nav-links,.tk .nav .nav-cta{display:none}.tk .nav-btn{display:inline-block;margin-left:auto}}
.tk .cover{display:block;position:relative;overflow:hidden;width:100%}
.tk .cover img{width:100%;height:100%;object-fit:cover}
.tk .play{position:absolute;inset:auto auto 14px 14px;width:44px;height:44px;border-radius:50%;background:var(--background);pointer-events:none}
.tk .play::after{content:"";position:absolute;left:17px;top:13px;border:9px solid transparent;border-left:14px solid var(--text);border-right:0}
.tk .thumbs{display:flex;flex-wrap:wrap;gap:8px}
.tk .thumbs button{width:72px;height:54px;overflow:hidden}
.tk .thumbs img{width:100%;height:100%;object-fit:cover}
.tk .pb{display:grid;gap:.95rem;justify-items:start}
.tk .pb-facts{display:flex;flex-wrap:wrap;gap:.6rem 1.8rem}
.tk .pb-facts dt{color:var(--textSecondary);font-size:.9375rem}
.tk .pb-tags{display:flex;flex-wrap:wrap;gap:.35rem .9rem;font-size:1rem}
.tk .pb-tags li{display:inline-flex;align-items:center;gap:.35rem}
.tk .pb-feat{font-weight:700}
.tk .pb-links{display:flex;flex-wrap:wrap;gap:.4rem 1.2rem}
.tk .pb-links a,.tk .cred-link{text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:2px;text-decoration-color:var(--primary);padding:.35rem 0;font-weight:600}
.tk .pb-links a,.tk .cred-link,.tk .svc-cta{display:inline-flex;align-items:center;min-height:44px}
@media(max-width:900px){.tk .reach a,.tk :is(h3,td) a{display:inline-flex;align-items:center;min-height:44px}}
.tk .pb-case summary{cursor:pointer;padding:.3rem 0}
.tk .pb-case p{white-space:pre-line;margin-top:.5rem}
.tk .xb{display:grid;gap:.6rem}
.tk .xb ul{display:grid;gap:.35rem;padding-left:1.1rem;list-style:disc}
.tk .xb-meta,.tk .edu-meta,.tk .cred-by,.tk .pub-by{color:var(--textSecondary)}
.tk .logo{display:inline-grid;place-items:center;overflow:hidden;flex:none}
.tk .logo img{width:100%;height:100%;object-fit:contain}
.tk .lvl{display:inline-flex;align-items:center;gap:.5rem;color:var(--textSecondary);font-size:.95rem}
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
.tk .reach{min-width:0}
.tk .reach a{padding:.3rem 0;max-width:100%;overflow-wrap:anywhere}
.tk .sec-hero :has(h1){min-width:0}
.tk .sec-hero{grid-template-columns:minmax(0,1fr)}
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
/* default rhythm; templates override it */
.tk .items{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:2.4rem 3rem}
.tk .story{display:grid;gap:1.5rem;justify-items:start}
.tk .copy{display:grid;gap:1rem;max-width:60ch}
.tk .contact-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,21rem),1fr));gap:3rem 5rem}
.tk .contact-grid .reach{margin-bottom:1.6rem}
.tk .sec-about .g>:only-child{grid-column:1/-1;max-width:60rem}
.tk p:empty,.tk .contact-grid:not(:has(a,p:not(:empty),li,form,input)){display:none}
.tk .look-flip .form{order:-1}
.tk .look-center{grid-template-columns:minmax(0,46rem);justify-content:center;gap:2.4rem}
.tk .look-center .contact-side{display:grid;justify-items:center;text-align:center}
.tk .look-center .reach{justify-items:center}
.tk .look-center .socials{justify-content:center}
.tk .look-wide{grid-template-columns:minmax(0,1fr) minmax(0,1.6fr)}
.tk .look-wide .contact-side{display:contents}
.tk .look-wide .reach{grid-column:1/-1;grid-template-columns:repeat(3,auto);justify-content:start;gap:.6rem 2.6rem;margin-bottom:0}
.tk .look-wide .reach .reach-mail{grid-column:1/-1;font-size:clamp(1.1rem,min(4.6vw,calc(150vw/var(--m,20))),4.4rem);line-height:1.05}
@media(max-width:800px){.tk .look-flip .form{order:0}.tk .look-wide{grid-template-columns:minmax(0,1fr);gap:2rem}.tk .look-wide .reach{grid-template-columns:minmax(0,1fr)}}
/* short sections share one row */
.tk .trio{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr));gap:clamp(1.5rem,3vw,3rem);padding:clamp(2.5rem,5vw,4.5rem) clamp(1rem,5vw,5rem);position:relative}
.tk .trio>.mini{padding:0}
.tk .mini>h2{font-size:clamp(1.7rem,2.5vw,2.5rem);line-height:1.02;margin:0 0 1.3rem;text-align:left}
.tk .mini .items{grid-template-columns:minmax(0,1fr);gap:1.5rem}
.tk .trio-1 .mini .items{grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr))}
.tk .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.tk .viewer{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.92);color:#fff;display:grid;grid-template-rows:1fr auto;padding:1rem;gap:1rem;outline:0}
.tk .viewer img{max-width:100%;max-height:calc(100dvh - 100px);margin:auto;object-fit:contain;pointer-events:none}
.tk .viewer p{margin:auto}
.tk .viewer-bar{display:flex;justify-content:center;align-items:center;gap:1.5rem;font:500 1rem system-ui,sans-serif}
.tk .viewer-bar button{min-height:44px;padding:0 .8rem}
@media(prefers-reduced-motion:reduce){.tk *,.tk *::before,.tk *::after{animation:none!important;transition:none!important}}
`;
