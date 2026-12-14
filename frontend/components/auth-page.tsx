import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Sprout } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export function AuthPage({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="auth-page section-wrap">
        <div className="auth-layout">
          <section className="auth-card" aria-label={eyebrow}>
            <div className="auth-card-header">
              <Link className="auth-back" href="/">
                <Sprout aria-hidden="true" size={16} /> KrushiRent
                <span>Marketplace</span>
              </Link>
              <span className="eyebrow"><span className="eyebrow-dot" />{eyebrow}</span>
            </div>
            <h1>{title}</h1>
            <p className="auth-description">{description}</p>
            {children}
          </section>
          <aside className="auth-story" aria-label="KrushiRent community">
            <Image
              alt="Farmers using machinery in a field"
              className="auth-story-image"
              fill
              priority
              sizes="(max-width: 760px) 100vw, 44vw"
              src="/images/women-farmers-blue-tractor.jpg"
            />
            <div className="auth-story-shade" />
            <div className="auth-story-topline">
              <span><Sprout aria-hidden="true" size={14} /> Local farm network</span>
            </div>
            <div className="auth-story-content">
              <span className="auth-story-kicker">Built for Indian farms</span>
              <h2>The right tools.<br /><em>The right season.</em></h2>
              <p>Find trusted equipment nearby or earn by sharing the machines you already own.</p>
              <div className="auth-story-proof">
                <ShieldCheck aria-hidden="true" size={16} />
                Verified owners and transparent rental details
              </div>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
