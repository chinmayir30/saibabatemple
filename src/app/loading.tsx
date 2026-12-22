export default function Loading() {
  return (
    <main
      className="mx-auto max-w-4xl px-6 py-16"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="h-5 w-40 animate-pulse rounded bg-[var(--line)]" />
      <div className="mt-4 h-10 w-3/4 animate-pulse rounded bg-[var(--line)]" />
      <div className="mt-6 h-4 w-full animate-pulse rounded bg-[var(--warm)]" />
      <div className="mt-3 h-4 w-5/6 animate-pulse rounded bg-[var(--warm)]" />
    </main>
  );
}
