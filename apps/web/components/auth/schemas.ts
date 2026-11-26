import { z } from "zod";

import { HIGHLIGHT_ONLY } from "@/components/auth/auth-form";

// Правила повторяют серверную валидацию (backend/internal/modules/auth/validate.go),
// чтобы типовые ошибки ловились до запроса. Источник истины — всё равно сервер.
const MIN_USERNAME_LENGTH = 3;
const MAX_USERNAME_LENGTH = 32;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

export const messages = {
  identifierRequired: "Введите логин или Email",
  usernameRequired: "Введите логин",
  usernameRule: `От ${MIN_USERNAME_LENGTH} до ${MAX_USERNAME_LENGTH} символов: латинские буквы, цифры и _`,
  emailRequired: "Введите email",
  emailInvalid: "Недопустимый формат",
  passwordRequired: "Введите пароль",
  passwordRule: `Используйте от ${MIN_PASSWORD_LENGTH} до ${MAX_PASSWORD_LENGTH} символов.`,
  passwordConfirmRequired: "Повторите пароль",
  passwordsMismatch: "Пароли не совпадают",
  invalidCredentials: "Неверный логин или пароль",
  alreadyRegistered: "Такой логин или email уже существует",
} as const;

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, messages.identifierRequired),
  password: z.string().min(1, messages.passwordRequired),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    username: z
      .string()
      .min(1, messages.usernameRequired)
      .min(MIN_USERNAME_LENGTH, messages.usernameRule)
      .max(MAX_USERNAME_LENGTH, messages.usernameRule)
      .regex(/^[a-zA-Z0-9_]+$/, messages.usernameRule),
    email: z.string().trim().min(1, messages.emailRequired).pipe(z.email(messages.emailInvalid)),
    password: z
      .string()
      .min(1, messages.passwordRequired)
      .min(MIN_PASSWORD_LENGTH, messages.passwordRule)
      .max(MAX_PASSWORD_LENGTH, messages.passwordRule),
    passwordConfirm: z.string().min(1, messages.passwordConfirmRequired),
  })
  .superRefine(({ password, passwordConfirm }, ctx) => {
    if (passwordConfirm && password !== passwordConfirm) {
      ctx.addIssue({
        code: "custom",
        path: ["passwordConfirm"],
        message: messages.passwordsMismatch,
      });
      ctx.addIssue({ code: "custom", path: ["password"], message: HIGHLIGHT_ONLY });
    }
  });

export type RegisterValues = z.infer<typeof registerSchema>;
