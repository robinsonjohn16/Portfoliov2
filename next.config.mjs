/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,

  // Serve the static bundles in public/<name> at /<name>
  // (Next does not resolve directory index.html on its own).
  async rewrites() {
    return [
      { source: "/dungyov", destination: "/dungyov/index.html" },
      { source: "/test2", destination: "/test2/index.html" },
      { source: "/test", destination: "/test/index.html" },
    ];
  },

  // Customers' files are served from our own domain: never let a browser guess a
  // file's type, and never run anything inside an SVG that is opened directly.
  async headers() {
    const noFraming = [{ key: "X-Frame-Options", value: "SAMEORIGIN" }];
    return [
      { source: "/uploads/:path*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }] },
      {
        source: "/uploads/:path*.svg",
        headers: [
          { key: "Content-Security-Policy", value: "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; sandbox" },
        ],
      },
      { source: "/dashboard/:path*", headers: noFraming },
      { source: "/login", headers: noFraming },
      { source: "/confirm-delete-portfolio", headers: noFraming },
    ];
  },

  turbopack: {
    root: process.cwd(),
  },

  // Keep heavy Node-only packages out of the RSC bundle so they never get
  // shipped to the client even if accidentally imported in a shared file.
  serverExternalPackages: [
    "langchain",
    "@langchain/core",
    "@langchain/openai",
    "pdf-parse",
    "mammoth",
    "sharp",
    "puppeteer-core",
    "@sparticuz/chromium",
  ],

  images: {
    // Use a single-segment wildcard (*) for each protocol so Next.js can still
    // run its image optimiser. The previous "**" glob is not a valid remotePattern
    // value and causes the optimizer to be skipped entirely for external images.
    remotePatterns: [
      { protocol: "https", hostname: "*", pathname: "/**" },
      { protocol: "http", hostname: "*", pathname: "/**" },
    ],
  },
};

export default nextConfig;
