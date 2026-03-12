import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { GET, POST } from '@/app/api/candidates/route';
import { CandidateStatus } from '@/contracts/candidate';
import { resetCandidateStore } from '@/data/storage';

function createRequest(body: unknown): NextRequest {
  return new NextRequest('http://localhost:3000/api/candidates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  resetCandidateStore();
});

describe('GET /api/candidates', () => {
  it('returns 200 with an array of candidates', async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThanOrEqual(2);
    expect(data[0]).toHaveProperty('id');
    expect(data[0]).toHaveProperty('name');
    expect(data[0]).toHaveProperty('status');
  });
});

describe('POST /api/candidates', () => {
  it('creates a candidate and returns 201', async () => {
    const request = createRequest({ name: 'API Test Candidate' });
    const response = await POST(request);
    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.name).toBe('API Test Candidate');
    expect(data.status).toBe(CandidateStatus.NEW);
    expect(data.id).toBeDefined();
  });

  it('returns 400 when name is missing', async () => {
    const request = createRequest({});
    const response = await POST(request);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 when name is empty string', async () => {
    const request = createRequest({ name: '' });
    const response = await POST(request);
    expect(response.status).toBe(400);
  });
});
