import { defaultStorage, type StorageLike } from "./storage";

export type ProgressStatus = "" | "acquis" | "cours" | "revoir";

export interface ItemProgress {
  ok: number;
  lastOk: number;
  lastMiss: number;
  review?: boolean;
}

export interface ActivityProgress {
  total?: number;
  labels: Record<string, ItemProgress>;
}

export interface ProgressData {
  schemas: Partial<Record<string, ActivityProgress>>;
}

export type ProgressStore = {
  storageKey: string;
  load: (storage?: StorageLike) => ProgressData;
  save: (data: ProgressData, storage?: StorageLike) => void;
  clear: (storage?: StorageLike) => void;
  record: (
    activityKey: string,
    id: string,
    kind: "ok" | "miss",
    clean?: boolean,
    storage?: StorageLike,
    now?: number,
  ) => ProgressData;
  setTotal: (
    activityKey: string,
    total: number,
    storage?: StorageLike,
  ) => void;
  statusOf: (activityKey: string, storage?: StorageLike) => ProgressStatus;
  combinedStatus: (keys: string[], storage?: StorageLike) => ProgressStatus;
  reviewIdsFor: (activityKey: string, storage?: StorageLike) => Set<string>;
};

export const STATUS_LABEL: Record<Exclude<ProgressStatus, "">, string> = {
  acquis: "Acquis",
  cours: "En cours",
  revoir: "À revoir",
};

function labelEntry(
  data: ProgressData,
  activityKey: string,
  id: string,
): ItemProgress {
  if (!data.schemas[activityKey]) data.schemas[activityKey] = { labels: {} };
  const activity = data.schemas[activityKey]!;
  if (!activity.labels) activity.labels = {};
  if (!activity.labels[id]) {
    activity.labels[id] = { ok: 0, lastOk: 0, lastMiss: 0 };
  }
  return activity.labels[id];
}

/** Store de progression namespacé (ex. `hypologie-progress`, `ornithodex.progress`). */
export function createProgressStore(options: {
  storageKey: string;
}): ProgressStore {
  const { storageKey } = options;

  function load(storage: StorageLike = defaultStorage()): ProgressData {
    try {
      const raw = storage.getItem(storageKey);
      const data = raw ? (JSON.parse(raw) as ProgressData) : { schemas: {} };
      if (!data.schemas) data.schemas = {};
      return data;
    } catch {
      return { schemas: {} };
    }
  }

  function save(
    data: ProgressData,
    storage: StorageLike = defaultStorage(),
  ): void {
    storage.setItem(storageKey, JSON.stringify(data));
  }

  function clear(storage: StorageLike = defaultStorage()): void {
    storage.removeItem(storageKey);
  }

  function record(
    activityKey: string,
    id: string,
    kind: "ok" | "miss",
    clean = false,
    storage: StorageLike = defaultStorage(),
    now = Date.now(),
  ): ProgressData {
    const data = load(storage);
    const entry = labelEntry(data, activityKey, id);
    if (kind === "ok") {
      entry.ok = (entry.ok || 0) + 1;
      entry.lastOk = now;
      entry.review = clean ? false : true;
    } else {
      entry.lastMiss = now;
      entry.review = true;
    }
    save(data, storage);
    return data;
  }

  function setTotal(
    activityKey: string,
    total: number,
    storage: StorageLike = defaultStorage(),
  ): void {
    const data = load(storage);
    if (!data.schemas[activityKey]) data.schemas[activityKey] = { labels: {} };
    data.schemas[activityKey]!.total = total;
    save(data, storage);
  }

  function statusOf(
    activityKey: string,
    storage: StorageLike = defaultStorage(),
  ): ProgressStatus {
    const schema = load(storage).schemas[activityKey];
    if (!schema?.labels) return "";
    const entries = Object.values(schema.labels);
    if (!entries.length) return "";
    if (entries.some((e) => e.review)) return "revoir";
    const known = Object.keys(schema.labels).length;
    const clean = entries.every(
      (e) => e.ok > 0 && (e.lastOk || 0) >= (e.lastMiss || 0),
    );
    if (schema.total && known >= schema.total && clean) return "acquis";
    return "cours";
  }

  function combinedStatus(
    keys: string[],
    storage: StorageLike = defaultStorage(),
  ): ProgressStatus {
    const states = keys
      .map((k) => statusOf(k, storage))
      .filter(Boolean) as ProgressStatus[];
    if (!states.length) return "";
    if (states.includes("revoir")) return "revoir";
    if (states.length === keys.length && states.every((s) => s === "acquis")) {
      return "acquis";
    }
    return "cours";
  }

  function reviewIdsFor(
    activityKey: string,
    storage: StorageLike = defaultStorage(),
  ): Set<string> {
    const data = load(storage).schemas[activityKey];
    const ids = new Set<string>();
    if (data?.labels) {
      Object.entries(data.labels).forEach(([id, entry]) => {
        if (entry.review) ids.add(id);
      });
    }
    return ids;
  }

  return {
    storageKey,
    load,
    save,
    clear,
    record,
    setTotal,
    statusOf,
    combinedStatus,
    reviewIdsFor,
  };
}
