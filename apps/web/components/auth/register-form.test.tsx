import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { RegisterForm } from "./register-form";

const { post } = vi.hoisted(() => ({ post: vi.fn() }));

vi.mock("@/lib/api/client", () => ({ apiClient: { POST: post } }));

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

function fillValid() {
  fill("Логин", "amely");
  fill("Email", "amely_y@mail.ru");
  fill("Пароль", "secret123");
  fill("Повторите пароль", "secret123");
}

function submit() {
  fireEvent.click(screen.getByRole("button", { name: "Зарегистрироваться" }));
}

describe("RegisterForm", () => {
  beforeEach(() => post.mockReset());

  it("rejects an invalid email on the client with a tooltip", async () => {
    render(<RegisterForm onSuccess={vi.fn()} />);
    fillValid();
    fill("Email", "amely_y");
    submit();

    expect(await screen.findByRole("tooltip")).toHaveTextContent("Недопустимый формат");
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(post).not.toHaveBeenCalled();
  });

  it("highlights both password fields when they do not match and clears once fixed", async () => {
    render(<RegisterForm onSuccess={vi.fn()} />);
    fillValid();
    fill("Повторите пароль", "secret124");
    submit();

    expect(await screen.findByRole("tooltip")).toHaveTextContent("Пароли не совпадают");
    expect(screen.getByLabelText("Пароль")).toHaveAttribute("aria-invalid", "true");

    fill("Повторите пароль", "secret123");
    await waitFor(() =>
      expect(screen.getByLabelText("Пароль")).toHaveAttribute("aria-invalid", "false"),
    );
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("shows the server's already-registered error in the same form", async () => {
    post.mockResolvedValue({
      error: {
        error: {
          code: "EMAIL_OR_USERNAME_ALREADY_REGISTERED",
          message: "email or username is already registered",
        },
      },
    });
    render(<RegisterForm onSuccess={vi.fn()} />);
    fillValid();
    submit();

    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Такой логин или email уже существует",
    );
    expect(screen.getByLabelText("Логин")).toHaveAttribute("aria-invalid", "true");
    expect(post).toHaveBeenCalledWith("/v1/auth/register", {
      body: { username: "amely", email: "amely_y@mail.ru", password: "secret123" },
    });
  });

  it("reports the registered email on success", async () => {
    post.mockResolvedValue({ data: { id: "1", email: "amely_y@mail.ru", username: "amely" } });
    const onSuccess = vi.fn();
    render(<RegisterForm onSuccess={onSuccess} />);
    fillValid();
    submit();

    await waitFor(() => expect(onSuccess).toHaveBeenCalledWith("amely_y@mail.ru"));
  });
});
