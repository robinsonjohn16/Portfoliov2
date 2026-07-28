# New Template — workflow + AI prompt

## Who does what

| Step | Who | Output |
|---|---|---|
| 1. Design + build the UI | **External AI** (Claude / GPT / AI Studio) | `template.tsx`, `page.tsx`, `preview.tsx` + a **key declaration table** |
| 2. Turn that table into config | **Claude Code (me)** | `manifest.ts` + admin JSON, validated by script |
| 3. Register in admin panel | **You** | name, machine name, order, dark mode, cover image, paste JSON |

**Why split it.** The AI is good at layout and free to invent whatever knobs its design needs.
Config is the part that fails silently: undeclared keys are dropped on save, a preset missing
one color key is rejected, `type` must be one of six exact strings, and you need ≥6 presets
× every color key — 50+ hex values that must stay coherent. That is mechanical and
machine-checkable, so I generate it and verify with:

```bash
node scripts/validate-template-manifest.mjs <manifest.json> <machineName>
```

That script imports `src/lib/template-manifest.js` — the same validator the admin API runs — so
a pass means the paste will import cleanly. Exit 0 = good.

Once the files are on disk, audit the whole template against the contract:

```bash
npm run check-template <machineName>
```

Checks files, section ids, required helpers, star rendering, per-section field coverage
(errors on unhandled fields users will notice, warnings on the rest), dead schema aliases,
hardcoded colours, and the manifest — including keys declared but never read, and
`merged.x` reads with no matching key. Field names come from `PORTFOLIO_FIELD_CONTRACT`,
so it tracks the schema automatically.

Copy everything below the line into the AI. Fill the three placeholders first.

---

You are building a portfolio template for a Next.js 16 / React 19 SaaS ("Portfolify").
Templates are React components that receive one `portfolio` object from MongoDB and render a
full single-page website. You do NOT touch the database, API, or dashboard.

## 0. Brief

- `{{TEMPLATE_NAME}}` — display name, e.g. `Aurora`
- `{{MACHINE_NAME}}` — lowercase slug, `^[a-z][a-z0-9-]*$`, must equal the folder name, e.g. `aurora`
- `{{STYLE_BRIEF}}` — art direction, e.g. "dark editorial, oversized serif headings, full-bleed hero image, magazine grid for projects"

## 1. Deliverables

Three files under `src/components/templates/{{MACHINE_NAME}}/`:

| File | Content |
|---|---|
| `template.tsx` | `// @ts-nocheck` then `"use client"`, then the whole UI. Named export `{{TemplateName}}TemplateView` + a default export of the same |
| `page.tsx` | server wrapper, exact shape in §2 |
| `preview.tsx` | identical to `page.tsx` plus `"use client"` on line 1 |

Then, as the last thing in your answer, the **customization key declaration table** (§7).

Do **not** write `manifest.ts` — it is generated from your table. Write `template.tsx` as if it
already exists and imports cleanly:

```jsx
import { TEMPLATE_DEFAULT_CUSTOMIZATION, TEMPLATE_CUSTOMIZATION_FIELDS, TEMPLATE_COLOR_PRESETS } from './manifest';
export { TEMPLATE_DEFAULT_CUSTOMIZATION, TEMPLATE_CUSTOMIZATION_FIELDS, TEMPLATE_COLOR_PRESETS };
```

## 2. Runtime contract

`page.tsx` and `preview.tsx` are dynamically imported by path — the folder name IS the
`machineName`. Copy this exactly, substituting the name:

```tsx
// page.tsx
import { AuroraTemplateView } from "./template";

export default function AuroraTemplate(props: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  return <AuroraTemplateView {...props} />;
}
```

Props:

- `portfolio` — full document. Every field may be empty.
- `customization` — user overrides, already merged over the template defaults by the server, but merge again defensively.
- `isDarkMode` — a flag on the template's DB row describing the scheme this template ships with. Informational: colours come from `customization`, so use it at most for a `dark` class or an image-overlay decision. **Do not build a theme toggle** — users recolour via the customizer.
- `previewViewport` — set only inside the editor iframe. Use it to clamp width when a desktop-only layout would break, e.g. `previewViewport === 'mobile' ? 'max-w-[400px] mx-auto overflow-x-hidden' : ''`.

