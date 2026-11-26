import type { ReactNode } from "react";

import { BackButton } from "@/components/auth/back-button";

interface AuthHeadingProps {
  title: string;
  /** Строка под заголовком: «или войти» / «или зарегистрироваться» / пояснение */
  subtitle: ReactNode;
}

// Шапка экранов входа/регистрации (Components/Heading-Left в макете)
export function AuthHeading({ title, subtitle }: AuthHeadingProps) {
  return (
    <div className="flex flex-col items-start gap-4">
      <BackButton />
      <div className="flex w-full flex-col gap-4">
        <h1 className="text-32 leading-none font-semibold text-white">{title}</h1>
        <div className="flex items-center gap-1.5 text-14 leading-normal text-white">
          {subtitle}
        </div>
      </div>
    </div>
  );
}
