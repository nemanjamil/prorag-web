import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ValidStandardsCardProps {
  title: string;
  description: string;
  values: string[];
}

export function ValidStandardsCard({ title, description, values }: ValidStandardsCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">{title}</CardTitle>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-1.5">
          {values.map((v) => (
            <Badge key={v} variant="outline" className="font-mono text-xs">
              {v}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