First line of the view component:

```jsx
const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
```

### Allowed imports — already installed, add nothing else

```jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';   // framer-motion v12
import { Icon } from '@iconify/react';
import Image from 'next/image';
import { Star, Mail, Phone, MapPin, /* … */ } from 'lucide-react';
import ContactFormRenderer from '@/components/ui/ContactFormRenderer';
import { SavedMedia } from '@/components/ui/SavedMedia';
import { isSectionVisible, getOrderedLiveSections, getSectionTitle } from '@/lib/portfolio-sections';
import { buildAutoNavLinks, resolveNavbar } from '@/lib/navbar';
import { resolvePortfolioLogo } from '@/lib/portfolio-brand-assets';
```

Also available if the style needs it: `gsap`, `three` + `@react-three/fiber` + `@react-three/drei`,
`lenis`, `clsx`. Styling is Tailwind v4 utility classes plus one inline `<style>` block for CSS
vars and a Google Fonts `@import`.

## 3. Sections — ids are fixed

```
hero  about  skills  projects  publications  services  experience  education  credentials  testimonials  contact
```

```jsx
const sectionsToRender = getOrderedLiveSections(portfolio?.sectionVisibility, portfolio?.sectionOrder);
const titles = portfolio?.sectionTitles || {};
const heading = (id, fallback) => getSectionTitle(titles, id, fallback);

const sectionMap = {
  hero:         <HeroBlock key="hero" profile={portfolio?.profile} projects={portfolio?.projects} merged={merged} />,
  about:        <AboutBlock key="about" about={portfolio?.about} merged={merged} heading={heading('about','About')} />,
  // …one entry per id above; `credentials` receives BOTH certifications and achievements
};

<main>
  {sectionsToRender.map((id) => isSectionVisible(portfolio?.sectionVisibility, id) ? sectionMap[id] : null)}
</main>
```

Rules:

- Every section element needs `id="<sectionId>"` **and** `data-section="<sectionId>"` — anchor scrolling and editor targeting depend on both.
- All 11 keys must exist in `sectionMap`. No missing sections, no extra ones.
- Every block starts with an empty guard: `if (!items || items.length === 0) return null;`
- Array sections sort by `order`: `[...items].sort((a,b) => (a.order ?? 0) - (b.order ?? 0))`
- Never hardcode a heading — always `heading('projects', 'Selected Work')`. Your fallback is a style choice; the user's override wins. `hero` is the exception: it shows `profile.name`, not a section title.

## 4. Data schema — every field, exact names

Nothing is required. Any string may be `""`, any array `[]`, any object `{}`. Guard with `?.`
and conditional rendering. **Never invent field names**, and never render placeholder or lorem
text for an empty field — omit the element.

