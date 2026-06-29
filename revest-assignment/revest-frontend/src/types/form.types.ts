export type FieldType = 'TEXT' | 'LIST' | 'RADIO' | 'CHECKBOX' | 'TEXTAREA';

export interface FieldConfig {
  id: number;
  name: string;
  fieldType: FieldType;
  minLength?: number;
  maxLength?: number;
  defaultValue?: string;
  required: boolean;
  listOfValues1?: string[];
  placeholder?: string;
  helperText?: string;
}

export interface FormConfig {
  data: FieldConfig[];
}

export interface SubmissionRecord {
  id: string;
  submittedAt: string;
  formData: Record<string, string>;
}
