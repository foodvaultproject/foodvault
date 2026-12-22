import type { Metadata } from "next";
import { Suspense } from "react";
import { ForgotPasswordQuery } from "@/components/auth/ForgotPasswordQuery";
import { isStockupMode } from "@/lib/app-mode";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Reset your FoodVault member or partner account password.",
};

function ForgotPasswordFallback() {
  return (
    <section className="bg-surface-lavender py-7 sm:py-10 md:py-12">
      <div className="mx-auto max-w-lg px-4 sm:px-6">
        <div className="h-80 animate-pulse rounded-lg border border-border bg-background" />
      </div>
    </section>
  );
}

export default function ForgotPasswordRoute() {
  return (
    <Suspense fallback={<ForgotPasswordFallback />}>
      <ForgotPasswordQuery stockup={isStockupMode()} />
    </Suspense>
  );
}
