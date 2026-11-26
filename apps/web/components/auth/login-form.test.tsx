import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LoginForm } from "./login-form";

const { post, push, refresh } = vi.hoisted(() => ({
  post: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("@/lib/api/client", () => ({ apiClient: { POST: post } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh }) }));

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

function submit() {
  fireEvent.click(screen.getByRole("button", { name: "Войти" }));
}

describe("LoginForm", () => {
  beforeEach(() => {
    post.mockReset();
    push.mockReset();
  });

  it("marks empty required fields and swaps their placeholders without calling the API", async () => {
    render(<LoginForm />);
    submit();

    const identifier = screen.getByLabelText("Логин или Email");
    await waitFor(() => expect(identifier).toHaveAttribute("aria-invalid", "true"));
    expect(identifier).toHaveAttribute("placeholder", "Введите логин или Email");
    expect(screen.getByLabelText("Пароль")).toHaveAttribute("placeholder", "Введите пароль");
    expect(post).not.toHaveBeenCalled();
  });

  it("shows the server's invalid-credentials error on the same fields", async () => {
    post.mockResolvedValue({
      error: {
        error: { code: "INVALID_CREDENTIALS", message: "identifier or password is incorrect" },
      },
    });
    render(<LoginForm />);
    fill("Логин или Email", " amely ");
    fill("Пароль", "secret123");
    submit();

    expect(await screen.findByRole("tooltip")).toHaveTextContent("Неверный логин или пароль");
    expect(post).toHaveBeenCalledWith("/v1/auth/login", {
      body: { identifier: "amely", password: "secret123" },
    });
    expect(screen.getByLabelText("Логин или Email")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Пароль")).toHaveAttribute("aria-invalid", "true");

    // Любой ввод сбрасывает серверную ошибку с обоих полей
    fill("Пароль", "secret1234");
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
    expect(screen.getByLabelText("Логин или Email")).toHaveAttribute("aria-invalid", "false");
  });

  it("redirects home after a successful login", async () => {
    post.mockResolvedValue({ data: { id: "1", email: "a@b.c", username: "amely" } });
    render(<LoginForm />);
    fill("Логин или Email", "amely");
    fill("Пароль", "secret123");
    submit();

    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
  });

  it("shows a form-level error when the server is unreachable", async () => {
    post.mockRejectedValue(new TypeError("Failed to fetch"));
    render(<LoginForm />);
    fill("Логин или Email", "amely");
    fill("Пароль", "secret123");
    submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("Не удалось связаться с сервером");
  });
});
