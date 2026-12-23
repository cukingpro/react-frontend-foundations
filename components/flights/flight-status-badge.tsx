import {
  Ban,
  Clock,
  PlaneLanding,
  PlaneTakeoff,
  TicketCheck,
  Timer,
} from 'lucide-react';
import { Badge, type badgeVariants } from '@/components/ui/badge';
import { getStatusLabel, type FlightStatus } from '@/lib/flights/constants';
import type { VariantProps } from 'class-variance-authority';

type BadgeVariant = VariantProps<typeof badgeVariants>['variant'];

const STATUS_CONFIG: Record<
  FlightStatus,
  { variant: BadgeVariant; icon: typeof Clock }
> = {
  scheduled: { variant: 'info', icon: Clock },
  boarding: { variant: 'warning', icon: TicketCheck },
  departed: { variant: 'default', icon: PlaneTakeoff },
  landed: { variant: 'success', icon: PlaneLanding },
  delayed: { variant: 'warning', icon: Timer },
  cancelled: { variant: 'danger', icon: Ban },
};

export function FlightStatusBadge({ status }: { status: FlightStatus }) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;
  return (
    <Badge variant={config.variant}>
      <Icon aria-hidden="true" className="size-3.5" />
      {getStatusLabel(status)}
    </Badge>
  );
}

export const STATUS_DOT_CLASS: Record<FlightStatus, string> = {
  scheduled: 'bg-blue-500',
  boarding: 'bg-amber-500',
  departed: 'bg-sia-navy',
  landed: 'bg-emerald-500',
  delayed: 'bg-orange-500',
  cancelled: 'bg-red-500',
};
