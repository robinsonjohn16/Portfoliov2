"use client";

import Image from "next/image";
import Link from "next/link";
import { MoveUpRight } from "lucide-react";

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1543508282-6319a3e2621f?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1605106715994-18d3fecffb98?w=1200&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1506792006437-256b665541e2?w=1200&auto=format&fit=crop",
];

/** Alternating 5/7 spans — ui-layouts Condition Grid */
const SPANS = ["span-5", "span-7", "span-7", "span-5", "span-5", "span-7"];

/**
 * Template showcase — Condition Grid from ui-layouts.
 * @see https://www.ui-layouts.com/components/grid
 */
export default function TemplateGrid({ items = [] }) {
  const cards = items.slice(0, 4).map((item, i) => ({
    id: item._id || item.id || item.name || String(i),
    name: item.name,
    image: item.image || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length],
    href: "/templates",
    span: SPANS[i] || "span-5",
  }));

  return (
    <div className="tpl-grid" data-reveal>
      {cards.map((card) => (
        <article key={card.id} className={`tpl-card ${card.span}`}>
          <Link href={card.href} className="tpl-card-link">
            <div className="tpl-card-media">
              <Image
                src={card.image}
                alt={card.name}
                width={1200}
                height={600}
                className="tpl-card-img"
                sizes="(max-width: 640px) 100vw, 60vw"
              />
            </div>
            <div className="tpl-card-footer">
              <h3 className="tpl-card-pill">{card.name}</h3>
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
