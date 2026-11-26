import type { Metadata } from "next";

import { RegisterScreen } from "@/components/auth/register-screen";

export const metadata: Metadata = {
  title: "Регистрация — BGL",
  description: "Создайте аккаунт BGL.",
};

export default function RegisterPage() {
  return <RegisterScreen />;
}