```ts
portfolio = {
  id: string,                                  // pass to ContactFormRenderer
  title, description: string,
  status: "draft" | "published" | "archived",
  visibility: "public" | "unlisted" | "private",
  sectionVisibility: Record<sectionId, boolean>,
  sectionOrder: string[],                      // subset of the 11 ids
  sectionTitles: Record<sectionId, string>,    // user's custom H2 text

  profile: {
    name, headline, tagline: string,
    avatar: string|null,                       // main portrait / hero image
    logo: string|null,                         // brand mark — show in navbar when present
    location, email, phone, website: string,
    resumeUrl: string,                         // truthy → "Download CV" button
    availability: string,                      // e.g. "Open to work" → status pill
    languages: { name: string, level: string }[]
  },

  about: {
    summary: string,                           // short — treat as a pull quote
    description: string,                       // long — split on "\n\n" into <p> paragraphs
    aboutImage: string,                        // secondary photo beside the copy
    highlights: { text: string, icon: string }[],   // icon = Iconify id OR image URL
    yearsOfExperience: number|null              // stat badge, render "{n}+ Years"
  },

  skills: {
    name: string, level: string|number, category: string,
    icon: string,                              // Iconify id or image URL → <SavedMedia>
    order: number
  }[],
  // group by `category` (fallback "General").
  // level as string → text label; level as number → 0-100 bar. Support BOTH.

  projects: {
    title, slug, description: string,
    thumbnail: string,                         // PRIMARY card/cover image
    images: string[],                          // gallery, up to 6 — render ALL, not just [0]
    category: string,                          // build filter chips from distinct values
    client, role: string,
    mediaType: string,                         // "video" → play overlay
    videoUrl, externalUrl, liveUrl, githubUrl, caseStudy: string,
    tags: string[],
    technologies: { name: string, icon: string }[],   // icon → <SavedMedia>
    featured: boolean,                         // bigger grid cell + badge
    startDate, endDate: string,                // "YYYY-MM" — years via .split('-')[0]
    order: number
  }[],

  experience: {
    company, role, logo, location, type, description: string,
    achievements: string[],                    // bullet list
    startDate, endDate: string,
    currentlyWorking: boolean,                 // true → "Present" instead of endDate
    order: number
  }[],

  education: {
    institution, logo, degree, field, location,
    startDate, endDate, grade, description: string, order: number
  }[],

  certifications: {                            // renders inside the `credentials` section
    title, issuer, logo, issueDate, expiryDate, credentialUrl: string, order: number
  }[],
  achievements: {                              // ALSO inside `credentials`
    title, organization, description, date: string, order: number
  }[],

  testimonials: {
    name, role, company: string,
    avatar: string,                            // round photo
    message: string,                           // the quote
    rating: number|null,                       // 1–5 — see §5
    order: number
  }[],

  publications: {
    title, publisher, author, url, date, description: string,
    thumbnail: string, order: number
  }[],

  services: {
    title, description, price, priceUnit, timeline, ctaUrl: string,
    icon: string,                              // → <SavedMedia>
    order: number,
    hidden: boolean                            // skip the item when true
  }[],

  socialLinks: {
    github, linkedin, twitter, instagram, youtube, dribbble, behance, medium: string,
    customLinks: { label: string, url: string, icon: string }[]
  },

  navbar: { …see §6 },
  contactForm: {
    isEnabled: boolean,
    fields: { id, type, label, placeholder, required, options[], order }[]
  }
}
```

## 5. Star rating — mandatory behaviour

`testimonials[].rating` is a number 1–5 or `null`:

```jsx
{t.rating ? (
  <div className="flex gap-1">
    {Array.from({ length: 5 }).map((_, i) => (
      <Star key={i} size={16}
        className={i < t.rating ? "dynamic-accent-text fill-current" : "opacity-20"} />
    ))}
  </div>
) : null}
```

Always 5 star glyphs, filled up to `rating`, remainder dimmed. `rating === null` renders **no**
star row — never default to 5. `avatar`, `role`, `company` are each optional and independent.

## 6. Navbar

Never build nav links by hand:

```jsx
const nav = resolveNavbar(portfolio?.navbar || {}, portfolio, buildAutoNavLinks(portfolio));
// → { logoText, logoHref, showCta, ctaLabel, ctaHref, ctaOpenInNewTab,
//     navLinks: [{ id, label, href, openInNewTab }] }
```

`href` is `#sectionId`, an absolute URL, or `mailto:`. Handler:

```jsx
const handleNav = (item) => {
  const href = String(item?.href || '').trim();
  if (href.startsWith('#')) return document.getElementById(href.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  if (item?.openInNewTab || /^https?:\/\//i.test(href)) window.open(href, '_blank', 'noopener,noreferrer');
  else if (href) window.location.href = href;
};
```

Render `nav.logoText`, plus the brand mark beside it. Never read `profile.logo` directly — it
is `null` for every portfolio that has not uploaded one, which silently drops the mark. Resolve
it, so those portfolios get the platform logo instead:

