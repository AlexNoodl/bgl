"use client";

import {
  AuthForm,
  type AuthFormError,
  type AuthFormField,
  HIGHLIGHT_ONLY,
} from "@/components/auth/auth-form";
import { type RegisterValues, messages, registerSchema } from "@/components/auth/schemas";
import { apiClient } from "@/lib/api/client";

const REGISTER_FIELDS: AuthFormField<RegisterValues>[] = [
  {
    name: "username",
    type: "text",
    label: "Логин",
    placeholder: "Логин",
    emptyPlaceholder: messages.usernameRequired,
    autoComplete: "username",
  },
  {
    name: "email",
    type: "email",
    label: "Email",
    placeholder: "Email",
    emptyPlaceholder: messages.emailRequired,
    autoComplete: "email",
  },
  {
    name: "password",
    type: "password",
    label: "Пароль",
    placeholder: "Пароль",
    emptyPlaceholder: messages.passwordRequired,
    autoComplete: "new-password",
    errorTitle: "Создайте надёжный пароль",
    deps: ["passwordConfirm"],
  },
  {
    name: "passwordConfirm",
    type: "password",
    label: "Повторите пароль",
    placeholder: "Повторите пароль",
    emptyPlaceholder: messages.passwordConfirmRequired,
    autoComplete: "new-password",
    deps: ["password"],
  },
];

// Серверные VALIDATION_ERROR приходят по-английски — показываем те же тексты, что и клиентская валидация
const SERVER_FIELD_MESSAGES: Partial<Record<string, AuthFormError<RegisterValues>>> = {
  username: { field: "username", message: messages.usernameRule },
  email: { field: "email", message: messages.emailInvalid },
  password: { field: "password", message: messages.passwordRule },
};

interface RegisterFormProps {
  onSuccess: (email: string) => void;
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  async function register({
    username,
    email,
    password,
  }: RegisterValues): Promise<AuthFormError<RegisterValues>[] | void> {
    const { data, error } = await apiClient.POST("/v1/auth/register", {
      body: { username, email, password },
    });

    if (error) {
      const { code, field } = error.error;
      if (code === "EMAIL_OR_USERNAME_ALREADY_REGISTERED") {
        // Сервер намеренно не уточняет, что именно занято, — подсвечиваем оба поля
        return [
          { field: "email", message: messages.alreadyRegistered },
          { field: "username", message: HIGHLIGHT_ONLY },
        ];
      }
      const fieldError =
        code === "VALIDATION_ERROR" && field ? SERVER_FIELD_MESSAGES[field] : undefined;
      return [fieldError ?? { message: "Не удалось зарегистрироваться. Попробуйте позже." }];
    }

    onSuccess(data.email);
  }

  return (
    <AuthForm
      schema={registerSchema}
      defaultValues={{ username: "", email: "", password: "", passwordConfirm: "" }}
      fields={REGISTER_FIELDS}
      submitLabel="Зарегистрироваться"
      onSubmit={register}
    />
  );
}
