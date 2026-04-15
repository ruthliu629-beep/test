"use client";

import { useCallback, useState } from "react";
import { User } from "lucide-react";
import { useTryOnContext } from "@/context/TryOnContext";
import { useImageUpload } from "@/hooks/useImageUpload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageDropzone } from "./ImageDropzone";

export function PersonUploader() {
  const { state, dispatch } = useTryOnContext();
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  const { upload } = useImageUpload({
    onUploadStart: () => dispatch({ type: "SET_PERSON_UPLOADING", uploading: true }),
    onUploadSuccess: (url) => dispatch({ type: "SET_PERSON_URL", url }),
    onUploadError: (error) => {
      dispatch({ type: "SET_PERSON_UPLOADING", uploading: false });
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

  const preview = state.personImage.url || localPreview;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Person Photo</CardTitle>
      </CardHeader>
      <CardContent>
        <ImageDropzone
          onFileSelected={handleFileSelected}
          preview={preview}
          uploading={state.personImage.uploading}
          placeholder={
            <div className="flex flex-col items-center gap-2 px-4 text-center text-muted-foreground">
              <User className="h-10 w-10" />
              <span className="text-sm">
                Full-body, front-facing photo
              </span>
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
