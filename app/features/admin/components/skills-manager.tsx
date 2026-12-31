"use client";

import { Pencil, Plus, Trash2, Wrench } from "lucide-react";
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
import { TechIcon } from "@/components/ui/tech-icon";
import { Textarea } from "@/components/ui/textarea";
import { SkillTechSelect } from "@/features/admin/components/skill-tech-select";
import { adminErrorMessage, buildListUrl } from "@/features/admin/lib/list-query";
import { useAdminList } from "@/features/admin/hooks/use-admin-list";
import { adminApi } from "@/lib/admin-api-client";
import {
  SKILL_CATEGORY_LABELS,
  findTechByName,
  type SkillCategoryValue,
  type TechCatalogItem,
} from "@/lib/tech-catalog";

type SkillCategory = SkillCategoryValue;

type SkillRow = {
  _id: string;
  name: string;
  logo?: string;
  category: SkillCategory;
  description?: string;
  featured: boolean;
  published: boolean;
  order: number;
};

const CATEGORY_LABELS = SKILL_CATEGORY_LABELS;

const selectClassName =
  "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50";

type SkillFormValues = {
  name: string;
  logo: string;
  category: SkillCategory;
  description: string;
  featured: boolean;
  published: boolean;
  order: number;
};

function SkillForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial: SkillRow | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [values, setValues] = useState<SkillFormValues>({
    name: initial?.name ?? "",
    logo: initial?.logo || findTechByName(initial?.name)?.key || "",
    category: initial?.category ?? "frontend",
    description: initial?.description ?? "",
    featured: initial?.featured ?? false,
    published: initial?.published ?? true,
    order: initial?.order ?? 0,
  });
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values.name.trim()) {
      setNameError("Skill name is required.");
      return;
    }
    setNameError("");
    setSaving(true);
    try {
      const payload = {
        ...values,
        name: values.name.trim(),
        logo: values.logo || findTechByName(values.name)?.key || "",
        description: values.description.trim(),
      };
      if (initial) {
        await adminApi(`/admin/skills/${initial._id}`, {
          method: "PATCH",
          body: payload,
        });
        toast.success("Skill updated.");
      } else {
        await adminApi("/admin/skills", {
          method: "POST",
          body: payload,
        });
        toast.success("Skill added.");
      }
      onSaved();
    } catch (saveError) {
      toast.error(adminErrorMessage(saveError, "The skill could not be saved."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="Skill name"
          htmlFor="skill-name"
          required
          error={nameError}
          hint="Search a tech to select its logo and category."
        >
          <SkillTechSelect
            id="skill-name"
            value={values.name}
            logo={values.logo}
            disabled={saving}
            invalid={Boolean(nameError)}
            onTextChange={(name) => {
              const match = findTechByName(name);
              setValues((prev) => ({
                ...prev,
                name,
                logo: match?.key ?? "",
                category: match?.category ?? prev.category,
              }));
            }}
            onSelect={(tech: TechCatalogItem) => {
              setValues((prev) => ({
                ...prev,
                name: tech.name,
                logo: tech.key,
                category: tech.category,
                description: prev.description.trim() ? prev.description : tech.description,
              }));
            }}
          />
        </Field>
        <Field label="Category" htmlFor="skill-category" required>
          <select
            id="skill-category"
            className={selectClassName}
            value={values.category}
            onChange={(event) =>
              setValues((prev) => ({ ...prev, category: event.target.value as SkillCategory }))
            }
            disabled={saving}
          >
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Description" htmlFor="skill-description" hint="Optional short note about this skill.">
            <Textarea
              id="skill-description"
              rows={2}
              value={values.description}
              onChange={(event) => setValues((prev) => ({ ...prev, description: event.target.value }))}
              disabled={saving}
            />
          </Field>
        </div>
        <Field label="Display order" htmlFor="skill-order" hint="Lower numbers appear first.">
          <Input
            id="skill-order"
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
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <CheckboxField
          id="skill-featured"
          label="Featured skill"
          hint="Highlight this skill on the portfolio."
          checked={values.featured}
          onChange={(checked) => setValues((prev) => ({ ...prev, featured: checked }))}
          disabled={saving}
        />
        <CheckboxField
          id="skill-published"
          label="Published"
          hint="Show this skill publicly."
          checked={values.published}
          onChange={(checked) => setValues((prev) => ({ ...prev, published: checked }))}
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
          icon={saving ? <Spinner size="sm" label="Saving skill" className="text-accent-foreground" /> : undefined}
        >
          {initial ? "Save changes" : "Add skill"}
        </GlossySliderButton>
      </DialogFooter>
    </form>
  );
}

export function SkillsManager() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [published, setPublished] = useState("");
  const [sortState, setSortState] = useState<SortState>({ field: "order", order: "asc" });
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<SkillRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SkillRow | null>(null);

  const url = buildListUrl("/admin/skills", {
    page,
    limit: 10,
    search,
    category,
    published,
    sort: sortState.field,
    order: sortState.order,
  });
  const { items, meta, loading, error, reload } = useAdminList<SkillRow>(url);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(row: SkillRow) {
    setEditing(row);
    setDialogOpen(true);
  }

  async function togglePublished(row: SkillRow) {
    try {
      await adminApi(`/admin/skills/${row._id}`, {
        method: "PATCH",
        body: { published: !row.published },
      });
      toast.success(row.published ? "Skill unpublished." : "Skill published.");
      reload();
    } catch (toggleError) {
      toast.error(adminErrorMessage(toggleError, "The skill could not be updated."));
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await adminApi(`/admin/skills/${deleteTarget._id}`, { method: "DELETE" });
      toast.success("Skill deleted.");
      setDeleteTarget(null);
      reload();
    } catch (deleteError) {
      toast.error(adminErrorMessage(deleteError, "The skill could not be deleted."));
    }
  }

  const columns: DataTableColumn<SkillRow>[] = [
    {
      key: "name",
      header: "Skill",
      sortKey: "name",
      render: (row) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <TechIcon logo={row.logo} name={row.name} className="size-6 shrink-0" />
          <div className="min-w-0">
            <p className="font-medium text-foreground">{row.name}</p>
            {row.description ? (
              <p className="type-small line-clamp-1 text-muted-foreground">{row.description}</p>
            ) : null}
          </div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      sortKey: "category",
      render: (row) => <Badge variant="secondary">{CATEGORY_LABELS[row.category]}</Badge>,
    },
    {
      key: "featured",
      header: "Featured",
      render: (row) =>
        row.featured ? <Badge variant="accent">Featured</Badge> : <span className="type-small text-muted-foreground">—</span>,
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
      render: (row) => <span className="text-foreground">{row.order}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Button type="button" variant="outline" size="sm" onClick={() => openEdit(row)}>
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
            aria-label={`Delete ${row.name}`}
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
        title="Skills"
        description="Manage skill categories, order, featured flags, and publication state."
        actions={
          <GlossySliderButton
            type="button"
            variant="accent"
            icon={<Plus aria-hidden="true" />}
            onClick={openCreate}
          >
            Add skill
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
            placeholder="Search skills"
            aria-label="Search skills"
            className="max-w-sm"
          />
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className={`${selectClassName} sm:w-40`}
          >
            <option value="">All categories</option>
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={published}
            onChange={(event) => {
              setPublished(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className={`${selectClassName} sm:w-40`}
          >
            <option value="">All statuses</option>
            <option value="true">Published</option>
            <option value="false">Draft</option>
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
        emptyTitle="No skills found"
        emptyDescription="Add your first skill or change the current filters."
        emptyIcon={Wrench}
        meta={meta}
        onPageChange={setPage}
        sort={sortState}
        onSortChange={(next) => {
          setSortState(next);
          setPage(1);
        }}
        caption="Skills"
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit skill" : "Add skill"}</DialogTitle>
            <DialogDescription>
              {editing ? "Update the skill details." : "Create a new skill entry."}
            </DialogDescription>
          </DialogHeader>
          <SkillForm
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
        title={`Delete ${deleteTarget?.name ?? "skill"}?`}
        description="This permanently removes the skill from the database."
        confirmLabel="Delete skill"
        onConfirm={handleDelete}
      />
    </>
  );
}
