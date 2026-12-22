import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[540px] px-4 py-20 text-center sm:px-6">
      <div className="bento-card rounded-[24px] p-10">
        <span className="card-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium text-ink-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          404
        </span>
        <h1 className="mt-4 text-[22px] font-semibold tracking-tight text-ink">
          Sayfa bulunamadı
        </h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-secondary">
          Bağlantı taşınmış veya kaldırılmış olabilir. Ana sayfaya ya da soru
          bankasına dönebilirsiniz.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link
            href="/"
            className="inline-flex h-9 items-center rounded-full bg-ink-btn px-5 text-[12px] font-medium text-ink-btn-fg transition-colors hover:bg-ink-btn-hover"
          >
            Ana sayfa
          </Link>
          <Link
            href="/sorular"
            className="card-pill inline-flex h-9 items-center rounded-full px-5 text-[12px] font-medium text-ink transition-colors hover:border-border-strong"
          >
            Soru bankası
          </Link>
        </div>
      </div>
    </div>
  );
}
