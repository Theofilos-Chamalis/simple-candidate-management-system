import { type NextRequest, NextResponse } from 'next/server';
import { handleApiError } from '@/app/api/_shared/error-handler';
import { createCandidateSchema } from '@/app/api/_shared/validation';
import { createCandidate, listCandidates } from '@/application/candidates/candidate-service';

export async function GET() {
  try {
    const candidates = listCandidates();
    return NextResponse.json(candidates);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const { name } = createCandidateSchema.parse(body);
    const candidate = createCandidate(name);
    return NextResponse.json(candidate, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
