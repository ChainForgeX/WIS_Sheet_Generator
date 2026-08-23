import { useCallback, useRef, useState } from "react";
import axios from "axios";
import { getDownloadUrl, getGenerationStatus, startGeneration, uploadFilesWithImages } from "../services/api";
import type { GenerationPhase, GenerationStage, WisTemplateId } from "../types/App";

interface UseGenerationResult {
  phase: GenerationPhase;
  progress: number;
  stage: GenerationStage | null;
  downloadUrl: string | null;
  errorMessage: string | null;
  generate: (manual: File, wisTemplate: WisTemplateId, wisImages?: File[]) => Promise<void>;
  reset: () => void;
}

const POLL_INTERVAL_MS = 400;

/** Orchestrates upload -> generate -> poll status -> resolve download URL. */
export function useGeneration(): UseGenerationResult {
  const [phase, setPhase] = useState<GenerationPhase>("idle");
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<GenerationStage | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const pollHandle = useRef<number | null>(null);

  const stopPolling = () => {
    if (pollHandle.current !== null) {
      window.clearInterval(pollHandle.current);
      pollHandle.current = null;
    }
  };

  const reset = useCallback(() => {
    stopPolling();
    setPhase("idle");
    setProgress(0);
    setStage(null);
    setDownloadUrl(null);
    setErrorMessage(null);
  }, []);

  const generate = useCallback(async (manual: File, wisTemplate: WisTemplateId, wisImages: File[] = []) => {
    stopPolling();
    setErrorMessage(null);
    setDownloadUrl(null);
    setProgress(0);
    setPhase("uploading");

    try {
      const { uploadId } = await uploadFilesWithImages(manual, wisTemplate, wisImages);
      await startGeneration(uploadId);
      setPhase("processing");

      await new Promise<void>((resolve, reject) => {
        pollHandle.current = window.setInterval(async () => {
          try {
            const status = await getGenerationStatus(uploadId);
            setProgress(status.progress);
            setStage(status.stage);
            if (status.progress >= 100) {
              stopPolling();
              resolve();
            }
          } catch (err) {
            stopPolling();
            reject(err);
          }
        }, POLL_INTERVAL_MS);
      });

      const url = await getDownloadUrl(uploadId);
      setDownloadUrl(url);
      setPhase("complete");
    } catch (error) {
      stopPolling();
      setPhase("error");
      const responseMessage = axios.isAxiosError(error) ? error.response?.data?.message : null;
      setErrorMessage(
        typeof responseMessage === "string"
          ? responseMessage
          : "Something went wrong while generating the Work Instruction Sheet. Please try again."
      );
    }
  }, []);

  return { phase, progress, stage, downloadUrl, errorMessage, generate, reset };
}
