"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  ClipboardList,
  Mail,
  Menu,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useApp } from "./AppProvider";

const NAV_ITEMS = [
  {
    step: 1,
    href: "/profile",
    label: "Your Background",
    sublabel: "CV & Profile Extractor",
    icon: UserCheck,
  },
  {
    step: 2,
    href: "/startups",
    label: "Indian Startup Pool",
    sublabel: "25 Curated Startups",
    icon: Building2,
  },
  {
    step: 3,
    href: "/matches",
    label: "Matched Founders",
    sublabel: "Ranked & Explained",
    icon: Users,
  },
  {
    step: 4,
    href: "/compose",
    label: "Email Studio",
    sublabel: "Draft & Test Send",
    icon: Mail,
  },
  {
    step: 5,
    href: "/tracker",
    label: "Outreach Tracker",
    sublabel: "Pipeline & CSV Export",
    icon: ClipboardList,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { profile, startups, matches, outreach, loadSampleProfile } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const topScore = matches[0]?.score ?? null;

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200/80 px-4 py-5">
      <div>
        {/* Brand */}
        <Link
          href="/profile"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 px-2 pb-5 border-b border-slate-100"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold tracking-tight text-slate-900">
                Proofr Reach
              </span>
              <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
                India
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Mapped-style cold outreach
            </p>
          </div>
        </Link>

        {/* Workflow Steps */}
        <div className="mt-5">
          <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            5-Step Workflow
          </p>
          <nav className="mt-2.5 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (pathname === "/" && item.href === "/profile");

              let badge: string | null = null;
              if (item.href === "/startups") badge = String(startups.length);
              if (item.href === "/matches" && topScore) badge = `${topScore}% top`;
              if (item.href === "/tracker" && outreach.length > 0)
                badge = String(outreach.length);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`group flex items-center justify-between rounded-xl px-3 py-2.5 transition-all ${
                    isActive
                      ? "bg-indigo-50/90 text-indigo-950 ring-1 ring-indigo-200/80"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                        isActive
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-600 group-hover:bg-slate-200/70"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-semibold text-slate-400">
                          0{item.step}
                        </span>
                        <span className="truncate text-sm font-medium">
                          {item.label}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-slate-500">
                        {item.sublabel}
                      </p>
                    </div>
                  </div>
                  {badge && (
                    <span
                      className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isActive
                          ? "bg-indigo-100 text-indigo-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Safe Mode Card */}
      <div className="space-y-3">
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3">
          <div className="flex items-center gap-2 text-emerald-800">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span className="text-xs font-semibold">Zero Real Outreach</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-emerald-700">
            Safe sandbox mode active. Test emails only go to your own inbox—never to real founders.
          </p>
        </div>
        <div className="px-2 text-[11px] text-slate-400">
          Zero paid APIs · Local TF-IDF + NLP
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="truncate max-w-[180px] sm:max-w-none">
                    {profile.name || "Candidate"}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500">
                    {profile.skills.length} skills
                  </span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50/70 px-2.5 py-1 text-xs font-medium text-indigo-700">
                  <Building2 className="h-3.5 w-3.5" />
                  {startups.length} Indian Startups
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={loadSampleProfile}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span className="hidden sm:inline">Load Demo Candidate Profile</span>
                <span className="sm:hidden">Load Demo</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
