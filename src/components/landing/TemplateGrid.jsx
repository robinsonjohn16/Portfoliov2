"use client";

import Image from "next/image";
import Link from "next/link";
import { MoveUpRight } from "lucide-react";

/** Alternating 5/7 spans, after the ui-layouts Condition Grid */
const SPANS = ["span-5", "span-7", "span-7", "span-5"];

/** Template showcase: each card is a picture of the template and opens its live sample. */
export default function TemplateGrid({ items = [] }) {
  return (
    <div className="tpl-grid" data-reveal>
      {items.slice(0, SPANS.length).map((item, i) => (
        <article key={item.machineName} className={`tpl-card ${SPANS[i]}`}>
          <Link href={`/demo?t=${item.machineName}`} className="tpl-card-link">
            <div className="tpl-card-media">
              <Image
                src={item.image}
                alt={`${item.name} template`}
                width={1200}
                height={900}
                className="tpl-card-img"
                sizes="(max-width: 640px) 100vw, 60vw"
              />
            </div>
            <div className="tpl-card-footer">
              <h3 className="tpl-card-pill">{item.name}</h3>
              <span className="tpl-card-go" aria-hidden="true">
                <MoveUpRight size={22} strokeWidth={2} />
              </span>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
