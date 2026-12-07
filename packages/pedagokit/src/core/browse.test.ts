import { describe, expect, it } from "vitest";
import { memoryStorage } from "./storage";
import { createBrowseStore } from "./browse";

const catalog = ["a", "b", "c", "d"];
const browse = createBrowseStore({ storageKey: "test.browse" });

describe("createBrowseStore", () => {
  it("falls back to catalog when nothing stored", () => {
    const storage = memoryStorage();
    const pos = browse.resolve("b", catalog, storage);
    expect(pos.index).toBe(1);
    expect(pos.prevId).toBe("a");
    expect(pos.nextId).toBe("c");
  });

  it("uses filtered list when it contains the slug", () => {
    const storage = memoryStorage();
    browse.setIds(["c", "a", "d"], storage);
    const pos = browse.resolve("a", catalog, storage);
    expect(pos.ids).toEqual(["c", "a", "d"]);
    expect(pos.prevId).toBe("c");
    expect(pos.nextId).toBe("d");
  });

  it("ignores stored list that does not contain the slug", () => {
    const storage = memoryStorage();
    browse.setIds(["c", "d"], storage);
    const pos = browse.resolve("a", catalog, storage);
    expect(pos.ids).toEqual(catalog);
    expect(pos.index).toBe(0);
  });
});
