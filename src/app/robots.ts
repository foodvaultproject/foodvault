import type { MetadataRoute } from "next";
import { canonicalSiteOrigin, getAppMode } from "@/lib/app-mode";

const PUBLIC_PATHS = ["/", "/pantry", "/discover", "/faq"];
const PRIVATE_PATHS = ["/admin", "/api", "/account", "/checkout", "/order-success"];
const FOODVAULT_DIRECTORY_PATHS = [
  "/browse-brands",
  "/explore",
  "/partners",
  "/search",
  "/vault-market",
];

const FOODVAULT_MEMBER_AND_AFFILIATE_PATHS = [
  "/go",
  "/dashboard",
  "/membership",
  "/favorites",
];

export default function robots(): MetadataRoute.Robots {
  const mode = getAppMode();
  const origin = canonicalSiteOrigin(mode);
  const disallow =
    mode === "foodvault"
      ? [...PRIVATE_PATHS, ...FOODVAULT_DIRECTORY_PATHS, ...FOODVAULT_MEMBER_AND_AFFILIATE_PATHS]
      : PRIVATE_PATHS;

  return {
    rules: [
      {
        userAgent: ["Googlebot", "Bingbot", "OAI-SearchBot", "Claude-SearchBot", "PerplexityBot"],
        allow: PUBLIC_PATHS,
        disallow,
      },
      {
        userAgent: ["GPTBot", "ClaudeBot", "CCBot", "Bytespider", "Amazonbot"],
        disallow: "/",
      },
      {
        userAgent: "*",
        allow: "/",
        disallow,
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
  };
}
