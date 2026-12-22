export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-[var(--gold-text)]">
        Stage 1 Foundation
      </p>
      <h1 className="mt-3 text-4xl font-semibold text-[var(--wine)]">
        Shiva Sai Baba Temple
      </h1>
      <p className="mt-4 text-[var(--muted)]">
        Application scaffold is running. Database, authentication, storage,
        public pages, CMS, bookings, payments, emails, and SEO will be added
        stage by stage.
      </p>
    </main>
  );
}
