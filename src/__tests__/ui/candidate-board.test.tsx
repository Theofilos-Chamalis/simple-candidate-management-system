import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { type CandidateDTO, CandidateStatus } from '@/contracts/candidate';
import { CandidateBoard } from '@/ui/candidate-management/candidate-board';

const candidates: CandidateDTO[] = [
  { id: 'c_1', name: 'Alice Johnson', status: CandidateStatus.NEW },
  { id: 'c_2', name: 'Bob Williams', status: CandidateStatus.SHORTLISTED },
  { id: 'c_3', name: 'Charlie Brown', status: CandidateStatus.REJECTED },
];

describe('CandidateBoard', () => {
  it('renders all candidates', () => {
    render(
      <CandidateBoard
        candidates={candidates}
        selectedId={null}
        onSelect={() => {}}
        isLoading={false}
      />,
    );
    expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
    expect(screen.getByText('Bob Williams')).toBeInTheDocument();
    expect(screen.getByText('Charlie Brown')).toBeInTheDocument();
  });

  it('shows empty state when no candidates', () => {
    render(
      <CandidateBoard candidates={[]} selectedId={null} onSelect={() => {}} isLoading={false} />,
    );
    expect(screen.getByText('No candidates yet')).toBeInTheDocument();
  });

  it('shows loading skeleton when loading', () => {
    const { container } = render(
      <CandidateBoard candidates={[]} selectedId={null} onSelect={() => {}} isLoading={true} />,
    );
    const skeletons = container.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBe(3);
  });
});
