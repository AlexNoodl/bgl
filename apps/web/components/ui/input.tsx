import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full min-w-0 rounded-2xl border border-neutral-300 bg-neutral-100 px-3 text-14 leading-normal text-neutral-900 shadow-xs outline-none placeholder:text-neutral-500 disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-red-600 aria-invalid:shadow-none",
        "autofill:shadow-[inset_0_0_0_1000px_var(--color-neutral-100)] autofill:[-webkit-text-fill-color:var(--color-neutral-900)]",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
