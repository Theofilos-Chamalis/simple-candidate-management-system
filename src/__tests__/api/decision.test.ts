import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { POST as decisionHandler } from '@/app/api/candidates/[id]/decision/route';
import { POST as createHandler } from '@/app/api/candidates/route';
import { CandidateStatus, DecisionAction } from '@/contracts/candidate';
import { resetCandidateStore } from '@/data/storage';

function createDecisionRequest(
  id: string,
  body: unknown,
): [NextRequest, { params: Promise<{ id: string }> }] {
  const request = new NextRequest(`http://localhost:3000/api/candidates/${id}/decision`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return [request, { params: Promise.resolve({ id }) }];
}

async function createTestCandidate(name: string): Promise<string> {
  const req = new NextRequest('http://localhost:3000/api/candidates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  const res = await createHandler(req);
  const data = await res.json();
  return data.id;
}

describe('POST /api/candidates/:id/decision', () => {
  beforeEach(() => {
    resetCandidateStore();
  });

  it('shortlists a candidate and returns 200', async () => {
    const id = await createTestCandidate('Decision Test 1');
    const [req, ctx] = createDecisionRequest(id, {
      decision: DecisionAction.SHORTLIST,
      reason: 'Excellent candidate for this role',
    });
    const response = await decisionHandler(req, ctx);
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.status).toBe(CandidateStatus.SHORTLISTED);
    expect(data.reason).toBe('Excellent candidate for this role');
  });

  it('rejects a candidate and returns 200', async () => {
    const id = await createTestCandidate('Decision Test 2');
    const [req, ctx] = createDecisionRequest(id, {
      decision: DecisionAction.REJECT,
      reason: 'Does not meet requirements for this position',
    });
    const response = await decisionHandler(req, ctx);
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.status).toBe(CandidateStatus.REJECTED);
  });

  it('returns 404 for non-existent candidate', async () => {
    const [req, ctx] = createDecisionRequest('c_nonexistent', {
      decision: DecisionAction.SHORTLIST,
      reason: 'Valid reason here for testing',
    });
    const response = await decisionHandler(req, ctx);
    expect(response.status).toBe(404);
    const data = await response.json();
    expect(data.error).toContain('not found');
  });

  it('returns 400 for invalid status transition (shortlist rejected)', async () => {
    const id = await createTestCandidate('Decision Test 3');
    // First reject the candidate
    const [req1, ctx1] = createDecisionRequest(id, {
      decision: DecisionAction.REJECT,
      reason: 'Not qualified for the role at all',
    });
    await decisionHandler(req1, ctx1);

    // Then try to shortlist
    const [req2, ctx2] = createDecisionRequest(id, {
      decision: DecisionAction.SHORTLIST,
      reason: 'Actually reconsidering the decision',
    });
    const response = await decisionHandler(req2, ctx2);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Cannot transition');
  });

  it('returns 400 for invalid status transition (reject shortlisted)', async () => {
    const id = await createTestCandidate('Decision Test 4');
    // First shortlist
    const [req1, ctx1] = createDecisionRequest(id, {
      decision: DecisionAction.SHORTLIST,
      reason: 'Outstanding technical abilities',
    });
    await decisionHandler(req1, ctx1);

    // Then try to reject
    const [req2, ctx2] = createDecisionRequest(id, {
      decision: DecisionAction.REJECT,
      reason: 'Changed my mind about this person',
    });
    const response = await decisionHandler(req2, ctx2);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Cannot transition');
  });

  it('returns 400 when reason is too short', async () => {
    const id = await createTestCandidate('Decision Test 5');
    const [req, ctx] = createDecisionRequest(id, {
      decision: DecisionAction.SHORTLIST,
      reason: 'short',
    });
    const response = await decisionHandler(req, ctx);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('10 characters');
  });

  it('returns 400 when decision is invalid', async () => {
    const id = await createTestCandidate('Decision Test 6');
    const [req, ctx] = createDecisionRequest(id, {
      decision: 'INVALID',
      reason: 'Valid reason here for testing',
    });
    const response = await decisionHandler(req, ctx);
    expect(response.status).toBe(400);
  });

  it('returns 400 when reason is missing', async () => {
    const id = await createTestCandidate('Decision Test 7');
    const [req, ctx] = createDecisionRequest(id, {
      decision: DecisionAction.SHORTLIST,
    });
    const response = await decisionHandler(req, ctx);
    expect(response.status).toBe(400);
  });
});
