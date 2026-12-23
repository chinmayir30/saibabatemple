import { redirect } from "next/navigation";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import { getServerSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <div className="rounded-2xl border border-[#DFD3C0] bg-[#FFFDF8] p-7 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#855D23]">
              Temple Administration
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#2B1F18]">
              Authenticated Admin Session Active
            </h1>
            <p className="mt-2 text-sm text-[#5E5146]">
              Signed in as{" "}
              <span className="font-semibold text-[#2B1F18]">
                {session.email}
              </span>{" "}
              · Role:{" "}
              <span className="rounded bg-[#F9F3E8] px-2 py-0.5 font-mono text-xs font-semibold text-[#7A201A]">
                {session.role}
              </span>
            </p>
          </div>
          <AdminSignOutButton />
        </div>

        <div className="mt-6 rounded-lg border border-[#DFD3C0] bg-[#F9F3E8] p-4 text-sm leading-relaxed text-[#5E5146]">
          Stage 3 Auth &amp; Security shell is active (`__session` cookie,
          revocation check, Postgres RBAC verification, and `noindex` headers).
          Image uploads arrive in Stage 4 and modular CMS tabs arrive in Stage
          6.
        </div>
      </div>
    </main>
  );
}
