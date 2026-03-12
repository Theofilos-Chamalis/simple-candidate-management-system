type ValueOf<T> = T[keyof T];

export const CandidateStatus = {
  NEW: 'NEW',
  SHORTLISTED: 'SHORTLISTED',
  REJECTED: 'REJECTED',
} as const;

export type CandidateStatus = ValueOf<typeof CandidateStatus>;

export const candidateStatusValues = [
  CandidateStatus.NEW,
  CandidateStatus.SHORTLISTED,
  CandidateStatus.REJECTED,
] as const;

export const DecisionAction = {
  SHORTLIST: 'SHORTLIST',
  REJECT: 'REJECT',
} as const;

export type DecisionAction = ValueOf<typeof DecisionAction>;

export const decisionActionValues = [DecisionAction.SHORTLIST, DecisionAction.REJECT] as const;

export type TerminalCandidateStatus = Exclude<CandidateStatus, typeof CandidateStatus.NEW>;

export const decisionActionResultStatus: Record<DecisionAction, TerminalCandidateStatus> = {
  [DecisionAction.SHORTLIST]: CandidateStatus.SHORTLISTED,
  [DecisionAction.REJECT]: CandidateStatus.REJECTED,
};

export function canShortlistCandidate(status: CandidateStatus): boolean {
  return status === CandidateStatus.NEW;
}

export function canRejectCandidate(status: CandidateStatus): boolean {
  return status === CandidateStatus.NEW;
}

export function isTerminalCandidateStatus(
  status: CandidateStatus,
): status is TerminalCandidateStatus {
  return status === CandidateStatus.SHORTLISTED || status === CandidateStatus.REJECTED;
}

export interface CandidateDTO {
  id: string;
  name: string;
  status: CandidateStatus;
  reason?: string;
}

export interface CreateCandidateRequest {
  name: string;
}

export interface DecisionRequest {
  decision: DecisionAction;
  reason: string;
}

export interface ErrorResponse {
  error: string;
  code?: string;
}
