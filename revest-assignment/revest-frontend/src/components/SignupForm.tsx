'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Box,
  Button,
  Typography,
  Alert,
  Collapse,
  CircularProgress,
  Divider,
  Stack,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import DynamicField from './DynamicField';
import { FieldConfig } from '@/types/form.types';
import { storage } from '@/utils/storage';
import { toFieldKey } from '@/utils/helpers';

interface SignupFormProps {
  fields: FieldConfig[];
  onSuccess?: () => void;
}

const SignupForm: React.FC<SignupFormProps> = ({ fields, onSuccess }) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ mode: 'onTouched' });

  const [submitted, setSubmitted] = useState(false);

  const onSubmit = async (data: Record<string, string>) => {
    // Small artificial delay to show loading state — mimics a real API call
    await new Promise((resolve) => setTimeout(resolve, 600));
    storage.saveSubmission(data);
    setSubmitted(true);
    onSuccess?.();
  };

  const handleReset = () => {
    reset();
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          py: 4,
        }}
      >
        <CheckCircleOutlineIcon sx={{ fontSize: 64, color: 'success.main' }} />
        <Typography variant="h6" fontWeight={600}>
          Registration Successful!
        </Typography>
        <Typography variant="body2" color="text.secondary" textAlign="center">
          Your information has been saved. You can view past submissions below.
        </Typography>
        <Button variant="contained" onClick={handleReset} sx={{ mt: 1 }}>
          Register Another
        </Button>
      </Box>
    );
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      sx={{ width: '100%' }}
    >
      <Stack spacing={3}>
        {fields.map((field) => (
          <DynamicField
            key={field.id}
            field={field}
            control={control}
            errors={errors}
          />
        ))}

        <Divider />

        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={isSubmitting}
          sx={{ py: 1.5, fontWeight: 600, letterSpacing: 0.5 }}
        >
          {isSubmitting ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={20} color="inherit" />
              Submitting…
            </Box>
          ) : (
            'Create Account'
          )}
        </Button>
      </Stack>
    </Box>
  );
};

export default SignupForm;
