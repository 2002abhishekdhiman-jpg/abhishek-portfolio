"use client";

import { Award, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminDataTable, type DataTableColumn, type SortState } from "@/components/admin/admin-data-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { CheckboxField, Field } from "@/components/admin/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GlossySliderButton } from "@/components/ui/glossy-slider-button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { adminErrorMessage, buildListUrl } from "@/features/admin/lib/list-query";
import { useAdminList } from "@/features/admin/hooks/use-admin-list";
import { adminApi } from "@/lib/admin-api-client";

type CertificationRow = {
  _id: string;
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  summary?: string;
  published: boolean;
  order: number;
};

const selectClassName =
  "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50";

function CertificationForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial: CertificationRow | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [values, setValues] = useState({
    title: initial?.title ?? "",
    issuer: initial?.issuer ?? "",
    issueDate: initial?.issueDate ?? "",
    expiryDate: initial?.expiryDate ?? "",
    credentialId: initial?.credentialId ?? "",
    credentialUrl: initial?.credentialUrl ?? "",
    summary: initial?.summary ?? "",
    published: initial?.published ?? true,
    order: initial?.order ?? 0,
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; issuer?: string; issueDate?: string }>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: { title?: string; issuer?: string; issueDate?: string } = {};
    if (!values.title.trim()) next.title = "Certification name is required.";
    if (!values.issuer.trim()) next.issuer = "Issuer is required.";
    if (!values.issueDate.trim()) next.issueDate = "Issue date is required.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const payload = {
        title: values.title.trim(),
        issuer: values.issuer.trim(),
        issueDate: values.issueDate.trim(),
        expiryDate: values.expiryDate.trim(),
        credentialId: values.credentialId.trim(),
        credentialUrl: values.credentialUrl.trim(),
        summary: values.summary.trim(),
        published: values.published,
        order: values.order,
      };
      if (initial) {
        await adminApi(`/admin/certification/${initial._id}`, { method: "PATCH", body: payload });
        toast.success("Certification updated.");
      } else {
        await adminApi("/admin/certification", { method: "POST", body: payload });
        toast.success("Certification added.");
      }
      onSaved();
    } catch (saveError) {
      toast.error(adminErrorMessage(saveError, "The certification could not be saved."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Certification name" htmlFor="cert-title" required error={errors.title}>
          <Input
            id="cert-title"
            value={values.title}
            onChange={(event) => setValues((prev) => ({ ...prev, title: event.target.value }))}
            placeholder="Meta Front-End Developer"
            disabled={saving}
            aria-invalid={Boolean(errors.title)}
          />
        </Field>
        <Field label="Issuer" htmlFor="cert-issuer" required error={errors.issuer}>
          <Input
            id="cert-issuer"
            value={values.issuer}
            onChange={(event) => setValues((prev) => ({ ...prev, issuer: event.target.value }))}
            placeholder="Coursera / Meta"
            disabled={saving}
            aria-invalid={Boolean(errors.issuer)}
          />
        </Field>
        <Field label="Issue date" htmlFor="cert-issue" required error={errors.issueDate}>
          <Input
            id="cert-issue"
            value={values.issueDate}
            onChange={(event) => setValues((prev) => ({ ...prev, issueDate: event.target.value }))}
            placeholder="2025-06"
            disabled={saving}
            aria-invalid={Boolean(errors.issueDate)}
          />
        </Field>
        <Field label="Expiry date" htmlFor="cert-expiry" hint="Leave empty if it does not expire.">
          <Input
            id="cert-expiry"
            value={values.expiryDate}
            onChange={(event) => setValues((prev) => ({ ...prev, expiryDate: event.target.value }))}
            disabled={saving}
          />
        </Field>
        <Field label="Credential ID" htmlFor="cert-credential-id">
          <Input
            id="cert-credential-id"
            value={values.credentialId}
            onChange={(event) => setValues((prev) => ({ ...prev, credentialId: event.target.value }))}
            disabled={saving}
          />
        </Field>
        <Field label="Credential URL" htmlFor="cert-credential-url">
          <Input
            id="cert-credential-url"
            type="url"
            value={values.credentialUrl}
            onChange={(event) => setValues((prev) => ({ ...prev, credentialUrl: event.target.value }))}
            placeholder="https://"
            disabled={saving}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Description" htmlFor="cert-summary">
            <Textarea
              id="cert-summary"
              rows={3}
              value={values.summary}
              onChange={(event) => setValues((prev) => ({ ...prev, summary: event.target.value }))}
              disabled={saving}
            />
          </Field>
        </div>
        <Field label="Display order" htmlFor="cert-order">
          <Input
            id="cert-order"
            type="number"
            min={0}
            value={values.order}
            onChange={(event) =>
              setValues((prev) => ({ ...prev, order: Math.max(0, Number(event.target.value) || 0) }))
            }
            disabled={saving}
          />
        </Field>
      </div>
      <CheckboxField
        id="cert-published"
        label="Published"
        hint="Show this certification publicly."
        checked={values.published}
        onChange={(checked) => setValues((prev) => ({ ...prev, published: checked }))}
        disabled={saving}
      />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <GlossySliderButton
          type="submit"
          variant="accent"
          disabled={saving}
          icon={saving ? <Spinner size="sm" label="Saving certification" className="text-accent-foreground" /> : undefined}
        >
          {initial ? "Save changes" : "Add certification"}
        </GlossySliderButton>
      </DialogFooter>
    </form>
  );
}

export function CertificationManager() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [published, setPublished] = useState("");
  const [sortState, setSortState] = useState<SortState>({ field: "order", order: "asc" });
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CertificationRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CertificationRow | null>(null);

  const url = buildListUrl("/admin/certification", {
    page,
    limit: 10,
    search,
    published,
    sort: sortState.field,
    order: sortState.order,
  });
  const { items, meta, loading, error, reload } = useAdminList<CertificationRow>(url);

  async function togglePublished(row: CertificationRow) {
    try {
      await adminApi(`/admin/certification/${row._id}`, {
        method: "PATCH",
        body: { published: !row.published },
      });
      toast.success(row.published ? "Certification unpublished." : "Certification published.");
      reload();
    } catch (toggleError) {
      toast.error(adminErrorMessage(toggleError, "The certification could not be updated."));
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await adminApi(`/admin/certification/${deleteTarget._id}`, { method: "DELETE" });
      toast.success("Certification deleted.");
      setDeleteTarget(null);
      reload();
    } catch (deleteError) {
      toast.error(adminErrorMessage(deleteError, "The certification could not be deleted."));
    }
  }

  const columns: DataTableColumn<CertificationRow>[] = [
    {
      key: "title",
      header: "Certification",
      render: (row) => (
        <div className="min-w-0">
          <p className="font-medium text-foreground">{row.title}</p>
          <p className="type-small text-muted-foreground">{row.issuer}</p>
        </div>
      ),
    },
    {
      key: "period",
      header: "Date",
      sortKey: "issueDate",
      render: (row) => (
        <span className="type-small whitespace-nowrap text-muted-foreground">
          {row.issueDate}
          {row.expiryDate ? ` – ${row.expiryDate}` : ""}
        </span>
      ),
    },
    {
      key: "published",
      header: "Status",
      render: (row) => (
        <Badge variant={row.published ? "success" : "outline"}>
          {row.published ? "Published" : "Draft"}
        </Badge>
      ),
    },
    {
      key: "order",
      header: "Order",
      sortKey: "order",
      render: (row) => <span>{row.order}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setEditing(row);
              setDialogOpen(true);
            }}
          >
            <Pencil aria-hidden="true" />
            Edit
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => void togglePublished(row)}>
            {row.published ? "Unpublish" : "Publish"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Delete ${row.title}`}
            onClick={() => setDeleteTarget(row)}
            className="size-8 text-destructive hover:bg-destructive/10"
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <AdminPageHeader
        title="Certification"
        description="Manage certifications, issuers, dates, and credential links."
        actions={
          <GlossySliderButton
            type="button"
            variant="accent"
            icon={<Plus aria-hidden="true" />}
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            Add certification
          </GlossySliderButton>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(searchInput.trim());
            setPage(1);
          }}
          className="flex min-w-0 flex-1 items-center gap-2"
        >
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search certification or issuer"
            aria-label="Search certification"
            className="max-w-sm"
          />
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
        <select
          value={published}
          onChange={(event) => {
            setPublished(event.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
          className={`${selectClassName} sm:w-44`}
        >
          <option value="">All statuses</option>
          <option value="true">Published</option>
          <option value="false">Draft</option>
        </select>
      </div>

      <AdminDataTable
        columns={columns}
        rows={items}
        rowKey={(row) => row._id}
        loading={loading}
        error={error}
        onRetry={reload}
        emptyTitle="No certifications found"
        emptyDescription="Add a certification or change the filters."
        emptyIcon={Award}
        meta={meta}
        onPageChange={setPage}
        sort={sortState}
        onSortChange={(next) => {
          setSortState(next);
          setPage(1);
        }}
        caption="Certification"
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit certification" : "Add certification"}</DialogTitle>
            <DialogDescription>
              {editing ? "Update this certification entry." : "Add a certification and its details."}
            </DialogDescription>
          </DialogHeader>
          <CertificationForm
            key={editing?._id ?? "new"}
            initial={editing}
            onCancel={() => setDialogOpen(false)}
            onSaved={() => {
              setDialogOpen(false);
              reload();
            }}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this certification?"
        description="This permanently removes the certification from the database."
        confirmLabel="Delete certification"
        onConfirm={handleDelete}
      />
    </>
  );
}
