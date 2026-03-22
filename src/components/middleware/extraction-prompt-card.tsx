import { useState, useEffect } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

interface ExtractionPromptCardProps {
  prompt: string;
  onSave: (prompt: string) => void;
  isSaving?: boolean;
}

export function ExtractionPromptCard({
  prompt,
  onSave,
  isSaving,
}: ExtractionPromptCardProps) {
  const [value, setValue] = useState(prompt);
  const hasChanges = value !== prompt;

  useEffect(() => {
    setValue(prompt);
  }, [prompt]);

  function handleSave() {
    if (!value.trim()) {
      toast.error('Prompt cannot be empty');
      return;
    }
    onSave(value);
    toast.success('Extraction prompt updated');
  }

  function handleReset() {
    setValue(prompt);
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">GPT Extraction Prompt</CardTitle>
        <p className="text-xs text-muted-foreground">
          The system prompt sent to GPT when extracting structured data from CVs.
          GPT extracts raw values — normalization is applied afterwards by the mappings above.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="font-mono text-xs min-h-[300px] leading-relaxed"
          placeholder="Enter the extraction system prompt..."
        />
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {value.length} characters
            {hasChanges && ' (unsaved changes)'}
          </p>
          <div className="flex gap-2">
            {hasChanges && (
              <Button variant="outline" size="sm" onClick={handleReset}>
                <RotateCcw className="size-4 mr-1" />
                Discard
              </Button>
            )}
            <Button size="sm" onClick={handleSave} disabled={!hasChanges || isSaving}>
              <Save className="size-4 mr-1" />
              Save
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
