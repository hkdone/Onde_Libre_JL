"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardCheck,
  Columns3,
  LogOut,
  Mic,
  Radio,
  TrendingUp,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Profile, ROLE_LABELS } from "@/lib/types";

interface AppShellProps {
  profile: Profile | null;
  children: React.ReactNode;
}

export function AppShell({ profile, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const isDirection = profile?.role === "direction";

  const navItems = [
    {
      href: "/episodes",
      label: "Épisodes & Pipeline",
      shortLabel: "Épisodes",
      icon: <Columns3 size={18} aria-hidden="true" />,
    },
    {
      href: "/invites",
      label: "Invités",
      shortLabel: "Invités",
      icon: <Users size={18} aria-hidden="true" />,
    },
    {
      href: "/pilotage",
      label: "Pilotage Direction",
      shortLabel: "Pilotage",
      icon: <TrendingUp size={18} aria-hidden="true" />,
    },
    ...(isDirection
      ? [
          {
            href: "/audience",
            label: "Audience & API",
            shortLabel: "Audience",
            icon: <Radio size={18} aria-hidden="true" />,
          },
        ]
      : [
          {
            href: "/directives",
            label: "Notes éditoriales",
            shortLabel: "Notes",
            icon: <ClipboardCheck size={18} aria-hidden="true" />,
          },
        ]),
  ];

  const roleLabel = profile ? ROLE_LABELS[profile.role] : "Compte en attente";

  return (
    <>
      <header className="mobile-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            className="brand-mark"
            style={{ width: 34, height: 34 }}
            aria-hidden="true"
          >
            <Mic size={18} />
          </div>
          <div>
            <div
              style={{
                fontFamily: "var(--font-display), Georgia, serif",
                fontWeight: 700,
                fontSize: 17,
                lineHeight: 1.1,
              }}
            >
              Onde Libre
            </div>
            <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
              {profile?.nom_complet || profile?.email || "Studio"} · {roleLabel}
            </div>
          </div>
        </div>
        <button
          type="button"
          className="btn"
          style={{ minHeight: 40, padding: "6px 10px" }}
          onClick={handleLogout}
          aria-label="Se déconnecter"
        >
          <LogOut size={16} aria-hidden="true" />
        </button>
      </header>

      <div className="app-shell">
        <aside className="sidebar" aria-label="Navigation principale">
          <div>
            <div className="brand">
              <div className="brand-mark" aria-hidden="true">
                <Mic size={22} />
              </div>
              <div>
                <div className="brand-name">Onde Libre</div>
                <div className="brand-sub">Studio Podcast · Nantes</div>
              </div>
            </div>

            <nav className="nav-list" aria-label="Écrans métier">
              {navItems.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="nav-btn"
                    aria-current={active ? "page" : undefined}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="user-card">
            <div>
              <strong>{profile?.nom_complet || "Collaborateur"}</strong>
            </div>
            <div
              style={{
                fontSize: 13,
                color: "var(--muted-foreground)",
                wordBreak: "break-word",
              }}
            >
              {profile?.email || "Non connecté"}
            </div>
            <span className="user-role-pill">{roleLabel}</span>
            <button
              type="button"
              className="btn"
              style={{ width: "100%", marginTop: 12, minHeight: 40 }}
              onClick={handleLogout}
            >
              <LogOut size={16} aria-hidden="true" />
              <span>Déconnexion</span>
            </button>
          </div>
        </aside>

        <main className="main" id="mainContent" tabIndex={-1}>
          {children}
        </main>
      </div>

      <nav
        className="bottom-nav has-four-tabs"
        aria-label="Navigation mobile"
      >
        <Link
          href="/episodes"
          className="bottom-nav-btn"
          aria-current={pathname.startsWith("/episodes") ? "page" : undefined}
        >
          <Columns3 size={20} aria-hidden="true" />
          <span>Épisodes</span>
        </Link>
        <Link
          href="/invites"
          className="bottom-nav-btn"
          aria-current={pathname.startsWith("/invites") ? "page" : undefined}
        >
          <Users size={20} aria-hidden="true" />
          <span>Invités</span>
        </Link>
        <span className="hinge-spacer" aria-hidden="true" />
        <Link
          href="/pilotage"
          className="bottom-nav-btn"
          aria-current={pathname.startsWith("/pilotage") ? "page" : undefined}
        >
          <TrendingUp size={20} aria-hidden="true" />
          <span>Pilotage</span>
        </Link>
        {isDirection ? (
          <Link
            href="/audience"
            className="bottom-nav-btn"
            aria-current={pathname.startsWith("/audience") ? "page" : undefined}
          >
            <Radio size={20} aria-hidden="true" />
            <span>Audience</span>
          </Link>
        ) : (
          <Link
            href="/directives"
            className="bottom-nav-btn"
            aria-current={
              pathname.startsWith("/directives") ? "page" : undefined
            }
          >
            <ClipboardCheck size={20} aria-hidden="true" />
            <span>Notes</span>
          </Link>
        )}
      </nav>
    </>
  );
}
