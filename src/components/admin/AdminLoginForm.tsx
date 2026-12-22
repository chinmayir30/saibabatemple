"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { apiFetch } from "@/lib/api-client";
import {
  getFirebaseClientAuth,
  signOutFirebaseClient,
} from "@/lib/auth/firebase-client";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resetSending, setResetSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    setSubmitting(true);

    try {
      const auth = await getFirebaseClientAuth();
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const idToken = await credential.user.getIdToken(true);

      try {
        await apiFetch<{ authenticated: boolean }>("/api/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
        });
      } catch (sessionErr) {
        await signOutFirebaseClient();
        setErrorMessage(
          sessionErr instanceof Error
            ? sessionErr.message
            : "Unable to start administrator session."
        );
        return;
      }

      // Keep client Firebase Auth in browserSessionPersistence so direct
      // Storage uploads in Stage 4 pass storage.rules!
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String(err.code)
          : "";
      if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password" ||
        code === "auth/user-not-found"
      ) {
        setErrorMessage("Invalid email or password.");
      } else if (code === "auth/too-many-requests") {
        setErrorMessage(
          "Too many sign-in attempts. Please wait a few minutes and try again."
        );
      } else {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Unable to sign in right now. Please try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePasswordReset() {
    setErrorMessage(null);
    setInfoMessage(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setErrorMessage("Enter your admin email address first.");
      return;
    }

    setResetSending(true);
    try {
      const auth = await getFirebaseClientAuth();
      await sendPasswordResetEmail(auth, trimmed);
      setInfoMessage(
        "If an account exists for that email, a password reset link has been sent."
      );
    } catch {
      setInfoMessage(
        "If an account exists for that email, a password reset link has been sent."
      );
    } finally {
      setResetSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label
          htmlFor="admin-email"
          className="mb-1.5 block text-sm font-semibold text-[#2B1F18]"
        >
          Email address
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-h-11 w-full rounded-lg border border-[#8F775E] bg-[#FFFDF8] px-3.5 py-2.5 text-base text-[#2B1F18] focus:border-[#7A201A] focus:outline-none focus:ring-2 focus:ring-[#7A201A]/30"
          placeholder="trustee@example.org"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-1.5 block text-sm font-semibold text-[#2B1F18]"
        >
          Password
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="min-h-11 w-full rounded-lg border border-[#8F775E] bg-[#FFFDF8] px-3.5 py-2.5 text-base text-[#2B1F18] focus:border-[#7A201A] focus:outline-none focus:ring-2 focus:ring-[#7A201A]/30"
        />
      </div>

      <div aria-live="polite" className="min-h-6 text-sm">
        {errorMessage ? (
          <p className="rounded-md border border-red-300 bg-red-50 px-3 py-2 font-medium text-red-900">
            {errorMessage}
          </p>
        ) : null}
        {infoMessage ? (
          <p className="rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 font-medium text-emerald-900">
            {infoMessage}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={submitting || !email.trim() || !password}
        className="min-h-11 w-full rounded-lg bg-[#7A201A] px-4 py-2.5 text-base font-semibold text-[#FFFDF8] transition hover:bg-[#5E1712] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Signing in…" : "Sign in"}
      </button>

      <div className="flex items-center justify-between pt-1 text-sm">
        <button
          type="button"
          onClick={handlePasswordReset}
          disabled={resetSending}
          className="min-h-11 font-medium text-[#7A201A] underline underline-offset-4 hover:text-[#5E1712] disabled:opacity-60"
        >
          {resetSending ? "Sending reset link…" : "Forgot password?"}
        </button>
        <span className="text-[#5E5146]">Authorized trustees only</span>
      </div>
    </form>
  );
}
