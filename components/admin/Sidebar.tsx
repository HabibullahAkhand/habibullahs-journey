"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/posts", label: "Posts" },
  { href: "/admin/posts/new", label: "New Post" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/settings", label: "Settings" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const navItems = (
    <>
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          onClick={() => setOpen(false)}
          className={`block rounded-lg px-4 py-2.5 font-mono text-xs uppercase tracking-widest transition-colors ${
            pathname === l.href
              ? "bg-green/10 text-green"
              : "text-muted hover:bg-card hover:text-ink"
          }`}
        >
          {l.label}
        </Link>
      ))}
      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="block rounded-lg px-4 py-2.5 font-mono text-xs uppercase tracking-widest text-muted hover:bg-card hover:text-ink"
      >
        View Website
      </a>
      <button
        onClick={logout}
        className="block w-full rounded-lg px-4 py-2.5 text-left font-mono text-xs uppercase tracking-widest text-muted hover:bg-card hover:text-red-400"
      >
        Logout
      </button>
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-border bg-bg-secondary px-5 py-4 lg:hidden">
        <span className="font-display text-lg text-ink">Admin</span>
        <button
          onClick={() => setOpen(!open)}
          className="rounded-md border border-border px-3 py-1.5 font-mono text-xs text-muted"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <div className="space-y-1 border-b border-border bg-bg-secondary p-4 lg:hidden">{navItems}</div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-border bg-bg-secondary p-5 lg:block">
        <p className="mb-8 px-4 font-display text-xl text-ink">Admin</p>
        <nav className="space-y-1">{navItems}</nav>
      </aside>
    </>
  );
}
