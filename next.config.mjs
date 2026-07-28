/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,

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
