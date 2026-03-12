import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CreateCandidateForm } from '@/ui/candidate-management/create-candidate-form';

// Mock the API module
vi.mock('@/ui/api/candidates', async () => {
  const { CandidateStatus } = await import('@/contracts/candidate');

  return {
    createCandidate: vi.fn().mockResolvedValue({
      id: 'c_10',
      name: 'New Candidate',
      status: CandidateStatus.NEW,
    }),
  };
});

describe('CreateCandidateForm', () => {
  const defaultProps = {
    onCreated: vi.fn(),
    onSuccess: vi.fn(),
    onError: vi.fn(),
  };

  it('renders the form with input and button', () => {
    render(<CreateCandidateForm {...defaultProps} />);
    expect(screen.getByLabelText('Candidate Name')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create candidate/i })).toBeInTheDocument();
  });

  it('shows validation error for empty name on submit', async () => {
    const user = userEvent.setup();
    render(<CreateCandidateForm {...defaultProps} />);
    await user.click(screen.getByRole('button', { name: /create candidate/i }));
    await waitFor(() => {
      expect(screen.getByText('Name is required')).toBeInTheDocument();
    });
  });

  it('calls onCreated and onSuccess after successful creation', async () => {
    const user = userEvent.setup();
    const onCreated = vi.fn();
    const onSuccess = vi.fn();
    render(<CreateCandidateForm onCreated={onCreated} onSuccess={onSuccess} onError={vi.fn()} />);
    await user.type(screen.getByLabelText('Candidate Name'), 'New Candidate');
    await user.click(screen.getByRole('button', { name: /create candidate/i }));
    await waitFor(() => {
      expect(onCreated).toHaveBeenCalled();
      expect(onSuccess).toHaveBeenCalledWith('New Candidate has been added');
    });
  });
});
