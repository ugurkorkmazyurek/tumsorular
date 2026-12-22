"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  ariaLabel: string;
  size?: "sm" | "md";
}

export function Select({
  value,
  onValueChange,
  options,
  placeholder,
  ariaLabel,
  size = "md",
}: SelectProps) {
  const triggerHeight = size === "sm" ? "h-8 px-3 text-[11.5px]" : "h-10 px-3.5 text-[12px]";

  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger
        aria-label={ariaLabel}
        className={`inline-flex items-center justify-between gap-2 whitespace-nowrap rounded-full border border-border bg-bg font-medium text-ink transition-colors hover:border-border-strong focus:outline-none focus-visible:border-border-strong cursor-pointer ${triggerHeight}`}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild>
          <ChevronDown
            className="h-3.5 w-3.5 shrink-0 text-ink-muted"
            strokeWidth={1.75}
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          align="end"
          className="z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[16px] border border-border bg-surface p-1 text-ink shadow-[0_8px_24px_-8px_rgba(0,0,0,0.12)]"
        >
          <SelectPrimitive.Viewport className="space-y-0.5">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className="relative flex w-full cursor-pointer select-none items-center justify-between gap-3 rounded-[10px] py-2 pl-3 pr-8 text-[12px] font-medium text-ink-secondary outline-none transition-colors data-[highlighted]:bg-surface-muted data-[highlighted]:text-ink data-[state=checked]:text-ink"
              >
                <SelectPrimitive.ItemText>
                  {option.label}
                </SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute right-2.5 inline-flex items-center justify-center">
                  <Check className="h-3.5 w-3.5 text-ink" strokeWidth={2} />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
