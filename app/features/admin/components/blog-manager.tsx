"use client";

import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  FileText,
  FolderPlus,
  Pencil,
  Plus,
  Tags,
  Trash2,
} from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { adminErrorMessage, buildListUrl, formatDate } from "@/features/admin/lib/list-query";
import { useAdminList } from "@/features/admin/hooks/use-admin-list";
import { adminApi } from "@/lib/admin-api-client";

type CategoryRow = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  published: boolean;
  order: number;
};

type PostCategory = { _id?: string; name?: string; slug?: string } | string | null;

type PostRow = {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  content?: { type: string; text?: string; items?: string[]; language?: string; code?: string }[];
  category?: PostCategory;
  tags?: string[];
  published: boolean;
  featured: boolean;
  publishedAt?: string;
  coverImage?: string;
  seoTitle?: string;
  seoDescription?: string;
  authorName?: string;
  authorTitle?: string;
  readingTime?: number;
  createdAt?: string;
  updatedAt?: string;
};

type BlockType = "paragraph" | "heading" | "list" | "code";

type BlockForm = {
  type: BlockType;
  text: string;
  items: string[];
  language: string;
  code: string;
};

const selectClassName =
  "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50";

function categoryIdOf(category: PostCategory): string {
  if (!category) return "";
  if (typeof category === "string") return category;
  return category._id ?? "";
}

function categoryNameOf(category: PostCategory): string {
  if (!category) return "Uncategorized";
  if (typeof category === "string") return category;
  return category.name ?? "Uncategorized";
}

function toBlockForms(content: PostRow["content"]): BlockForm[] {
  const blocks = (content ?? []).map((block) => ({
    type: (["paragraph", "heading", "list", "code"].includes(block.type)
      ? block.type
      : "paragraph") as BlockType,
    text: block.text ?? "",
    items: block.items ?? [],
    language: block.language ?? "",
    code: block.code ?? "",
  }));
  return blocks.length > 0 ? blocks : [{ type: "paragraph", text: "", items: [], language: "", code: "" }];
}

function newBlock(type: BlockType): BlockForm {
  return { type, text: "", items: [], language: type === "code" ? "text" : "", code: "" };
}

const BLOCK_LABELS: Record<BlockType, string> = {
  paragraph: "Paragraph",
  heading: "Heading",
  list: "List",
  code: "Code block",
};

