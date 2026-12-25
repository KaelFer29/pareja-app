let params: Record<string, string> = {};

export function setRouteParams(next: Record<string, string>) {
  params = next;
}

export function getRouteParams() {
  return params;
}
