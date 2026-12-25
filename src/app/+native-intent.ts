import { getNewestLink } from '@/shared/lib/opening-link';

type SystemPath = {
  path: string;
  initial: boolean;
};

export function redirectSystemPath({ path, initial }: SystemPath) {
  return initial ? (getNewestLink() ?? path) : path;
}
