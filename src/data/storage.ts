import { CandidateStatus } from '@/contracts/candidate';
import { Candidate } from '@/models/candidate';

type CandidateRow = { id: string; name: string; status: CandidateStatus; reason?: string };

const seedRows: CandidateRow[] = [
  { id: 'c_1', name: 'Alice Johnson', status: CandidateStatus.NEW },
  { id: 'c_2', name: 'Bob Williams', status: CandidateStatus.NEW },
];

declare global {
  var __candidateStore__: Map<string, CandidateRow> | undefined;
}

function createSeededStore(): Map<string, CandidateRow> {
  return new Map(seedRows.map((row) => [row.id, { ...row }]));
}

const store = globalThis.__candidateStore__ ?? createSeededStore();

if (!globalThis.__candidateStore__) {
  globalThis.__candidateStore__ = store;
}

export function resetCandidateStore(): void {
  store.clear();
  for (const row of seedRows) {
    store.set(row.id, { ...row });
  }
}

export function getAllCandidates(): Candidate[] {
  return Array.from(store.values()).map((row) =>
    Candidate.reconstitute(row.id, row.name, row.status, row.reason),
  );
}

export function getCandidateById(id: string): Candidate | null {
  const row = store.get(id);
  if (!row) return null;
  return Candidate.reconstitute(row.id, row.name, row.status, row.reason);
}

export function saveCandidate(candidate: Candidate): void {
  store.set(candidate.id, {
    id: candidate.id,
    name: candidate.name,
    status: candidate.status,
    reason: candidate.reason,
  });
}

export function generateNextId(): string {
  const ids = Array.from(store.keys());
  const nums = ids
    .map((id) => Number.parseInt(id.split('_')[1], 10))
    .filter((n) => !Number.isNaN(n));
  const maxNum = nums.length > 0 ? Math.max(...nums) : 0;
  return `c_${maxNum + 1}`;
}
