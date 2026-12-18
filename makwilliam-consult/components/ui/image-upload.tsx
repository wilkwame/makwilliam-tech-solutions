"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Image as ImageIcon, Loader2, X } from "lucide-react";

interface ImageUploadProps {
  name: string;
  defaultValue?: string | null;
  bucket?: string;
}

export function ImageUpload({ name, defaultValue = "", bucket = "public_images" }: ImageUploadProps) {
  const [url, setUrl] = useState(defaultValue || "");
  const [isUploading, setIsUploading] = useState(false);
  const supabase = createClient();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
      setUrl(data.publicUrl);
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Error uploading image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Hidden input to pass the final URL to the Server Action */}
      <input type="hidden" name={name} value={url} />
      
      {url ? (
        <div className="relative w-full h-40 rounded-xl overflow-hidden border border-border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="Uploaded" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => setUrl("")}
            className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full hover:bg-black/70 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <div className="w-full h-40 rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center bg-surface-muted/50">
          <ImageIcon className="h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-xs text-muted-foreground mb-3">Upload an image</p>
          <Button variant="outline" size="sm" className="relative overflow-hidden h-8">
            {isUploading ? (
              <><Loader2 size={14} className="mr-2 animate-spin" /> Uploading...</>
            ) : (
              "Select File"
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              disabled={isUploading}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </Button>
        </div>
      )}
    </div>
  );
}