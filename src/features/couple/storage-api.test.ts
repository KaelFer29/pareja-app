import { formatStorageBytes } from './storage-api';

const MB = 1024 * 1024;

test.each([
  [0, '0 KB'],
  [1536, '2 KB'],
  [MB, '1.0 MB'],
  [9.94 * MB, '9.9 MB'],
  [10.4 * MB, '10 MB'],
  [1024 * MB, '1.00 GB'],
])('%d bytes read %s', (bytes, label) => {
  expect(formatStorageBytes(bytes)).toBe(label);
});
