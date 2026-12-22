"use client";

/** Static poster — never mounts WebGL in builder / template grid. */
export default function Preview(props: {
  portfolio?: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}) {
  const name = props.portfolio?.profile?.name || "Forgotten Hotel";
  const headline =
    props.portfolio?.profile?.headline ||
    props.portfolio?.profile?.tagline ||
    "Cinematic hotel check-in. Rooms become projects; reservation desk is contact.";
  const bg = props.customization?.backgroundColor || "#0a0806";
  const accent = props.customization?.textColor || "#e8d5a8";

  return (
    <div
      style={{
        minHeight: "100%",
        width: "100%",
        background: `radial-gradient(120% 80% at 50% 10%, ${accent}22, transparent 55%), linear-gradient(180deg, ${bg} 0%, #000 100%)`,
        color: accent,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        padding: "2rem",
        boxSizing: "border-box",
        fontFamily: "Georgia, 'Times New Roman', serif",
      }}
    >
      <p
        style={{
          margin: 0,
          opacity: 0.55,
          letterSpacing: "0.28em",
          textTransform: "uppercase",
          fontSize: 10,
        }}
      >
        Cinematic template
      </p>
      <h2
        style={{
          margin: "0.6rem 0 0.4rem",
          fontWeight: 500,
          fontSize: "clamp(1.6rem, 4vw, 2.4rem)",
          letterSpacing: "0.04em",
          lineHeight: 1.05,
        }}
      >
        {name}
      </h2>
      <p style={{ margin: 0, maxWidth: 420, opacity: 0.75, fontSize: 14, lineHeight: 1.45 }}>
        {headline}
      </p>
    </div>
  );
}
