"use client";

import { GraduationCap, Pencil, Plus, Trash2 } from "lucide-react";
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

type EducationRow = {
  _id: string;
  qualification: string;
  institution: string;
  startDate: string;
  endDate?: string;
  location?: string;
  summary?: string;
  highlights?: string[];
  published: boolean;
  order: number;
};

const selectClassName =
  "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50";

function EducationForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial: EducationRow | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [values, setValues] = useState({
    qualification: initial?.qualification ?? "",
    institution: initial?.institution ?? "",
    startDate: initial?.startDate ?? "",
    endDate: initial?.endDate ?? "",
    location: initial?.location ?? "",
    summary: initial?.summary ?? "",
    highlights: initial?.highlights ?? [],
    published: initial?.published ?? true,
    order: initial?.order ?? 0,
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ qualification?: string; institution?: string; startDate?: string }>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: { qualification?: string; institution?: string; startDate?: string } = {};
    if (!values.qualification.trim()) next.qualification = "Qualification is required.";
    if (!values.institution.trim()) next.institution = "Institution is required.";
    if (!values.startDate.trim()) next.startDate = "Start date is required.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const payload = {
        qualification: values.qualification.trim(),
        institution: values.institution.trim(),
        startDate: values.startDate.trim(),
        endDate: values.endDate.trim(),
        location: values.location.trim(),
        summary: values.summary.trim(),
        highlights: values.highlights,
        published: values.published,
        order: values.order,
      };
      if (initial) {
        await adminApi(`/admin/education/${initial._id}`, { method: "PATCH", body: payload });
        toast.success("Education entry updated.");
      } else {
        await adminApi("/admin/education", { method: "POST", body: payload });
        toast.success("Education entry added.");
      }
      onSaved();
    } catch (saveError) {
      toast.error(adminErrorMessage(saveError, "The education entry could not be saved."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Qualification" htmlFor="edu-qualification" required error={errors.qualification}>
          <Input
            id="edu-qualification"
            value={values.qualification}
            onChange={(event) => setValues((prev) => ({ ...prev, qualification: event.target.value }))}
            disabled={saving}
            aria-invalid={Boolean(errors.qualification)}
          />
        </Field>
        <Field label="Institution" htmlFor="edu-institution" required error={errors.institution}>
          <Input
            id="edu-institution"
            value={values.institution}
            onChange={(event) => setValues((prev) => ({ ...prev, institution: event.target.value }))}
            disabled={saving}
            aria-invalid={Boolean(errors.institution)}
          />
        </Field>
        <Field label="Start date" htmlFor="edu-start" required error={errors.startDate}>
          <Input
            id="edu-start"
            value={values.startDate}
            onChange={(event) => setValues((prev) => ({ ...prev, startDate: event.target.value }))}
            placeholder="2020"
            disabled={saving}
            aria-invalid={Boolean(errors.startDate)}
          />
        </Field>
        <Field label="End date" htmlFor="edu-end">
          <Input
            id="edu-end"
            value={values.endDate}
            onChange={(event) => setValues((prev) => ({ ...prev, endDate: event.target.value }))}
            placeholder="2024"
            disabled={saving}
          />
        </Field>
        <Field label="Location" htmlFor="edu-location">
          <Input
            id="edu-location"
            value={values.location}
            onChange={(event) => setValues((prev) => ({ ...prev, location: event.target.value }))}
            disabled={saving}
          />
        </Field>
        <Field label="Display order" htmlFor="edu-order">
          <Input
            id="edu-order"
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
          <Field label="Description" htmlFor="edu-summary">
            <Textarea
              id="edu-summary"
              rows={3}
              value={values.summary}
              onChange={(event) => setValues((prev) => ({ ...prev, summary: event.target.value }))}
              disabled={saving}
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Relevant details" htmlFor="edu-highlights" hint="Press Enter or comma after each detail.">
            <TagInput
              id="edu-highlights"
              value={values.highlights}
              onChange={(next) => setValues((prev) => ({ ...prev, highlights: next }))}
              placeholder="Relevant coursework"
              disabled={saving}
            />
          </Field>
        </div>
      </div>
      <CheckboxField
        id="edu-published"
        label="Published"
        hint="Show this education entry publicly."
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
          icon={saving ? <Spinner size="sm" label="Saving education" className="text-accent-foreground" /> : undefined}
        >
          {initial ? "Save changes" : "Add education"}
        </GlossySliderButton>
      </DialogFooter>
    </form>
  );
}

export function EducationManager() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [published, setPublished] = useState("");
  const [sortState, setSortState] = useState<SortState>({ field: "order", order: "asc" });
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<EducationRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EducationRow | null>(null);

  const url = buildListUrl("/admin/education", {
    page,
    limit: 10,
    search,
    published,
    sort: sortState.field,
    order: sortState.order,
  });
  const { items, meta, loading, error, reload } = useAdminList<EducationRow>(url);

  async function togglePublished(row: EducationRow) {
    try {
      await adminApi(`/admin/education/${row._id}`, {
        method: "PATCH",
        body: { published: !row.published },
      });
      toast.success(row.published ? "Education entry unpublished." : "Education entry published.");
      reload();
    } catch (toggleError) {
      toast.error(adminErrorMessage(toggleError, "The education entry could not be updated."));
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await adminApi(`/admin/education/${deleteTarget._id}`, { method: "DELETE" });
      toast.success("Education entry deleted.");
      setDeleteTarget(null);
      reload();
    } catch (deleteError) {
      toast.error(adminErrorMessage(deleteError, "The education entry could not be deleted."));
    }
  }

  const columns: DataTableColumn<EducationRow>[] = [
    {
      key: "qualification",
      header: "Qualification",
      render: (row) => (
        <div className="min-w-0">
          <p className="font-medium text-foreground">{row.qualification}</p>
          <p className="type-small text-muted-foreground">{row.institution}</p>
        </div>
      ),
    },
    {
      key: "period",
      header: "Period",
      sortKey: "startDate",
      render: (row) => (
        <span className="type-small whitespace-nowrap text-muted-foreground">
          {row.startDate} – {row.endDate || "—"}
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
            aria-label={`Delete ${row.qualification}`}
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
        title="Education"
        description="Manage qualifications, institutions, dates, and relevant details."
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
            Add education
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
            placeholder="Search qualification or institution"
            aria-label="Search education"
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
        emptyTitle="No education entries found"
        emptyDescription="Add an education entry or change the filters."
        emptyIcon={GraduationCap}
        meta={meta}
        onPageChange={setPage}
        sort={sortState}
        onSortChange={(next) => {
          setSortState(next);
          setPage(1);
        }}
        caption="Education"
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit education" : "Add education"}</DialogTitle>
            <DialogDescription>
              {editing ? "Update this education entry." : "Add a qualification and its details."}
            </DialogDescription>
          </DialogHeader>
          <EducationForm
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
        title="Delete this education entry?"
        description="This permanently removes the education entry from the database."
        confirmLabel="Delete entry"
        onConfirm={handleDelete}
      />
    </>
  );
}
