"use client";

import { useEffect, useState } from "react";
import { GROCERY_LIST_CHANGE_EVENT } from "@/lib/commerce/grocery-list";
import {
  readGroceryListIfAuthenticated,
  resolveGroceryListAuthenticated,
} from "@/lib/commerce/grocery-list-access";

export function useVaultMarketGroceryCount() {
  const [count, setCount] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function sync() {
      const authenticated = await resolveGroceryListAuthenticated();
      if (cancelled) return;
      setCount(readGroceryListIfAuthenticated(authenticated).length);
      setReady(true);
    }

    const onExternalChange = () => {
      void sync();
    };

    void sync();
    window.addEventListener(GROCERY_LIST_CHANGE_EVENT, onExternalChange);
    window.addEventListener("storage", onExternalChange);
    return () => {
      cancelled = true;
      window.removeEventListener(GROCERY_LIST_CHANGE_EVENT, onExternalChange);
      window.removeEventListener("storage", onExternalChange);
    };
  }, []);

  return { count, ready };
}
