'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CandidateDTO } from '@/contracts/candidate';
import { getAllCandidates } from '@/ui/api/candidates';

export function useCandidates() {
  const [candidates, setCandidates] = useState<CandidateDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getAllCandidates();
      setCandidates(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch candidates');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { candidates, isLoading, error, refresh };
}
