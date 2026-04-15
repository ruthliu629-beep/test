"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { Upload } from "lucide-react";
import { IMAGE_CONSTRAINTS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface ImageDropzoneProps {
  onFileSelected: (file: File) => void;
  preview: string | null;
  uploading?: boolean;
  disabled?: boolean;
  placeholder?: ReactNode;
  className?: string;
}

export function ImageDropzone({
  onFileSelected,
  preview,
  uploading,
  disabled,
  placeholder,
  className,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (disabled || uploading) return;
      onFileSelected(file);
    },
    [disabled, uploading, onFileSelected],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      // Reset so the same file can be re-selected
      e.target.value = "";
    },
    [handleFile],
  );

  return (
    <div
      className={cn(
        "relative flex aspect-[3/4] w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-colors",
        dragOver
          ? "border-primary bg-primary/5"
          : "border-muted-foreground/20 hover:border-muted-foreground/40",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
      onClick={() => !disabled && !uploading && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_CONSTRAINTS.acceptedExtensions}
        className="hidden"
        onChange={handleChange}
        disabled={disabled}
      />

      {preview ? (
        <img
          src={preview}
          alt="Preview"
          className="h-full w-full object-contain"
        />
      ) : uploading ? (
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-primary" />
          <span className="text-sm">Uploading...</span>
        </div>
      ) : (
        placeholder ?? (
          <div className="flex flex-col items-center gap-2 px-4 text-center text-muted-foreground">
            <Upload className="h-8 w-8" />
            <span className="text-sm">
              Drop an image here or click to upload
            </span>
          </div>
        )
      )}
    </div>
  );
}
