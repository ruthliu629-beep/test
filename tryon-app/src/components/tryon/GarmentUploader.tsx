"use client";

import { useCallback, useState } from "react";
import { Shirt } from "lucide-react";
import { useTryOnContext } from "@/context/TryOnContext";
import { useImageUpload } from "@/hooks/useImageUpload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ImageDropzone } from "./ImageDropzone";
import type { GarmentType } from "@/types";

const GARMENT_LABELS: Record<GarmentType, string> = {
  top: "Top",
  bottom: "Bottom",
  dress: "Dress",
};

export function GarmentUploader() {
  const { state, dispatch } = useTryOnContext();
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  const { upload } = useImageUpload({
    onUploadStart: () => dispatch({ type: "SET_GARMENT_UPLOADING", uploading: true }),
    onUploadSuccess: (url) => dispatch({ type: "SET_GARMENT_URL", url }),
    onUploadError: (error) => {
      dispatch({ type: "SET_GARMENT_UPLOADING", uploading: false });
      alert(error); // TODO: replace with toast
    },
  });

  const handleFileSelected = useCallback(
    (file: File) => {
      setLocalPreview(URL.createObjectURL(file));
      upload(file);
    },
    [upload],
  );

  const preview = state.garment.url || localPreview;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Garment</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Garment type selector */}
        <Tabs
          value={state.garment.type}
          onValueChange={(v) =>
            dispatch({ type: "SET_GARMENT_TYPE", garmentType: v as GarmentType })
          }
        >
          <TabsList className="w-full">
            {(Object.keys(GARMENT_LABELS) as GarmentType[]).map((type) => (
              <TabsTrigger key={type} value={type} className="flex-1">
                {GARMENT_LABELS[type]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <ImageDropzone
          onFileSelected={handleFileSelected}
          preview={preview}
          uploading={state.garment.uploading}
          placeholder={
            <div className="flex flex-col items-center gap-2 px-4 text-center text-muted-foreground">
              <Shirt className="h-10 w-10" />
              <span className="text-sm">Flat-lay garment photo</span>
              <span className="text-xs text-muted-foreground/60">
                Drop image or click to upload
              </span>
            </div>
          }
        />
      </CardContent>
    </Card>
  );
}
