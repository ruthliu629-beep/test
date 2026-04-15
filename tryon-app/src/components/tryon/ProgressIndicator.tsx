"use client";

import { useTryOnContext } from "@/context/TryOnContext";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_MESSAGES: Record<string, string> = {
  submitting: "Submitting your request...",
  polling: "Generating your outfit...",
};

export function ProgressIndicator() {
  const { state } = useTryOnContext();
  const { status, pollCount } = state.generation;

  if (status !== "submitting" && status !== "polling") return null;

  const message =
    pollCount > 8
      ? "Almost done..."
      : pollCount > 4
        ? "Processing details..."
        : STATUS_MESSAGES[status] || "Working...";

  return (
    <div className="flex flex-col items-center gap-4 py-8">
      {/* Skeleton placeholder in person shape */}
      <div className="relative w-48">
        <Skeleton className="mx-auto h-12 w-12 rounded-full" />
        <Skeleton className="mx-auto mt-2 h-32 w-28 rounded-xl" />
        <Skeleton className="mx-auto mt-1 h-24 w-20 rounded-lg" />
      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-primary" />
        {message}
      </div>
    </div>
  );
}
