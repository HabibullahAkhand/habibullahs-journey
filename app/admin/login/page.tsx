"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ADMIN_EMAIL, SITE_NAME } from "@/lib/utils";

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <AdminLoginForm />
    </Suspense>
  );
}

function AdminLoginForm() {
  const searchParams = useSearchParams();
  const [unauthorized, setUnauthorized] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get("unauthorized") === "1") {
      setUnauthorized(true);
      // sign the wrong account out so a retry shows the account picker
      createClient().auth.signOut();
    }
  }, [searchParams]);

  const signIn = async () => {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/admin/dashboard`,
      },
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-6">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-8 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-green">{SITE_NAME}</p>
        <h1 className="mt-3 font-display text-2xl text-ink">Admin Login</h1>
        <p className="mt-2 text-sm text-muted">
          Sign in with the authorized Google account to manage the journal.
        </p>

        {unauthorized && (
          <div className="mt-6 rounded-xl border border-red-900/50 bg-red-950/30 p-4 text-left">
            <p className="text-sm text-red-400">
              Access denied. This account is not authorized to access the administration panel.
            </p>
            <p className="mt-1 font-mono text-[11px] text-muted">
              Only {ADMIN_EMAIL} can access this dashboard.
            </p>
          </div>
        )}

        <button
          onClick={signIn}
          disabled={loading}
          className="mt-8 flex w-full items-center justify-center gap-3 rounded-full bg-green px-6 py-3 font-mono text-xs uppercase tracking-widest text-bg transition-all hover:bg-green-bright disabled:opacity-60"
        >
          {loading ? "Redirecting…" : "Continue with Google"}
        </button>

        <a href="/" className="link-underline mt-8 block font-mono text-xs text-muted hover:text-green">
          ← Back to site
        </a>
      </div>
    </div>
  );
}
