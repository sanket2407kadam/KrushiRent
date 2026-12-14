"use client";

import Link from "next/link";
import { ArrowUpRight, Leaf, Menu, Sprout } from "lucide-react";
import { useAuth } from "@/components/auth-provider";

const navigation = [
  { href: "/equipment", label: "Explore equipment" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/#for-owners", label: "For owners" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const { user, loading } = useAuth();
  const navItems = navigation;
  const displayName = user
    ? [user.first_name, user.last_name].filter(Boolean).join(" ").trim() || user.email
    : "";
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <>
      <div className="announcement">
        <Leaf aria-hidden="true" size={13} strokeWidth={1.8} />
        <span>Good tools. Shared locally. Better seasons for everyone.</span>
      </div>
      <header className="site-header">
        <div className="nav-wrap">
          <Link aria-label="KrushiRent home" className="brand" href="/">
            <span className="brand-mark">
              <Sprout aria-hidden="true" size={21} strokeWidth={1.8} />
            </span>
            <span className="brand-name">
              krushi<span>rent</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="main-nav">
            {navItems.map((item) => (
              <Link href={item.href} key={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="nav-actions">
            {!user && !loading && <Link className="button button-outline nav-sign-in" href="/login">Sign in</Link>}
            {user && (
              <Link className="nav-account" href="/dashboard/profile" aria-label={`Open profile for ${displayName}`}>
                <span className="nav-account-avatar" aria-hidden="true">{initials}</span>
                <span className="nav-account-name">{displayName}</span>
              </Link>
            )}
            {!user && !loading && (
              <Link className="button button-primary" href="/register">
                Join KrushiRent
                <ArrowUpRight aria-hidden="true" size={15} />
              </Link>
            )}
            <details className="mobile-menu">
              <summary aria-label="Open navigation">
                <Menu aria-hidden="true" size={20} />
                <span>Menu</span>
              </summary>
              <nav aria-label="Mobile navigation" className="mobile-nav">
                {user && <Link className="mobile-account-name" href="/dashboard/profile">Signed in as {displayName}</Link>}
                {navItems.map((item) => (
                  <Link href={item.href} key={item.href}>
                    {item.label}
                  </Link>
                ))}
                {!user && (
                  <>
                    <Link href="/login">Sign in</Link>
                    <Link href="/register">Create account</Link>
                  </>
                )}
              </nav>
            </details>
          </div>
        </div>
      </header>
    </>
  );
}
