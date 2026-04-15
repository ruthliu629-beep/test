export type GarmentType = "top" | "bottom" | "dress";

export type GenerationStatus =
  | "idle"
  | "uploading"
  | "submitting"
  | "polling"
  | "succeeded"
  | "failed";

export interface ImageState {
  url: string | null;
  uploading: boolean;
}

export interface GarmentState extends ImageState {
  type: GarmentType;
}

export interface GenerationState {
  status: GenerationStatus;
  taskId: string | null;
  resultImageUrl: string | null;
  error: string | null;
  pollCount: number;
}

export interface TryOnState {
  personImage: ImageState;
  garment: GarmentState;
  generation: GenerationState;
}

/** Response from POST /api/upload */
export interface UploadResponse {
  url: string;
}

/** Response from POST /api/tryon/submit */
export interface SubmitResponse {
  taskId: string;
  status: string;
}

/** Response from GET /api/tryon/status/[taskId] */
export interface TaskStatusResponse {
  taskId: string;
  status: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED" | "UNKNOWN";
  imageUrl?: string;
  message?: string;
}
