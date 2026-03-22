import type { ChunkStrategy, DocumentStatus, UploadDestination } from './enums';

export interface Document {
  id: number;
  originalFilename: string;
  storagePath: string;
  fileSizeBytes: number;
  pageCount: number | null;
  chunkCount: number;
  chunkStrategy: ChunkStrategy;
  chunkSize: number;
  chunkOverlap: number;
  qdrantCollection: string;
  status: DocumentStatus;
  errorMessage: string | null;
  uploadDestination: UploadDestination;
  lightragTrackId: string | null;
  lightragStatus: string | null;
  originalText: string | null;
  standardizedData: Record<string, unknown> | null;
  standardizedText: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StandardizationComparison {
  originalText: string | null;
  standardizedData: Record<string, unknown> | null;
  standardizedText: string | null;
}

export interface Chunk {
  text: string;
  chunkIndex: number;
  pageNumber: number | null;
  startChar: number;
  endChar: number;
}

export interface UploadDocumentParams {
  file: File;
  chunkStrategy: ChunkStrategy;
  chunkSize: number;
  chunkOverlap: number;
  uploadDestination?: UploadDestination;
}

export interface UploadDocumentResponse {
  document: Document;
  chunks: Chunk[];
}

export interface PreviewChunksParams {
  strategy: ChunkStrategy;
  chunkSize: number;
  chunkOverlap: number;
}

export interface ChunkStats {
  count: number;
  avgLength: number;
  minLength: number;
  maxLength: number;
  totalChars: number;
}

export interface PreviewChunksResponse {
  chunks: Chunk[];
  stats: ChunkStats;
}

export interface LightragUploadResponse {
  trackId: string | null;
  status: string;
  message: string;
  standardizedData?: Record<string, unknown>;
}

export interface LightragTrackStatus {
  track_id: string;
  documents: Array<{
    id: string;
    status: string;
    content_summary: string;
    chunks_count?: number;
    error_msg?: string;
  }>;
  total_count: number;
  status_summary: Record<string, number>;
}
