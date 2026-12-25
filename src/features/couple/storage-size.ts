const KILOBYTE = 1024;
const MEGABYTE = KILOBYTE * KILOBYTE;
const GIGABYTE = MEGABYTE * KILOBYTE;

const LIMIT_BYTES = GIGABYTE;
const WARN_RATIO = 0.8;

function formatBytes(bytes: number) {
  if (bytes < MEGABYTE) return `${Math.max(0, Math.round(bytes / KILOBYTE))} KB`;
  if (bytes >= GIGABYTE) return `${(bytes / GIGABYTE).toFixed(2)} GB`;
  const megabytes = bytes / MEGABYTE;
  return `${megabytes < 10 ? megabytes.toFixed(1) : Math.round(megabytes)} MB`;
}

export function describeStorage(usedBytes: number) {
  const ratio = usedBytes / LIMIT_BYTES;
  return {
    ratio,
    isNearLimit: ratio >= WARN_RATIO,
    text: `${formatBytes(usedBytes)} de ${formatBytes(LIMIT_BYTES)}`,
  };
}
