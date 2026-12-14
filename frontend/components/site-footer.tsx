import Link from "next/link";
import { Sprout } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div>
          <Link aria-label="KrushiRent home" className="brand footer-brand" href="/">
            <span className="brand-mark">
              <Sprout aria-hidden="true" size={21} strokeWidth={1.8} />
            </span>
            <span className="brand-name">
              krushi<span>rent</span>
            </span>
          </Link>
          <p className="footer-copy">
            A more connected way to find the equipment that keeps Indian farms
            moving.
          </p>
        </div>
        <nav aria-label="Footer navigation" className="footer-links">
          <Link href="/equipment">Equipment</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} KrushiRent</span>
        <span>Built for India’s farming communities</span>
      </div>
    </footer>
  );
}
