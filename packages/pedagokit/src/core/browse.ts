import { defaultStorage, type StorageLike } from "./storage";

export type BrowsePosition = {
  ids: string[];
  index: number;
  prevId: string | null;
  nextId: string | null;
};

export type BrowseStore = {
  storageKey: string;
  setIds: (ids: string[], storage?: StorageLike) => void;
  readIds: (storage?: StorageLike) => string[] | null;
  resolve: (
    slug: string,
    catalogIds: string[],
    storage?: StorageLike,
  ) => BrowsePosition;
};

function positionFrom(ids: string[], slug: string): BrowsePosition {
  const index = ids.indexOf(slug);
  if (index < 0) {
    return {
      ids,
      index: 0,
      prevId: null,
      nextId: ids.length > 1 ? ids[1]! : null,
    };
  }
  return {
    ids,
    index,
    prevId: index > 0 ? ids[index - 1]! : null,
    nextId: index < ids.length - 1 ? ids[index + 1]! : null,
  };
}

/** Parcours séquentiel (swipe fiches) avec liste filtrée persistée. */
export function createBrowseStore(options: {
  storageKey: string;
}): BrowseStore {
  const { storageKey } = options;

  function setIds(
    ids: string[],
    storage: StorageLike = defaultStorage(),
  ): void {
    try {
      storage.setItem(storageKey, JSON.stringify(ids));
    } catch {
      /* storage indisponible */
    }
  }

  function readIds(storage: StorageLike = defaultStorage()): string[] | null {
    try {
      const raw = storage.getItem(storageKey);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      if (
        !Array.isArray(parsed) ||
        !parsed.every((id) => typeof id === "string")
      ) {
        return null;
      }
      return parsed as string[];
    } catch {
      return null;
    }
  }

  function resolve(
    slug: string,
    catalogIds: string[],
    storage: StorageLike = defaultStorage(),
  ): BrowsePosition {
    const stored = readIds(storage);
    const ids =
      stored && stored.length > 0 && stored.includes(slug)
        ? stored
        : catalogIds;
    const index = ids.indexOf(slug);
    if (index < 0) {
      return positionFrom(catalogIds, slug);
    }
    return positionFrom(ids, slug);
  }

  return { storageKey, setIds, readIds, resolve };
}
