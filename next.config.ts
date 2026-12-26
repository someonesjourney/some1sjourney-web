import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  ...(process.env.NODE_ENV === "production"
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dooth0ops/**",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/app/manifest.json",
          destination: "/app/manifest.json",
        },
      ],
      afterFiles: [
      // Exact radio asset rewrites; no dynamic upstream URLs.
      {"source":"/journey-fm-media/yellow-chair.mp3","destination":"https://res.cloudinary.com/dooth0ops/video/upload/v1798080759/JourneyFM_0700_The_Yellow_Chair_ee91zf.mp3"},
      {"source":"/journey-fm-media/between-signals.mp3","destination":"https://res.cloudinary.com/dooth0ops/video/upload/v1798080724/FM_D01_00_bfijar.mp3"},
      {"source":"/journey-fm-media/who-are-you.mp3","destination":"https://res.cloudinary.com/dooth0ops/video/upload/v1798080718/FM_D01_01_pll3d2.mp3"},
      {"source":"/journey-fm-media/unsent-messages.mp3","destination":"https://res.cloudinary.com/dooth0ops/video/upload/v1798080711/FM_D01_02_w0xyn9.mp3"},
      {"source":"/journey-fm-media/first-episode.mp3","destination":"https://res.cloudinary.com/dooth0ops/video/upload/v1781314560/Some1sJourney_FM_Intro_with_Ep1_1_ujgipu.mp3"},
      {
        source: "/app",
        destination: "/app/index.html",
      },
      {
        source: "/app/:path*",
        destination: "/app/index.html",
      },
    ],
    };
  },
};

export default nextConfig;
