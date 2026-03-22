import { Badge } from '@/components/ui/badge';

interface LightragStatusBadgeProps {
  status: string | null;
}

const STATUS_CONFIG: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  success: { label: 'LR: Ready', variant: 'default' },
  processed: { label: 'LR: Ready', variant: 'default' },
  processing: { label: 'LR: Processing', variant: 'secondary' },
  pending: { label: 'LR: Pending', variant: 'secondary' },
  duplicated: { label: 'LR: Duplicate', variant: 'outline' },
  failure: { label: 'LR: Failed', variant: 'destructive' },
  failed: { label: 'LR: Failed', variant: 'destructive' },
};

export function LightragStatusBadge({ status }: LightragStatusBadgeProps) {
  if (!status) return null;

  const config = STATUS_CONFIG[status] ?? { label: `LR: ${status}`, variant: 'outline' as const };

  return (
    <Badge variant={config.variant} className="text-xs">
      {config.label}
    </Badge>
  );
}
