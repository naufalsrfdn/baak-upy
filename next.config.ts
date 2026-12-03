import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next.js 16 matches hostname only (without protocol or port)
  allowedDevOrigins: [
    'localhost',
    '127.0.0.1',
    // Private LAN IPv4 ranges (Wi-Fi, Ethernet, mobile hotspot)
    '192.168.*.*',
    '10.*.*.*',
    '172.16.*.*',
    '172.17.*.*',
    '172.18.*.*',
    '172.19.*.*',
    '172.20.*.*',
    '172.21.*.*',
    '172.22.*.*',
    '172.23.*.*',
    '172.24.*.*',
    '172.25.*.*',
    '172.26.*.*',
    '172.27.*.*',
    '172.28.*.*',
    '172.29.*.*',
    '172.30.*.*',
    '172.31.*.*',
    // Ngrok & common HTTPS tunnel domains
    '*.ngrok-free.dev',
    '*.ngrok-free.app',
    '*.ngrok.app',
    '*.ngrok.io',
    '*.trycloudflare.com',
  ],
};

export default nextConfig;
