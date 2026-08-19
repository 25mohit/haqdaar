import { describe, it, expect } from "vitest";
import { APP_NAME } from "@/lib/config";

describe("scaffold", () => {
  it("exposes the app name from one config value", () => {
    expect(APP_NAME).toBe("Haqdaar");
  });
});
