/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // NEXT_PUBLIC_API_URL comes from .env. Deployments that set API_URL instead still work.
  env: process.env.API_URL ? { NEXT_PUBLIC_API_URL: process.env.API_URL.trim() } : {},

  outputFileTracingIncludes: {
    "/**": ["./public/hero/**/*", "./public/og-logo.png"],
  },

  images: {
    unoptimized: true,
    qualities: [50, 70, 75, 85, 90],
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },

  async redirects() {
    return [
      {
        source: "/shipping-policy",
        destination: "/support-and-policy/policy-shipping",
        permanent: true,
      },
      {
        source: "/return-policy",
        destination: "/support-and-policy/policy-return",
        permanent: true,
      },
      {
        source: "/terms",
        destination: "/support-and-policy/policy-terms-and-condition",
        permanent: true,
      },
      {
        source: "/terms-and-conditions",
        destination: "/support-and-policy/policy-terms-and-condition",
        permanent: true,
      },
      {
        source: "/privacy-policy",
        destination: "/support-and-policy/policy-privacy",
        permanent: true,
      },
      {
        source: "/support-and-policy/shipping",
        destination: "/support-and-policy/policy-shipping",
        permanent: true,
      },
      {
        source: "/support-and-policy/return",
        destination: "/support-and-policy/policy-return",
        permanent: true,
      },
      {
        source: "/support-and-policy/terms",
        destination: "/support-and-policy/policy-terms-and-condition",
        permanent: true,
      },
      {
        source: "/support-and-policy/terms-and-condition",
        destination: "/support-and-policy/policy-terms-and-condition",
        permanent: true,
      },
      {
        source: "/support-and-policy/policy-terms",
        destination: "/support-and-policy/policy-terms-and-condition",
        permanent: true,
      },
      {
        source: "/support-and-policy/privacy",
        destination: "/support-and-policy/policy-privacy",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
