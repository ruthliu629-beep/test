"use client";

import { useCallback } from "react";
import { IMAGE_CONSTRAINTS } from "@/lib/constants";
import type { UploadResponse } from "@/types";

interface UseImageUploadOptions {
  onUploadStart?: () => void;
  onUploadSuccess?: (url: string) => void;
  onUploadError?: (error: string) => void;
}

/**
 * Hook for uploading images to the server.
 * Handles client-side validation and the upload request.
 */
export function useImageUpload(options: UseImageUploadOptions = {}) {
  const upload = useCallback(
    async (file: File) => {
      // Client-side validation
      if (!IMAGE_CONSTRAINTS.acceptedTypes.includes(file.type as typeof IMAGE_CONSTRAINTS.acceptedTypes[number])) {
        options.onUploadError?.(
          `Unsupported file type. Please use JPEG, PNG, or WebP.`,
        );
        return null;
      }

      if (file.size > IMAGE_CONSTRAINTS.maxSizeBytes) {
        options.onUploadError?.(
          `File is too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum size is 5MB.`,
        );
        return null;
      }

      options.onUploadStart?.();

      try {
        const formData = new FormData();
        formData.append("file", file);

        const resp = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!resp.ok) {
          const data = await resp.json().catch(() => ({}));
          throw new Error(data.error || `Upload failed (${resp.status})`);
        }

        const data: UploadResponse = await resp.json();
        options.onUploadSuccess?.(data.url);
        return data.url;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Upload failed";
        options.onUploadError?.(message);
        return null;
      }
    },
    [options],
  );

  return { upload };
}
