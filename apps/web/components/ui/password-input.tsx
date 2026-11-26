"use client";

import { type ComponentProps, useState } from "react";

import EyeIcon from "@/components/icons/eye.svg";
import EyeOffIcon from "@/components/icons/eye-off.svg";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function PasswordInput({ className, value, ...props }: Omit<ComponentProps<"input">, "type">) {
  const [isVisible, setIsVisible] = useState(false);
  const hasValue = typeof value === "string" ? value.length > 0 : value != null;

  return (
    <div className="relative w-full">
      <Input
        type={isVisible ? "text" : "password"}
        value={value}
        className={cn(hasValue && "pr-10", className)}
        {...props}
      />
      {hasValue ? (
        <button
          type="button"
          aria-label={isVisible ? "Скрыть пароль" : "Показать пароль"}
          aria-pressed={isVisible}
          onClick={() => setIsVisible((visible) => !visible)}
          className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {isVisible ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
        </button>
      ) : null}
    </div>
  );
}

export { PasswordInput };
