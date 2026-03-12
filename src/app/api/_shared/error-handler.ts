import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import type { ErrorResponse } from '@/contracts/candidate';
import {
  DomainValidationError,
  EntityNotFoundError,
  InvalidStatusTransitionError,
} from '@/domain/shared/errors';

export function handleApiError(error: unknown): NextResponse<ErrorResponse> {
  if (error instanceof ZodError) {
    const message = error.issues.map((issue) => issue.message).join('; ');
    return NextResponse.json({ error: message, code: 'VALIDATION_ERROR' }, { status: 400 });
  }

  if (error instanceof EntityNotFoundError) {
    return NextResponse.json({ error: error.message, code: 'NOT_FOUND' }, { status: 404 });
  }

  if (error instanceof InvalidStatusTransitionError) {
    return NextResponse.json({ error: error.message, code: 'INVALID_TRANSITION' }, { status: 400 });
  }

  if (error instanceof DomainValidationError) {
    return NextResponse.json({ error: error.message, code: 'VALIDATION_ERROR' }, { status: 400 });
  }

  return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}
