/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  // Force a single static-generation worker, matching 2-core CI agents.
  experimental: { cpus: 1 },
};
export default nextConfig;