```jsx
import { resolvePortfolioLogo } from '@/lib/portfolio-brand-assets';

const logoUrl = resolvePortfolioLogo(portfolio); // profile.logo, else the platform default
```

Render it with `object-contain`, not `object-cover` — brand marks are rarely square and get
cropped otherwise. Keep a non-image fallback (initial, monogram, icon) for when `SafeImage`
hits `onError`. Include a mobile hamburger and a full-screen overlay menu.

## 7. Customization — invent your own keys, then declare them

You are free to add any knobs `{{STYLE_BRIEF}}` needs — layout switches, overlay strength,
grain toggles, hero variants. Constraints, all of which exist because of how the config is
stored:

1. **Colour keys must end in `Color`, and nothing else may.** `heroOverlayColor` ✅,
   `accentTone` ❌ for a colour, `borderRadiusColor` ❌ for a size. Any key ending in `Color`
   is force-typed as a colour and must appear in all six presets.
2. **Read every knob through `merged.<key>`.** No hardcoded hex, font name, or radius anywhere
   in the JSX. If a value is not in the table, it is not customizable and must not vary.
3. **Type must be one of exactly:** `color`, `text`, `url`, `boolean`, `number`, `select`.
   `select` requires an explicit option list. Nothing else exists.
4. **Never use** `logoUrl`, `faviconUrl`, `ogImageUrl` — deprecated, stripped on import.
   Brand images come from `portfolio.profile.logo` and `portfolio.seo.ogImage`.
5. Aim for **8–14 keys**. Below 3 is rejected as incomplete; above ~16 the customizer sidebar
   becomes unusable.
6. A sensible baseline to extend: `primaryColor`, `secondaryColor`, `accentColor`,
   `backgroundColor`, `textColor`, `textSecondaryColor`, `cardBackgroundColor`,
   `cardBorderColor`, `fontFamily` (select), `borderRadius` (select), plus 1–3 switches of
   your own.

Wire every value through CSS vars in one inline `<style>` block, then use helper classes, so
edits apply live in the editor iframe:

```jsx
<style>{`
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600&display=swap');
  :root{--primary:${merged.primaryColor};--bg:${merged.backgroundColor};--text:${merged.textColor};
        --text-muted:${merged.textSecondaryColor};--card-bg:${merged.cardBackgroundColor};
        --card-border:${merged.cardBorderColor};--radius:${merged.borderRadius};}
  .dynamic-primary-bg{background-color:var(--primary)!important}
  .dynamic-text-muted{color:var(--text-muted)!important}
  /* …one class per var… */
  @media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}
`}</style>
```

Values that cannot become a CSS var (a `select` that swaps layout, a `boolean` that toggles a
grain overlay) are read directly in JSX: `merged.showGrain && <GrainLayer />`.

### Required final output — the declaration table

End your answer with this exact table, one row per key, no exceptions:

| key | type | options / range | proposed default | what it controls |
|---|---|---|---|---|
| `primaryColor` | color | — | `#E11D48` | CTA fills, active nav, link hover |
| `fontFamily` | select | Inter, Outfit, Playfair Display | `Playfair Display` | all headings and body |
| `heroOverlayStrength` | number | 0–1 step 0.05 | `0.55` | dark scrim over the hero image |
| `showGrain` | boolean | — | `true` | film-grain layer over the whole page |

Then one line naming your **palette intent** — e.g. "dark, high-contrast, single warm accent" —
so six coherent colour presets can be authored from it.

## 8. Cover image (template picker thumbnail)

Not part of your code. It is `Template.image`, uploaded by an admin. In your output, state the
spec you designed for:

- **4:3 landscape, 1200×900** (card renders it at 800×600), JPEG / PNG / WebP / GIF
- A desktop hero screenshot of the finished template filled with realistic content, no browser chrome
- Must match your default palette — it is the only preview a user sees before selecting

