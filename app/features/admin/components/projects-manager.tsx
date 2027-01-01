"use client";

import { ExternalLink, FolderGit2, Pencil, Plus, Star, Trash2 } from "lucide-react";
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
import { adminErrorMessage, buildListUrl, formatDate } from "@/features/admin/lib/list-query";
import { useAdminList } from "@/features/admin/hooks/use-admin-list";
import { adminApi } from "@/lib/admin-api-client";

type Screenshot = { alt: string; src?: string };

type ProjectRow = {
  _id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: string;
  technologies: string[];
  features: string[];
  featured: boolean;
  published: boolean;
  order: number;
  coverImage?: string;
  screenshots?: Screenshot[];
  githubUrl?: string;
  liveUrl?: string;
  updatedAt?: string;
};

const selectClassName =
  "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50";

const URL_PATTERN = /^(https?:\/\/|\/)/i;

function ProjectForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial: ProjectRow | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [values, setValues] = useState({
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    summary: initial?.summary ?? "",
    description: initial?.description ?? "",
    category: initial?.category ?? "",
    technologies: initial?.technologies ?? [],
    features: initial?.features ?? [],
    featured: initial?.featured ?? false,
    published: initial?.published ?? true,
    order: initial?.order ?? 0,
    coverImage: initial?.coverImage ?? "",
    screenshots: (initial?.screenshots ?? []).map((shot) => ({ alt: shot.alt, src: shot.src ?? "" })),
    githubUrl: initial?.githubUrl ?? "",
    liveUrl: initial?.liveUrl ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function updateScreenshot(index: number, patch: Partial<Screenshot>) {
    setValues((prev) => ({
      ...prev,
      screenshots: prev.screenshots.map((shot, i) => (i === index ? { ...shot, ...patch } : shot)),
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!values.title.trim()) next.title = "Title is required.";
    if (!values.summary.trim()) next.summary = "Summary is required.";
    if (values.summary.trim().length > 400) next.summary = "Summary must be 400 characters or fewer.";
    if (!values.description.trim()) next.description = "Description is required.";
    if (values.description.trim().length > 400) next.description = "Description must be 400 characters or fewer.";
    if (!values.category.trim()) next.category = "Category is required.";
    if (values.slug.trim() && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug.trim())) {
      next.slug = "Use lowercase letters, numbers, and hyphens.";
    }
    if (values.githubUrl.trim() && !URL_PATTERN.test(values.githubUrl.trim())) {
      next.githubUrl = "Use a valid http(s) URL.";
    }
    if (values.liveUrl.trim() && !URL_PATTERN.test(values.liveUrl.trim())) {
      next.liveUrl = "Use a valid http(s) URL.";
    }
    for (const [index, shot] of values.screenshots.entries()) {
      if (!shot.alt.trim()) {
        next[`screenshot-${index}`] = "Alt text is required for each screenshot.";
      }
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        title: values.title.trim(),
        summary: values.summary.trim(),
        description: values.description.trim(),
        category: values.category.trim(),
        technologies: values.technologies,
        features: values.features,
        featured: values.featured,
        published: values.published,
        order: values.order,
        coverImage: values.coverImage,
        screenshots: values.screenshots
          .filter((shot) => shot.alt.trim() || shot.src)
          .map((shot) => ({ alt: shot.alt.trim() || "Project screenshot", src: shot.src || "" })),
        githubUrl: values.githubUrl.trim(),
        liveUrl: values.liveUrl.trim(),
      };
      if (values.slug.trim()) payload.slug = values.slug.trim();

      if (initial) {
        await adminApi(`/admin/projects/${initial._id}`, { method: "PATCH", body: payload });
        toast.success("Project updated.");
      } else {
        await adminApi("/admin/projects", { method: "POST", body: payload });
        toast.success("Project created.");
      }
      onSaved();
    } catch (saveError) {
      toast.error(adminErrorMessage(saveError, "The project could not be saved."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Title" htmlFor="project-title" required error={errors.title}>
          <Input
            id="project-title"
            value={values.title}
            onChange={(event) => setValues((prev) => ({ ...prev, title: event.target.value }))}
            disabled={saving}
            aria-invalid={Boolean(errors.title)}
          />
        </Field>
        <Field label="Slug" htmlFor="project-slug" error={errors.slug} hint="Optional. Leave empty to auto-generate from the title.">
          <Input
            id="project-slug"
            value={values.slug}
            onChange={(event) => setValues((prev) => ({ ...prev, slug: event.target.value }))}
            placeholder="my-project"
            disabled={saving}
            aria-invalid={Boolean(errors.slug)}
          />
        </Field>
        <Field label="Category" htmlFor="project-category" required error={errors.category}>
          <Input
            id="project-category"
            value={values.category}
            onChange={(event) => setValues((prev) => ({ ...prev, category: event.target.value }))}
            placeholder="Web App"
            disabled={saving}
            aria-invalid={Boolean(errors.category)}
          />
        </Field>
        <Field label="Display order" htmlFor="project-order" hint="Lower numbers appear first.">
          <Input
            id="project-order"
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
          <Field label="Summary" htmlFor="project-summary" required error={errors.summary} hint={`${values.summary.length}/400 characters`}>
            <Textarea
              id="project-summary"
              rows={2}
              maxLength={400}
              value={values.summary}
              onChange={(event) => setValues((prev) => ({ ...prev, summary: event.target.value }))}
              disabled={saving}
              aria-invalid={Boolean(errors.summary)}
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Description" htmlFor="project-description" required error={errors.description} hint={`${values.description.length}/400 characters`}>
            <Textarea
              id="project-description"
              rows={5}
              maxLength={400}
              value={values.description}
              onChange={(event) => setValues((prev) => ({ ...prev, description: event.target.value }))}
              disabled={saving}
              aria-invalid={Boolean(errors.description)}
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Technologies" htmlFor="project-technologies" hint="Press Enter or comma to add each technology.">
            <TagInput
              id="project-technologies"
              value={values.technologies}
              onChange={(next) => setValues((prev) => ({ ...prev, technologies: next }))}
              placeholder="Next.js"
              disabled={saving}
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Key features" htmlFor="project-features">
            <TagInput
              id="project-features"
              value={values.features}
              onChange={(next) => setValues((prev) => ({ ...prev, features: next }))}
              placeholder="Admin dashboard"
              disabled={saving}
            />
          </Field>
        </div>
        <Field label="Live demo URL" htmlFor="project-live-url" error={errors.liveUrl}>
          <Input
            id="project-live-url"
            value={values.liveUrl}
            onChange={(event) => setValues((prev) => ({ ...prev, liveUrl: event.target.value }))}
            placeholder="https://example.com"
            disabled={saving}
            aria-invalid={Boolean(errors.liveUrl)}
          />
        </Field>
        <Field label="GitHub URL" htmlFor="project-github-url" error={errors.githubUrl}>
          <Input
            id="project-github-url"
            value={values.githubUrl}
            onChange={(event) => setValues((prev) => ({ ...prev, githubUrl: event.target.value }))}
            placeholder="https://github.com/username/repo"
            disabled={saving}
            aria-invalid={Boolean(errors.githubUrl)}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Cover image">
            <ImageUploader
              value={values.coverImage}
              onChange={(url) => setValues((prev) => ({ ...prev, coverImage: url }))}
            />
          </Field>
        </div>
        <div className="sm:col-span-2 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="type-label text-foreground">Project screenshots</p>
              <p className="type-small text-muted-foreground">Upload images and add alt text for each one.</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setValues((prev) => ({
                  ...prev,
                  screenshots: [...prev.screenshots, { alt: "", src: "" }],
                }))
              }
              disabled={saving || values.screenshots.length >= 20}
            >
              <Plus aria-hidden="true" />
              Add screenshot
            </Button>
          </div>
          {values.screenshots.length === 0 ? (
            <p className="type-small text-muted-foreground">No screenshots added.</p>
          ) : (
            <ul className="flex flex-col gap-4">
              {values.screenshots.map((shot, index) => (
                <li key={index} className="flex flex-col gap-3 rounded-lg border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="type-label text-foreground">Screenshot {index + 1}</p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setValues((prev) => ({
                          ...prev,
                          screenshots: prev.screenshots.filter((_, i) => i !== index),
                        }))
                      }
                      disabled={saving}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 aria-hidden="true" />
                      Remove
                    </Button>
                  </div>
                  <Field
                    label="Alt text"
                    htmlFor={`screenshot-alt-${index}`}
                    required
                    error={errors[`screenshot-${index}`]}
                  >
                    <Input
                      id={`screenshot-alt-${index}`}
                      value={shot.alt}
                      onChange={(event) => updateScreenshot(index, { alt: event.target.value })}
                      placeholder="Describe what the screenshot shows"
                      disabled={saving}
                      aria-invalid={Boolean(errors[`screenshot-${index}`])}
                    />
                  </Field>
                  <ImageUploader
                    value={shot.src ?? ""}
                    onChange={(url) => updateScreenshot(index, { src: url })}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <CheckboxField
          id="project-featured"
          label="Featured project"
          hint="Highlight this project on the home page."
          checked={values.featured}
          onChange={(checked) => setValues((prev) => ({ ...prev, featured: checked }))}
          disabled={saving}
        />
        <CheckboxField
          id="project-published"
          label="Published"
          hint="Show this project publicly."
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
          icon={saving ? <Spinner size="sm" label="Saving project" className="text-accent-foreground" /> : undefined}
        >
          {initial ? "Save changes" : "Create project"}
        </GlossySliderButton>
      </DialogFooter>
    </form>
  );
}

export function ProjectsManager() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryInput, setCategoryInput] = useState("");
  const [category, setCategory] = useState("");
  const [published, setPublished] = useState("");
  const [featured, setFeatured] = useState("");
  const [sortState, setSortState] = useState<SortState>({ field: "order", order: "asc" });
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRow | null>(null);

  const url = buildListUrl("/admin/projects", {
    page,
    limit: 10,
    search,
    category,
    published,
    featured,
    sort: sortState.field,
    order: sortState.order,
  });
  const { items, meta, loading, error, reload } = useAdminList<ProjectRow>(url);

  async function patchProject(row: ProjectRow, body: Record<string, unknown>, message: string) {
    try {
      await adminApi(`/admin/projects/${row._id}`, { method: "PATCH", body });
      toast.success(message);
      reload();
    } catch (patchError) {
      toast.error(adminErrorMessage(patchError, "The project could not be updated."));
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await adminApi(`/admin/projects/${deleteTarget._id}`, { method: "DELETE" });
      toast.success("Project deleted.");
      setDeleteTarget(null);
      reload();
    } catch (deleteError) {
      toast.error(adminErrorMessage(deleteError, "The project could not be deleted."));
    }
  }

  const columns: DataTableColumn<ProjectRow>[] = [
    {
      key: "title",
      header: "Project",
      sortKey: "title",
      render: (row) => (
        <div className="min-w-0 max-w-xs">
          <p className="truncate font-medium text-foreground">{row.title}</p>
          <p className="type-small truncate text-muted-foreground">
            /{row.slug} · {row.technologies.slice(0, 3).join(", ") || "No technologies"}
          </p>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      sortKey: "category",
      render: (row) => <Badge variant="secondary">{row.category}</Badge>,
    },
    {
      key: "featured",
      header: "Featured",
      render: (row) =>
        row.featured ? (
          <Badge variant="accent">
            <Star aria-hidden="true" className="size-3" />
            Featured
          </Badge>
        ) : (
          <span className="type-small text-muted-foreground">—</span>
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
      render: (row) => (
        <div className="flex flex-col">
          <span className="text-foreground">{row.order}</span>
          <span className="type-small text-muted-foreground">{formatDate(row.updatedAt)}</span>
        </div>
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
          <Button type="button" variant="outline" size="sm" asChild disabled={!row.published}>
            {row.published ? (
              <a href={`/projects/${row.slug}`} target="_blank" rel="noreferrer">
                <ExternalLink aria-hidden="true" />
                View
              </a>
            ) : (
              <span>
                <ExternalLink aria-hidden="true" />
                View
              </span>
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              void patchProject(
                row,
                { published: !row.published },
                row.published ? "Project unpublished." : "Project published.",
              )
            }
          >
            {row.published ? "Unpublish" : "Publish"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              void patchProject(
                row,
                { featured: !row.featured },
                row.featured ? "Project removed from featured." : "Project marked as featured.",
              )
            }
          >
            {row.featured ? "Unfeature" : "Feature"}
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
        title="Projects"
        description="Create, edit, publish, feature, and organize portfolio projects."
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
            Add project
          </GlossySliderButton>
        }
      />

      <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(searchInput.trim());
            setCategory(categoryInput.trim());
            setPage(1);
          }}
          className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
        >
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search projects"
            aria-label="Search projects"
            className="max-w-xs"
          />
          <Input
            value={categoryInput}
            onChange={(event) => setCategoryInput(event.target.value)}
            placeholder="Category filter"
            aria-label="Filter by category"
            className="max-w-[180px]"
          />
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={published}
            onChange={(event) => {
              setPublished(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by publish status"
            className={`${selectClassName} sm:w-36`}
          >
            <option value="">All statuses</option>
            <option value="true">Published</option>
            <option value="false">Draft</option>
          </select>
          <select
            value={featured}
            onChange={(event) => {
              setFeatured(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by featured status"
            className={`${selectClassName} sm:w-36`}
          >
            <option value="">All projects</option>
            <option value="true">Featured</option>
            <option value="false">Not featured</option>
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
        emptyTitle="No projects found"
        emptyDescription="Create a project or change the current filters."
        emptyIcon={FolderGit2}
        meta={meta}
        onPageChange={setPage}
        sort={sortState}
        onSortChange={(next) => {
          setSortState(next);
          setPage(1);
        }}
        caption="Projects"
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit project" : "Add project"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Update the project details, images, and publish state."
                : "Create a real project with accurate information."}
            </DialogDescription>
          </DialogHeader>
          <ProjectForm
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
        title={`Delete ${deleteTarget?.title ?? "project"}?`}
        description="This permanently removes the project from the database."
        confirmLabel="Delete project"
        onConfirm={handleDelete}
      />
    </>
  );
}
