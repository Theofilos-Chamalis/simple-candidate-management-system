'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { createCandidate } from '@/ui/api/candidates';
import { Button } from '@/ui/components/button';
import { Input } from '@/ui/components/input';
import { Label } from '@/ui/components/label';
import { type CreateCandidateFormData, createCandidateFormSchema } from './validation';

interface CreateCandidateFormProps {
  onCreated: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export function CreateCandidateForm({ onCreated, onSuccess, onError }: CreateCandidateFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateCandidateFormData>({
    resolver: zodResolver(createCandidateFormSchema),
    defaultValues: { name: '' },
  });

  const onSubmit = async (data: CreateCandidateFormData) => {
    try {
      setIsSubmitting(true);
      const candidate = await createCandidate(data.name);
      reset();
      onCreated();
      onSuccess(`${candidate.name} has been added`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to create candidate');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='space-y-3'>
      <div className='space-y-1.5'>
        <Label htmlFor='candidate-name'>Candidate Name</Label>
        <Input
          id='candidate-name'
          placeholder='e.g. Jane Smith'
          {...register('name')}
          aria-invalid={!!errors.name}
        />
        {errors.name && <p className='text-sm text-danger-600'>{errors.name.message}</p>}
      </div>
      <Button type='submit' className='w-full' disabled={isSubmitting}>
        {isSubmitting ? 'Creating…' : 'Create Candidate'}
      </Button>
    </form>
  );
}
