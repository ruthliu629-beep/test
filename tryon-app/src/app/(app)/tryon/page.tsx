"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { TryOnProvider } from "@/context/TryOnContext";
import { PersonUploader } from "@/components/tryon/PersonUploader";
import { GarmentUploader } from "@/components/tryon/GarmentUploader";
import { GenerateButton } from "@/components/tryon/GenerateButton";
import { ProgressIndicator } from "@/components/tryon/ProgressIndicator";
import { ResultDisplay } from "@/components/tryon/ResultDisplay";
import { UsageCounter } from "@/components/subscription/UsageCounter";
import { PaywallDialog } from "@/components/subscription/PaywallDialog";

export default function TryOnPage() {
  const [paywallOpen, setPaywallOpen] = useState(false);
  const searchParams = useSearchParams();

  // Show success toast after upgrade redirect
  useEffect(() => {
    if (searchParams.get("upgraded") === "true") {
      // Could use a toast here — for now just a simple effect
      window.history.replaceState({}, "", "/tryon");
    }
  }, [searchParams]);

  return (
    <TryOnProvider>
      <div className="mx-auto max-w-5xl px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            Virtual Try-On
          </h1>
          <p className="text-muted-foreground">
            Upload your photo and a garment to see how it looks on you
          </p>
          <UsageCounter />
        </div>

        {/* Two-column layout */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Left: Uploads */}
          <div className="space-y-4">
            <PersonUploader />
            <GarmentUploader />
            <GenerateButton onQuotaExceeded={() => setPaywallOpen(true)} />
          </div>

          {/* Right: Result */}
          <div className="space-y-4">
            <ProgressIndicator />
            <ResultDisplay />
          </div>
        </div>
      </div>

      <PaywallDialog open={paywallOpen} onOpenChange={setPaywallOpen} />
    </TryOnProvider>
  );
}
