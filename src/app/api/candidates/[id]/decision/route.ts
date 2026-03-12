import { type NextRequest, NextResponse } from 'next/server';
import { handleApiError } from '@/app/api/_shared/error-handler';
import { decisionSchema } from '@/app/api/_shared/validation';
import { makeDecision } from '@/application/candidates/candidate-service';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: candidateId } = await params;
    const body: unknown = await request.json();
    const { decision, reason } = decisionSchema.parse(body);
    const updated = makeDecision(candidateId, decision, reason);
    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
