"use client";

import { Menu, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/sorular", label: "Sorular" },
  { href: "/kategoriler", label: "Kategoriler" },
  { href: "/soru-coz", label: "Test Çöz" },
];

interface BrandMarkProps {
  size?: "sm" | "md";
}

export function BrandMark({ size = "md" }: BrandMarkProps) {
  const dims = size === "sm" ? "h-7 w-7" : "h-10 w-10";
  const imgSizes = size === "sm" ? "28px" : "40px";

  return (
    <span className={`relative inline-flex shrink-0 ${dims}`}>
      <Image
        src="/images/logo-mascot.png"
        alt="TümSorular logosu"
        fill
        sizes={imgSizes}
        priority={size === "md"}
        className="object-contain"
      />
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-bg/90 backdrop-blur-xs">
      <div className="mx-auto flex h-[68px] max-w-[920px] items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 rounded-full py-1 pr-2 text-ink transition-opacity hover:opacity-85"
        >
          <BrandMark size="md" />
          <span className="text-[13.5px] font-semibold tracking-[0.14em] uppercase">
            TümSorular
          </span>
        </Link>

        <nav
          aria-label="Ana menü"
          className="card-pill hidden md:flex items-center gap-0.5 rounded-full p-1"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-ink-btn text-ink-btn-fg"
                    : "text-ink-secondary hover:text-ink hover:bg-surface-muted"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/sorular"
            aria-label="Sorularda ara"
            title="Sorularda ara"
            className="card-pill hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:border-border-strong"
          >
            <Search className="h-[15px] w-[15px]" strokeWidth={1.75} />
          </Link>

          <ThemeToggle />

          <Link
            href="/soru-coz"
            className="hidden sm:inline-flex h-9 items-center justify-center rounded-full bg-ink-btn px-4 text-[12px] font-medium text-ink-btn-fg transition-colors hover:bg-ink-btn-hover whitespace-nowrap"
          >
            Hızlı Test
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={menuOpen}
            className="card-pill inline-flex h-9 w-9 items-center justify-center rounded-full text-ink md:hidden cursor-pointer"
          >
            {menuOpen ? (
              <X className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mx-auto max-w-[920px] px-4 pb-3 md:hidden">
          <nav
            aria-label="Mobil menü"
            className="bento-card flex flex-col gap-1 rounded-[20px] p-2"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-full px-4 py-2.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? "bg-ink-btn text-ink-btn-fg"
                      : "text-ink-secondary hover:bg-surface-muted hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/sorular"
              onClick={() => setMenuOpen(false)}
              className="mt-1 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-[13px] text-ink-secondary"
            >
              <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Sorularda ara</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
