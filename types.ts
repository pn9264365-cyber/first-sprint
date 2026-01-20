export interface TileStyle {
  id: string;
  name: string;
  description: string;
  prompt: string;
  thumbnailColor: string;
}

export interface GenerationResult {
  imageUrl: string | null;
  error: string | null;
}

export enum AppState {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  READY_TO_GENERATE = 'READY_TO_GENERATE',
  GENERATING = 'GENERATING',
  COMPLETE = 'COMPLETE',
}