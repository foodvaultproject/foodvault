import { getAuthSession } from "@/lib/auth";
import {
  readAuthStateHintClient,
  type AuthStateHint,
} from "@/lib/auth/session-hint";
import { clearGroceryList, readGroceryList } from "@/lib/commerce/grocery-list";
import type { GroceryListItem } from "@/types/commerce";

function isSignedInAuthHint(hint: AuthStateHint | null): boolean {
  return hint === "member" || hint === "partner" || hint === "affiliate";
}

function isGuestAuthHint(hint: AuthStateHint | null): boolean {
  return hint === "guest" || hint === "admin";
}

/** Clears persisted list when the session hint says the viewer is logged out. */
export function clearStaleGuestGroceryList(): void {
  if (typeof window === "undefined") return;
  const hint = readAuthStateHintClient();
  if (!isGuestAuthHint(hint)) return;
  if (readGroceryList().length > 0) {
    clearGroceryList();
  }
}

/**
 * Resolves whether grocery list storage should be shown for the current viewer.
 * Uses the auth cookie first so the header badge matches SSR on first paint.
 */
export async function resolveGroceryListAuthenticated(): Promise<boolean> {
  if (typeof window === "undefined") return false;

  const hint = readAuthStateHintClient();
  if (isGuestAuthHint(hint)) {
    clearStaleGuestGroceryList();
    return false;
  }
  if (isSignedInAuthHint(hint)) {
    return true;
  }

  const session = await getAuthSession();
  if (!session) {
    if (readGroceryList().length > 0) {
      clearGroceryList();
    }
    return false;
  }
  return true;
}

export function readGroceryListIfAuthenticated(authenticated: boolean): GroceryListItem[] {
  if (!authenticated) return [];
  return readGroceryList();
}