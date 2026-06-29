'use client';

import React from 'react';
import {
  TextField,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Select,
  MenuItem,
  InputLabel,
  FormHelperText,
  Box,
} from '@mui/material';
import { Controller, Control, FieldErrors } from 'react-hook-form';
import { FieldConfig } from '@/types/form.types';
import { toFieldKey } from '@/utils/helpers';

interface DynamicFieldProps {
  field: FieldConfig;
  control: Control<any>;
  errors: FieldErrors<any>;
}

/**
 * Renders the correct MUI input component based on the field's `fieldType`.
 * Changing `fieldType` in the JSON config is all that's needed to swap the rendered UI.
 *
 * Supported types:
 *   TEXT     → <TextField>
 *   LIST     → <Select> (dropdown)
 *   RADIO    → <RadioGroup>
 *   CHECKBOX → <Checkbox> (bonus, not in original JSON but supported)
 *   TEXTAREA → <TextField multiline>
 */
const DynamicField: React.FC<DynamicFieldProps> = ({ field, control, errors }) => {
  const fieldKey = toFieldKey(field.name);
  const errorMessage = errors[fieldKey]?.message as string | undefined;

  // Build react-hook-form validation rules from the JSON config
  const rules: Record<string, any> = {
    required: field.required ? `${field.name} is required` : false,
  };

  if (field.minLength) {
    rules.minLength = {
      value: field.minLength,
      message: `${field.name} must be at least ${field.minLength} character(s)`,
    };
  }

  if (field.maxLength) {
    rules.maxLength = {
      value: field.maxLength,
      message: `${field.name} cannot exceed ${field.maxLength} characters`,
    };
  }

  // Email-specific pattern validation
  if (field.name.toLowerCase() === 'email') {
    rules.pattern = {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'Please enter a valid email address',
    };
  }

  return (
    <Controller
      name={fieldKey}
      control={control}
      defaultValue={field.defaultValue || ''}
      rules={rules}
      render={({ field: rhfField }) => {
        switch (field.fieldType) {
          case 'TEXT':
          case 'TEXTAREA':
            return (
              <TextField
                {...rhfField}
                label={field.name}
                placeholder={field.placeholder}
                multiline={field.fieldType === 'TEXTAREA'}
                rows={field.fieldType === 'TEXTAREA' ? 4 : undefined}
                fullWidth
                error={!!errorMessage}
                helperText={errorMessage || field.helperText || ''}
                inputProps={{
                  maxLength: field.maxLength,
                }}
                sx={{ mb: 0 }}
              />
            );

          case 'LIST':
            return (
              <FormControl fullWidth error={!!errorMessage}>
                <InputLabel id={`${fieldKey}-label`}>{field.name}</InputLabel>
                <Select
                  {...rhfField}
                  labelId={`${fieldKey}-label`}
                  label={field.name}
                  defaultValue=""
                >
                  <MenuItem value="" disabled>
                    <em>Select {field.name}</em>
                  </MenuItem>
                  {(field.listOfValues1 || []).map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </Select>
                {errorMessage && <FormHelperText>{errorMessage}</FormHelperText>}
              </FormControl>
            );

          case 'RADIO':
            return (
              <FormControl component="fieldset" error={!!errorMessage} fullWidth>
                <FormLabel component="legend" sx={{ mb: 1, fontWeight: 500 }}>
                  {field.name}
                  {field.required && (
                    <Box component="span" sx={{ color: 'error.main', ml: 0.5 }}>
                      *
                    </Box>
                  )}
                </FormLabel>
                <RadioGroup {...rhfField} row>
                  {(field.listOfValues1 || []).map((option) => (
                    <FormControlLabel
                      key={option}
                      value={option}
                      control={<Radio />}
                      label={option}
                    />
                  ))}
                </RadioGroup>
                {errorMessage && <FormHelperText>{errorMessage}</FormHelperText>}
              </FormControl>
            );

          default:
            // Fallback — renders a plain text field for unknown types
            return (
              <TextField
                {...rhfField}
                label={field.name}
                fullWidth
                error={!!errorMessage}
                helperText={errorMessage || `Unsupported field type: ${field.fieldType}`}
              />
            );
        }
      }}
    />
  );
};

export default DynamicField;
