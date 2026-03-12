'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  type CandidateDTO,
  CandidateStatus,
  canRejectCandidate,
  canShortlistCandidate,
  DecisionAction,
  isTerminalCandidateStatus,
} from '@/contracts/candidate';
import { submitDecision } from '@/ui/api/candidates';
import { Badge } from '@/ui/components/badge';
import { Button } from '@/ui/components/button';
import { Label } from '@/ui/components/label';
import { Select } from '@/ui/components/select';
import { Textarea } from '@/ui/components/textarea';
import { type DecisionFormData, decisionFormSchema } from './validation';

interface DecisionFormProps {
  candidate: CandidateDTO;
  onDecisionMade: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
  onDeselect: () => void;
}

const statusBadgeVariant: Record<CandidateStatus, 'new' | 'shortlisted' | 'rejected'> = {
  [CandidateStatus.NEW]: 'new',
  [CandidateStatus.SHORTLISTED]: 'shortlisted',
  [CandidateStatus.REJECTED]: 'rejected',
};

export function DecisionForm({
  candidate,
  onDecisionMade,
  onSuccess,
  onError,
  onDeselect,
}: DecisionFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<DecisionFormData>({
    resolver: zodResolver(decisionFormSchema),
    defaultValues: {
      decision: canShortlistCandidate(candidate.status)
        ? DecisionAction.SHORTLIST
        : DecisionAction.REJECT,
      reason: '',
    },
  });

  const reasonValue = watch('reason');

  const onSubmit = async (data: DecisionFormData) => {
    try {
      setIsSubmitting(true);
      const updated = await submitDecision(candidate.id, data.decision, data.reason);
      reset();
      onDecisionMade();
      onSuccess(
        `${updated.name} has been ${data.decision === DecisionAction.SHORTLIST ? 'shortlisted' : 'rejected'}`,
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to submit decision');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <h3 className='text-lg font-semibold text-gray-900'>{candidate.name}</h3>
        <Badge variant={statusBadgeVariant[candidate.status]}>{candidate.status}</Badge>
      </div>

      {candidate.reason && (
        <div className='rounded-md bg-gray-50 p-3 border border-gray-200'>
          <p className='text-xs font-medium text-gray-500 mb-1'>Decision Reason</p>
          <p className='text-sm text-gray-700'>{candidate.reason}</p>
        </div>
      )}

      {isTerminalCandidateStatus(candidate.status) ? (
        <div className='space-y-3'>
          <p className='text-sm text-gray-500'>
            This candidate has been{' '}
            <span className='font-medium'>
              {candidate.status === CandidateStatus.SHORTLISTED ? 'shortlisted' : 'rejected'}
            </span>
            . No further actions available.
          </p>
          <Button variant='outline' className='w-full' onClick={onDeselect}>
            <ArrowLeft className='h-4 w-4 mb-[2px]' />
            Back to Board
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
          <div className='space-y-1.5'>
            <Label htmlFor='decision'>Decision</Label>
            <Select id='decision' {...register('decision')} aria-invalid={!!errors.decision}>
              {canShortlistCandidate(candidate.status) && (
                <option value={DecisionAction.SHORTLIST}>Shortlist</option>
              )}
              {canRejectCandidate(candidate.status) && (
                <option value={DecisionAction.REJECT}>Reject</option>
              )}
            </Select>
            {errors.decision && (
              <p className='text-sm text-danger-600'>{errors.decision.message}</p>
            )}
          </div>

          <div className='space-y-1.5'>
            <div className='flex items-center justify-between'>
              <Label htmlFor='reason'>Reason</Label>
              <span
                className={`text-xs ${
                  reasonValue.length >= 10 ? 'text-success-600' : 'text-gray-400'
                }`}
              >
                {reasonValue.length}/10 min
              </span>
            </div>
            <Textarea
              id='reason'
              rows={3}
              placeholder='Provide your reasoning (min 10 characters)…'
              {...register('reason')}
              aria-invalid={!!errors.reason}
            />
            {errors.reason && <p className='text-sm text-danger-600'>{errors.reason.message}</p>}
          </div>

          <div className='flex gap-2'>
            <Button type='submit' className='flex-1' disabled={isSubmitting}>
              {isSubmitting ? 'Submitting…' : 'Submit Decision'}
            </Button>
            <Button type='button' variant='outline' onClick={onDeselect}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
