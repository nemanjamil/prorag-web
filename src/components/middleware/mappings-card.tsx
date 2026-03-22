import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface MappingsCardProps {
  title: string;
  description: string;
  mappings: Record<string, string>;
  validTargets: string[];
  onAdd: (key: string, value: string) => void;
  onRemove: (key: string) => void;
  isAdding?: boolean;
}

export function MappingsCard({
  title,
  description,
  mappings,
  validTargets,
  onAdd,
  onRemove,
  isAdding,
}: MappingsCardProps) {
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');

  const entries = Object.entries(mappings).sort(([a], [b]) => a.localeCompare(b));

  function handleAdd() {
    const key = newKey.trim().toLowerCase();
    const value = newValue.trim();
    if (!key || !value) {
      toast.error('Both input and output are required');
      return;
    }
    if (!validTargets.includes(value)) {
      toast.error(`"${value}" is not a valid target. Use one of: ${validTargets.join(', ')}`);
      return;
    }
    onAdd(key, value);
    setNewKey('');
    setNewValue('');
    toast.success(`Added mapping: "${key}" → "${value}"`);
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">{title}</CardTitle>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Add new mapping */}
        <div className="flex items-center gap-2">
          <Input
            placeholder="Input (e.g. b12)"
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            className="flex-1 font-mono text-sm"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
            }}
          />
          <span className="text-muted-foreground text-sm shrink-0">&rarr;</span>
          <Input
            placeholder="Maps to (e.g. BE)"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            className="flex-1 font-mono text-sm"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
            }}
          />
          <Button size="sm" onClick={handleAdd} disabled={isAdding}>
            <Plus className="size-4 mr-1" />
            Add
          </Button>
        </div>

        {/* Mappings table */}
        <div className="max-h-[400px] overflow-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">Input</TableHead>
                <TableHead className="text-xs">Maps To</TableHead>
                <TableHead className="text-xs w-16" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map(([key, value]) => (
                <TableRow key={key}>
                  <TableCell className="font-mono text-xs py-1.5">{key}</TableCell>
                  <TableCell className="font-mono text-xs py-1.5 font-medium">{value}</TableCell>
                  <TableCell className="py-1.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-6"
                      onClick={() => {
                        onRemove(key);
                        toast.success(`Removed mapping: "${key}"`);
                      }}
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {entries.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-sm text-muted-foreground py-6">
                    No mappings configured
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <p className="text-xs text-muted-foreground">
          {entries.length} mapping{entries.length !== 1 ? 's' : ''} configured
        </p>
      </CardContent>
    </Card>
  );
}
