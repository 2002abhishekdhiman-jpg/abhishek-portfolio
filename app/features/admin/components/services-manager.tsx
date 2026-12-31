"use client";

import { Layers, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminDataTable, type DataTableColumn, type SortState } from "@/components/admin/admin-data-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { CheckboxField, Field } from "@/components/admin/form-field";
import { ImageUploader } from "@/components/admin/image-uploader";
import { TagInput } from "@/components/admin/tag-input";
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

type ServiceRow = {
  _id: string;
  slug: string;
  title: string;
  description: string;
  features: string[];
  icon: string;
  imageUrl?: string;
  published: boolean;
  order: number;
};

const ICONS = [
  { value: "fullstack", label: "Full Stack" },
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
  { value: "api", label: "API" },
  { value: "performance", label: "Performance" },
  { value: "maintenance", label: "Maintenance" },
];

const selectClassName =
  "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50";

function ServiceForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial: ServiceRow | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [values, setValues] = useState({
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    description: initial?.description ?? "",
    features: initial?.features ?? [],
    icon: initial?.icon ?? "fullstack",
    imageUrl: initial?.imageUrl ?? "",
    published: initial?.published ?? true,
    order: initial?.order ?? 0,
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; description?: string; slug?: string }>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: { title?: string; description?: string; slug?: string } = {};
    if (!values.title.trim()) next.title = "Title is required.";
    if (!values.description.trim()) next.description = "Description is required.";
    if (values.slug.trim() && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug.trim())) {
      next.slug = "Use lowercase letters, numbers, and hyphens.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        title: values.title.trim(),
        description: values.description.trim(),
        features: values.features,
        icon: values.icon,
        imageUrl: values.imageUrl,
        published: values.published,
        order: values.order,
      };
      if (values.slug.trim()) payload.slug = values.slug.trim();
      if (initial) {
        await adminApi(`/admin/services/${initial._id}`, { method: "PATCH", body: payload });
        toast.success("Service updated.");
      } else {
        await adminApi("/admin/services", { method: "POST", body: payload });
        toast.success("Service created.");
      }
      onSaved();
    } catch (saveError) {
      toast.error(adminErrorMessage(saveError, "The service could not be saved."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Title" htmlFor="service-title" required error={errors.title}>
          <Input
            id="service-title"
            value={values.title}
            onChange={(event) => setValues((prev) => ({ ...prev, title: event.target.value }))}
            disabled={saving}
            aria-invalid={Boolean(errors.title)}
          />
        </Field>
        <Field label="Slug" htmlFor="service-slug" error={errors.slug} hint="Leave empty to generate from the title.">
          <Input
            id="service-slug"
            value={values.slug}
            onChange={(event) => setValues((prev) => ({ ...prev, slug: event.target.value }))}
            placeholder="api-development"
            disabled={saving}
            aria-invalid={Boolean(errors.slug)}
          />
        </Field>
        <Field label="Icon" htmlFor="service-icon">
          <select
            id="service-icon"
            className={selectClassName}
            value={values.icon}
            onChange={(event) => setValues((prev) => ({ ...prev, icon: event.target.value }))}
            disabled={saving}
          >
            {ICONS.map((icon) => (
              <option key={icon.value} value={icon.value}>
                {icon.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Display order" htmlFor="service-order">
          <Input
            id="service-order"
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
          <Field label="Description" htmlFor="service-description" required error={errors.description}>
            <Textarea
              id="service-description"
              rows={3}
              value={values.description}
              onChange={(event) => setValues((prev) => ({ ...prev, description: event.target.value }))}
              disabled={saving}
              aria-invalid={Boolean(errors.description)}
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Features" htmlFor="service-features" hint="Press Enter or comma to add each feature.">
            <TagInput
              id="service-features"
              value={values.features}
              onChange={(next) => setValues((prev) => ({ ...prev, features: next }))}
              placeholder="Secure authentication"
              disabled={saving}
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Service image">
            <ImageUploader
              value={values.imageUrl}
              onChange={(url) => setValues((prev) => ({ ...prev, imageUrl: url }))}
            />
          </Field>
        </div>
      </div>
      <CheckboxField
        id="service-published"
        label="Published"
        hint="Show this service publicly."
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
          icon={saving ? <Spinner size="sm" label="Saving service" className="text-accent-foreground" /> : undefined}
        >
          {initial ? "Save changes" : "Create service"}
        </GlossySliderButton>
      </DialogFooter>
    </form>
  );
}

export function ServicesManager() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [published, setPublished] = useState("");
  const [sortState, setSortState] = useState<SortState>({ field: "order", order: "asc" });
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceRow | null>(null);

  const url = buildListUrl("/admin/services", {
    page,
    limit: 10,
    search,
    published,
    sort: sortState.field,
    order: sortState.order,
  });
  const { items, meta, loading, error, reload } = useAdminList<ServiceRow>(url);

  async function togglePublished(row: ServiceRow) {
    try {
      await adminApi(`/admin/services/${row._id}`, {
        method: "PATCH",
        body: { published: !row.published },
      });
      toast.success(row.published ? "Service unpublished." : "Service published.");
      reload();
    } catch (toggleError) {
      toast.error(adminErrorMessage(toggleError, "The service could not be updated."));
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await adminApi(`/admin/services/${deleteTarget._id}`, { method: "DELETE" });
      toast.success("Service deleted.");
      setDeleteTarget(null);
      reload();
    } catch (deleteError) {
      toast.error(adminErrorMessage(deleteError, "The service could not be deleted."));
    }
  }

  const columns: DataTableColumn<ServiceRow>[] = [
    {
      key: "title",
      header: "Service",
      sortKey: "title",
      render: (row) => (
        <div className="min-w-0">
          <p className="font-medium text-foreground">{row.title}</p>
          <p className="type-small line-clamp-1 text-muted-foreground">{row.description}</p>
        </div>
      ),
    },
    {
      key: "icon",
      header: "Icon",
      render: (row) => (
        <span className="type-small capitalize text-muted-foreground">{row.icon}</span>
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
        title="Services"
        description="Manage service offerings, features, images, order, and publication state."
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
            Add service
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
            placeholder="Search services"
            aria-label="Search services"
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
        emptyTitle="No services found"
        emptyDescription="Create a service offering or change the filters."
        emptyIcon={Layers}
        meta={meta}
        onPageChange={setPage}
        sort={sortState}
        onSortChange={(next) => {
          setSortState(next);
          setPage(1);
        }}
        caption="Services"
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit service" : "Add service"}</DialogTitle>
            <DialogDescription>
              {editing ? "Update this service offering." : "Create a new service offering."}
            </DialogDescription>
          </DialogHeader>
          <ServiceForm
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
        title={`Delete ${deleteTarget?.title ?? "service"}?`}
        description="This permanently removes the service from the database."
        confirmLabel="Delete service"
        onConfirm={handleDelete}
      />
    </>
  );
}
