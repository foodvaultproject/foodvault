"use client";

import { useSearchParams } from "next/navigation";
import { ForgotPasswordPage } from "@/components/auth/ForgotPasswordPage";

export function ForgotPasswordQuery({ stockup }: { stockup: boolean }) {
  const params = useSearchParams();

  return (
    <ForgotPasswordPage
      initialEmail={params.get("email")?.trim() ?? ""}
      isPartner={params.get("account") === "partner"}
      initialError={params.get("error")}
      stockup={stockup}
    />
  );
}
