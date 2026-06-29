import { SubmissionRecord } from '@/types/form.types';

const STORAGE_KEY = 'revest_form_submissions';

export const storage = {
  getSubmissions(): SubmissionRecord[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  saveSubmission(formData: Record<string, string>): SubmissionRecord {
    const record: SubmissionRecord = {
      id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      submittedAt: new Date().toISOString(),
      formData,
    };

    const existing = storage.getSubmissions();
    const updated = [record, ...existing];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return record;
  },

  deleteSubmission(id: string): void {
    const existing = storage.getSubmissions();
    const updated = existing.filter((s) => s.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  clearAll(): void {
    localStorage.removeItem(STORAGE_KEY);
  },
};
