import type { ReactNode } from "react";

import { MobileStub } from "@/components/layout/mobile-stub";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="tablet:hidden">
        <MobileStub />
      </div>
      <main className="hidden min-h-screen flex-col items-center bg-neutral-100 px-4 py-25 tablet:flex">
        <div className="flex w-90 flex-col gap-10">{children}</div>
      </main>
    </>
  );
}
