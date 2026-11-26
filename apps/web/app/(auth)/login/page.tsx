import type { Metadata } from "next";
import Link from "next/link";

import { AuthHeading } from "@/components/auth/auth-heading";
import { LoginForm } from "@/components/auth/login-form";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Вход — BGL",
  description: "Войдите в свой аккаунт BGL.",
};

export default function LoginPage() {
  return (
    <>
      <AuthHeading
        title="Войти"
        subtitle={
          <>
            или
            <Button asChild variant="link" size="inline">
              <Link href="/register">зарегистрироваться</Link>
            </Button>
          </>
        }
      />
      <LoginForm />
    </>
  );
}
