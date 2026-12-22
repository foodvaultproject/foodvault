"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CONSUMER_SEARCH_PATH } from "@/lib/consumer-nav-restructure";

const REDIRECT_KEYS = [
  "department",
  "subcategory",
  "mode",
  "region",
  "city",
  "venueType",
] as const;

export function BrowseBrandsQueryRedirect() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const redirectParams = new URLSearchParams();
    for (const key of REDIRECT_KEYS) {
      const value = searchParams.get(key);
      if (value) redirectParams.set(key, value);
    }
    const query = redirectParams.toString();
    router.replace(query ? `${CONSUMER_SEARCH_PATH}?${query}` : CONSUMER_SEARCH_PATH);
  }, [router, searchParams]);

  return null;
}
