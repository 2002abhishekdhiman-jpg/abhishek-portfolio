"use client";

import { Download, ExternalLink, FileDown, RefreshCw, Save, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminDataTable, type DataTableColumn } from "@/components/admin/admin-data-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { CheckboxField, Field } from "@/components/admin/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GlossySliderButton } from "@/components/ui/glossy-slider-button";
import { GlassCard } from "@/components/ui/glass-card";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { adminErrorMessage, formatBytes, formatDateTime } from "@/features/admin/lib/list-query";
import { adminApi, adminUpload } from "@/lib/admin-api-client";

type ResumeVersion = {
  id: string;
  url: string;
  publicId: string;
  provider: "local" | "cloudinary";
  resourceType: "image" | "raw";
  originalName?: string;
  mimeType?: string;
  bytes?: number;
  createdAt?: string;
};

type ResumeDoc = {
  available: boolean;
  fileUrl: string;
  updatedLabel: string;
  currentVersionId: string;
  fileName: string;
  mimeType: string;
  bytes: number;
  versions: ResumeVersion[];
};

/** Same-origin URL for a resume version. `?download=1` sends it as a download. */
function resumeFileHref(versionId: string, download = false) {
  const base = `/resume-file/${versionId}`;
  return download ? `${base}?download=1` : base;
}

const EMPTY_DOC: ResumeDoc = {
  available: false,
  fileUrl: "",
  updatedLabel: "",
  currentVersionId: "",
  fileName: "",
  mimeType: "",
  bytes: 0,
  versions: [],
};

