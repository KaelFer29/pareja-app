export const RETRY_HINT = 'Revisa tu conexión e inténtalo de nuevo.';

export function failureMessage(whatFailed: string) {
  return `${whatFailed}. ${RETRY_HINT}`;
}
