import { z } from 'zod';
import { decisionActionValues } from '@/contracts/candidate';

export const createCandidateFormSchema = z.object({
  name: z.string().min(1, 'Name is required').trim(),
});

export type CreateCandidateFormData = z.infer<typeof createCandidateFormSchema>;

export const decisionFormSchema = z.object({
  decision: z.enum(decisionActionValues, {
    error: 'Select a decision',
  }),
  reason: z.string().min(10, 'Reason must be at least 10 characters'),
});

export type DecisionFormData = z.infer<typeof decisionFormSchema>;
