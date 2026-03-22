import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { get, post, put, del } from '@/lib/api-client';

export interface MiddlewareRulesConfig {
  valid_eu_license_categories: string[];
  valid_cefr_levels: string[];
  driving_license_mappings: Record<string, string>;
  language_level_mappings: Record<string, string>;
  extraction_prompt: string;
}

export function useMiddlewareConfig() {
  return useQuery({
    queryKey: ['middleware-config'],
    queryFn: () => get<MiddlewareRulesConfig>('/middleware-config'),
  });
}

export function useAddLicenseMapping() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: { key: string; value: string }) =>
      post('/middleware-config/license-mapping', params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['middleware-config'] });
    },
  });
}

export function useRemoveLicenseMapping() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (key: string) =>
      del(`/middleware-config/license-mapping/${encodeURIComponent(key)}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['middleware-config'] });
    },
  });
}

export function useAddLanguageMapping() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: { key: string; value: string }) =>
      post('/middleware-config/language-mapping', params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['middleware-config'] });
    },
  });
}

export function useRemoveLanguageMapping() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (key: string) =>
      del(`/middleware-config/language-mapping/${encodeURIComponent(key)}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['middleware-config'] });
    },
  });
}

export function useUpdateExtractionPrompt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (prompt: string) =>
      put('/middleware-config/extraction-prompt', { prompt }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['middleware-config'] });
    },
  });
}
