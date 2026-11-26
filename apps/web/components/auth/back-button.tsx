"use client";

import { useRouter } from "next/navigation";

import ArrowLeftIcon from "@/components/icons/arrow-left.svg";
import { Button } from "@/components/ui/button";

export function BackButton() {
  const router = useRouter();

  function handleClick() {
    // Если страницу открыли напрямую (истории нет) — уводим на главную, а не за пределы сайта
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  return (
    <Button type="button" variant="ghost" size="icon" aria-label="Назад" onClick={handleClick}>
      <ArrowLeftIcon aria-hidden />
    </Button>
  );
}
