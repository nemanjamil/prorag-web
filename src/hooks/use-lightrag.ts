import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { upload, get } from '@/lib/api-client';
import type { LightragUploadResponse, LightragTrackStatus } from '@/types/document';

export function useLightragUpload() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      return upload<LightragUploadResponse>('/lightrag/upload', formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
}

export function useLightragStatus(trackId: string | null) {
  return useQuery({
    queryKey: ['lightrag-status', trackId],
    queryFn: () => get<LightragTrackStatus>(`/lightrag/status/${trackId}`),
    enabled: !!trackId,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data) return 3000;
      // Stop polling on terminal statuses
      const summary = data.status_summary;
      const hasActive =
        (summary['pending'] ?? 0) > 0 ||
        (summary['processing'] ?? 0) > 0 ||
        (summary['preprocessed'] ?? 0) > 0;
      return hasActive ? 3000 : false;
    },
  });
}
