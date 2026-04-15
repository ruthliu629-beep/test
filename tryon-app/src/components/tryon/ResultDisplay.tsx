"use client";

import { useState } from "react";
import { Download, RefreshCw, AlertCircle, Save, Check } from "lucide-react";
import { useAuth, SignInButton } from "@clerk/nextjs";
import { useTryOnContext } from "@/context/TryOnContext";
import { useTryOn } from "@/hooks/useTryOn";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function ResultDisplay() {
  const { state } = useTryOnContext();
  const { status, resultImageUrl, error } = state.generation;
  const { resetGarment, submit } = useTryOn();
  const { isSignedIn } = useAuth();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Nothing to show
  if (status === "idle" || status === "uploading") return null;

  // Error state
  if (status === "failed") {
    return (
      <Card className="border-destructive/50">
        <CardContent className="flex flex-col items-center gap-3 py-8">
          <AlertCircle className="h-10 w-10 text-destructive" />
          <p className="text-sm text-destructive">{error || "Something went wrong"}</p>
          <Button variant="outline" size="sm" onClick={submit}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Success state
  if (status === "succeeded" && resultImageUrl) {
    async function handleSave() {
      if (!resultImageUrl) return;
      setSaving(true);
      try {
        const resp = await fetch("/api/history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            personImageUrl: state.personImage.url,
            garmentImageUrl: state.garment.url,
            garmentType: state.garment.type,
            resultImageUrl,
          }),
        });
        if (resp.ok) setSaved(true);
      } catch {
        // Silently fail for now
      } finally {
        setSaving(false);
      }
    }

    return (
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="overflow-hidden rounded-lg">
            <img
              src={resultImageUrl}
              alt="Virtual try-on result"
              className="w-full"
            />
          </div>

          <div className="flex gap-2">
            {/* Save to history */}
            {isSignedIn ? (
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleSave}
                disabled={saving || saved}
              >
                {saved ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Saved
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    {saving ? "Saving..." : "Save"}
                  </>
                )}
              </Button>
            ) : (
              <SignInButton mode="modal">
                <Button variant="outline" className="flex-1">
                  <Save className="mr-2 h-4 w-4" />
                  Sign in to Save
                </Button>
              </SignInButton>
            )}

            {/* Download */}
            <Button
              variant="outline"
              className="flex-1"
              render={<a href={resultImageUrl} download="tryon-result.jpg" target="_blank" rel="noopener noreferrer" />}
            >
              <Download className="mr-2 h-4 w-4" />
              Download
            </Button>
          </div>

          {/* Try another garment */}
          <Button variant="secondary" className="w-full" onClick={resetGarment}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Another Garment
          </Button>
        </CardContent>
      </Card>
    );
  }

  return null;
}
