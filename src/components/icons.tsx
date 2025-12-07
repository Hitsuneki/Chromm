import {
  Shield,
  Package,
  Hourglass,
  GitCompareArrows,
  Search,
  Swords,
  HelpCircle,
  LucideProps,
} from 'lucide-react';
import { EventType, OrderType } from '@/lib/types';

const iconMap: Record<EventType | OrderType, React.ElementType<LucideProps>> = {
  // Event Types
  Attack: Swords,
  Supply: Package,
  Fog: HelpCircle,
  Ambush: HelpCircle,
  Chain: HelpCircle,

  // Order Types
  Defend: Shield,
  Harvest: Package,
  Delay: Hourglass,
  Redirect: GitCompareArrows,
  Scout: Search,
};

export const GameIcon = ({
  type,
  ...props
}: { type: EventType | OrderType } & LucideProps) => {
  const Icon = iconMap[type] || HelpCircle;
  return <Icon {...props} />;
};
