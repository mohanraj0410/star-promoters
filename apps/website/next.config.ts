import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@star-promoters/ui",
    "@star-promoters/design-tokens",
    "@star-promoters/utils",
    "@star-promoters/validation",
    "@star-promoters/types",
    "@star-promoters/api-client",
  ],
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: "/about/legal-approval-process",
        destination: "/legal-approvals",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
