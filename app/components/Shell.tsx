"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  api,
  clearSession,
  getStoredUser,
  getToken,
  type SessionUser,
} from "@/lib/apiClient";
import { Avatar } from "./Avatar";

export function Shell({
  title,
  children,
  showBack = false,
}: {
  title: string;
  children: React.ReactNode;
  showBack?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    setUser(getStoredUser());
    setReady(true);
  }, [router]);

  async function logout() {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore network errors on logout
    }
    clearSession();
    router.replace("/login");
  }

  if (!ready) {
    return (
      <div className="app">
        <div className="spinner">Loading…</div>
      </div>
    );
  }

  const navItems = [
    { href: "/", label: "Home", icon: "🏠" },
    { href: "/search", label: "Explore", icon: "🔍" },
    { href: user ? `/users/${user.id}` : "/", label: "Profile", icon: "👤" },
  ];

  return (
    <div className="app">
      <nav className="sidebar">
        <Link href="/" className="logo">
          𝕏
        </Link>
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`nav-item ${pathname === item.href ? "active" : ""}`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
        <div style={{ flex: 1 }} />
        {user && (
          <div className="nav-item" style={{ gap: 10 }}>
            <Avatar name={user.username} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 700 }}>
                {user.username}
              </div>
              <button
                onClick={logout}
                className="link"
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  fontSize: 13,
                }}
              >
                Log out
              </button>
            </div>
          </div>
        )}
      </nav>

      <main className="main">
        <div className="header">
          {showBack && (
            <button className="back-btn" onClick={() => router.back()}>
              ←
            </button>
          )}
          <span>{title}</span>
        </div>
        {children}
      </main>
    </div>
  );
}
