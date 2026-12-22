import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-[var(--gold-text)]">
        404 — Page Not Found
      </p>
      <h1 className="mt-3 text-3xl font-semibold text-[var(--wine)]">
        This page could not be found
      </h1>
      <p className="mt-4 text-[var(--muted)]">
        The link you opened may have moved or no longer exists.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[var(--orange)] px-6 py-3 font-semibold text-white hover:bg-[#9c4615]"
      >
        Return to homepage
      </Link>
    </main>
  );
}
