import { Skeleton } from '@/components/ui/skeleton';
import { ValidStandardsCard } from '@/components/middleware/valid-standards-card';
import { MappingsCard } from '@/components/middleware/mappings-card';
import { ExtractionPromptCard } from '@/components/middleware/extraction-prompt-card';
import {
  useMiddlewareConfig,
  useAddLicenseMapping,
  useRemoveLicenseMapping,
  useAddLanguageMapping,
  useRemoveLanguageMapping,
  useUpdateExtractionPrompt,
} from '@/hooks/use-middleware-config';

export function MiddlewarePage() {
  const { data: config, isLoading } = useMiddlewareConfig();
  const addLicense = useAddLicenseMapping();
  const removeLicense = useRemoveLicenseMapping();
  const addLanguage = useAddLanguageMapping();
  const removeLanguage = useRemoveLanguageMapping();
  const updatePrompt = useUpdateExtractionPrompt();

  if (isLoading || !config) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Middleware Instructions</h1>
          <p className="text-sm text-muted-foreground">
            Configure normalization rules for the AI CV standardization middleware.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Middleware Instructions</h1>
        <p className="text-sm text-muted-foreground">
          Configure normalization rules for the AI CV standardization middleware.
          Changes are saved to a config file and take effect on the next upload.
        </p>
      </div>

      {/* Reference cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <ValidStandardsCard
          title="Valid EU Driving License Categories"
          description="EU Directive 2006/126/EC — these are the only valid target values for license mappings"
          values={config.valid_eu_license_categories}
        />
        <ValidStandardsCard
          title="Valid CEFR Language Levels"
          description="Common European Framework of Reference — valid target values for language mappings"
          values={config.valid_cefr_levels}
        />
      </div>

      {/* Editable mappings */}
      <MappingsCard
        title="Driving License Mappings"
        description='Map non-EU or non-standard license names to EU categories. Example: "b12" → "BE", "class b" → "B"'
        mappings={config.driving_license_mappings}
        validTargets={config.valid_eu_license_categories}
        onAdd={(key, value) => addLicense.mutate({ key, value })}
        onRemove={(key) => removeLicense.mutate(key)}
        isAdding={addLicense.isPending}
      />

      <MappingsCard
        title="Language Level Mappings"
        description='Map non-standard proficiency descriptions to CEFR levels. Example: "c4" → "C2", "fließend" → "C1"'
        mappings={config.language_level_mappings}
        validTargets={config.valid_cefr_levels}
        onAdd={(key, value) => addLanguage.mutate({ key, value })}
        onRemove={(key) => removeLanguage.mutate(key)}
        isAdding={addLanguage.isPending}
      />

      <ExtractionPromptCard
        prompt={config.extraction_prompt}
        onSave={(prompt) => updatePrompt.mutate(prompt)}
        isSaving={updatePrompt.isPending}
      />
    </div>
  );
}
