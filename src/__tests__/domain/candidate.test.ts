import { describe, expect, it } from 'vitest';
import { CandidateStatus } from '@/contracts/candidate';
import { DomainValidationError, InvalidStatusTransitionError } from '@/domain/shared/errors';
import { Candidate } from '@/models/candidate';

describe('Candidate', () => {
  describe('create', () => {
    it('creates a NEW candidate with a trimmed name', () => {
      const candidate = Candidate.create('c_1', '  Alice Johnson  ');
      expect(candidate.id).toBe('c_1');
      expect(candidate.name).toBe('Alice Johnson');
      expect(candidate.status).toBe(CandidateStatus.NEW);
      expect(candidate.reason).toBeUndefined();
    });

    it('throws when name is empty', () => {
      expect(() => Candidate.create('c_1', '')).toThrow(DomainValidationError);
      expect(() => Candidate.create('c_1', '')).toThrow('Candidate name is required');
    });

    it('throws when name is only whitespace', () => {
      expect(() => Candidate.create('c_1', '   ')).toThrow(DomainValidationError);
    });
  });

  describe('shortlist', () => {
    it('shortlists a NEW candidate with a valid reason', () => {
      const candidate = Candidate.create('c_1', 'Alice');
      candidate.shortlist('Great technical skills and culture fit');
      expect(candidate.status).toBe(CandidateStatus.SHORTLISTED);
      expect(candidate.reason).toBe('Great technical skills and culture fit');
    });

    it('throws when shortlisting a REJECTED candidate', () => {
      const candidate = Candidate.reconstitute(
        'c_1',
        'Alice',
        CandidateStatus.REJECTED,
        'Some reason here',
      );
      expect(() => candidate.shortlist('Changed my mind about this')).toThrow(
        InvalidStatusTransitionError,
      );
      expect(() => candidate.shortlist('Changed my mind about this')).toThrow(
        'Cannot transition from REJECTED to SHORTLISTED',
      );
    });

    it('throws when shortlisting an already SHORTLISTED candidate', () => {
      const candidate = Candidate.reconstitute(
        'c_1',
        'Alice',
        CandidateStatus.SHORTLISTED,
        'Good candidate',
      );
      expect(() => candidate.shortlist('Shortlist again for good measure')).toThrow(
        InvalidStatusTransitionError,
      );
    });

    it('throws when reason is too short', () => {
      const candidate = Candidate.create('c_1', 'Alice');
      expect(() => candidate.shortlist('short')).toThrow(DomainValidationError);
      expect(() => candidate.shortlist('short')).toThrow('Reason must be at least 10 characters');
    });

    it('throws when reason is empty', () => {
      const candidate = Candidate.create('c_1', 'Alice');
      expect(() => candidate.shortlist('')).toThrow(DomainValidationError);
    });
  });

  describe('reject', () => {
    it('rejects a NEW candidate with a valid reason', () => {
      const candidate = Candidate.create('c_1', 'Bob');
      candidate.reject('Not enough experience for this role');
      expect(candidate.status).toBe(CandidateStatus.REJECTED);
      expect(candidate.reason).toBe('Not enough experience for this role');
    });

    it('throws when rejecting a SHORTLISTED candidate', () => {
      const candidate = Candidate.reconstitute(
        'c_1',
        'Bob',
        CandidateStatus.SHORTLISTED,
        'Great candidate',
      );
      expect(() => candidate.reject('Actually not so great')).toThrow(InvalidStatusTransitionError);
      expect(() => candidate.reject('Actually not so great')).toThrow(
        'Cannot transition from SHORTLISTED to REJECTED',
      );
    });

    it('throws when rejecting an already REJECTED candidate', () => {
      const candidate = Candidate.reconstitute(
        'c_1',
        'Bob',
        CandidateStatus.REJECTED,
        'Not qualified',
      );
      expect(() => candidate.reject('Still not qualified enough')).toThrow(
        InvalidStatusTransitionError,
      );
    });

    it('throws when reason is too short', () => {
      const candidate = Candidate.create('c_1', 'Bob');
      expect(() => candidate.reject('bad')).toThrow(DomainValidationError);
    });
  });

  describe('reconstitute', () => {
    it('restores a candidate with given state', () => {
      const candidate = Candidate.reconstitute(
        'c_5',
        'Charlie',
        CandidateStatus.SHORTLISTED,
        'Was great',
      );
      expect(candidate.id).toBe('c_5');
      expect(candidate.name).toBe('Charlie');
      expect(candidate.status).toBe(CandidateStatus.SHORTLISTED);
      expect(candidate.reason).toBe('Was great');
    });
  });
});
