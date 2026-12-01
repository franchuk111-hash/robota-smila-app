import { isDeepStrictEqual } from 'node:util';

type Row = { id: number | string } & Record<string, unknown>;

// Live catalog vs release: shared rows must match exactly; only manual vacancies may be new.
export function compareCatalogs(live: Row[], release: Row[], manualIds: Iterable<number | string>) {
  const manual = new Set([...manualIds].map(String));
  const liveById = new Map(live.map(r => [String(r.id), r]));
  const releaseById = new Map(release.map(r => [String(r.id), r]));
  const added: string[] = [];
  const errors: string[] = [];
  for (const [id, row] of releaseById) {
    const prod = liveById.get(id);
    if (!prod) (manual.has(id) ? added : errors).push(manual.has(id) ? id : `new non-manual vacancy ${id}`);
    else if (!isDeepStrictEqual(prod, row)) errors.push(`changed vacancy ${id}`);
  }
  for (const id of liveById.keys()) if (!releaseById.has(id)) errors.push(`missing vacancy ${id}`);
  return { added, errors };
}
