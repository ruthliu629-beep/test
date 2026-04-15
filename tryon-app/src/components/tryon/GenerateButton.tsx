"use client";

import { useCallback } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTryOn } from "@/hooks/useTryOn";

interface GenerateButtonProps {
  onQuotaExceeded?: () => void;
}

export function GenerateButton({ onQuotaExceeded }: GenerateButtonProps) {
  const { isReady, isBusy, submit, error } = useTryOn();

  const handleClick = useCallback(async () => {
    await submit();
  }, [submit]);

  // If the last error was quota exceeded, show the paywall
  if (error && error.includes("QUOTA_EXCEEDED")) {
    onQuotaExceeded?.();
  }

  return (
    <Button
      size="lg"
      className="w-full text-base"
      disabled={!isReady || isBusy}
      onClick={handleClick}
    >
      {isBusy ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Sparkles className="mr-2 h-5 w-5" />
          Generate Try-On
        </>
      )}
    </Button>
  );
}