Do not read a cover image from `customization`. Portfolio images come only from
`profile.avatar`, `profile.logo`, `about.aboutImage`, `projects[].thumbnail` / `images[]`, and
the `logo` / `thumbnail` fields listed in §4.

## 9. Images and icons

- `next/image` with `fill` + `unoptimized`, inside a `relative` parent. Uploads are local paths and remote hosts are unconfigured, so `unoptimized` avoids the loader error.
- Wrap every `<Image>` in a small `SafeImage` helper with `onError` → decorative fallback; URLs can 404.
- Any `icon` field (skills, services, highlights, technologies, customLinks) is either an Iconify id (`logos:react`) or an image URL. Always render with `<SavedMedia value={x.icon} label={x.name} size={20} />` — never `<Icon icon={…}>` on user data.
- `profile.avatar` doubles as the hero image in image-led designs; fall back to `projects[0].thumbnail`.
- Every image field is optional and most are `null` on a fresh portfolio. Chain a fallback before rendering — `profile.logo` → `resolvePortfolioLogo(portfolio)`, `about.aboutImage` → `profile.avatar`, `projects[].thumbnail` → `images[0]`, entry `logo` → a lettermark. A section that renders nothing because one field was empty reads as broken, not minimal.

### Render everything the dashboard collects

If a field accepts N values, show N. The dashboard's project Gallery uploader takes **6 images**
on top of the cover — a template that renders only `thumbnail || images[0]` silently discards up
to six uploads the user deliberately made, and they have no way to tell why.

Treat cover + gallery as one de-duplicated list, since `thumbnail` is often also `images[0]`:

```jsx
function galleryOf(p) {
  const list = [p?.thumbnail, ...(Array.isArray(p?.images) ? p.images : [])];
  return Array.from(new Set(list.filter(Boolean)));
}
```

Render `[0]` as the card cover, the rest as a thumbnail strip, and open a full-screen lightbox on
click. A lightbox is required if you render a gallery at all — thumbnails at 64×48 are not a way
to look at a screenshot. It must support: `Escape` to close, `←`/`→` to page, a click on the
backdrop to close, `document.body.style.overflow = 'hidden'` while open (restore the previous
value on unmount, do not assume it was `''`), `role="dialog"` + `aria-modal="true"`, and
`object-contain` so tall screenshots are not cropped.

Two failure modes worth naming, both silent:
- Absolutely-positioned overlays on top of a clickable cover (play badge, "Featured" pill, image
  counter) intercept the click. Mark every one `pointer-events-none`.
- Wrapping the cover `<Image>` in a `<button>` after the fact breaks nothing visually, so it is
  easy to ship the strip and never notice the cover itself stopped opening.

Apply the same rule to every repeatable field, not just galleries: `tags[]`, `technologies[]`,
`achievements[]`, `languages[]`, and `customLinks[]` are all uncapped in the dashboard. Truncate
with a visible `+N` affordance if the layout demands it — never by slicing the array silently.

## 10. Contact section

```jsx
{contactForm?.isEnabled && contactForm?.fields?.length > 0 && (
  <ContactFormRenderer portfolioId={portfolio?.id} contactForm={contactForm} />
)}
```

Render it as-is — do not rebuild the form or post anywhere yourself.

### You must re-skin the form, or it will clash

`ContactFormRenderer` is shared across every template and ships a **hardcoded slate/violet
palette** — `bg-white`, `border-slate-200`, `text-slate-900`, and a `bg-violet-600` submit
button. It reads none of your CSS variables. Drop it in unstyled and you get grey inputs and a
purple button sitting inside your palette, whatever that palette is.

Worse, its utilities carry `dark:` variants (`dark:bg-black/20`, `dark:text-white`). Tailwind's
`dark:` is **global** — it fires from a `.dark` anywhere up the tree, including the host app
shell, regardless of whether *your* template is in dark mode. A light template can render
near-black inputs through no fault of its own.

So every template must override it from its own `<style>` block, scoped to the contact section's
id. An id selector outranks the component's utility classes, so `!important` is only needed
where you are fighting a `dark:` variant (those are already `!important`-free but win on source
order):

