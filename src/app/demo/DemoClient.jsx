"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Monitor, Smartphone } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { TEMPLATES } from "@/lib/templates";
import "./demo.css";

/** Every template on one page: pick a cover, and its full sample site opens beside it. */
export default function DemoClient() {
  const router = useRouter();
  const params = useSearchParams();
  const list = useRef(null);
  const at = Math.max(0, TEMPLATES.findIndex((t) => t.machineName === params.get("t")));
  const phone = params.get("view") === "phone";
  const now = TEMPLATES[at];

  const href = (name, onPhone = phone) => `/demo?t=${name}${onPhone ? "&view=phone" : ""}`;
  const step = (by) => router.replace(href(TEMPLATES[(at + by + TEMPLATES.length) % TEMPLATES.length].machineName), { scroll: false });

  useEffect(() => {
    // Only the strip may move, never the page, so this does not use scrollIntoView.
    const box = list.current;
    const item = box?.querySelector("[aria-current]");
    if (!item) return;
    box.scrollTo({
      left: item.offsetLeft - (box.clientWidth - item.offsetWidth) / 2,
      top: item.offsetTop - (box.clientHeight - item.offsetHeight) / 2,
    });
  }, [at]);

  return (
    <div className="dm" data-view={phone ? "phone" : "desktop"}>
      <header className="dm-bar">
        <Link href="/" className="dm-home">{APP_CONFIG.appName}</Link>
        <div className="dm-now">
          <button type="button" onClick={() => step(-1)} aria-label="Previous template"><ChevronLeft size={20} aria-hidden="true" /></button>
          <h1 aria-live="polite">{now.name}</h1>
          <button type="button" onClick={() => step(1)} aria-label="Next template"><ChevronRight size={20} aria-hidden="true" /></button>
        </div>
        <div className="dm-view" role="group" aria-label="Screen size">
          <button type="button" aria-pressed={!phone} onClick={() => router.replace(href(now.machineName, false), { scroll: false })}><Monitor size={17} aria-hidden="true" />Desktop</button>
          <button type="button" aria-pressed={phone} onClick={() => router.replace(href(now.machineName, true), { scroll: false })}><Smartphone size={17} aria-hidden="true" />Phone</button>
        </div>
        <Link href={`/builder?template=${now.machineName}`} className="dm-use">Use this template</Link>
      </header>

      <nav className="dm-list" ref={list} aria-label={`All ${TEMPLATES.length} templates`}>
        {TEMPLATES.map((t, i) => (
          <Link key={t.machineName} href={href(t.machineName)} replace scroll={false} prefetch={false} aria-current={i === at ? "true" : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element -- covers are already small, fixed-size files */}
            <img src={t.image} alt="" width="240" height="180" loading="lazy" />
            <span>{t.name}</span>
          </Link>
        ))}
      </nav>

      <main className="dm-stage">
        <iframe key={now.machineName} src={`/template-demo/${now.machineName}`} title={`${now.name} sample site`} style={{ backgroundImage: `url(${now.image})` }} />
      </main>
    </div>
  );
}
