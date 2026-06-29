/**
 * Converts a human-readable field name from the JSON config into a safe
 * HTML-compatible form key. e.g. "Full Name" → "full_name"
 */
export function toFieldKey(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
}

/**
 * Formats an ISO date string to a readable local format.
 */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}