```css
#contact form input,
#contact form textarea,
#contact form select{
  background-color:#fff!important;
  border-color:var(--card-border)!important;
  color:var(--text)!important;
  border-radius:calc(var(--radius) / 2);
}
#contact form input::placeholder{color:var(--text-muted)!important;opacity:.8}
#contact form input:focus{
  border-color:var(--primary)!important;
  box-shadow:0 0 0 3px color-mix(in srgb, var(--primary) 18%, transparent)!important;
}
#contact form label{color:var(--text)!important}
#contact form button[type="submit"]{background-color:var(--primary)!important}
/* dropzone + radio/checkbox */
#contact form label[class*="border-dashed"]{
  border-color:var(--card-border)!important;
  background-color:var(--soft-surface)!important;
}
#contact form input[type="radio"],
#contact form input[type="checkbox"]{accent-color:var(--primary)}
```

Cover all six surfaces the renderer paints — **text/email/textarea/select inputs, placeholders,
focus rings, labels, the submit button, and the file-upload dropzone**. The dropzone is the one
most often missed: it is a `<label>` with a dashed border and its own violet paperclip icon.

Check your work against a field set that includes a file upload, a select, and radios — not just
a name and email, which hides four of the six surfaces.

Alongside the form:
`profile.email` (`mailto:`), `profile.phone` (`tel:`), `profile.location`, the 8 known
`socialLinks` (only when truthy), and `socialLinks.customLinks` with their `SavedMedia` icons.
Close with `© {year} {profile.name}`.

### Social links need real icons

Never render a social link as a letter, an initial, or the bare platform name — `key.slice(0, 1)`
gives you a row of `G · L · T · I` that nobody can read. There is no lucide icon for several of
the eight platforms (Dribbble, Behance, Medium), so do not reach for `lucide-react` here. Map
every key to an Iconify `simple-icons` id and render through `SavedMedia`, which is already
imported for skills and services:

```jsx
const SOCIAL_META = {
  github:    { label: "GitHub",    icon: "simple-icons:github" },
  linkedin:  { label: "LinkedIn",  icon: "simple-icons:linkedin" },
  twitter:   { label: "Twitter",   icon: "simple-icons:x" },
  instagram: { label: "Instagram", icon: "simple-icons:instagram" },
  youtube:   { label: "YouTube",   icon: "simple-icons:youtube" },
  dribbble:  { label: "Dribbble",  icon: "simple-icons:dribbble" },
  behance:   { label: "Behance",   icon: "simple-icons:behance" },
  medium:    { label: "Medium",    icon: "simple-icons:medium" },
};

<a href={socialLinks[key]} target="_blank" rel="noreferrer"
   aria-label={SOCIAL_META[key].label} title={SOCIAL_META[key].label}>
  <SavedMedia value={SOCIAL_META[key].icon} label={SOCIAL_META[key].label} size={15} />
</a>
```

`simple-icons` is monochrome and inherits `currentColor`, so one set works on any palette the
user picks — `logos:` variants are full-colour and will clash on a coloured pill. Keep the tap
target at least 36×36 (`h-9 w-9`), and always set `aria-label`: the icon carries no text.

For `customLinks`, pass the user's `icon` straight to `SavedMedia` with an `ExternalLink`
`fallback` — that field is optional and frequently empty.

### Mark click events

The platform mounts one global analytics listener on every live portfolio page — you do not
import or call anything. It infers events from plain `<a>` tags (a `mailto:`/`tel:` href becomes
`contact_click`, a link matching `/resume|curriculum|\.pdf/` becomes `resume_download`), but two
cases need an explicit marker or the click is invisible to analytics:

- **Any `<button>`**, including a styled one that visually looks like a link. Inference only
  ever looks at `<a>` tags.
- **A link whose purpose the URL doesn't reveal** — a resume hosted on Drive/Dropbox/S3 has no
  `.pdf` in it and won't be inferred.

