import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useStandardizationComparison } from '@/hooks/use-documents';

interface StandardizationComparisonProps {
  documentId: number;
}

interface CvField {
  label: string;
  original: string;
  standardized: string;
  changed: boolean;
}

function extractFields(data: Record<string, unknown>): CvField[] {
  const fields: CvField[] = [];
  const fieldLabels: Record<string, string> = {
    full_name: 'Full Name',
    date_of_birth: 'Date of Birth',
    age: 'Age',
    city: 'City',
    position_applied: 'Position',
    license_categories: 'License Categories',
    license_issuing_country: 'License Country',
    total_experience_years: 'Total Experience (years)',
    number_of_employers: 'Number of Employers',
    languages: 'Languages',
    availability: 'Availability',
    education_level: 'Education',
    has_own_vehicle: 'Has Own Vehicle',
    vehicle_type: 'Vehicle Type',
    is_kitchen_role: 'Kitchen Role',
    can_drive_car: 'Can Drive Car',
    can_drive_truck: 'Can Drive Truck',
  };

  for (const [key, label] of Object.entries(fieldLabels)) {
    const value = data[key];
    if (value === null || value === undefined) continue;

    let display: string;
    if (Array.isArray(value)) {
      if (value.length === 0) continue;
      if (typeof value[0] === 'object') {
        display = value
          .map((v: Record<string, unknown>) => {
            if ('language' in v) return `${v.language}: ${v.level}`;
            if ('title' in v) return `${v.title} at ${v.company} (${v.start_year}–${v.end_year ?? 'Present'})`;
            return JSON.stringify(v);
          })
          .join(', ');
      } else {
        display = value.join(', ');
      }
    } else if (typeof value === 'boolean') {
      display = value ? 'Yes' : 'No';
    } else {
      display = String(value);
    }

    fields.push({
      label,
      original: '', // filled by caller
      standardized: display,
      changed: false, // filled by caller
    });
  }

  return fields;
}

export function StandardizationComparison({ documentId }: StandardizationComparisonProps) {
  const { data, isLoading } = useStandardizationComparison(documentId, true);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Standardization Comparison</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-48 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!data || !data.standardizedData) {
    return null;
  }

  const stdData = data.standardizedData;
  const fields = extractFields(stdData);

  // Experience entries for detailed view
  const experienceEntries = (stdData.experience_entries as Array<Record<string, unknown>>) || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">AI Standardization — What Changed</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="fields">
          <TabsList className="mb-4">
            <TabsTrigger value="fields">Extracted Fields</TabsTrigger>
            <TabsTrigger value="side-by-side">Side by Side</TabsTrigger>
            <TabsTrigger value="json">Raw JSON</TabsTrigger>
          </TabsList>

          {/* Tab 1: Extracted fields as a clean table */}
          <TabsContent value="fields">
            <div className="rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-3 py-2 text-left font-medium">Field</th>
                    <th className="px-3 py-2 text-left font-medium">Standardized Value</th>
                  </tr>
                </thead>
                <tbody>
                  {fields.map((field) => (
                    <tr key={field.label} className="border-b last:border-0">
                      <td className="px-3 py-2 text-muted-foreground">{field.label}</td>
                      <td className="px-3 py-2 font-mono text-xs">{field.standardized || '—'}</td>
                    </tr>
                  ))}
                  {experienceEntries.length > 0 && (
                    <tr className="border-b last:border-0">
                      <td className="px-3 py-2 text-muted-foreground align-top">Experience</td>
                      <td className="px-3 py-2 font-mono text-xs">
                        <ul className="space-y-1">
                          {experienceEntries.map((entry, i) => (
                            <li key={i}>
                              {String(entry.title)} at {String(entry.company)}{' '}
                              ({String(entry.start_year)}–{entry.end_year ? String(entry.end_year) : 'Present'})
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Derived fields badges */}
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-sm text-muted-foreground mr-1">Derived:</span>
              {stdData.is_kitchen_role && <Badge variant="secondary">Kitchen Role</Badge>}
              {stdData.can_drive_car && <Badge variant="secondary">Can Drive Car</Badge>}
              {stdData.can_drive_truck && <Badge variant="secondary">Can Drive Truck</Badge>}
              {stdData.age && <Badge variant="outline">Age: {String(stdData.age)}</Badge>}
            </div>
          </TabsContent>

          {/* Tab 2: Side by side — original PDF text vs standardized text */}
          <TabsContent value="side-by-side">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h4 className="mb-2 text-sm font-medium text-muted-foreground">
                  Original PDF Text
                </h4>
                <ScrollArea className="h-[500px] rounded-md border p-3">
                  <pre className="whitespace-pre-wrap text-xs font-mono">
                    {data.originalText || 'No original text available'}
                  </pre>
                </ScrollArea>
              </div>
              <div>
                <h4 className="mb-2 text-sm font-medium text-muted-foreground">
                  Standardized Text (sent to LightRAG)
                </h4>
                <ScrollArea className="h-[500px] rounded-md border p-3">
                  <pre className="whitespace-pre-wrap text-xs font-mono">
                    {data.standardizedText || 'No standardized text available'}
                  </pre>
                </ScrollArea>
              </div>
            </div>
          </TabsContent>

          {/* Tab 3: Raw JSON */}
          <TabsContent value="json">
            <ScrollArea className="h-[500px] rounded-md border p-3">
              <pre className="whitespace-pre-wrap text-xs font-mono">
                {JSON.stringify(data.standardizedData, null, 2)}
              </pre>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
