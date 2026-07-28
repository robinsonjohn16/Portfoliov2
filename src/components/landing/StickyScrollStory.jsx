"use client";

/**
 * Sticky scroll panels — same structure as ui-layouts sticky scroll demo.
 * Each panel is h-screen + sticky top-0; middle panel rounds over the previous.
 */
export default function StickyScrollStory() {
  return (
    <div className="sticky-story">
      <article>
        <section className="sticky-panel sticky-panel--ink" style={{ zIndex: 1 }}>
          <div className="sticky-grid" aria-hidden="true" />
          <h1>
            I know exactly what you&apos;re
            <br />
            looking for. Scroll please ↓
          </h1>
        </section>

        <section className="sticky-panel sticky-panel--sand" style={{ zIndex: 2 }}>
          <div className="sticky-grid sticky-grid--dark" aria-hidden="true" />
          <h1>
            Drop a PDF — or describe yourself —
            <br />
            and we&apos;ll build the site for you.
          </h1>
        </section>

        <section className="sticky-panel sticky-panel--ink" style={{ zIndex: 3 }}>
          <div className="sticky-grid" aria-hidden="true" />
          <h1>
            Thanks for scrolling.
            <br />
            Now keep going for compositions ↑
          </h1>
        </section>
      </article>
    </div>
  );
}
