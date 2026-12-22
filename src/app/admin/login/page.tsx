import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export default function AdminLoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
      <div className="rounded-2xl border border-[#DFD3C0] bg-[#FFFDF8] p-7 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#855D23]">
          Shiva Sai Baba Temple
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#2B1F18]">
          Trustee Admin Sign In
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#5E5146]">
          Sign in with your authorized administrator account. Multi-factor
          authentication (MFA) will be required for{" "}
          <span className="font-semibold">super_admin</span> accounts in
          production.
        </p>

        <div className="mt-6">
          <AdminLoginForm />
        </div>
      </div>
    </main>
  );
}
