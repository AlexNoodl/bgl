import { describe, expect, it } from "vitest";

import { cn } from "./utils";

describe("cn", () => {
  it("merges plain class name strings", () => {
    expect(cn("a", "b")).toBe("a b");
  });

  it("drops falsy values", () => {
    expect(cn("a", false && "b", undefined, null, "c")).toBe("a c");
  });

  it("resolves conflicting Tailwind utilities in favor of the later one", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });
});

describe("cn with the project's font-size scale", () => {
  it("keeps a custom text size next to a text color", () => {
    expect(cn("text-14 text-neutral-900")).toBe("text-14 text-neutral-900");
  });

  it("lets a later custom text size override an earlier one", () => {
    expect(cn("text-14", "text-12")).toBe("text-12");
  });
});
