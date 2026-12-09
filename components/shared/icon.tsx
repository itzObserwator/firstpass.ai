import { HugeiconsIcon } from '@hugeicons/react';
import {
  Activity01Icon,
  Calendar03Icon,
  Shield01Icon,
  File01Icon,
  Message01Icon,
  CreditCardIcon,
  FavouriteIcon,
  StarIcon,
  ChartIncreaseIcon,
  DashboardSquare01Icon,
  UserGroupIcon,
  Layers01Icon,
  Globe02Icon,
  WorkflowIcon,
  Tick02Icon,
  PlusSignIcon,
  Menu01Icon,
  Cancel01Icon,
  ArrowDown01Icon,
} from '@hugeicons/core-free-icons';

const icons = {
  activity: Activity01Icon,
  calendar: Calendar03Icon,
  shield: Shield01Icon,
  file: File01Icon,
  message: Message01Icon,
  payment: CreditCardIcon,
  heart: FavouriteIcon,
  star: StarIcon,
  growth: ChartIncreaseIcon,
  dashboard: DashboardSquare01Icon,
  people: UserGroupIcon,
  layers: Layers01Icon,
  globe: Globe02Icon,
  workflow: WorkflowIcon,
  check: Tick02Icon,
  plus: PlusSignIcon,
  menu: Menu01Icon,
  close: Cancel01Icon,
  down: ArrowDown01Icon,
};
export type IconName = keyof typeof icons;
export const agentIcons: IconName[] = [
  'calendar',
  'shield',
  'file',
  'message',
  'payment',
  'heart',
  'star',
  'growth',
];

export function Icon({
  name,
  size = 20,
  className = '',
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <HugeiconsIcon
      icon={icons[name]}
      size={size}
      strokeWidth={1.5}
      className={className}
      aria-hidden="true"
    />
  );
}
