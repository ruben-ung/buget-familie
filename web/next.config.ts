import type { NextConfig } from "next";

// Fully client-side app: data lives on the device, so a static export is enough.
const nextConfig: NextConfig = { output: "export", images: { unoptimized: true } };

export default nextConfig;
