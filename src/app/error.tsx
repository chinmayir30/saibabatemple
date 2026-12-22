"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-[var(--gold-text)]">
        Temporary Issue
      </p>
      <h1 className="mt-3 text-3xl font-semibold text-[var(--wine)]">
        Unable to load this page right now
      </h1>
      <p className="mt-4 text-[var(--muted)]">
        Please try again in a moment. Official temple timings and details are
        never replaced with placeholder data when a service is unavailable.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-8 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[var(--orange)] px-6 py-3 font-semibold text-white hover:bg-[#9c4615]"
      >
        Try again
      </button>
    </main>
  );
}
