"use client";

import { Check, Pencil, Plus, Quote, Trash2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminDataTable, type DataTableColumn, type SortState } from "@/components/admin/admin-data-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { CheckboxField, Field } from "@/components/admin/form-field";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Avatar } from "@/components/ui/avatar";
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

type TestimonialStatus = "pending" | "approved" | "rejected";

type TestimonialRow = {
  _id: string;
  authorName: string;
  authorRole?: string;
  authorCompany?: string;
  avatarUrl?: string;
  quote: string;
  status: TestimonialStatus;
  published: boolean;
  featured: boolean;
  order: number;
};

const selectClassName =
  "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50";

function statusVariant(status: TestimonialStatus) {
  if (status === "approved") return "success" as const;
  if (status === "rejected") return "destructive" as const;
  return "warning" as const;
}

function TestimonialForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial: TestimonialRow | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [values, setValues] = useState({
    authorName: initial?.authorName ?? "",
    authorRole: initial?.authorRole ?? "",
    authorCompany: initial?.authorCompany ?? "",
    avatarUrl: initial?.avatarUrl ?? "",
    quote: initial?.quote ?? "",
    status: initial?.status ?? ("pending" as TestimonialStatus),
    published: initial?.published ?? false,
    featured: initial?.featured ?? false,
    order: initial?.order ?? 0,
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ authorName?: string; quote?: string }>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: { authorName?: string; quote?: string } = {};
    if (!values.authorName.trim()) next.authorName = "Author name is required.";
    if (!values.quote.trim()) next.quote = "Testimonial text is required.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    if (values.published && values.status !== "approved") {
      toast.error("Approve the testimonial before publishing it.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        authorName: values.authorName.trim(),
        authorRole: values.authorRole.trim(),
        authorCompany: values.authorCompany.trim(),
        avatarUrl: values.avatarUrl,
        quote: values.quote.trim(),
        status: values.status,
        published: values.published,
        featured: values.featured,
        order: values.order,
      };
      if (initial) {
        await adminApi(`/admin/testimonials/${initial._id}`, { method: "PATCH", body: payload });
        toast.success("Testimonial updated.");
      } else {
        await adminApi("/admin/testimonials", { method: "POST", body: payload });
        toast.success("Testimonial added.");
      }
      onSaved();
    } catch (saveError) {
      toast.error(adminErrorMessage(saveError, "The testimonial could not be saved."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Author name" htmlFor="testimonial-name" required error={errors.authorName}>
          <Input
            id="testimonial-name"
            value={values.authorName}
            onChange={(event) => setValues((prev) => ({ ...prev, authorName: event.target.value }))}
            disabled={saving}
            aria-invalid={Boolean(errors.authorName)}
          />
        </Field>
        <Field label="Author role" htmlFor="testimonial-role">
          <Input
            id="testimonial-role"
            value={values.authorRole}
            onChange={(event) => setValues((prev) => ({ ...prev, authorRole: event.target.value }))}
            disabled={saving}
          />
        </Field>
        <Field label="Company" htmlFor="testimonial-company">
          <Input
            id="testimonial-company"
            value={values.authorCompany}
            onChange={(event) => setValues((prev) => ({ ...prev, authorCompany: event.target.value }))}
            disabled={saving}
          />
        </Field>
        <Field label="Approval status" htmlFor="testimonial-status">
          <select
            id="testimonial-status"
            className={selectClassName}
            value={values.status}
            onChange={(event) =>
              setValues((prev) => ({
                ...prev,
                status: event.target.value as TestimonialStatus,
                published: event.target.value === "approved" ? prev.published : false,
              }))
            }
            disabled={saving}
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Testimonial" htmlFor="testimonial-quote" required error={errors.quote}>
            <Textarea
              id="testimonial-quote"
              rows={4}
              value={values.quote}
              onChange={(event) => setValues((prev) => ({ ...prev, quote: event.target.value }))}
              disabled={saving}
              aria-invalid={Boolean(errors.quote)}
            />
          </Field>
        </div>
        <Field label="Display order" htmlFor="testimonial-order">
          <Input
            id="testimonial-order"
            type="number"
            min={0}
            value={values.order}
            onChange={(event) =>
              setValues((prev) => ({ ...prev, order: Math.max(0, Number(event.target.value) || 0) }))
            }
            disabled={saving}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Avatar image">
            <ImageUploader
              value={values.avatarUrl}
              onChange={(url) => setValues((prev) => ({ ...prev, avatarUrl: url }))}
            />
          </Field>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <CheckboxField
          id="testimonial-published"
          label="Published"
          hint={
            values.status === "approved"
              ? "Show this testimonial on the public website."
              : "Approve the testimonial first."
          }
          checked={values.published}
          onChange={(checked) => setValues((prev) => ({ ...prev, published: checked }))}
          disabled={saving || values.status !== "approved"}
        />
        <CheckboxField
          id="testimonial-featured"
          label="Featured"
          hint="Highlight this testimonial."
          checked={values.featured}
          onChange={(checked) => setValues((prev) => ({ ...prev, featured: checked }))}
          disabled={saving}
        />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <GlossySliderButton
          type="submit"
          variant="accent"
          disabled={saving}
          icon={saving ? <Spinner size="sm" label="Saving testimonial" className="text-accent-foreground" /> : undefined}
        >
          {initial ? "Save changes" : "Add testimonial"}
        </GlossySliderButton>
      </DialogFooter>
    </form>
  );
}

export function TestimonialsManager() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [published, setPublished] = useState("");
  const [sortState, setSortState] = useState<SortState>({ field: "order", order: "asc" });
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<TestimonialRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TestimonialRow | null>(null);

  const url = buildListUrl("/admin/testimonials", {
    page,
    limit: 10,
    search,
    status,
    published,
    sort: sortState.field,
    order: sortState.order,
  });
  const { items, meta, loading, error, reload } = useAdminList<TestimonialRow>(url);

  async function patchTestimonial(row: TestimonialRow, body: Record<string, unknown>, message: string) {
    try {
      await adminApi(`/admin/testimonials/${row._id}`, { method: "PATCH", body });
      toast.success(message);
      reload();
    } catch (patchError) {
      toast.error(adminErrorMessage(patchError, "The testimonial could not be updated."));
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await adminApi(`/admin/testimonials/${deleteTarget._id}`, { method: "DELETE" });
      toast.success("Testimonial deleted.");
      setDeleteTarget(null);
      reload();
    } catch (deleteError) {
      toast.error(adminErrorMessage(deleteError, "The testimonial could not be deleted."));
    }
  }

  const columns: DataTableColumn<TestimonialRow>[] = [
    {
      key: "author",
      header: "Author",
      sortKey: "authorName",
      render: (row) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar name={row.authorName} src={row.avatarUrl || undefined} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{row.authorName}</p>
            <p className="type-small truncate text-muted-foreground">
              {[row.authorRole, row.authorCompany].filter(Boolean).join(" · ") || "—"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "quote",
      header: "Testimonial",
      render: (row) => (
        <p className="type-small line-clamp-2 max-w-xs text-muted-foreground">{row.quote}</p>
      ),
    },
    {
      key: "status",
      header: "Approval",
      sortKey: "status",
      render: (row) => (
        <Badge variant={statusVariant(row.status)}>{row.status}</Badge>
      ),
    },
    {
      key: "published",
      header: "Publish",
      render: (row) => (
        <Badge variant={row.published ? "success" : "outline"}>
          {row.published ? "Published" : "Hidden"}
        </Badge>
      ),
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
          {row.status !== "approved" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void patchTestimonial(row, { status: "approved" }, "Testimonial approved.")}
            >
              <Check aria-hidden="true" />
              Approve
            </Button>
          ) : null}
          {row.status !== "rejected" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void patchTestimonial(row, { status: "rejected" }, "Testimonial rejected.")}
            >
              <X aria-hidden="true" />
              Reject
            </Button>
          ) : null}
          {row.status === "approved" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                void patchTestimonial(
                  row,
                  { published: !row.published },
                  row.published ? "Testimonial unpublished." : "Testimonial published.",
                )
              }
            >
              {row.published ? "Unpublish" : "Publish"}
            </Button>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Delete testimonial from ${row.authorName}`}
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
        title="Testimonials"
        description="Add real testimonials only. Approve before publishing."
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
            Add testimonial
          </GlossySliderButton>
        }
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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
            placeholder="Search author, company, or text"
            aria-label="Search testimonials"
            className="max-w-sm"
          />
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by approval status"
            className={`${selectClassName} sm:w-40`}
          >
            <option value="">All approvals</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <select
            value={published}
            onChange={(event) => {
              setPublished(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by publish status"
            className={`${selectClassName} sm:w-40`}
          >
            <option value="">All visibility</option>
            <option value="true">Published</option>
            <option value="false">Hidden</option>
          </select>
        </div>
      </div>

      <AdminDataTable
        columns={columns}
        rows={items}
        rowKey={(row) => row._id}
        loading={loading}
        error={error}
        onRetry={reload}
        emptyTitle="No testimonials found"
        emptyDescription="Add a real testimonial or change the current filters."
        emptyIcon={Quote}
        meta={meta}
        onPageChange={setPage}
        sort={sortState}
        onSortChange={(next) => {
          setSortState(next);
          setPage(1);
        }}
        caption="Testimonials"
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit testimonial" : "Add testimonial"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Update this testimonial and its approval state."
                : "Only add testimonials you actually received."}
            </DialogDescription>
          </DialogHeader>
          <TestimonialForm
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
        title="Delete this testimonial?"
        description="This permanently removes the testimonial from the database."
        confirmLabel="Delete testimonial"
        onConfirm={handleDelete}
      />
    </>
  );
}
