import axios from "axios";
import type { GenerateResponse, StatusResponse, UploadResponse, WisTemplateId } from "../types/App";

/**
 * Axios instance for the WIS Generator backend.
 *
 * baseURL is absolute (not "/api") because there is no Vite dev-server
 * proxy configured — a relative "/api" would resolve against the
 * frontend's own origin (localhost:5173) and silently 404 or hang,
 * never actually reaching the backend on port 5003.
 *
 * Override with VITE_API_BASE_URL in a .env file at the frontend root
 * if your backend runs somewhere other than localhost:5003.
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5003/api",
  timeout: 30000,
});

/**
 * POST /api/upload
 * Uploads the machine manual and records the selected built-in WIS layout.
 */
export async function uploadFiles(manual: File, wisTemplate: WisTemplateId): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("manual", manual);
  formData.append("wisTemplate", wisTemplate);

  const { data } = await apiClient.post<UploadResponse>("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

/**
 * POST /api/upload
 * Uploads the machine manual, optional reference images, and selected WIS layout.
 */
export async function uploadFilesWithImages(
  manual: File,
  wisTemplate: WisTemplateId,
  wisImages: File[] = [],
): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("manual", manual);
  formData.append("wisTemplate", wisTemplate);
  for (const image of wisImages) {
    formData.append("wisImages", image);
  }

  const { data } = await apiClient.post<UploadResponse>("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

/**
 * POST /api/generate
 * Kicks off generation for a given uploadId, in the requested output format.
 */
export async function startGeneration(uploadId: string): Promise<GenerateResponse> {
  const { data } = await apiClient.post<GenerateResponse>("/generate", { uploadId });
  return data;
}

/**
 * GET /api/status/:id
 * Polls generation progress.
 */
export async function getGenerationStatus(uploadId: string): Promise<StatusResponse> {
  const { data } = await apiClient.get<StatusResponse>(`/status/${uploadId}`);
  return data;
}

/**
 * GET /api/download/:id
 * Streams the generated PDF as a blob and returns a local object URL
 * the UI can point an <a>/<iframe> at. Caller is responsible for
 * revoking the URL (URL.revokeObjectURL) when it's no longer needed.
 */
export async function getDownloadUrl(uploadId: string): Promise<string> {
  const response = await apiClient.get(`/download/${uploadId}`, {
    responseType: "blob",
  });
  return URL.createObjectURL(response.data);
}
