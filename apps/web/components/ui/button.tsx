import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "rounded-2xl bg-neutral-900 text-16 text-black hover:bg-neutral-900/90",
        ghost: "rounded-2xl text-white hover:bg-white/5",
        link: "rounded-md text-14 text-blue-600 hover:underline",
        "link-muted": "rounded-md text-14 text-neutral-500 hover:text-neutral-900",
      },
      size: {
        default: "h-13 px-5",
        icon: "min-h-9 w-10 px-1 py-2",
        inline: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
