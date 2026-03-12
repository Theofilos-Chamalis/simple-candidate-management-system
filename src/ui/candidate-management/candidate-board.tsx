'use client';

import type { CandidateDTO } from '@/contracts/candidate';
import { CandidateCard } from './candidate-card';

interface CandidateBoardProps {
  candidates: CandidateDTO[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  isLoading: boolean;
}

export function CandidateBoard({
  candidates,
  selectedId,
  onSelect,
  isLoading,
}: CandidateBoardProps) {
  if (isLoading) {
    return (
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'>
        {[1, 2, 3].map((i) => (
          <div key={i} className='h-20 rounded-lg bg-gray-100 animate-pulse' />
        ))}
      </div>
    );
  }

  if (candidates.length === 0) {
    return (
      <div className='text-center py-12 text-gray-500'>
        <p className='text-lg font-medium'>No candidates yet</p>
        <p className='text-sm mt-1'>Create your first candidate to get started.</p>
      </div>
    );
  }

  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'>
      {candidates.map((candidate) => (
        <CandidateCard
          key={candidate.id}
          candidate={candidate}
          isSelected={candidate.id === selectedId}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
