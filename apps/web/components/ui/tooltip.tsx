"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import type { ComponentProps } from "react";

import TooltipArrowIcon from "@/components/icons/tooltip-arrow.svg";
import { cn } from "@/lib/utils";

function TooltipProvider({
  delayDuration = 0,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />;
}

function Tooltip(props: ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root {...props} />;
}

function TooltipTrigger(props: ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger {...props} />;
}

function TooltipContent({
  className,
  sideOffset = 16,
  children,
  ...props
}: Omit<ComponentProps<typeof TooltipPrimitive.Content>, "side">) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        side="right"
        sideOffset={sideOffset}
        avoidCollisions={false}
        className={cn(
          "relative z-50 w-max max-w-60 rounded-[12px] bg-neutral-900 px-2 py-1.5 text-12 leading-normal text-black",
          className,
        )}
        {...props}
      >
        {children}
        <span className="absolute top-1/2 -left-[5px] flex h-[11.5px] w-[5px] -translate-y-1/2 items-center justify-center">
          <TooltipArrowIcon aria-hidden className="shrink-0 -scale-y-100 -rotate-90" />
        </span>
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
