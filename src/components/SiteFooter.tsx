import Link from "next/link";
import { BrandMark } from "./SiteHeader";

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-[920px] px-4 pb-10 pt-8 sm:px-6">
      <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-[11.5px] text-ink-muted sm:flex-row">
        <div className="flex items-center gap-2">
          <BrandMark size="sm" />
          <span className="font-medium text-ink-secondary">TümSorular</span>
          <span aria-hidden="true">·</span>
          <span>© 2026</span>
        </div>

        <nav
          aria-label="Alt menü"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1"
        >
          <Link href="/sorular" className="transition-colors hover:text-ink">
            Soru Bankası
          </Link>
          <Link href="/kategoriler" className="transition-colors hover:text-ink">
            Kategoriler
          </Link>
          <Link href="/soru-coz" className="transition-colors hover:text-ink">
            Test Çöz
          </Link>
          <a href="/sitemap.xml" className="transition-colors hover:text-ink">
            Sitemap
          </a>
          <a href="/robots.txt" className="transition-colors hover:text-ink">
            Robots
          </a>
        </nav>
      </div>
    </footer>
  );
}
