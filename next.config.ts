import type { NextConfig } from "next";
import createMDX from "@next/mdx";

// Cache Components는 OpenNext(Cloudflare)에서 아직 실험적 지원이라 MVP에서는 끈다.
// https://opennext.js.org/cloudflare
const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withMDX = createMDX({});

export default withMDX(nextConfig);

// 로컬 `next dev`에서 Cloudflare 바인딩(getCloudflareContext)을 쓰기 위한 설정
// https://opennext.js.org/cloudflare/get-started
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