Add both attributes directly on the element:

```jsx
<button type="button" onClick={() => scrollToSection('contact')}
  data-analytics-event="contact_click" data-analytics-label="Hero — Get in touch">
  Get in touch
</button>
```

Valid `data-analytics-event` values: `contact_click`, `resume_download`, `project_click`,
`service_click`, `form_submit` (the last is already dispatched by `ContactFormRenderer` itself —
never add it yourself). Mark: every nav/hero/mobile-menu CTA button, the resume download link,
and any project cover or gallery thumbnail that opens on click.

## 11. Hard rules

1. No new dependencies, no `fetch`, no `localStorage`, no network calls, no analytics *of your
   own* — never call an endpoint or SDK yourself. The one exception: mark real actions with
   `data-analytics-event`/`data-analytics-label` (see "Mark click events" under §10) so the
   page-level listener the platform already mounts can see them. That's a plain HTML attribute,
   not a network call — it doesn't violate this rule.
2. No demo or lorem data anywhere — an empty portfolio must render a clean, non-broken page.
3. `template.tsx` starts with `// @ts-nocheck` then `"use client"`.
4. Responsive: mobile-first, real breakpoints, never a horizontal scroll.
5. Accessible: one `<h1>` (hero), `<h2>` per section, `alt` on images, `aria-label` on icon-only buttons, visible focus, honour `prefers-reduced-motion`.
6. `useEffect` scroll/resize listeners must be `{ passive: true }` and cleaned up on unmount.
7. List keys: prefer `item.slug || item.id`, else index.
8. Dates are strings like `"2024-03"` — never `new Date(...)` them; slice with `.split('-')[0]`.

## 12. Self-check before answering

- [ ] 3 files, folder name === `{{MACHINE_NAME}}`, no `manifest.ts`
- [ ] `page.tsx` / `preview.tsx` match §2 verbatim, names substituted
- [ ] All 11 section ids in `sectionMap`, each with `id` + `data-section`
- [ ] Every block returns `null` when its data is empty
- [ ] Testimonial stars: 5 rendered, filled to `rating`, hidden when `null`
- [ ] Navbar via `resolveNavbar`, headings via `getSectionTitle`, order via `getOrderedLiveSections`
- [ ] Every colour key ends in `Color`; no other key does
- [ ] Zero hardcoded colours / fonts / radii — all through `merged.*`
- [ ] Declaration table present, one row per key, plus the palette-intent line
- [ ] No field name outside §4 appears anywhere
- [ ] Navbar brand mark uses `resolvePortfolioLogo(portfolio)`, never `profile.logo` directly
- [ ] Every image field falls back before rendering — none silently renders nothing
- [ ] `projects[].images[]` renders in full (thumbnail strip + lightbox), not just `[0]`
- [ ] Contact form re-skinned per §10 — inputs, focus ring, label, submit button, and the
      file-upload dropzone all match `merged.*`, not the renderer's default slate/violet
- [ ] Social links render through `SavedMedia` + `simple-icons`, never an initial letter
- [ ] Every `<button>` that performs a trackable action carries `data-analytics-event`

Output the 3 files in full, then the declaration table, then the palette intent line, then the
cover-image spec. No commentary in between.

---

## After the AI answers

1. Save the 3 files to `src/components/templates/<machineName>/`.
2. Hand me the declaration table + palette intent. I generate `manifest.ts` and the admin JSON, then run:
   ```bash
   node scripts/validate-template-manifest.mjs <manifest.json> <machineName>   # config only
   npm run check-template <machineName>                                        # code + config
   ```
   Both exit 0 means the template honours the contract and the paste will import cleanly.
3. `npm run seed:essential` creates the DB row for any new template folder automatically (empty manifest, placeholder name).
4. Dashboard → Admin → Templates → select it: set display name, sort order, dark-mode flag, upload the 1200×900 cover, paste the JSON, save.
5. `npm run dev`, switch a portfolio to the template, and test with (a) a fully filled portfolio and (b) a blank one.
