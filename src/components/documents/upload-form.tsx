import { useState, useCallback, useRef } from 'react';
import { Upload, FileUp, Info, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUploadDocument } from '@/hooks/use-upload-document';
import { useLightragUpload } from '@/hooks/use-lightrag';
import { ChunkStrategy, UploadDestination } from '@/types/enums';
import { CHUNK_STRATEGY_DESCRIPTIONS, DEFAULTS } from '@/lib/constants';
import { formatFileSize } from '@/lib/format';
import { cn } from '@/lib/utils';

export function UploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [destination, setDestination] = useState<UploadDestination>(UploadDestination.PRORAG);
  const [strategy, setStrategy] = useState<ChunkStrategy>(ChunkStrategy.RECURSIVE);
  const [chunkSize, setChunkSize] = useState(DEFAULTS.chunkSize);
  const [chunkOverlap, setChunkOverlap] = useState(DEFAULTS.chunkOverlap);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useUploadDocument();
  const lightragMutation = useLightragUpload();

  const isSemantic = strategy === ChunkStrategy.SEMANTIC;
  const showChunkingControls = destination === UploadDestination.PRORAG || destination === UploadDestination.BOTH;
  const showLightragInfo = destination === UploadDestination.LIGHTRAG || destination === UploadDestination.BOTH;
  const isUploading = uploadMutation.isPending || lightragMutation.isPending;

  const handleFile = useCallback((f: File) => {
    if (f.type !== 'application/pdf') {
      toast.error('Only PDF files are supported');
      return;
    }
    if (f.size > DEFAULTS.maxFileSize) {
      toast.error(`File too large. Maximum size is ${formatFileSize(DEFAULTS.maxFileSize)}`);
      return;
    }
    setFile(f);
  }, []);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }

  function resetForm() {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function handleUpload() {
    if (!file) return;

    const sendToProrag = destination === UploadDestination.PRORAG || destination === UploadDestination.BOTH;
    const sendToLightrag = destination === UploadDestination.LIGHTRAG || destination === UploadDestination.BOTH;

    let proragDone = !sendToProrag;
    let lightragDone = !sendToLightrag;

    function checkComplete() {
      if (proragDone && lightragDone) resetForm();
    }

    if (sendToProrag) {
      uploadMutation.mutate(
        {
          file,
          chunkStrategy: strategy,
          chunkSize,
          chunkOverlap: isSemantic ? 0 : chunkOverlap,
          uploadDestination: destination,
        },
        {
          onSuccess: () => {
            toast.success(`"${file.name}" uploaded to ProRAG successfully`);
            proragDone = true;
            checkComplete();
          },
          onError: (error) => {
            toast.error(`ProRAG upload failed: ${error.message}`);
            proragDone = true;
            checkComplete();
          },
        },
      );
    }

    if (sendToLightrag) {
      lightragMutation.mutate(file, {
        onSuccess: (data) => {
          toast.success(
            `"${file.name}" standardized and sent to LightRAG (${data.status})`,
          );
          lightragDone = true;
          checkComplete();
        },
        onError: (error) => {
          toast.error(`LightRAG upload failed: ${error.message}`);
          lightragDone = true;
          checkComplete();
        },
      });
    }
  }

  const buttonLabel =
    destination === UploadDestination.BOTH
      ? 'Upload to ProRAG + LightRAG'
      : destination === UploadDestination.LIGHTRAG
        ? 'Standardize & Upload to LightRAG'
        : 'Upload & Process';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Upload Document</CardTitle>
        <CardDescription>
          Upload a PDF file. Choose a destination and processing options.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Destination selector */}
        <div className="space-y-2">
          <Label>Upload Destination</Label>
          <Tabs
            value={destination}
            onValueChange={(v) => setDestination(v as UploadDestination)}
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value={UploadDestination.PRORAG}>ProRAG</TabsTrigger>
              <TabsTrigger value={UploadDestination.LIGHTRAG}>LightRAG</TabsTrigger>
              <TabsTrigger value={UploadDestination.BOTH}>Both</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* File picker */}
        <div
          className={cn(
            'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors',
            isDragOver
              ? 'border-primary bg-primary/5'
              : file
                ? 'border-green-300 bg-green-50'
                : 'border-muted-foreground/25 hover:border-muted-foreground/50',
          )}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
          {file ? (
            <div className="flex items-center justify-center gap-2">
              <FileUp className="size-5 text-green-600" />
              <span className="font-medium">{file.name}</span>
              <span className="text-sm text-muted-foreground">
                ({formatFileSize(file.size)})
              </span>
            </div>
          ) : (
            <div className="space-y-1">
              <Upload className="mx-auto size-8 text-muted-foreground" />
              <p className="text-sm font-medium">Drop a PDF here or click to browse</p>
              <p className="text-xs text-muted-foreground">PDF files up to 50MB</p>
            </div>
          )}
        </div>

        {/* Chunking controls — shown for ProRAG and Both */}
        {showChunkingControls && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Chunking Strategy</Label>
                <Select value={strategy} onValueChange={(v) => setStrategy(v as ChunkStrategy)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ChunkStrategy.FIXED}>Fixed</SelectItem>
                    <SelectItem value={ChunkStrategy.RECURSIVE}>Recursive</SelectItem>
                    <SelectItem value={ChunkStrategy.SEMANTIC}>Semantic</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Chunk Size: {chunkSize}</Label>
                <Slider
                  value={[chunkSize]}
                  onValueChange={([v]) => setChunkSize(v)}
                  min={100}
                  max={4000}
                  step={50}
                />
                <p className="text-xs text-muted-foreground">100 – 4,000 characters</p>
              </div>

              <div className="space-y-2">
                <Label className={isSemantic ? 'text-muted-foreground' : ''}>
                  Chunk Overlap: {isSemantic ? '—' : chunkOverlap}
                </Label>
                <Slider
                  value={[chunkOverlap]}
                  onValueChange={([v]) => setChunkOverlap(v)}
                  min={0}
                  max={500}
                  step={10}
                  disabled={isSemantic}
                />
                <p className="text-xs text-muted-foreground">
                  {isSemantic ? 'Not applicable for semantic chunking' : '0 – 500 characters'}
                </p>
              </div>
            </div>

            {/* Strategy description */}
            <div className="flex items-start gap-2 rounded-md bg-muted/50 p-3">
              <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                <span className="font-medium capitalize">{strategy}:</span>{' '}
                {CHUNK_STRATEGY_DESCRIPTIONS[strategy]}
              </p>
            </div>
          </>
        )}

        {/* LightRAG info — shown for LightRAG and Both */}
        {showLightragInfo && (
          <div className="flex items-start gap-2 rounded-md bg-blue-50 border border-blue-200 p-3">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-blue-600" />
            <div className="text-sm text-blue-800">
              <span className="font-medium">AI Standardization:</span>{' '}
              The CV will be analyzed by GPT to extract and normalize structured data
              (driving licenses, positions, languages, experience) before uploading
              to LightRAG as a clean, standardized document.
            </div>
          </div>
        )}

        <Button
          onClick={handleUpload}
          disabled={!file || isUploading}
          className="w-full sm:w-auto"
        >
          {isUploading ? (
            <>
              <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              {lightragMutation.isPending ? 'Standardizing…' : 'Uploading…'}
            </>
          ) : (
            <>
              <Upload className="mr-2 size-4" />
              {buttonLabel}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
