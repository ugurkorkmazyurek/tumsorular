import { Plus } from "lucide-react";
import type { FaqItem } from "@/lib/types";

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  return (
    <div className="bento-card divide-y divide-border rounded-[24px] px-5 sm:px-6">
      {items.map((item) => (
        <details key={item.question} className="group py-4 sm:py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-[14px] font-medium text-ink">
            <span>{item.question}</span>
            <span className="card-pill inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors group-open:bg-ink-btn group-open:text-ink-btn-fg">
              <Plus
                className="h-3.5 w-3.5 transition-transform duration-200 group-open:rotate-45"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </span>
          </summary>
          <p className="mt-2.5 pr-8 text-[13px] leading-relaxed text-ink-secondary">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
