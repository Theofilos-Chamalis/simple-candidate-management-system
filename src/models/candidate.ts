import { CandidateStatus } from '@/contracts/candidate';
import { DomainValidationError, InvalidStatusTransitionError } from '@/domain/shared/errors';

const MIN_REASON_LENGTH = 10;

export class Candidate {
  private _status: CandidateStatus;
  private _reason?: string;

  private constructor(
    public readonly id: string,
    public readonly name: string,
    status: CandidateStatus,
    reason?: string,
  ) {
    this._status = status;
    this._reason = reason;
  }

  get status(): CandidateStatus {
    return this._status;
  }

  get reason(): string | undefined {
    return this._reason;
  }

  static create(id: string, name: string): Candidate {
    const trimmed = name.trim();
    if (!trimmed) {
      throw new DomainValidationError('Candidate name is required');
    }
    return new Candidate(id, trimmed, CandidateStatus.NEW);
  }

  static reconstitute(
    id: string,
    name: string,
    status: CandidateStatus,
    reason?: string,
  ): Candidate {
    return new Candidate(id, name, status, reason);
  }

  shortlist(reason: string): void {
    this.validateReason(reason);
    if (this._status === CandidateStatus.REJECTED) {
      throw new InvalidStatusTransitionError(CandidateStatus.REJECTED, CandidateStatus.SHORTLISTED);
    }
    if (this._status === CandidateStatus.SHORTLISTED) {
      throw new InvalidStatusTransitionError(
        CandidateStatus.SHORTLISTED,
        CandidateStatus.SHORTLISTED,
      );
    }
    this._status = CandidateStatus.SHORTLISTED;
    this._reason = reason;
  }

  reject(reason: string): void {
    this.validateReason(reason);
    if (this._status === CandidateStatus.SHORTLISTED) {
      throw new InvalidStatusTransitionError(CandidateStatus.SHORTLISTED, CandidateStatus.REJECTED);
    }
    if (this._status === CandidateStatus.REJECTED) {
      throw new InvalidStatusTransitionError(CandidateStatus.REJECTED, CandidateStatus.REJECTED);
    }
    this._status = CandidateStatus.REJECTED;
    this._reason = reason;
  }

  private validateReason(reason: string): void {
    if (!reason || reason.trim().length < MIN_REASON_LENGTH) {
      throw new DomainValidationError(`Reason must be at least ${MIN_REASON_LENGTH} characters`);
    }
  }
}
