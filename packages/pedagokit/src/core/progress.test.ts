import { describe, expect, it } from "vitest";
import { memoryStorage } from "./storage";
import { createProgressStore } from "./progress";

const store = createProgressStore({ storageKey: "test-progress" });

describe("createProgressStore", () => {
  it("starts empty", () => {
    const storage = memoryStorage();
    expect(store.load(storage)).toEqual({ schemas: {} });
    expect(store.statusOf("skeleton", storage)).toBe("");
  });

  it("marks revoir after a miss", () => {
    const storage = memoryStorage();
    store.record("skeleton", "cervicales", "miss", false, storage, 1000);
    expect(store.statusOf("skeleton", storage)).toBe("revoir");
  });

  it("marks acquis when all labels are clean", () => {
    const storage = memoryStorage();
    store.setTotal("skeleton", 2, storage);
    store.record("skeleton", "a", "ok", true, storage, 2000);
    store.record("skeleton", "b", "ok", true, storage, 2001);
    expect(store.statusOf("skeleton", storage)).toBe("acquis");
  });

  it("combines statuses across schemas", () => {
    const storage = memoryStorage();
    store.setTotal("membre-anterieur", 1, storage);
    store.record("membre-anterieur", "a", "ok", true, storage, 1);
    store.record("membre-posterieur", "b", "miss", false, storage, 2);
    expect(
      store.combinedStatus(
        ["membre-anterieur", "membre-posterieur"],
        storage,
      ),
    ).toBe("revoir");
  });

  it("clears storage", () => {
    const storage = memoryStorage();
    store.record("skeleton", "a", "ok", true, storage, 1);
    store.clear(storage);
    expect(store.statusOf("skeleton", storage)).toBe("");
  });

  it("returns review ids", () => {
    const storage = memoryStorage();
    store.record("skeleton", "a", "miss", false, storage, 1);
    store.record("skeleton", "b", "ok", true, storage, 2);
    expect([...store.reviewIdsFor("skeleton", storage)]).toEqual(["a"]);
  });
});
