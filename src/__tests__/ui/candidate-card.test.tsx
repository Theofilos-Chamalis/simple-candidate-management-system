import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { type CandidateDTO, CandidateStatus } from '@/contracts/candidate';
import { CandidateCard } from '@/ui/candidate-management/candidate-card';

const newCandidate: CandidateDTO = {
  id: 'c_1',
  name: 'Alice Johnson',
  status: CandidateStatus.NEW,
};

const shortlistedCandidate: CandidateDTO = {
  id: 'c_2',
  name: 'Bob Williams',
  status: CandidateStatus.SHORTLISTED,
  reason: 'Great technical skills and culture fit',
};

describe('CandidateCard', () => {
  it('renders candidate name and status', () => {
    render(<CandidateCard candidate={newCandidate} isSelected={false} onSelect={() => {}} />);
    expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
    expect(screen.getByText(CandidateStatus.NEW)).toBeInTheDocument();
  });

  it('shows reason when present', () => {
    render(
      <CandidateCard candidate={shortlistedCandidate} isSelected={false} onSelect={() => {}} />,
    );
    expect(screen.getByText('Great technical skills and culture fit')).toBeInTheDocument();
  });

  it('calls onSelect when clicked', async () => {
    const user = userEvent.setup();
    let selectedId = '';
    render(
      <CandidateCard
        candidate={newCandidate}
        isSelected={false}
        onSelect={(id) => {
          selectedId = id;
        }}
      />,
    );
    await user.click(screen.getByRole('button'));
    expect(selectedId).toBe('c_1');
  });
});
