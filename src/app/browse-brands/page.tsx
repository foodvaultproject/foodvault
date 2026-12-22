import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowseBrandsQueryRedirect } from "@/components/browse-brands/BrowseBrandsQueryRedirect";
import { BrowseBrandsView } from "@/components/browse-brands/BrowseBrandsView";
import { isConsumerNavRestructureEnabled } from "@/lib/consumer-nav-restructure";
import { loadBrowseBrandsPageDataStatic } from "@/lib/member/browse-brands-page-static";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Browse Brands",
  description:
    "Discover participating FoodVault partner brands and unlock member savings across New Zealand.",
  robots: { index: false, follow: false },
};

export default async function BrowseBrandsPage() {
  if (isConsumerNavRestructureEnabled()) {
    return (
      <Suspense fallback={null}>
        <BrowseBrandsQueryRedirect />
      </Suspense>
    );
  }

  const data = await loadBrowseBrandsPageDataStatic({});

  return (
    <Suspense fallback={null}>
      <BrowseBrandsView
        featured={data.featured}
        initialExplore={data.initialExplore}
        initialTotal={data.initialTotal}
        initialLocalExplore={data.initialLocalExplore}
        initialLocalTotal={data.initialLocalTotal}
        canFavorite={data.canFavorite}
        favoritedPartnerIds={data.favoritedPartnerIds}
      />
    </Suspense>
  );
}
