'use client';

import { type CandidateDTO, CandidateStatus } from '@/contracts/candidate';
import { cn } from '@/lib/utils';
import { Badge } from '@/ui/components/badge';

const statusBadgeVariant: Record<CandidateStatus, 'new' | 'shortlisted' | 'rejected'> = {
  [CandidateStatus.NEW]: 'new',
  [CandidateStatus.SHORTLISTED]: 'shortlisted',
  [CandidateStatus.REJECTED]: 'rejected',
};

interface CandidateCardProps {
  candidate: CandidateDTO;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export function CandidateCard({ candidate, isSelected, onSelect }: CandidateCardProps) {
  return (
    <button
      type='button'
      onClick={() => onSelect(candidate.id)}
      className={cn(
        'w-full text-left rounded-lg border p-4 transition-all hover:shadow-md cursor-pointer',
        isSelected
          ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
          : 'border-gray-200 bg-white hover:border-gray-300',
      )}
    >
      <div className='flex items-center justify-between gap-2'>
        <span className='font-medium text-gray-900 truncate'>{candidate.name}</span>
        <Badge variant={statusBadgeVariant[candidate.status]}>{candidate.status}</Badge>
      </div>
      {candidate.reason && (
        <p className='mt-2 text-xs text-gray-500 line-clamp-2'>{candidate.reason}</p>
      )}
    </button>
  );
}
