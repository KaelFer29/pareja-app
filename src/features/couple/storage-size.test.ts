import { describeStorage } from './storage-size';

const MB = 1024 * 1024;

test.each([
  [0, '0 KB'],
  [1536, '2 KB'],
  [MB, '1.0 MB'],
  [9.94 * MB, '9.9 MB'],
  [10.4 * MB, '10 MB'],
  [1024 * MB, '1.00 GB'],
])('%d bytes read %s', (bytes, label) => {
  expect(describeStorage(bytes).text).toBe(`${label} de 1.00 GB`);
});

test('warns from 80 % of the free plan', () => {
  expect(describeStorage(819 * MB).isNearLimit).toBe(false);
  expect(describeStorage(820 * MB).isNearLimit).toBe(true);
  expect(describeStorage(512 * MB).ratio).toBe(0.5);
});
