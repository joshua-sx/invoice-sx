"use client";

import { useCallback, useRef } from "react";
import { ImagePlus, X } from "lucide-react";

const MAX_SIZE = 512 * 1024; // 512 KB

export function LogoUpload({
  value,
  onChange,
}: {
  value?: string;
  onChange: (dataUri: string | undefined) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      if (file.size > MAX_SIZE) {
        alert("Image must be under 512 KB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          onChange(reader.result);
        }
      };
      reader.readAsDataURL(file);
    },
    [onChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  if (value) {
    return (
      <div className="relative inline-block">
        <img
          src={value}
          alt="Business logo"
          className="h-20 w-20 rounded-lg border border-n-border object-contain"
        />
        <button
          type="button"
          onClick={() => onChange(undefined)}
          className="absolute -right-2 -top-2 rounded-full bg-white p-0.5 shadow-sm border border-n-border text-n-secondary hover:text-n-red transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className="flex h-20 w-20 flex-col items-center justify-center rounded-lg border-2 border-dashed border-n-border text-n-secondary transition-colors hover:border-n-blue hover:text-n-blue"
    >
      <ImagePlus className="h-5 w-5" />
      <span className="mt-1 text-[10px]">Logo</span>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
    </button>
  );
}
