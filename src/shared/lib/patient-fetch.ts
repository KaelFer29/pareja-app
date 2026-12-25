const RETRY_MS = 3_000;

let waits = false;

export function waitForConnection(isWaiting: boolean) {
  waits = isWaiting;
}

function renewsSession(input: RequestInfo | URL) {
  return String(input).includes('grant_type=refresh_token');
}

function pause() {
  return new Promise((resolve) => setTimeout(resolve, RETRY_MS));
}

export async function patientFetch(input: RequestInfo | URL, init?: RequestInit) {
  while (waits && renewsSession(input)) {
    try {
      return await fetch(input, init);
    } catch {
      await pause();
    }
  }
  return fetch(input, init);
}
