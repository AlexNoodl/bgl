"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import {
  type ControllerFieldState,
  type ControllerRenderProps,
  type DefaultValues,
  type FieldValues,
  type Path,
  useForm,
} from "react-hook-form";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface AuthFormField<T extends FieldValues> {
  name: Path<T>;
  type: "text" | "email" | "password";
  /** Подпись поля для скринридеров — визуально в макете подписей нет, только плейсхолдеры */
  label: string;
  placeholder: string;
  /** Плейсхолдер, который показывается вместо обычного, если поле обязательное и осталось пустым */
  emptyPlaceholder: string;
  autoComplete: string;
  /** Заголовок над текстом ошибки в тултипе (например, «Создайте надёжный пароль») */
  errorTitle?: string;
  /** Поля, которые нужно перепроверить при изменении этого (например, пароль ↔ повтор пароля) */
  deps?: Path<T>[];
  /** Произвольный блок под полем (например, ссылка «Не помню пароль») */
  renderAfter?: (value: string) => ReactNode;
}

/** Ошибка отправки: с `field` — подсвечивается конкретное поле, без — общая ошибка формы */
export interface AuthFormError<T extends FieldValues> {
  field?: Path<T>;
  message: string;
}

interface AuthFormProps<T extends FieldValues> {
  schema: z.ZodType<T, T>;
  defaultValues: DefaultValues<T>;
  fields: AuthFormField<T>[];
  submitLabel: string;
  /** Возвращает ошибки сервера, которые нужно показать в форме; ничего — если отправка успешна */
  onSubmit: (values: T) => Promise<AuthFormError<T>[] | void>;
  className?: string;
}

/**
 * Текст ошибки-маркера: поле подсвечивается красным, но без тултипа — например, пароль,
 * когда текст «Пароли не совпадают» уже показан у повтора пароля. Пустую строку использовать нельзя:
 * Zod подменяет пустое сообщение на «Invalid input».
 */
export const HIGHLIGHT_ONLY = "highlight-only";

const NETWORK_ERROR_MESSAGE = "Не удалось связаться с сервером. Попробуйте позже.";

// Ошибки, выставленные по ответу сервера, помечаются этим типом, чтобы сбрасывать их при любом вводе
const SERVER_ERROR_TYPE = "server";

export function AuthForm<T extends FieldValues>({
  schema,
  defaultValues,
  fields,
  submitLabel,
  onSubmit,
  className,
}: AuthFormProps<T>) {
  const form = useForm<T, unknown, T>({ resolver: zodResolver(schema), defaultValues });
  const rootError = form.formState.errors.root?.server;

  async function handleSubmit(values: T) {
    let errors: AuthFormError<T>[];
    try {
      errors = (await onSubmit(values)) ?? [];
    } catch {
      errors = [{ message: NETWORK_ERROR_MESSAGE }];
    }

    errors.forEach(({ field, message }, index) => {
      if (field) {
        form.setError(field, { type: SERVER_ERROR_TYPE, message }, { shouldFocus: index === 0 });
      } else {
        form.setError("root.server", { type: SERVER_ERROR_TYPE, message });
      }
    });
  }

  function clearServerErrors() {
    for (const { name } of fields) {
      if (form.getFieldState(name).error?.type === SERVER_ERROR_TYPE) {
        form.clearErrors(name);
      }
    }
    if (form.formState.errors.root) {
      form.clearErrors("root");
    }
  }

  return (
    <TooltipProvider>
      <Form {...form}>
        <form
          noValidate
          onSubmit={form.handleSubmit(handleSubmit)}
          onChange={clearServerErrors}
          className={cn("flex flex-col gap-10", className)}
        >
          <div className="flex flex-col gap-4">
            {fields.map((config) => (
              <FormField
                key={config.name}
                control={form.control}
                name={config.name}
                rules={config.deps ? { deps: config.deps } : undefined}
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel className="sr-only">{config.label}</FormLabel>
                    <AuthFormInput config={config} field={field} fieldState={fieldState} />
                    {fieldState.error?.message !== HIGHLIGHT_ONLY ? <FormMessage /> : null}
                    {config.renderAfter?.(field.value)}
                  </FormItem>
                )}
              />
            ))}
          </div>
          <div className="flex flex-col gap-3">
            <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
              {submitLabel}
            </Button>
            {rootError?.message ? (
              <p role="alert" className="text-14 leading-normal text-red-600">
                {rootError.message}
              </p>
            ) : null}
          </div>
        </form>
      </Form>
    </TooltipProvider>
  );
}

function AuthFormInput<T extends FieldValues>({
  config,
  field,
  fieldState,
}: {
  config: AuthFormField<T>;
  field: ControllerRenderProps<T, Path<T>>;
  fieldState: ControllerFieldState;
}) {
  const isEmpty = !field.value;
  const message = fieldState.error?.message;
  const placeholder = fieldState.error && isEmpty ? config.emptyPlaceholder : config.placeholder;
  const showTooltip = Boolean(message) && message !== HIGHLIGHT_ONLY && !isEmpty;

  const inputProps = { ...field, placeholder, autoComplete: config.autoComplete };

  return (
    <Tooltip open={showTooltip}>
      <FormControl>
        <TooltipTrigger asChild>
          {config.type === "password" ? (
            <PasswordInput {...inputProps} />
          ) : (
            <Input type={config.type} {...inputProps} />
          )}
        </TooltipTrigger>
      </FormControl>
      {/* Тултип с заголовком в макете фиксированной ширины 240px, короткие — по содержимому */}
      <TooltipContent className={cn(config.errorTitle && "w-60")}>
        {config.errorTitle ? (
          <>
            <p className="font-medium">{config.errorTitle}</p>
            <p className="mt-4.5">{message}</p>
          </>
        ) : (
          message
        )}
      </TooltipContent>
    </Tooltip>
  );
}
