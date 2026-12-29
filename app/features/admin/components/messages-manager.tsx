"use client";

import { Eye, Inbox, MailOpen, Mail, Archive, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminDataTable, type DataTableColumn, type SortState } from "@/components/admin/admin-data-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { adminErrorMessage, buildListUrl, formatDateTime } from "@/features/admin/lib/list-query";
import { useAdminList } from "@/features/admin/hooks/use-admin-list";
import { adminApi } from "@/lib/admin-api-client";

type ContactStatus = "new" | "read" | "replied" | "archived";

type ContactRow = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactStatus;
  createdAt?: string;
  updatedAt?: string;
};

const STATUS_LABELS: Record<ContactStatus, string> = {
  new: "Unread",
  read: "Read",
  replied: "Replied",
  archived: "Archived",
};

function statusVariant(status: ContactStatus) {
  if (status === "new") return "warning" as const;
  if (status === "read") return "secondary" as const;
  if (status === "replied") return "success" as const;
  return "outline" as const;
}

const selectClassName =
  "flex h-10 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 sm:w-44";

export function MessagesManager() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"" | ContactStatus>("");
  const [sortState, setSortState] = useState<SortState>({ field: "createdAt", order: "desc" });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ContactRow | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ContactRow | null>(null);

  const url = buildListUrl("/admin/contact", {
    page,
    limit: 10,
    search,
    status,
    sort: sortState.field,
    order: sortState.order,
  });
  const { items, meta, loading, error, reload } = useAdminList<ContactRow>(url);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  }

  async function updateStatus(row: ContactRow, nextStatus: ContactStatus, notify = true) {
    try {
      const result = await adminApi<ContactRow>(`/admin/contact/${row._id}`, {
        method: "PATCH",
        body: { status: nextStatus },
      });
      setSelected(result.data);
      reload();
      if (notify) toast.success(`Message marked as ${STATUS_LABELS[nextStatus].toLowerCase()}.`);
    } catch (updateError) {
      toast.error(adminErrorMessage(updateError, "The message status could not be updated."));
    }
  }

  async function openMessage(row: ContactRow) {
    setSelected(row);
    setDetailOpen(true);
    if (row.status === "new") {
      await updateStatus(row, "read", false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await adminApi<{ id: string }>(`/admin/contact/${deleteTarget._id}`, { method: "DELETE" });
      toast.success("Message deleted.");
      if (selected?._id === deleteTarget._id) {
        setDetailOpen(false);
        setSelected(null);
      }
      setDeleteTarget(null);
      reload();
    } catch (deleteError) {
      toast.error(adminErrorMessage(deleteError, "The message could not be deleted."));
    }
  }

  const columns: DataTableColumn<ContactRow>[] = [
    {
      key: "from",
      header: "From",
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{row.name}</p>
          <p className="type-small truncate text-muted-foreground">{row.email}</p>
        </div>
      ),
    },
    {
      key: "subject",
      header: "Subject",
      sortKey: "subject",
      render: (row) => (
        <div className="min-w-0 max-w-xs">
          <p className="truncate font-medium text-foreground">{row.subject}</p>
          <p className="type-small truncate text-muted-foreground">{row.message}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortKey: "status",
      render: (row) => (
        <Badge variant={statusVariant(row.status)}>{STATUS_LABELS[row.status]}</Badge>
      ),
    },
    {
      key: "createdAt",
      header: "Received",
      sortKey: "createdAt",
      render: (row) => (
        <span className="type-small whitespace-nowrap text-muted-foreground">
          {formatDateTime(row.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void openMessage(row)}
          >
            <Eye aria-hidden="true" />
            View
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Delete message from ${row.name}`}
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
        title="Messages"
        description="Contact form submissions from the public website."
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearch} className="flex min-w-0 flex-1 items-center gap-2">
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search name, email, subject, or message"
            aria-label="Search messages"
            className="max-w-md"
          />
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as "" | ContactStatus);
            setPage(1);
          }}
          className={selectClassName}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="new">Unread</option>
          <option value="read">Read</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <AdminDataTable
        columns={columns}
        rows={items}
        rowKey={(row) => row._id}
        loading={loading}
        error={error}
        onRetry={reload}
        emptyTitle="No messages found"
        emptyDescription={
          search || status
            ? "Try a different search term or filter."
            : "New contact form submissions will appear here."
        }
        emptyIcon={Inbox}
        meta={meta}
        onPageChange={setPage}
        sort={sortState}
        onSortChange={(next) => {
          setSortState(next);
          setPage(1);
        }}
        caption="Contact messages"
      />

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-xl">
          {selected ? (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle>{selected.subject}</DialogTitle>
                  <Badge variant={statusVariant(selected.status)}>
                    {STATUS_LABELS[selected.status]}
                  </Badge>
                </div>
                <DialogDescription>
                  From {selected.name} · {selected.email}
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-3">
                <p className="type-small text-muted-foreground">
                  Received {formatDateTime(selected.createdAt)}
                </p>
                <div className="whitespace-pre-wrap rounded-lg border border-border bg-surface p-4 text-sm leading-relaxed text-foreground">
                  {selected.message}
                </div>
              </div>
              <DialogFooter className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => void updateStatus(selected, "read")} disabled={selected.status === "read"}>
                  <MailOpen aria-hidden="true" />
                  Mark read
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => void updateStatus(selected, "new")} disabled={selected.status === "new"}>
                  <Mail aria-hidden="true" />
                  Mark unread
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => void updateStatus(selected, "replied")} disabled={selected.status === "replied"}>
                  Mark replied
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => void updateStatus(selected, "archived")} disabled={selected.status === "archived"}>
                  <Archive aria-hidden="true" />
                  Archive
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this message?"
        description="This action permanently removes the contact message. It cannot be undone."
        confirmLabel="Delete message"
        onConfirm={handleDelete}
      />
    </>
  );
}
