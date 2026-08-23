import { useState } from "react";
import UploadCard from "../components/UploadCard";
import PDFPreview from "../components/PDFPreview";
import ProgressCard from "../components/ProgressCard";
import DownloadCard from "../components/DownloadCard";
import LoadingOverlay from "../components/LoadingOverlay";
import WisTemplateSelect from "../components/WisTemplateSelect";
import { ACCEPTED_IMAGE_EXTENSIONS, MAX_IMAGE_COUNT } from "../utils/constants";
import { useUpload } from "../hooks/useUpload";
import { useGeneration } from "../hooks/useGeneration";
import type { WisTemplateId } from "../types/App";

/** Single-page home view: upload, preview, generate, and download the Work Instruction Sheet. */
export default function Home() {
  const { manual, images, errors, setManual, addImages, removeImage, clearImages, removeManual } = useUpload();
  const { phase, progress, stage, downloadUrl, errorMessage, generate, reset } = useGeneration();
  const [wisTemplate, setWisTemplate] = useState<WisTemplateId | "">("");

  const manualError = errors.find((e) => e.slot === "manual")?.message;
  const imagesError = errors.find((e) => e.slot === "images")?.message;
  const isSubmitting = phase === "uploading";
  const isProcessing = phase === "uploading" || phase === "processing";

  const handleGenerate = () => {
    if (!manual || !wisTemplate) return;
    // A template is an Excel workbook; force Excel so its layout, symbols and
    // merged columns are retained in the downloaded WIS.
    void generate(manual.file, wisTemplate, images.map((image) => image.file));
  };

  const handleRemove = () => {
    removeManual();
    clearImages();
    reset();
  };

  return (
    <main className="mx-auto max-w-[1100px] px-6 py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-[var(--color-ink)]">Generate a Work Instruction Sheet</h1>
      </div>

      <div className="flex flex-col gap-5">
        <UploadCard
          title="Upload Machine Manual"
          description="Upload the machine manual PDF."
          uploadedFile={manual}
          errorMessage={manualError}
          onFileSelected={setManual}
          onRemove={handleRemove}
          inputId="upload-manual"
        />

        <WisTemplateSelect value={wisTemplate} onChange={(template) => { setWisTemplate(template); reset(); }} disabled={isProcessing} />

        <section className="rounded-lg border border-[var(--color-border)] bg-white p-5 shadow-sm">
          <h2 className="text-[15px] font-semibold text-[var(--color-ink)]">Optional Reference Images</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Add up to {MAX_IMAGE_COUNT} images (PNG/JPG/JPEG). Images are inserted into the Additional Information column rows.
          </p>

          <div className="mt-3">
            <label
              htmlFor="upload-images"
              className="inline-flex cursor-pointer items-center rounded-md border border-[var(--color-border-strong)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-card)]"
            >
              Add images
            </label>
            <input
              id="upload-images"
              type="file"
              accept={ACCEPTED_IMAGE_EXTENSIONS}
              multiple
              className="sr-only"
              onChange={(e) => {
                if (e.target.files) addImages(e.target.files);
                e.target.value = "";
              }}
            />
          </div>

          {images.length > 0 && (
            <ul className="mt-3 space-y-2">
              {images.map((image, index) => (
                <li
                  key={`${image.name}-${index}`}
                  className="flex items-center justify-between rounded-md border border-[var(--color-border)] bg-[var(--color-surface-card)] px-3 py-2"
                >
                  <p className="truncate text-sm text-[var(--color-ink)]">{image.name} &middot; {image.sizeLabel}</p>
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="rounded-md border border-[var(--color-border-strong)] bg-white px-2 py-1 text-xs text-[var(--color-ink-muted)] hover:border-[var(--color-error)] hover:text-[var(--color-error)]"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}

          {imagesError && (
            <p className="mt-2 text-xs font-medium text-[var(--color-error)]" role="alert">
              {imagesError}
            </p>
          )}
        </section>

        {manual && <PDFPreview label="Machine Manual Preview" fileUrl={manual.previewUrl} fileName={manual.name} />}

        <section className="rounded-lg border border-[var(--color-border)] bg-white p-5 shadow-sm">
          <h2 className="text-[15px] font-semibold text-[var(--color-ink)]">Output Format</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Generated WIS sheets are downloaded as Excel workbooks to retain the selected template’s layout and symbols.
          </p>
        </section>

        <ProgressCard
          canGenerate={Boolean(manual && wisTemplate) && !isProcessing}
          phase={phase}
          progress={progress}
          stage={stage}
          onGenerate={handleGenerate}
        />

        <DownloadCard
          phase={phase}
          downloadUrl={downloadUrl}
          errorMessage={errorMessage}
          onGenerateAgain={reset}
        />
      </div>

      <LoadingOverlay active={isSubmitting} message="Uploading files..." />
    </main>
  );
}
