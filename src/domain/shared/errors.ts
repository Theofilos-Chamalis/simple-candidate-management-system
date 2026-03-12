import type { CandidateStatus } from '@/contracts/candidate';

export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export class DomainValidationError extends DomainError {
  constructor(message: string) {
    super(message);
    this.name = 'DomainValidationError';
  }
}

export class InvalidStatusTransitionError extends DomainError {
  constructor(from: CandidateStatus, to: CandidateStatus) {
    super(`Cannot transition from ${from} to ${to}`);
    this.name = 'InvalidStatusTransitionError';
  }
}

export class EntityNotFoundError extends DomainError {
  constructor(entity: string, id: string) {
    super(`${entity} with id '${id}' not found`);
    this.name = 'EntityNotFoundError';
  }
}
