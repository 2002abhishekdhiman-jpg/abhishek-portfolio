"use client";

import { Briefcase, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminDataTable, type DataTableColumn, type SortState } from "@/components/admin/admin-data-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { CheckboxField, Field } from "@/components/admin/form-field";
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

type ExperienceRow = {
  _id: string;
  role: string;
  organization: string;
  employmentType?: string;
  startDate: string;
  endDate?: string;
  current?: boolean;
  location?: string;
  summary?: string;
  highlights?: string[];
  published: boolean;
  order: number;
};

const EMPLOYMENT_TYPES = [
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
  { value: "freelance", label: "Freelance" },
  { value: "volunteer", label: "Volunteer" },
];

const selectClassName =
  "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50";

function ExperienceForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial: ExperienceRow | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [values, setValues] = useState({
    role: initial?.role ?? "",
    organization: initial?.organization ?? "",
    employmentType: initial?.employmentType ?? "",
    startDate: initial?.startDate ?? "",
    endDate: initial?.endDate ?? "",
    current: initial?.current ?? false,
    location: initial?.location ?? "",
    summary: initial?.summary ?? "",
    highlights: initial?.highlights ?? [],
    published: initial?.published ?? true,
    order: initial?.order ?? 0,
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ role?: string; organization?: string; startDate?: string }>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: { role?: string; organization?: string; startDate?: string } = {};
    if (!values.role.trim()) next.role = "Position is required.";
    if (!values.organization.trim()) next.organization = "Company is required.";
    if (!values.startDate.trim()) next.startDate = "Start date is required.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const payload = {
        role: values.role.trim(),
        organization: values.organization.trim(),
        employmentType: values.employmentType,
        startDate: values.startDate.trim(),
        endDate: values.current ? "" : values.endDate.trim(),
        current: values.current,
        location: values.location.trim(),
        summary: values.summary.trim(),
        highlights: values.highlights,
        published: values.published,
        order: values.order,
      };
      if (initial) {
        await adminApi(`/admin/experience/${initial._id}`, { method: "PATCH", body: payload });
        toast.success("Experience updated.");
      } else {
        await adminApi("/admin/experience", { method: "POST", body: payload });
        toast.success("Experience added.");
      }
      onSaved();
    } catch (saveError) {
      toast.error(adminErrorMessage(saveError, "The experience entry could not be saved."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Position" htmlFor="exp-role" required error={errors.role}>
          <Input
            id="exp-role"
            value={values.role}
            onChange={(event) => setValues((prev) => ({ ...prev, role: event.target.value }))}
            disabled={saving}
            aria-invalid={Boolean(errors.role)}
          />
        </Field>
        <Field label="Company" htmlFor="exp-org" required error={errors.organization}>
          <Input
            id="exp-org"
            value={values.organization}
            onChange={(event) => setValues((prev) => ({ ...prev, organization: event.target.value }))}
            disabled={saving}
            aria-invalid={Boolean(errors.organization)}
          />
        </Field>
        <Field label="Employment type" htmlFor="exp-type">
          <select
            id="exp-type"
            className={selectClassName}
            value={values.employmentType}
            onChange={(event) => setValues((prev) => ({ ...prev, employmentType: event.target.value }))}
            disabled={saving}
          >
            <option value="">Not specified</option>
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Location" htmlFor="exp-location">
          <Input
            id="exp-location"
            value={values.location}
            onChange={(event) => setValues((prev) => ({ ...prev, location: event.target.value }))}
            placeholder="Remote / City"
            disabled={saving}
          />
        </Field>
        <Field label="Start date" htmlFor="exp-start" required error={errors.startDate} hint="For example 2024-06 or June 2024.">
          <Input
            id="exp-start"
            value={values.startDate}
            onChange={(event) => setValues((prev) => ({ ...prev, startDate: event.target.value }))}
            disabled={saving}
            aria-invalid={Boolean(errors.startDate)}
          />
        </Field>
        <Field label="End date" htmlFor="exp-end" hint={values.current ? "Not used for current positions." : "Leave empty if not known."}>
          <Input
            id="exp-end"
            value={values.current ? "" : values.endDate}
            onChange={(event) => setValues((prev) => ({ ...prev, endDate: event.target.value }))}
            disabled={saving || values.current}
          />
        </Field>
        <div className="sm:col-span-2">
          <CheckboxField
            id="exp-current"
            label="Current position"
            hint="Marks the role as ongoing and clears the end date."
            checked={values.current}
            onChange={(checked) => setValues((prev) => ({ ...prev, current: checked }))}
            disabled={saving}
          />
        </div>
        <div className="sm:col-span-2">
          <Field label="Description" htmlFor="exp-summary">
            <Textarea
              id="exp-summary"
              rows={3}
              value={values.summary}
              onChange={(event) => setValues((prev) => ({ ...prev, summary: event.target.value }))}
              disabled={saving}
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Responsibilities" htmlFor="exp-highlights" hint="Press Enter or comma to add each responsibility.">
            <TagInput
              id="exp-highlights"
              value={values.highlights}
              onChange={(next) => setValues((prev) => ({ ...prev, highlights: next }))}
              placeholder="Built REST APIs"
              disabled={saving}
            />
          </Field>
        </div>
        <Field label="Display order" htmlFor="exp-order">
          <Input
            id="exp-order"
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
        id="exp-published"
        label="Published"
        hint="Show this role publicly."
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
          icon={saving ? <Spinner size="sm" label="Saving experience" className="text-accent-foreground" /> : undefined}
        >
          {initial ? "Save changes" : "Add experience"}
        </GlossySliderButton>
      </DialogFooter>
    </form>
  );
}

export function ExperienceManager() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [published, setPublished] = useState("");
  const [sortState, setSortState] = useState<SortState>({ field: "order", order: "asc" });
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ExperienceRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceRow | null>(null);

  const url = buildListUrl("/admin/experience", {
    page,
    limit: 10,
    search,
    published,
    sort: sortState.field,
    order: sortState.order,
  });
  const { items, meta, loading, error, reload } = useAdminList<ExperienceRow>(url);

  async function togglePublished(row: ExperienceRow) {
    try {
      await adminApi(`/admin/experience/${row._id}`, {
        method: "PATCH",
        body: { published: !row.published },
      });
      toast.success(row.published ? "Experience unpublished." : "Experience published.");
      reload();
    } catch (toggleError) {
      toast.error(adminErrorMessage(toggleError, "The experience entry could not be updated."));
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await adminApi(`/admin/experience/${deleteTarget._id}`, { method: "DELETE" });
      toast.success("Experience entry deleted.");
      setDeleteTarget(null);
      reload();
    } catch (deleteError) {
      toast.error(adminErrorMessage(deleteError, "The experience entry could not be deleted."));
    }
  }

  const columns: DataTableColumn<ExperienceRow>[] = [
    {
      key: "role",
      header: "Position",
      sortKey: "organization",
      render: (row) => (
        <div className="min-w-0">
          <p className="font-medium text-foreground">{row.role}</p>
          <p className="type-small text-muted-foreground">{row.organization}</p>
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (row) => (
        <span className="type-small capitalize text-muted-foreground">
          {row.employmentType ? row.employmentType.replace("-", " ") : "—"}
        </span>
      ),
    },
    {
      key: "period",
      header: "Period",
      sortKey: "startDate",
      render: (row) => (
        <span className="type-small whitespace-nowrap text-muted-foreground">
          {row.startDate} – {row.current ? "Present" : row.endDate || "—"}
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
            aria-label={`Delete ${row.role} at ${row.organization}`}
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
        title="Experience"
        description="Manage work history. Only add real positions and details."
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
            Add experience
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
            placeholder="Search position, company, or summary"
            aria-label="Search experience"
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
        emptyTitle="No experience entries found"
        emptyDescription="Add a real work experience entry or change the filters."
        emptyIcon={Briefcase}
        meta={meta}
        onPageChange={setPage}
        sort={sortState}
        onSortChange={(next) => {
          setSortState(next);
          setPage(1);
        }}
        caption="Work experience"
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit experience" : "Add experience"}</DialogTitle>
            <DialogDescription>
              {editing ? "Update this work history entry." : "Add a real position with accurate details."}
            </DialogDescription>
          </DialogHeader>
          <ExperienceForm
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
        title="Delete this experience entry?"
        description="This permanently removes the work history entry from the database."
        confirmLabel="Delete entry"
        onConfirm={handleDelete}
      />
    </>
  );
}
