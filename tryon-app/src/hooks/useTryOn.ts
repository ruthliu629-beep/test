"use client";

import { useCallback, useRef } from "react";
import { useTryOnContext } from "@/context/TryOnContext";
import { POLL_INTERVAL_MS, MAX_POLL_ATTEMPTS } from "@/lib/constants";
import type { SubmitResponse, TaskStatusResponse } from "@/types";

/**
 * Hook for orchestrating the try-on generation flow:
 * submit task → poll for result → update state.
 */
export function useTryOn() {
  const { state, dispatch } = useTryOnContext();
  const abortRef = useRef<AbortController | null>(null);

  const submit = useCallback(async () => {
    const { personImage, garment } = state;

    if (!personImage.url || !garment.url) return;

    // Cancel any previous polling
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    const signal = abortRef.current.signal;

    dispatch({ type: "GENERATION_SUBMITTING" });

    try {
      // 1. Submit task
      const submitResp = await fetch("/api/tryon/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personImageUrl: personImage.url,
          garmentImageUrl: garment.url,
          garmentType: garment.type,
        }),
        signal,
      });

      if (!submitResp.ok) {
        const err = await submitResp.json().catch(() => ({}));
        // Preserve error code for paywall detection
        const msg = err.code === "QUOTA_EXCEEDED"
          ? `QUOTA_EXCEEDED: ${err.error}`
          : err.error || `Submit failed (${submitResp.status})`;
        throw new Error(msg);
      }

      const submitData: SubmitResponse = await submitResp.json();
      dispatch({ type: "TASK_SUBMITTED", taskId: submitData.taskId });

      // 2. Poll for result
      for (let i = 0; i < MAX_POLL_ATTEMPTS; i++) {
        if (signal.aborted) return;

        await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));

        if (signal.aborted) return;

        const statusResp = await fetch(
          `/api/tryon/status/${submitData.taskId}`,
          { signal },
        );
        const statusData: TaskStatusResponse = await statusResp.json();

        dispatch({ type: "POLL_TICK" });

        if (statusData.status === "SUCCEEDED" && statusData.imageUrl) {
          dispatch({
            type: "GENERATION_SUCCESS",
            imageUrl: statusData.imageUrl,
          });
          return;
        }

        if (statusData.status === "FAILED") {
          throw new Error(statusData.message || "Generation failed");
        }
      }

      throw new Error("Generation timed out. Please try again.");
    } catch (err) {
      if (signal.aborted) return;
      const message = err instanceof Error ? err.message : "Generation failed";
      dispatch({ type: "GENERATION_FAILED", error: message });
    }
  }, [state, dispatch]);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    dispatch({ type: "GENERATION_FAILED", error: "Cancelled" });
  }, [dispatch]);

  const resetGarment = useCallback(() => {
    abortRef.current?.abort();
    dispatch({ type: "RESET_GARMENT" });
  }, [dispatch]);

  return {
    ...state.generation,
    isReady: !!state.personImage.url && !!state.garment.url,
    isBusy:
      state.generation.status === "submitting" ||
      state.generation.status === "polling",
    submit,
    cancel,
    resetGarment,
  };
}
