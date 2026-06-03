import { useLiveQuery } from 'dexie-react-hooks';
import { db, LOCAL_USER_ID } from '../db/db.js';

/**
 * Returns the single business row for the local user.
 *
 *   undefined → still loading (Dexie hasn't resolved)
 *   null      → not onboarded yet (show wizard)
 *   object    → the business
 */
export function useBusiness() {
  return useLiveQuery(
    async () => {
      const rows = await db.businesses.where('userId').equals(LOCAL_USER_ID).limit(1).toArray();
      return rows[0] || null;
    },
    [],
  );
}

export async function getBusiness() {
  const rows = await db.businesses.where('userId').equals(LOCAL_USER_ID).limit(1).toArray();
  return rows[0] || null;
}

export async function createBusiness(fields) {
  const id = await db.businesses.add({
    userId: LOCAL_USER_ID,
    currency: 'INR',
    fyStartMonth: 4, // April — India FY
    onboardedAt: Date.now(),
    ...fields,
  });
  return id;
}

export async function updateBusiness(patch) {
  const cur = await getBusiness();
  if (!cur) {
    return createBusiness(patch);
  }
  await db.businesses.update(cur.id, patch);
  return cur.id;
}
