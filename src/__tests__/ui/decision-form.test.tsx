import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { type CandidateDTO, CandidateStatus } from '@/contracts/candidate';
import { DecisionForm } from '@/ui/candidate-management/decision-form';

vi.mock('@/ui/api/candidates', async () => {
  const { CandidateStatus } = await import('@/contracts/candidate');

  return {
    submitDecision: vi.fn().mockResolvedValue({
      id: 'c_1',
      name: 'Alice Johnson',
      status: CandidateStatus.SHORTLISTED,
      reason: 'Excellent candidate',
    }),
  };
});

const newCandidate: CandidateDTO = {
  id: 'c_1',
  name: 'Alice Johnson',
  status: CandidateStatus.NEW,
};

const shortlistedCandidate: CandidateDTO = {
  id: 'c_2',
  name: 'Bob Williams',
  status: CandidateStatus.SHORTLISTED,
  reason: 'Great fit for the team',
};

const rejectedCandidate: CandidateDTO = {
  id: 'c_3',
  name: 'Charlie Brown',
  status: CandidateStatus.REJECTED,
  reason: 'Not enough experience',
};

describe('DecisionForm', () => {
  const defaultProps = {
    onDecisionMade: vi.fn(),
    onSuccess: vi.fn(),
    onError: vi.fn(),
    onDeselect: vi.fn(),
  };

  it('renders the form for a NEW candidate', () => {
    render(<DecisionForm candidate={newCandidate} {...defaultProps} />);
    expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
    expect(screen.getByLabelText('Decision')).toBeInTheDocument();
    expect(screen.getByLabelText('Reason')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /submit decision/i })).toBeInTheDocument();
  });

  it('shows "no further actions" message for a SHORTLISTED candidate', () => {
    render(<DecisionForm candidate={shortlistedCandidate} {...defaultProps} />);
    expect(screen.getByText(/no further actions/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /back to board/i })).toBeInTheDocument();
  });

  it('shows "no further actions" message for a REJECTED candidate', () => {
    render(<DecisionForm candidate={rejectedCandidate} {...defaultProps} />);
    expect(screen.getByText(/no further actions/i)).toBeInTheDocument();
  });

  it('shows reason when present on the candidate', () => {
    render(<DecisionForm candidate={shortlistedCandidate} {...defaultProps} />);
    expect(screen.getByText('Great fit for the team')).toBeInTheDocument();
  });

  it('shows validation error for short reason on submit', async () => {
    const user = userEvent.setup();
    render(<DecisionForm candidate={newCandidate} {...defaultProps} />);
    await user.type(screen.getByLabelText('Reason'), 'short');
    await user.click(screen.getByRole('button', { name: /submit decision/i }));
    await waitFor(() => {
      expect(screen.getByText(/at least 10 characters/i)).toBeInTheDocument();
    });
  });

  it('shows character count', () => {
    render(<DecisionForm candidate={newCandidate} {...defaultProps} />);
    expect(screen.getByText('0/10 min')).toBeInTheDocument();
  });

  it('calls onDeselect when Cancel is clicked', async () => {
    const user = userEvent.setup();
    const onDeselect = vi.fn();
    render(<DecisionForm candidate={newCandidate} {...defaultProps} onDeselect={onDeselect} />);
    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onDeselect).toHaveBeenCalled();
  });
});
