import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db.js';

/**
 * All parties for a business, optionally filtered by kind ('client' | 'vendor' | undefined for both).
 * Returns active parties, sorted A-Z.
 */
export function useParties(businessId, kind) {
  return useLiveQuery(
    async () => {
      if (!businessId) return [];
      const rows = await db.parties.where('businessId').equals(businessId).toArray();
      return rows
        .filter((p) => !p.archived && (!kind || p.kind === kind))
        .sort((a, b) => a.name.localeCompare(b.name));
    },
    [businessId, kind],
  );
}

export function useAllParties(businessId) {
  return useLiveQuery(
    async () => {
      if (!businessId) return [];
      const rows = await db.parties.where('businessId').equals(businessId).toArray();
      return rows.sort((a, b) => a.name.localeCompare(b.name));
    },
    [businessId],
  );
}

export async function createParty(businessId, fields) {
  return db.parties.add({
    businessId,
    kind: 'client',
    name: '',
    gstin: null,
    stateCode: null,
    email: null,
    phone: null,
    archived: false,
    createdAt: Date.now(),
    ...fields,
  });
}

export async function updateParty(id, patch) {
  await db.parties.update(id, patch);
}

export async function archiveParty(id) {
  await db.parties.update(id, { archived: true });
}

export async function restoreParty(id) {
  await db.parties.update(id, { archived: false });
}

export async function getParty(id) {
  if (!id) return null;
  return (await db.parties.get(id)) || null;
}
