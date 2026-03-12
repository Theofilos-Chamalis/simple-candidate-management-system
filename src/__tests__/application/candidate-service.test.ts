import { beforeEach, describe, expect, it } from 'vitest';
import {
  createCandidate,
  listCandidates,
  makeDecision,
} from '@/application/candidates/candidate-service';
import { CandidateStatus, DecisionAction } from '@/contracts/candidate';
import { resetCandidateStore } from '@/data/storage';
import {
  DomainValidationError,
  EntityNotFoundError,
  InvalidStatusTransitionError,
} from '@/domain/shared/errors';

describe('CandidateService', () => {
  beforeEach(() => {
    resetCandidateStore();
  });

  describe('listCandidates', () => {
    it('returns seeded candidates', () => {
      const candidates = listCandidates();
      expect(candidates.length).toBeGreaterThanOrEqual(2);
      expect(candidates[0]).toHaveProperty('id');
      expect(candidates[0]).toHaveProperty('name');
      expect(candidates[0]).toHaveProperty('status');
    });
  });

  describe('createCandidate', () => {
    it('creates a candidate with NEW status', () => {
      const result = createCandidate('Test Candidate');
      expect(result.name).toBe('Test Candidate');
      expect(result.status).toBe(CandidateStatus.NEW);
      expect(result.id).toMatch(/^c_\d+$/);
    });

    it('throws for empty name', () => {
      expect(() => createCandidate('')).toThrow(DomainValidationError);
    });

    it('appears in the list after creation', () => {
      const created = createCandidate('Listed Candidate');
      const all = listCandidates();
      expect(all.find((c) => c.id === created.id)).toBeDefined();
    });
  });

  describe('makeDecision', () => {
    it('shortlists a NEW candidate', () => {
      const candidate = createCandidate('Shortlist Me');
      const updated = makeDecision(
        candidate.id,
        DecisionAction.SHORTLIST,
        'Excellent communication skills',
      );
      expect(updated.status).toBe(CandidateStatus.SHORTLISTED);
      expect(updated.reason).toBe('Excellent communication skills');
    });

    it('rejects a NEW candidate', () => {
      const candidate = createCandidate('Reject Me');
      const updated = makeDecision(
        candidate.id,
        DecisionAction.REJECT,
        'Does not meet minimum requirements',
      );
      expect(updated.status).toBe(CandidateStatus.REJECTED);
      expect(updated.reason).toBe('Does not meet minimum requirements');
    });

    it('throws EntityNotFoundError for unknown id', () => {
      expect(() =>
        makeDecision('c_999999', DecisionAction.SHORTLIST, 'Valid reason text here'),
      ).toThrow(EntityNotFoundError);
    });

    it('throws InvalidStatusTransitionError when shortlisting a REJECTED candidate', () => {
      const candidate = createCandidate('Transition Test 1');
      makeDecision(candidate.id, DecisionAction.REJECT, 'Not a good fit for this position');
      expect(() =>
        makeDecision(candidate.id, DecisionAction.SHORTLIST, 'Actually reconsider this candidate'),
      ).toThrow(InvalidStatusTransitionError);
    });

    it('throws InvalidStatusTransitionError when rejecting a SHORTLISTED candidate', () => {
      const candidate = createCandidate('Transition Test 2');
      makeDecision(candidate.id, DecisionAction.SHORTLIST, 'Outstanding technical skills');
      expect(() =>
        makeDecision(candidate.id, DecisionAction.REJECT, 'Changed my mind about this one'),
      ).toThrow(InvalidStatusTransitionError);
    });

    it('throws DomainValidationError when reason is too short', () => {
      const candidate = createCandidate('Reason Test');
      expect(() => makeDecision(candidate.id, DecisionAction.SHORTLIST, 'short')).toThrow(
        DomainValidationError,
      );
    });
  });
});
