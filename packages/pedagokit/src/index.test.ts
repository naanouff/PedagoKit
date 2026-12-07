import { describe, expect, it } from "vitest";
import { PEDAGOKIT_VERSION, getPedagoKitMeta } from "./index";

describe("PedagoKit meta", () => {
  it("exposes a development version string", () => {
    expect(PEDAGOKIT_VERSION).toMatch(/^\d+\.\d+\.\d+/);
  });

  it("returns editorial-clean design identity", () => {
    const meta = getPedagoKitMeta();
    expect(meta.name).toBe("PedagoKit");
    expect(meta.design).toBe("editorial-clean");
    expect(meta.version).toBe(PEDAGOKIT_VERSION);
  });
});
