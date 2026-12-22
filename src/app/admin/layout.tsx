import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Temple Admin",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-[#F9F3E8] text-[#2B1F18]">{children}</div>
  );
}
