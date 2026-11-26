"use client";

import Link from "next/link";
import { useState } from "react";

import { AuthHeading } from "@/components/auth/auth-heading";
import { RegisterForm } from "@/components/auth/register-form";
import { Button } from "@/components/ui/button";

export function RegisterScreen() {
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  if (registeredEmail) {
    return (
      <>
        <AuthHeading
          title="Проверьте почту,"
          subtitle={`отправили ссылку для входа на ${registeredEmail}`}
        />
        <Button asChild className="w-full">
          <Link href="/">На главную</Link>
        </Button>
      </>
    );
  }

  return (
    <>
      <AuthHeading
        title="Зарегистрироваться"
        subtitle={
          <>
            или
            <Button asChild variant="link" size="inline">
              <Link href="/login">войти</Link>
            </Button>
          </>
        }
      />
      <RegisterForm onSuccess={setRegisteredEmail} />
    </>
  );
}
