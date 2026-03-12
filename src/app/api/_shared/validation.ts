import { z } from 'zod';
import { decisionActionValues } from '@/contracts/candidate';

export const createCandidateSchema = z.object({
  name: z.string().min(1, 'Candidate name is required').trim(),
});

export const decisionSchema = z.object({
  decision: z.enum(decisionActionValues, {
    error: "Decision must be 'SHORTLIST' or 'REJECT'",
  }),
  reason: z.string().min(10, 'Reason must be at least 10 characters').trim(),
});
