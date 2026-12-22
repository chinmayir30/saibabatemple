"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";
import { signOutFirebaseClient } from "@/lib/auth/firebase-client";

export function AdminSignOutButton() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await apiFetch("/api/session", { method: "DELETE" });
      await signOutFirebaseClient();
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={signingOut}
      className="min-h-11 rounded-lg border border-[#7A201A] bg-[#FFFDF8] px-4 py-2 text-sm font-semibold text-[#7A201A] transition hover:bg-[#7A201A] hover:text-[#FFFDF8] disabled:opacity-60"
    >
      {signingOut ? "Signing out…" : "Sign out"}
    </button>
  );
}