function PostForm({
  initial,
  categories,
  onCancel,
  onSaved,
}: {
  initial: PostRow | null;
  categories: CategoryRow[];
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [values, setValues] = useState({
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    excerpt: initial?.excerpt ?? "",
    categoryId: categoryIdOf(initial?.category ?? null),
    tags: initial?.tags ?? [],
    published: initial?.published ?? false,
    featured: initial?.featured ?? false,
    publishedAt: initial?.publishedAt ? initial.publishedAt.slice(0, 10) : "",
    coverImage: initial?.coverImage ?? "",
    seoTitle: initial?.seoTitle ?? "",
    seoDescription: initial?.seoDescription ?? "",
    authorName: initial?.authorName ?? "",
    authorTitle: initial?.authorTitle ?? "",
    readingTime: "",
  });
  const [blocks, setBlocks] = useState<BlockForm[]>(() => toBlockForms(initial?.content));
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function updateBlock(index: number, patch: Partial<BlockForm>) {
    setBlocks((prev) => prev.map((block, i) => (i === index ? { ...block, ...patch } : block)));
  }

  function moveBlock(index: number, direction: -1 | 1) {
    setBlocks((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      if (moved) next.splice(target, 0, moved);
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!values.title.trim()) next.title = "Title is required.";
    if (!values.excerpt.trim()) next.excerpt = "Excerpt is required.";
    if (!values.categoryId) next.categoryId = "Choose a category.";
    if (values.slug.trim() && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug.trim())) {
      next.slug = "Use lowercase letters, numbers, and hyphens.";
    }
    if (values.readingTime.trim()) {
      const minutes = Number(values.readingTime);
      if (!Number.isInteger(minutes) || minutes < 1 || minutes > 240) {
        next.readingTime = "Reading time must be a whole number between 1 and 240.";
      }
    }
    if (blocks.length === 0) {
      next.content = "Add at least one content block.";
    }
    blocks.forEach((block, index) => {
      if ((block.type === "paragraph" || block.type === "heading") && !block.text.trim()) {
        next.content = `Block ${index + 1} needs text.`;
      }
      if (block.type === "list" && block.items.length === 0) {
        next.content = `Block ${index + 1} needs at least one list item.`;
      }
      if (block.type === "code" && !block.code.trim()) {
        next.content = `Block ${index + 1} needs code.`;
      }
    });
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const content = blocks.map((block) => {
        if (block.type === "list") {
          return { type: "list" as const, items: block.items };
        }
        if (block.type === "code") {
          return {
            type: "code" as const,
            language: block.language.trim() || "text",
            code: block.code,
          };
        }
        return {
          type: block.type,
          text: block.text.trim(),
        };
      });

      const payload: Record<string, unknown> = {
        title: values.title.trim(),
        excerpt: values.excerpt.trim(),
        category: values.categoryId,
        tags: values.tags,
        published: values.published,
        featured: values.featured,
        coverImage: values.coverImage,
        seoTitle: values.seoTitle.trim(),
        seoDescription: values.seoDescription.trim(),
        authorName: values.authorName.trim(),
        authorTitle: values.authorTitle.trim(),
        content,
      };
      if (values.slug.trim()) payload.slug = values.slug.trim();
      if (values.publishedAt) {
        payload.publishedAt = new Date(`${values.publishedAt}T00:00:00`).toISOString();
      }
      if (values.readingTime.trim()) payload.readingTime = Number(values.readingTime);

      if (initial) {
        await adminApi(`/admin/blog/posts/${initial._id}`, { method: "PATCH", body: payload });
        toast.success("Blog post updated.");
      } else {
        await adminApi("/admin/blog/posts", { method: "POST", body: payload });
        toast.success("Blog post created.");
      }
      onSaved();
    } catch (saveError) {
      toast.error(adminErrorMessage(saveError, "The blog post could not be saved."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Title" htmlFor="post-title" required error={errors.title}>
          <Input
            id="post-title"
            value={values.title}
            onChange={(event) => setValues((prev) => ({ ...prev, title: event.target.value }))}
            disabled={saving}
            aria-invalid={Boolean(errors.title)}
          />
        </Field>
        <Field label="Slug" htmlFor="post-slug" error={errors.slug} hint="Leave empty to generate from the title.">
          <Input
            id="post-slug"
            value={values.slug}
            onChange={(event) => setValues((prev) => ({ ...prev, slug: event.target.value }))}
            disabled={saving}
            aria-invalid={Boolean(errors.slug)}
          />
        </Field>
        <Field label="Category" htmlFor="post-category" required error={errors.categoryId}>
          <select
            id="post-category"
            className={selectClassName}
            value={values.categoryId}
            onChange={(event) => setValues((prev) => ({ ...prev, categoryId: event.target.value }))}
            disabled={saving}
            aria-invalid={Boolean(errors.categoryId)}
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Publication date" htmlFor="post-published-at" hint="Optional. Set automatically when published.">
          <Input
            id="post-published-at"
            type="date"
            value={values.publishedAt}
            onChange={(event) => setValues((prev) => ({ ...prev, publishedAt: event.target.value }))}
            disabled={saving}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Excerpt" htmlFor="post-excerpt" required error={errors.excerpt}>
            <Textarea
              id="post-excerpt"
              rows={2}
              value={values.excerpt}
              onChange={(event) => setValues((prev) => ({ ...prev, excerpt: event.target.value }))}
              disabled={saving}
              aria-invalid={Boolean(errors.excerpt)}
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Tags" htmlFor="post-tags" hint="Press Enter or comma to add each tag.">
            <TagInput
              id="post-tags"
              value={values.tags}
              onChange={(next) => setValues((prev) => ({ ...prev, tags: next }))}
              placeholder="nextjs"
              disabled={saving}
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Cover image">
            <ImageUploader
              value={values.coverImage}
              onChange={(url) => setValues((prev) => ({ ...prev, coverImage: url }))}
            />
          </Field>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-border p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="type-label text-foreground">Content blocks</p>
            <p className="type-small text-muted-foreground">
              Content renders as safe text blocks. No raw HTML is shown.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["paragraph", "heading", "list", "code"] as const).map((type) => (
              <Button
                key={type}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setBlocks((prev) => [...prev, newBlock(type)])}
                disabled={saving || blocks.length >= 100}
              >
                <Plus aria-hidden="true" />
                {BLOCK_LABELS[type]}
              </Button>
            ))}
          </div>
        </div>
        {errors.content ? <p className="type-small text-destructive">{errors.content}</p> : null}
        <ul className="flex flex-col gap-3">
          {blocks.map((block, index) => (
            <li key={index} className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="type-label text-muted-foreground">Block {index + 1}</span>
                  <select
                    value={block.type}
                    onChange={(event) =>
                      updateBlock(index, {
                        type: event.target.value as BlockType,
                        language: event.target.value === "code" ? block.language || "text" : block.language,
                      })
                    }
                    className="h-8 rounded-md border border-border bg-surface px-2 text-xs text-foreground"
                    aria-label={`Block ${index + 1} type`}
                    disabled={saving}
                  >
                    {Object.entries(BLOCK_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label={`Move block ${index + 1} up`}
                    onClick={() => moveBlock(index, -1)}
                    disabled={saving || index === 0}
                  >
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label={`Move block ${index + 1} down`}
                    onClick={() => moveBlock(index, 1)}
                    disabled={saving || index === blocks.length - 1}
                  >
                    <ArrowDown aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 text-destructive hover:bg-destructive/10"
                    aria-label={`Remove block ${index + 1}`}
                    onClick={() => setBlocks((prev) => prev.filter((_, i) => i !== index))}
                    disabled={saving}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </div>

              {block.type === "paragraph" ? (
                <Textarea
                  rows={3}
                  value={block.text}
                  onChange={(event) => updateBlock(index, { text: event.target.value })}
                  placeholder="Paragraph text"
                  aria-label={`Block ${index + 1} text`}
                  disabled={saving}
                />
              ) : null}
              {block.type === "heading" ? (
                <Input
                  value={block.text}
                  onChange={(event) => updateBlock(index, { text: event.target.value })}
                  placeholder="Heading text"
                  aria-label={`Block ${index + 1} heading`}
                  disabled={saving}
                />
              ) : null}
              {block.type === "list" ? (
                <TagInput
                  value={block.items}
                  onChange={(items) => updateBlock(index, { items })}
                  placeholder="List item, then press Enter"
                  disabled={saving}
                />
              ) : null}
              {block.type === "code" ? (
                <div className="flex flex-col gap-2">
                  <Input
                    value={block.language}
                    onChange={(event) => updateBlock(index, { language: event.target.value })}
                    placeholder="Language (for example ts)"
                    aria-label={`Block ${index + 1} code language`}
                    disabled={saving}
                    className="max-w-[220px]"
                  />
                  <Textarea
                    rows={4}
                    value={block.code}
                    onChange={(event) => updateBlock(index, { code: event.target.value })}
                    placeholder="Code"
                    aria-label={`Block ${index + 1} code`}
                    className="font-mono"
                    disabled={saving}
                  />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-lg border border-border p-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <p className="type-label text-foreground">SEO and author</p>
        </div>
        <Field label="SEO title" htmlFor="post-seo-title">
          <Input
            id="post-seo-title"
            value={values.seoTitle}
            onChange={(event) => setValues((prev) => ({ ...prev, seoTitle: event.target.value }))}
            disabled={saving}
          />
        </Field>
        <Field label="Reading time (minutes)" htmlFor="post-reading-time" error={errors.readingTime} hint={initial?.readingTime ? `Current: ${initial.readingTime} min. Leave empty to recalculate.` : "Leave empty to calculate from content."}>
          <Input
            id="post-reading-time"
            type="number"
            min={1}
            max={240}
            value={values.readingTime}
            onChange={(event) => setValues((prev) => ({ ...prev, readingTime: event.target.value }))}
            placeholder={initial?.readingTime ? String(initial.readingTime) : "Auto"}
            disabled={saving}
            aria-invalid={Boolean(errors.readingTime)}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="SEO description" htmlFor="post-seo-description">
            <Textarea
              id="post-seo-description"
              rows={2}
              value={values.seoDescription}
              onChange={(event) => setValues((prev) => ({ ...prev, seoDescription: event.target.value }))}
              disabled={saving}
            />
          </Field>
        </div>
        <Field label="Author name" htmlFor="post-author-name">
          <Input
            id="post-author-name"
            value={values.authorName}
            onChange={(event) => setValues((prev) => ({ ...prev, authorName: event.target.value }))}
            disabled={saving}
          />
        </Field>
        <Field label="Author title" htmlFor="post-author-title">
          <Input
            id="post-author-title"
            value={values.authorTitle}
            onChange={(event) => setValues((prev) => ({ ...prev, authorTitle: event.target.value }))}
            disabled={saving}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <CheckboxField
          id="post-published"
          label="Published"
          hint="Publish this post to the public blog."
          checked={values.published}
          onChange={(checked) => setValues((prev) => ({ ...prev, published: checked }))}
          disabled={saving}
        />
        <CheckboxField
          id="post-featured"
          label="Featured"
          hint="Highlight this post."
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
          icon={saving ? <Spinner size="sm" label="Saving post" className="text-accent-foreground" /> : undefined}
        >
          {initial ? "Save changes" : "Create post"}
        </GlossySliderButton>
      </DialogFooter>
    </form>
  );
}

function CategoryForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial: CategoryRow | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [values, setValues] = useState({
    name: initial?.name ?? "",
    slug: initial?.slug ?? "",
    description: initial?.description ?? "",
    published: initial?.published ?? true,
    order: initial?.order ?? 0,
  });
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values.name.trim()) {
      setNameError("Category name is required.");
      return;
    }
    setNameError("");
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name: values.name.trim(),
        description: values.description.trim(),
        published: values.published,
        order: values.order,
      };
      if (values.slug.trim()) payload.slug = values.slug.trim();
      if (initial) {
        await adminApi(`/admin/blog/categories/${initial._id}`, { method: "PATCH", body: payload });
        toast.success("Category updated.");
      } else {
        await adminApi("/admin/blog/categories", { method: "POST", body: payload });
        toast.success("Category created.");
      }
      onSaved();
    } catch (saveError) {
      toast.error(adminErrorMessage(saveError, "The category could not be saved."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Field label="Name" htmlFor="category-name" required error={nameError}>
        <Input
          id="category-name"
          value={values.name}
          onChange={(event) => setValues((prev) => ({ ...prev, name: event.target.value }))}
          disabled={saving}
          aria-invalid={Boolean(nameError)}
        />
      </Field>
      <Field label="Slug" htmlFor="category-slug" hint="Leave empty to generate from the name.">
        <Input
          id="category-slug"
          value={values.slug}
          onChange={(event) => setValues((prev) => ({ ...prev, slug: event.target.value }))}
          disabled={saving}
        />
      </Field>
      <Field label="Description" htmlFor="category-description">
        <Textarea
          id="category-description"
          rows={2}
          value={values.description}
          onChange={(event) => setValues((prev) => ({ ...prev, description: event.target.value }))}
          disabled={saving}
        />
      </Field>
      <Field label="Display order" htmlFor="category-order">
        <Input
          id="category-order"
          type="number"
          min={0}
          value={values.order}
          onChange={(event) =>
            setValues((prev) => ({ ...prev, order: Math.max(0, Number(event.target.value) || 0) }))
          }
          disabled={saving}
        />
      </Field>
      <CheckboxField
        id="category-published"
        label="Published"
        hint="Show this category publicly."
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
          icon={saving ? <Spinner size="sm" label="Saving category" className="text-accent-foreground" /> : undefined}
        >
          {initial ? "Save changes" : "Create category"}
        </GlossySliderButton>
      </DialogFooter>
    </form>
  );
}

export function BlogManager() {
  const [tab, setTab] = useState("posts");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [published, setPublished] = useState("");
  const [sortState, setSortState] = useState<SortState>({ field: "createdAt", order: "desc" });
  const [page, setPage] = useState(1);
  const [postDialogOpen, setPostDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<PostRow | null>(null);
  const [deletePostTarget, setDeletePostTarget] = useState<PostRow | null>(null);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryRow | null>(null);
  const [deleteCategoryTarget, setDeleteCategoryTarget] = useState<CategoryRow | null>(null);

  const categoriesUrl = "/admin/blog/categories";
  const {
    items: categories,
    loading: categoriesLoading,
    error: categoriesError,
    reload: reloadCategories,
  } = useAdminList<CategoryRow>(categoriesUrl);

  const postsUrl = buildListUrl("/admin/blog/posts", {
    page,
    limit: 10,
    search,
    category: categoryFilter,
    published,
    sort: sortState.field,
    order: sortState.order,
  });
  const { items, meta, loading, error, reload } = useAdminList<PostRow>(postsUrl);

  async function togglePublished(row: PostRow) {
    try {
      await adminApi(`/admin/blog/posts/${row._id}`, {
        method: "PATCH",
        body: { published: !row.published },
      });
      toast.success(row.published ? "Post moved to draft." : "Post published.");
      reload();
    } catch (toggleError) {
      toast.error(adminErrorMessage(toggleError, "The post could not be updated."));
    }
  }

  async function handleDeletePost() {
    if (!deletePostTarget) return;
    try {
      await adminApi(`/admin/blog/posts/${deletePostTarget._id}`, { method: "DELETE" });
      toast.success("Blog post deleted.");
      setDeletePostTarget(null);
      reload();
    } catch (deleteError) {
      toast.error(adminErrorMessage(deleteError, "The blog post could not be deleted."));
    }
  }

  async function handleDeleteCategory() {
    if (!deleteCategoryTarget) return;
    try {
      await adminApi(`/admin/blog/categories/${deleteCategoryTarget._id}`, { method: "DELETE" });
      toast.success("Category deleted.");
      setDeleteCategoryTarget(null);
      reloadCategories();
    } catch (deleteError) {
      toast.error(adminErrorMessage(deleteError, "The category could not be deleted."));
    }
  }

  const postColumns: DataTableColumn<PostRow>[] = [
    {
      key: "title",
      header: "Post",
      sortKey: "title",
      render: (row) => (
        <div className="min-w-0 max-w-xs">
          <p className="truncate font-medium text-foreground">{row.title}</p>
          <p className="type-small truncate text-muted-foreground">/{row.slug}</p>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (row) => <Badge variant="secondary">{categoryNameOf(row.category ?? null)}</Badge>,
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
      key: "readingTime",
      header: "Details",
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <span className="type-small text-muted-foreground">{row.readingTime ?? 1} min read</span>
          <span className="type-small text-muted-foreground">
            {formatDate(row.publishedAt ?? row.createdAt)}
          </span>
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
              setEditingPost(row);
              setPostDialogOpen(true);
            }}
          >
            <Pencil aria-hidden="true" />
            Edit
          </Button>
          {row.published ? (
            <Button type="button" variant="outline" size="sm" asChild>
              <a href={`/blog/${row.slug}`} target="_blank" rel="noreferrer">
                <ExternalLink aria-hidden="true" />
                View
              </a>
            </Button>
          ) : null}
          <Button type="button" variant="outline" size="sm" onClick={() => void togglePublished(row)}>
            {row.published ? "Unpublish" : "Publish"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Delete ${row.title}`}
            onClick={() => setDeletePostTarget(row)}
            className="size-8 text-destructive hover:bg-destructive/10"
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  const categoryColumns: DataTableColumn<CategoryRow>[] = [
    {
      key: "name",
      header: "Category",
      render: (row) => (
        <div className="min-w-0">
          <p className="font-medium text-foreground">{row.name}</p>
          <p className="type-small text-muted-foreground">/{row.slug}</p>
        </div>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (row) => (
        <span className="type-small text-muted-foreground">{row.description || "—"}</span>
      ),
    },
    {
      key: "published",
      header: "Status",
      render: (row) => (
        <Badge variant={row.published ? "success" : "outline"}>
          {row.published ? "Published" : "Hidden"}
        </Badge>
      ),
    },
    {
      key: "order",
      header: "Order",
      render: (row) => <span>{row.order}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setEditingCategory(row);
              setCategoryDialogOpen(true);
            }}
          >
            <Pencil aria-hidden="true" />
            Edit
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Delete category ${row.name}`}
            onClick={() => setDeleteCategoryTarget(row)}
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
        title="Blog"
        description="Write, edit, publish, and organize blog posts with categories, tags, SEO, and author details."
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="posts">
            <FileText aria-hidden="true" className="size-4" />
            Posts
          </TabsTrigger>
          <TabsTrigger value="categories">
            <Tags aria-hidden="true" className="size-4" />
            Categories
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts">
          <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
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
                placeholder="Search posts or tags"
                aria-label="Search blog posts"
                className="max-w-sm"
              />
              <Button type="submit" variant="outline">
                Search
              </Button>
            </form>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(event) => {
                  setCategoryFilter(event.target.value);
                  setPage(1);
                }}
                aria-label="Filter by category"
                className={`${selectClassName} sm:w-44`}
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category._id} value={category.slug}>
                    {category.name}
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
                className={`${selectClassName} sm:w-36`}
              >
                <option value="">All statuses</option>
                <option value="true">Published</option>
                <option value="false">Drafts</option>
              </select>
              <GlossySliderButton
                type="button"
                variant="accent"
                icon={<Plus aria-hidden="true" />}
                onClick={() => {
                  setEditingPost(null);
                  setPostDialogOpen(true);
                }}
              >
                New post
              </GlossySliderButton>
            </div>
          </div>

          <AdminDataTable
            columns={postColumns}
            rows={items}
            rowKey={(row) => row._id}
            loading={loading}
            error={error}
            onRetry={reload}
            emptyTitle="No blog posts found"
            emptyDescription="Write your first post or change the current filters."
            emptyIcon={FileText}
            meta={meta}
            onPageChange={setPage}
            sort={sortState}
            onSortChange={(next) => {
              setSortState(next);
              setPage(1);
            }}
            caption="Blog posts"
          />
        </TabsContent>

        <TabsContent value="categories">
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="type-small text-muted-foreground">
              Categories organize posts on the blog. A category with posts cannot be deleted.
            </p>
            <GlossySliderButton
              type="button"
              variant="accent"
              icon={<FolderPlus aria-hidden="true" />}
              onClick={() => {
                setEditingCategory(null);
                setCategoryDialogOpen(true);
              }}
            >
              Add category
            </GlossySliderButton>
          </div>
          <AdminDataTable
            columns={categoryColumns}
            rows={categories}
            rowKey={(row) => row._id}
            loading={categoriesLoading}
            error={categoriesError}
            onRetry={reloadCategories}
            emptyTitle="No categories yet"
            emptyDescription="Add a category before writing blog posts."
            emptyIcon={Tags}
            caption="Blog categories"
          />
        </TabsContent>
      </Tabs>

      <Dialog open={postDialogOpen} onOpenChange={setPostDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{editingPost ? "Edit blog post" : "New blog post"}</DialogTitle>
            <DialogDescription>
              {editingPost
                ? "Update this post, its content blocks, and publication state."
                : "Write a post. Content blocks are rendered as safe text."}
            </DialogDescription>
          </DialogHeader>
          <PostForm
            key={editingPost?._id ?? "new"}
            initial={editingPost}
            categories={categories}
            onCancel={() => setPostDialogOpen(false)}
            onSaved={() => {
              setPostDialogOpen(false);
              reload();
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingCategory ? "Edit category" : "Add category"}</DialogTitle>
            <DialogDescription>
              {editingCategory ? "Update this blog category." : "Create a new blog category."}
            </DialogDescription>
          </DialogHeader>
          <CategoryForm
            key={editingCategory?._id ?? "new"}
            initial={editingCategory}
            onCancel={() => setCategoryDialogOpen(false)}
            onSaved={() => {
              setCategoryDialogOpen(false);
              reloadCategories();
            }}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deletePostTarget)}
        onOpenChange={(open) => {
          if (!open) setDeletePostTarget(null);
        }}
        title={`Delete ${deletePostTarget?.title ?? "post"}?`}
        description="This permanently removes the blog post from the database."
        confirmLabel="Delete post"
        onConfirm={handleDeletePost}
      />

      <ConfirmDialog
        open={Boolean(deleteCategoryTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteCategoryTarget(null);
        }}
        title={`Delete ${deleteCategoryTarget?.name ?? "category"}?`}
        description="This permanently removes the category. Categories that still have posts cannot be deleted."
        confirmLabel="Delete category"
        onConfirm={handleDeleteCategory}
      />
    </>
  );
}
