"use client";

import { ImageIcon, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { adminErrorMessage } from "@/features/admin/lib/list-query";
import {
  adminUpload,
  deleteAdminAsset,
  type AdminAsset,
} from "@/lib/admin-api-client";
import { toast } from "sonner";

export function ImageUploader({
  value,
  onChange,
}: {
  /** Current image URL (empty when none). */
  value: string;
  onChange: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadedRef = useRef<AdminAsset | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [removing, setRemoving] = useState(false);

  async function cleanupUploaded() {
    const asset = uploadedRef.current;
    if (!asset) return;
    uploadedRef.current = null;
    try {
      await deleteAdminAsset({
        publicId: asset.publicId,
        provider: asset.provider,
        resourceType: asset.resourceType,
      });
    } catch {
      // The asset may already be deleted. Cleanup is best effort.
    }
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      toast.error("Only PNG, JPG, WebP, and GIF images are allowed.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Images must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    setProgress(0);
    try {
      const asset = await adminUpload("/admin/uploads/image", file, setProgress);
      const previous = uploadedRef.current;
      uploadedRef.current = asset;
      onChange(asset.url);
      if (previous) {
        void deleteAdminAsset({
          publicId: previous.publicId,
          provider: previous.provider,
          resourceType: previous.resourceType,
        }).catch(() => undefined);
      }
      toast.success("Image uploaded.");
    } catch (error) {
      toast.error(adminErrorMessage(error, "The image could not be uploaded."));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleRemove() {
    setRemoving(true);
    await cleanupUploaded();
    onChange("");
    setRemoving(false);
  }

  return (
    <div className="flex flex-col gap-3">
      {value ? (
        <div className="relative overflow-hidden rounded-lg border border-border bg-secondary/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Image preview"
            className="h-36 w-full object-cover"
          />
        </div>
      ) : (
        <div className="flex h-28 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-surface/50 text-muted-foreground">
          <ImageIcon aria-hidden="true" className="size-5" />
          <span className="type-small">No image selected</span>
        </div>
      )}

      {uploading ? (
        <div className="flex flex-col gap-1.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="type-small text-muted-foreground">Uploading… {progress}%</p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="sr-only"
          onChange={(event) => void handleFile(event.target.files?.[0])}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading || removing}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? (
            <Spinner size="sm" label="Uploading" />
          ) : (
            <Upload aria-hidden="true" />
          )}
          {value ? "Replace image" : "Upload image"}
        </Button>
        {value ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={uploading || removing}
            onClick={() => void handleRemove()}
            className="text-destructive hover:bg-destructive/10"
          >
            {removing ? (
              <Spinner size="sm" label="Removing" />
            ) : (
              <Trash2 aria-hidden="true" />
            )}
            Remove
          </Button>
        ) : null}
      </div>
      <p className="type-small text-muted-foreground">
        PNG, JPG, WebP, or GIF. Maximum 5 MB. File type is checked on the server.
      </p>
    </div>
  );
}
