"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AuthForm,
  type AuthFormError,
  type AuthFormField,
  HIGHLIGHT_ONLY,
} from "@/components/auth/auth-form";
import { type LoginValues, loginSchema, messages } from "@/components/auth/schemas";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api/client";

const LOGIN_FIELDS: AuthFormField<LoginValues>[] = [
  {
    name: "identifier",
    type: "text",
    label: "Логин или Email",
    placeholder: "Логин или Email",
    emptyPlaceholder: messages.identifierRequired,
    autoComplete: "username",
  },
  {
    name: "password",
    type: "password",
    label: "Пароль",
    placeholder: "Пароль",
    emptyPlaceholder: messages.passwordRequired,
    autoComplete: "current-password",
    renderAfter: (value) => (
      <div className="mt-4 flex h-9 items-center">
        {value ? (
          <Button asChild variant="link-muted" size="inline">
            <Link href="/forgot-password">Не помню пароль</Link>
          </Button>
        ) : null}
      </div>
    ),
  },
];

export function LoginForm() {
  const router = useRouter();

  async function login(values: LoginValues): Promise<AuthFormError<LoginValues>[] | void> {
    const { error } = await apiClient.POST("/v1/auth/login", { body: values });

    if (error) {
      const { code, field } = error.error;
      if (code === "INVALID_CREDENTIALS") {
        return [
          { field: "identifier", message: messages.invalidCredentials },
          { field: "password", message: HIGHLIGHT_ONLY },
        ];
      }
      if (code === "VALIDATION_ERROR" && field === "identifier") {
        return [{ field, message: messages.identifierRequired }];
      }
      if (code === "VALIDATION_ERROR" && field === "password") {
        return [{ field, message: messages.passwordRequired }];
      }
      return [{ message: "Не удалось войти. Попробуйте позже." }];
    }

    router.push("/");
    router.refresh();
  }

  return (
    <AuthForm
      schema={loginSchema}
      defaultValues={{ identifier: "", password: "" }}
      fields={LOGIN_FIELDS}
      submitLabel="Войти"
      onSubmit={login}
      className="gap-5"
    />
  );
}
