import { describe, it, expect } from "vitest";
import { SCHEMES } from "@/lib/rules";

describe("scheme registry", () => {
  it("has no duplicate scheme ids", () => {
    const ids = SCHEMES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has no duplicate criterion ids within a scheme", () => {
    for (const s of SCHEMES) {
      const ids = s.criteria.map((c) => c.id);
      expect(new Set(ids).size, `duplicate criterion in ${s.id}`).toBe(ids.length);
    }
  });

  it("gives every scheme at least one criterion and one source", () => {
    for (const s of SCHEMES) {
      expect(s.criteria.length, `${s.id} has no criteria`).toBeGreaterThan(0);
      expect(s.sources.length, `${s.id} has no source`).toBeGreaterThan(0);
    }
  });

  it("gives every criterion a non-empty plain-language description", () => {
    for (const s of SCHEMES) {
      for (const c of s.criteria) {
        expect(c.describe.trim().length, `${s.id}/${c.id}`).toBeGreaterThan(10);
      }
    }
  });

  it("dates every source no earlier than the project start", () => {
    for (const s of SCHEMES) {
      for (const src of s.sources) {
        expect(src.checkedOn >= "2026-08-01", `${s.id} source is stale`).toBe(true);
      }
    }
  });
});
