import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/utils/firebase-admin";

// The site runs as one long-lived Node process, so like counts live in memory.
// Each collection is read once in a single query and then refreshed in the
// background; reads never wait on Firestore after the first load.

const REFRESH_MS = 5 * 60 * 1000;

type Collection = {
  counts: Map<string, number>;
  loadedAt: number;
  loading: Promise<void> | null;
};

const collections = new Map<string, Collection>();

function collectionName(type: string) {
  return `${type}_likes`;
}

function load(type: string, entry: Collection): Promise<void> {
  if (!entry.loading) {
    entry.loading = adminDb
      .collection(collectionName(type))
      .get()
      .then((snap) => {
        const counts = new Map<string, number>();
        snap.forEach((doc) => {
          const count = doc.data()?.count;
          counts.set(doc.id, typeof count === "number" ? Math.max(0, count) : 0);
        });
        // Keep any optimistic writes that landed while the query was in flight.
        for (const [id, count] of entry.counts) {
          if (!counts.has(id)) counts.set(id, count);
        }
        entry.counts = counts;
        entry.loadedAt = Date.now();
      })
      .finally(() => {
        entry.loading = null;
      });
  }
  return entry.loading;
}

async function getCollection(type: string): Promise<Collection> {
  let entry = collections.get(type);
  if (!entry) {
    entry = { counts: new Map(), loadedAt: 0, loading: null };
    collections.set(type, entry);
  }
  if (entry.loadedAt === 0) {
    await load(type, entry);
  } else if (Date.now() - entry.loadedAt > REFRESH_MS) {
    // Stale: answer from memory now, refresh for the next reader.
    load(type, entry).catch(() => {});
  }
  return entry;
}

export async function getLikes(type: string, id: string): Promise<number> {
  const entry = await getCollection(type);
  return entry.counts.get(id) ?? 0;
}

/** Updates memory immediately; returns the new count and the Firestore write to await later. */
export async function changeLikes(
  type: string,
  id: string,
  delta: 1 | -1
): Promise<{ likes: number; persist: Promise<unknown> }> {
  const entry = await getCollection(type);
  const likes = Math.max(0, (entry.counts.get(id) ?? 0) + delta);
  entry.counts.set(id, likes);

  const persist = adminDb
    .collection(collectionName(type))
    .doc(id)
    .set({ count: FieldValue.increment(delta) }, { merge: true })
    .catch((error) => {
      console.error("likes: failed to persist", type, id, error);
    });

  return { likes, persist };
}
