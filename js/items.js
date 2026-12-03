import { mergeCollections, purgeTombstones } from './core/records.js';

export const SCHEMA = 1;
const TOMBSTONE_DAYS = 180;

export function initialData() {
  return { schema: SCHEMA, items: [] };
}

export function migrate(data) {
  return { ...data, schema: data.schema ?? SCHEMA, items: purgeTombstones(data.items ?? [], TOMBSTONE_DAYS) };
}

export function merge(local, remote) {
  return { ...remote, ...local, schema: Math.max(local.schema || 0, remote.schema || 0),
    items: mergeCollections(local.items ?? [], remote.items ?? []) };
}

export function validatePayload(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  if (data.schema != null && (!Number.isSafeInteger(data.schema) || data.schema < 1)) return false;
  // Alleen aantoonbaar ondersteunde lege demo-legacyvormen. Een vreemd
  // domein zonder items mag niet door migrate als lege demo worden geopend.
  // Laat onbekende velden bij een bestaande geldige items-collectie intact.
  if (data.items == null) {
    return Object.keys(data).every(key => ['schema', 'items', '__pwaSync'].includes(key))
      && (data.__pwaSync == null || (typeof data.__pwaSync === 'object' && !Array.isArray(data.__pwaSync)));
  }
  if (!Array.isArray(data.items)) return false;
  const ids = new Set();
  for (const item of data.items) {
    if (!item || typeof item.id !== 'string' || !item.id || ids.has(item.id)
      || !Number.isFinite(item.updatedAt) || item.updatedAt < 0) return false;
    if (item.deleted !== true && (typeof item.title !== 'string' || typeof item.done !== 'boolean'
      || !Number.isFinite(item.createdAt) || item.createdAt < 0)) return false;
    ids.add(item.id);
  }
  return true;
}

export function getMutationTimestamp(data) {
  return (data.items ?? []).reduce((last, item) => Math.max(last, item.updatedAt || 0), 0) || null;
}
