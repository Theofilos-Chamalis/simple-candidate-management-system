'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useState } from 'react';
import { CandidateBoard } from '@/ui/candidate-management/candidate-board';
import { CreateCandidateForm } from '@/ui/candidate-management/create-candidate-form';
import { DecisionForm } from '@/ui/candidate-management/decision-form';
import { NotificationBanner } from '@/ui/candidate-management/notification-banner';
import { Card, CardContent, CardHeader, CardTitle } from '@/ui/components/card';
import { useCandidates } from '@/ui/hooks/use-candidates';
import { useNotification } from '@/ui/hooks/use-notification';

function LiveSessionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedId = searchParams.get('candidateId');

  const { candidates, isLoading, refresh } = useCandidates();
  const { notify } = useNotification();
  const [refreshKey, setRefreshKey] = useState(0);

  const selectedCandidate = candidates.find((c) => c.id === selectedId) ?? null;

  const handleSelect = useCallback(
    (id: string) => {
      router.push(`?candidateId=${id}`);
      setRefreshKey((k) => k + 1);
    },
    [router],
  );

  const handleDeselect = useCallback(() => {
    router.push('/live-session');
  }, [router]);

  const handleRefresh = useCallback(() => {
    refresh();
  }, [refresh]);

  const handleSuccess = useCallback(
    (message: string) => {
      notify('success', message);
    },
    [notify],
  );

  const handleError = useCallback(
    (message: string) => {
      notify('error', message);
    },
    [notify],
  );

  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8'>
        {/* Header */}
        <div className='mb-8'>
          <h1 className='text-2xl font-bold text-gray-900 sm:text-3xl'>Candidate Management</h1>
          <p className='mt-1 text-sm text-gray-500'>
            Review, shortlist, or reject candidates for your open positions.
          </p>
        </div>

        {/* Notification */}
        <div className='mb-6'>
          <NotificationBanner />
        </div>

        {/* Main layout */}
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
          {/* Board — spans 2 columns */}
          <div className='lg:col-span-2 space-y-6'>
            <Card>
              <CardHeader>
                <div className='flex items-center gap-2'>
                  <CardTitle>Candidate Board</CardTitle>
                  {!isLoading && (
                    <span className='text-sm font-normal text-gray-400'>({candidates.length})</span>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <CandidateBoard
                  candidates={candidates}
                  selectedId={selectedId}
                  onSelect={handleSelect}
                  isLoading={isLoading}
                />
              </CardContent>
            </Card>

            {/* Business Rules Info */}
            <Card>
              <CardContent className='pt-6'>
                <h4 className='text-sm font-semibold text-gray-700 mb-2'>Business Rules</h4>
                <ul className='space-y-1 text-xs text-gray-500'>
                  <li>
                    • <span className='font-medium'>NEW</span> candidates can be shortlisted or
                    rejected
                  </li>
                  <li>
                    • <span className='font-medium'>SHORTLISTED</span> candidates cannot be rejected
                  </li>
                  <li>
                    • <span className='font-medium'>REJECTED</span> candidates cannot be shortlisted
                  </li>
                  <li>
                    • Reason must be at least <span className='font-medium'>10 characters</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar — actions panel */}
          <div className='space-y-6'>
            <Card>
              <CardHeader>
                <CardTitle>Add Candidate</CardTitle>
              </CardHeader>
              <CardContent>
                <CreateCandidateForm
                  onCreated={handleRefresh}
                  onSuccess={handleSuccess}
                  onError={handleError}
                />
              </CardContent>
            </Card>

            {selectedCandidate && (
              <Card>
                <CardHeader>
                  <CardTitle>Decision</CardTitle>
                </CardHeader>
                <CardContent>
                  <DecisionForm
                    key={`${selectedCandidate.id}-${refreshKey}`}
                    candidate={selectedCandidate}
                    onDecisionMade={handleRefresh}
                    onSuccess={handleSuccess}
                    onError={handleError}
                    onDeselect={handleDeselect}
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LiveSession() {
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center text-gray-400'>Loading…</div>
      }
    >
      <LiveSessionContent />
    </Suspense>
  );
}
