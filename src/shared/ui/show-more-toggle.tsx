import { ChevronDown, ChevronUp } from 'lucide-react-native';

import { Button } from './button';

type ShowMoreToggleProps = {
  remaining: number;
  pageSize: number;
  expanded: boolean;
  onShowMore: () => void;
  onShowLess: () => void;
};

export function ShowMoreToggle({
  remaining,
  pageSize,
  expanded,
  onShowMore,
  onShowLess,
}: ShowMoreToggleProps) {
  if (remaining > 0) {
    return (
      <Button
        title={`Ver ${Math.min(remaining, pageSize)} más`}
        variant="ghost"
        size="sm"
        icon={ChevronDown}
        onPress={onShowMore}
      />
    );
  }

  if (!expanded) return null;

  return (
    <Button title="Ver menos" variant="ghost" size="sm" icon={ChevronUp} onPress={onShowLess} />
  );
}
