/** Базовый URL API (в Docker: /api/). */
export function getApiBase(): string {
  return import.meta.env.VITE_API_URL || '/api/';
}
