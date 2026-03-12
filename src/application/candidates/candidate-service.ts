import { type CandidateDTO, DecisionAction } from '@/contracts/candidate';
import { generateNextId, getAllCandidates, getCandidateById, saveCandidate } from '@/data/storage';
import { EntityNotFoundError } from '@/domain/shared/errors';
import { Candidate } from '@/models/candidate';

function toDTO(candidate: Candidate): CandidateDTO {
  return {
    id: candidate.id,
    name: candidate.name,
    status: candidate.status,
    reason: candidate.reason,
  };
}

export function listCandidates(): CandidateDTO[] {
  return getAllCandidates().map(toDTO);
}

export function createCandidate(name: string): CandidateDTO {
  const id = generateNextId();
  const candidate = Candidate.create(id, name);
  saveCandidate(candidate);
  return toDTO(candidate);
}

export function makeDecision(
  candidateId: string,
  decision: DecisionAction,
  reason: string,
): CandidateDTO {
  const candidate = getCandidateById(candidateId);
  if (!candidate) {
    throw new EntityNotFoundError('Candidate', candidateId);
  }

  switch (decision) {
    case DecisionAction.SHORTLIST:
      candidate.shortlist(reason);
      break;
    case DecisionAction.REJECT:
      candidate.reject(reason);
      break;
  }

  saveCandidate(candidate);
  return toDTO(candidate);
}