export function ResumeManager() {
  const [doc, setDoc] = useState<ResumeDoc>(EMPTY_DOC);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [available, setAvailable] = useState(false);
  const [updatedLabel, setUpdatedLabel] = useState("");
  const [savingMeta, setSavingMeta] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ResumeVersion | null>(null);
  const [activatingId, setActivatingId] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    adminApi<ResumeDoc>("/admin/resume")
      .then((result) => {
        if (!active) return;
        const loaded = { ...EMPTY_DOC, ...result.data, versions: result.data.versions ?? [] };
        setDoc(loaded);
        setAvailable(loaded.available);
        setUpdatedLabel(loaded.updatedLabel ?? "");
        setError(null);
        setLoading(false);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(adminErrorMessage(loadError, "Resume data could not be loaded."));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function refresh() {
    setReloadKey((key) => key + 1);
  }

  function retry() {
    setLoading(true);
    setError(null);
    refresh();
  }

  async function handleUpload(file: File | undefined) {
    if (!file) return;
    if (file.type && file.type !== "application/pdf") {
      toast.error("Resume must be a PDF file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Resume files must be 10 MB or smaller.");
      return;
    }
    setUploading(true);
    setProgress(0);
    try {
      await adminUpload("/admin/resume/upload", file, setProgress);
      const refreshed = await adminApi<ResumeDoc>("/admin/resume");
      const loaded = { ...EMPTY_DOC, ...refreshed.data, versions: refreshed.data.versions ?? [] };
      setDoc(loaded);
      setAvailable(loaded.available);
      setUpdatedLabel(loaded.updatedLabel ?? "");
      toast.success("Resume uploaded and set as current.");
    } catch (uploadError) {
      toast.error(adminErrorMessage(uploadError, "The resume could not be uploaded."));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSaveMeta(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingMeta(true);
    try {
      const result = await adminApi<ResumeDoc>("/admin/resume", {
        method: "PUT",
        body: { available, updatedLabel: updatedLabel.trim() },
      });
      const loaded = { ...EMPTY_DOC, ...result.data, versions: result.data.versions ?? [] };
      setDoc((current) => ({ ...current, ...loaded }));
      toast.success("Resume settings saved.");
    } catch (saveError) {
      toast.error(adminErrorMessage(saveError, "Resume settings could not be saved."));
    } finally {
      setSavingMeta(false);
    }
  }

  async function activateVersion(versionId: string) {
    setActivatingId(versionId);
    try {
      const result = await adminApi<ResumeDoc>(`/admin/resume/versions/${versionId}/activate`, {
        method: "POST",
      });
      setDoc((current) => ({ ...current, ...result.data, versions: result.data.versions ?? current.versions }));
      toast.success("Resume version activated.");
    } catch (activateError) {
      toast.error(adminErrorMessage(activateError, "The version could not be activated."));
    } finally {
      setActivatingId("");
    }
  }

  async function handleDeleteVersion() {
    if (!deleteTarget) return;
    try {
      const result = await adminApi<ResumeDoc>(`/admin/resume/versions/${deleteTarget.id}`, {
        method: "DELETE",
      });
      setDoc((current) => ({ ...current, ...result.data, versions: result.data.versions ?? [] }));
      toast.success("Resume version deleted.");
      setDeleteTarget(null);
    } catch (deleteError) {
      toast.error(adminErrorMessage(deleteError, "The version could not be deleted."));
    }
  }

  const versionColumns: DataTableColumn<ResumeVersion>[] = [
    {
      key: "file",
      header: "File",
      render: (version) => (
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-medium text-foreground">
            {version.originalName || "resume.pdf"}
          </span>
          <span className="type-small text-muted-foreground">{formatBytes(version.bytes)}</span>
        </div>
      ),
    },
    {
      key: "createdAt",
      header: "Uploaded",
      render: (version) => (
        <span className="type-small text-muted-foreground">
          {formatDateTime(version.createdAt)}
        </span>
      ),
    },
    {
      key: "current",
      header: "Status",
      render: (version) =>
        version.id === doc.currentVersionId ? (
          <Badge variant="success">Current</Badge>
        ) : (
          <Badge variant="outline">Old version</Badge>
        ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (version) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Button type="button" variant="outline" size="sm" asChild>
            <a href={resumeFileHref(version.id)} target="_blank" rel="noreferrer">
              <ExternalLink aria-hidden="true" />
              Preview
            </a>
          </Button>
          <Button type="button" variant="outline" size="sm" asChild>
            <a href={resumeFileHref(version.id, true)} download={version.originalName || "resume.pdf"}>
              <Download aria-hidden="true" />
              Download
            </a>
          </Button>
          {version.id !== doc.currentVersionId ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={activatingId === version.id}
                onClick={() => void activateVersion(version.id)}
              >
                {activatingId === version.id ? (
                  <Spinner size="sm" label="Activating" />
                ) : (
                  <RefreshCw aria-hidden="true" />
                )}
                Make current
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Delete resume version"
                onClick={() => setDeleteTarget(version)}
                className="size-8 text-destructive hover:bg-destructive/10"
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <>
      <AdminPageHeader
        title="Resume"
        description="Upload, replace, preview, and manage resume versions. PDF only, up to 10 MB."
        actions={
          <GlossySliderButton
            type="button"
            variant="accent"
            icon={
              uploading ? (
                <Spinner size="sm" label="Uploading resume" className="text-accent-foreground" />
              ) : (
                <Upload aria-hidden="true" />
              )
            }
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || loading}
          >
            {doc.currentVersionId ? "Replace resume" : "Upload resume"}
          </GlossySliderButton>
        }
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        onChange={(event) => void handleUpload(event.target.files?.[0])}
      />

      {uploading ? (
        <GlassCard className="mb-6" contentClassName="p-4" tilt={4}>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">Uploading resume…</span>
              <span className="text-muted-foreground">{progress}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </GlassCard>
      ) : null}

      {loading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : error ? (
        <ErrorState
          title="Resume unavailable"
          description={error}
          action={
            <Button type="button" variant="outline" size="sm" onClick={retry}>
              Try again
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GlassCard contentClassName="p-6" tilt={4}>
              <h2 className="type-subsection-title mb-4 text-foreground">Current resume</h2>
              {doc.fileUrl ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-start gap-3 rounded-lg border border-border bg-secondary/30 p-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-accent">
                      <FileDown aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {doc.fileName || "resume.pdf"}
                      </p>
                      <p className="type-small text-muted-foreground">
                        {formatBytes(doc.bytes)} · PDF
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" size="sm" asChild>
                      <a
                        href={
                          doc.currentVersionId
                            ? resumeFileHref(doc.currentVersionId)
                            : doc.fileUrl
                        }
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ExternalLink aria-hidden="true" />
                        Preview
                      </a>
                    </Button>
                    <Button type="button" variant="outline" size="sm" asChild>
                      <a
                        href={
                          doc.currentVersionId
                            ? resumeFileHref(doc.currentVersionId, true)
                            : doc.fileUrl
                        }
                        download={doc.fileName || "resume.pdf"}
                      >
                        <Download aria-hidden="true" />
                        Download
                      </a>
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="type-small text-muted-foreground">
                  No resume uploaded yet. Use the upload button to add a PDF.
                </p>
              )}
            </GlassCard>

            <GlassCard contentClassName="p-6" tilt={4}>
              <h2 className="type-subsection-title mb-4 text-foreground">Resume settings</h2>
              <form onSubmit={handleSaveMeta} className="flex flex-col gap-4">
                <CheckboxField
                  id="resume-available"
                  label="Show resume as available"
                  hint="When off, the public resume API reports that no resume is available."
                  checked={available}
                  onChange={setAvailable}
                  disabled={savingMeta}
                />
                <Field label="Updated label" htmlFor="resume-label" hint="Optional text such as January 2026.">
                  <Input
                    id="resume-label"
                    value={updatedLabel}
                    onChange={(event) => setUpdatedLabel(event.target.value)}
                    disabled={savingMeta}
                    maxLength={60}
                  />
                </Field>
                <div className="flex justify-end">
                  <Button type="submit" variant="outline" disabled={savingMeta}>
                    {savingMeta ? <Spinner size="sm" label="Saving resume settings" /> : <Save aria-hidden="true" />}
                    Save settings
                  </Button>
                </div>
              </form>
            </GlassCard>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="type-subsection-title text-foreground">Version history</h2>
            <AdminDataTable
              columns={versionColumns}
              rows={doc.versions}
              rowKey={(version) => version.id}
              emptyTitle="No resume versions yet"
              emptyDescription="Uploaded resume files will appear here with version history."
              emptyIcon={FileDown}
              caption="Resume versions"
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this resume version?"
        description="The old PDF file is removed from storage. The current resume is not affected."
        confirmLabel="Delete version"
        onConfirm={handleDeleteVersion}
      />
    </>
  );
}
