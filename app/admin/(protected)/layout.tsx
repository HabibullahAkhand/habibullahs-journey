import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_EMAIL } from "@/lib/utils";
import Sidebar from "@/components/admin/Sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // login page renders its own chrome — everything else requires the admin account.
  // (This is a defense-in-depth check; middleware.ts also enforces this on every request.)
  if (user && user.email !== ADMIN_EMAIL) {
    redirect("/admin/login?unauthorized=1");
  }

  if (!user) {
    // middleware normally catches this first; this is a fallback.
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-bg lg:flex">
      <Sidebar />
      <main className="flex-1 p-6 lg:p-10">{children}</main>
    </div>
  );
}
