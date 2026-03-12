import type { CandidateDTO, CreateCandidateRequest, DecisionAction } from '@/contracts/candidate';

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'An unexpected error occurred');
  }
  return data as T;
}

export async function getAllCandidates(): Promise<CandidateDTO[]> {
  const response = await fetch('/api/candidates');
  return handleResponse<CandidateDTO[]>(response);
}

export async function createCandidate(name: string): Promise<CandidateDTO> {
  const response = await fetch('/api/candidates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name } satisfies CreateCandidateRequest),
  });
  return handleResponse<CandidateDTO>(response);
}

export async function submitDecision(
  candidateId: string,
  decision: DecisionAction,
  reason: string,
): Promise<CandidateDTO> {
  const response = await fetch(`/api/candidates/${encodeURIComponent(candidateId)}/decision`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ decision, reason }),
  });
  return handleResponse<CandidateDTO>(response);
}
