"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter, usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/nav-data";

export default function Navbar() {
  const supabase = createClient();
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user) {
        supabase.from("profiles").select("role").eq("id", data.user.id).single()
          .then(({ data: p }) => setRole(p?.role ?? null));
      }
    });
  }, [pathname]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null); setRole(null);
    router.push("/"); router.refresh();
  }

  return (
    <>
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-800">
        <strong>Important:</strong> Bar Council compliance deadline approaching. Verify your enrollment today.{" "}
        <Link href="/services/lawyer-consultation" className="underline font-medium">Consult an expert →</Link>
      </div>

      <header ref={navRef} className="bg-white border-b border-stone-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center h-14 gap-4">

            <Link href="/" className="flex items-center gap-2 shrink-0">
              <span className="text-xl">⚖️</span>
              <span className="font-bold text-stone-900 text-base tracking-tight">Vakeel360</span>
            </Link>

            <Link
              href="/services/lawyer-consultation"
              className="hidden lg:inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-500 text-stone-900 text-xs font-semibold px-4 py-2 rounded-md transition shrink-0"
            >
              Consult an Expert ▾
            </Link>

            <nav className="hidden lg:flex items-center gap-0 flex-1">
              {NAV_ITEMS.map((nav) => (
                <div key={nav.label} className="relative">
                  <button
                    onMouseEnter={() => setOpenMenu(nav.label)}
                    onClick={() => setOpenMenu(openMenu === nav.label ? null : nav.label)}
                    className={`flex items-center gap-1 px-3 py-4 text-sm font-medium transition border-b-2 whitespace-nowrap ${
                      openMenu === nav.label
                        ? "text-amber-600 border-amber-500"
                        : "text-stone-700 border-transparent hover:text-amber-600"
                    }`}
                  >
                    {nav.label}
                    <svg className={`w-3 h-3 transition-transform ${openMenu === nav.label ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                  </button>
                </div>
              ))}
            </nav>

            <div className="hidden lg:flex items-center gap-3 ml-auto shrink-0">
              {!user ? (
                <>
                  <Link href="/auth/login" className="text-sm text-stone-600 hover:text-stone-900 font-medium border border-stone-300 px-4 py-1.5 rounded-md">Login</Link>
                  <Link href="/auth/signup" className="text-sm bg-stone-900 text-white px-4 py-1.5 rounded-md font-medium">Sign up free</Link>
                </>
              ) : (
                <>
                  {role === "admin" && <Link href="/admin/verifications" className="text-xs text-stone-500 hover:text-stone-800">Admin</Link>}
                  {role === "lawyer" && <Link href="/dashboard/lawyer" className="text-xs text-stone-500 hover:text-stone-800">Dashboard</Link>}
                  <button onClick={signOut} className="text-sm border border-stone-200 px-3 py-1.5 rounded-md text-stone-500 hover:text-stone-900">Sign out</button>
                </>
              )}
            </div>

            <button className="lg:hidden ml-auto text-stone-700 p-1" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen
                ? <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                : <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
              }
            </button>
          </div>
        </div>

        {/* Mega dropdown */}
        {openMenu && (
          <div
            className="absolute left-0 right-0 bg-white border-t border-stone-100 shadow-2xl z-50"
            onMouseLeave={() => setOpenMenu(null)}
          >
            <div className="max-w-7xl mx-auto px-8 py-7">
              {NAV_ITEMS.filter((n) => n.label === openMenu).map((nav) => (
                <div
                  key={nav.label}
                  className="grid gap-8"
                  style={{ gridTemplateColumns: `repeat(${nav.categories.length}, minmax(0, 1fr))` }}
                >
                  {nav.categories.map((cat) => (
                    <div key={cat.label}>
                      <p className="text-xs font-semibold text-stone-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                        <span>{cat.icon}</span>{cat.label}
                      </p>
                      <ul className="space-y-0.5">
                        {cat.items.map((item) => (
                          <li key={item.slug}>
                            <Link
                              href={`/services/${item.slug}`}
                              className="group flex flex-col px-2 py-2 rounded-md hover:bg-amber-50 transition"
                            >
                              <span className="text-sm font-medium text-stone-800 group-hover:text-amber-700 leading-snug">{item.label}</span>
                              {item.description && (
                                <span className="text-xs text-stone-400 mt-0.5 leading-snug">{item.description}</span>
                              )}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-[88px] bg-white z-40 overflow-y-auto border-t">
          <div className="px-4 py-3 space-y-1">
            {NAV_ITEMS.map((nav) => (
              <div key={nav.label} className="border-b border-stone-100">
                <button
                  className="w-full flex items-center justify-between px-2 py-3 text-sm font-medium text-stone-800"
                  onClick={() => setMobileExpanded(mobileExpanded === nav.label ? null : nav.label)}
                >
                  {nav.label}
                  <svg className={`w-4 h-4 transition-transform ${mobileExpanded === nav.label ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </button>
                {mobileExpanded === nav.label && (
                  <div className="ml-2 mb-3 space-y-3">
                    {nav.categories.map((cat) => (
                      <div key={cat.label}>
                        <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide px-2 mb-1">{cat.icon} {cat.label}</p>
                        {cat.items.map((item) => (
                          <Link key={item.slug} href={`/services/${item.slug}`} className="block px-2 py-1.5 text-sm text-stone-700 hover:text-amber-700 hover:bg-amber-50 rounded">
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="pt-4 flex flex-col gap-2 pb-6">
              {!user ? (
                <>
                  <Link href="/auth/login" className="text-center border border-stone-300 rounded-md py-2.5 text-sm font-medium">Login</Link>
                  <Link href="/auth/signup" className="text-center bg-stone-900 text-white rounded-md py-2.5 text-sm font-medium">Sign up free</Link>
                </>
              ) : (
                <button onClick={signOut} className="text-center border border-stone-200 rounded-md py-2.5 text-sm text-stone-500">Sign out</button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
