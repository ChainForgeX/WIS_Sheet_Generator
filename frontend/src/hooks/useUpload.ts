import { useCallback, useState } from "react";
import type { AppError, UploadedFile } from "../types/App";
import { formatFileSize, validateImageFile, validatePdfFile } from "../utils/format";
import { MAX_IMAGE_COUNT } from "../utils/constants";

interface UseUploadResult {
  manual: UploadedFile | null;
  images: UploadedFile[];
  errors: AppError[];
  setManual: (file: File) => void;
  addImages: (files: FileList | File[]) => void;
  removeImage: (index: number) => void;
  clearImages: () => void;
  removeManual: () => void;
}

/** Manages manual PDF upload plus optional reference image selection. */
export function useUpload(): UseUploadResult {
  const [manual, setManualFile] = useState<UploadedFile | null>(null);
  const [images, setImages] = useState<UploadedFile[]>([]);
  const [errors, setErrors] = useState<AppError[]>([]);

  const setManual = useCallback(
    (file: File) => {
      const validationError = validatePdfFile(file);
      if (validationError) {
        setErrors([{ slot: "manual", message: validationError }]);
        return;
      }
      setErrors((prev) => prev.filter((error) => error.slot !== "manual"));

      const uploaded: UploadedFile = {
        file,
        name: file.name,
        sizeLabel: formatFileSize(file.size),
        previewUrl: URL.createObjectURL(file),
      };

      setManualFile((prev) => {
        if (prev) URL.revokeObjectURL(prev.previewUrl);
        return uploaded;
      });
    },
    [],
  );

  const addImages = useCallback((files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (!incoming.length) return;

    const next = [...images];
    let imageError = "";

    for (const file of incoming) {
      if (next.length >= MAX_IMAGE_COUNT) {
        imageError = `You can upload up to ${MAX_IMAGE_COUNT} reference images.`;
        break;
      }

      const validationError = validateImageFile(file);
      if (validationError) {
        imageError = validationError;
        continue;
      }

      next.push({
        file,
        name: file.name,
        sizeLabel: formatFileSize(file.size),
        previewUrl: URL.createObjectURL(file),
      });
    }

    setImages(next);
    if (imageError) {
      setErrors((curr) => [
        ...curr.filter((error) => error.slot !== "images"),
        { slot: "images", message: imageError },
      ]);
    } else {
      setErrors((curr) => curr.filter((error) => error.slot !== "images"));
    }
  }, [images]);

  const removeImage = useCallback((index: number) => {
    setImages((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
    setErrors((prev) => prev.filter((error) => error.slot !== "images"));
  }, []);

  const clearImages = useCallback(() => {
    setImages((prev) => {
      for (const image of prev) URL.revokeObjectURL(image.previewUrl);
      return [];
    });
    setErrors((prev) => prev.filter((error) => error.slot !== "images"));
  }, []);

  const removeManual = useCallback(() => {
    setManualFile((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    setErrors([]);
  }, []);

  return {
    manual,
    images,
    errors,
    setManual,
    addImages,
    removeImage,
    clearImages,
    removeManual,
  };
}
