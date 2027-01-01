import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev server is opened as localhost and 127.0.0.1. Without this list
  // Next blocks its dev resources on 127.0.0.1 and the app never hydrates.
  allowedDevOrigins: ["127.0.0.1", "localhost"],
};

export default nextConfig;
