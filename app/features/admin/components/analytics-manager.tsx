"use client";

import { Activity, BarChart3 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { AdminDataTable, type DataTableColumn } from "@/components/admin/admin-data-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { Input } from "@/components/ui/input";
import { buildListUrl, formatDateTime } from "@/features/admin/lib/list-query";
import { useAdminList } from "@/features/admin/hooks/use-admin-list";
import { useAuth } from "@/providers/auth-provider";

type AnalyticsEvent = {
  _id: string;
  eventType: string;
  path: string;
  referrer?: string;
  createdAt?: string;
};

type ActivityEntry = {
  _id: string;
  action: string;
  entity: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  createdAt?: string;
};

function ActivityLogSection() {
  const [page, setPage] = useState(1);
  const url = buildListUrl("/admin/analytics/activity", { page, limit: 10 });
  const { items, meta, loading, error, reload } = useAdminList<ActivityEntry>(url);

  const columns: DataTableColumn<ActivityEntry>[] = [
    {
      key: "action",
      header: "Action",
      render: (entry) => (
        <span className="font-medium capitalize text-foreground">
          {entry.action.replace(/[_.-]/g, " ")}
        </span>
      ),
    },
    {
      key: "entity",
      header: "Entity",
      render: (entry) => <span className="text-foreground">{entry.entity}</span>,
    },
    {
      key: "details",
      header: "Details",
      render: (entry) => {
        const fields = entry.metadata?.fields;
        const status = entry.metadata?.status;
        const published = entry.metadata?.published;
        const text = [
          typeof status === "string" ? `status: ${status}` : "",
          typeof published === "boolean" ? `published: ${String(published)}` : "",
          Array.isArray(fields) ? `fields: ${fields.join(", ")}` : "",
        ]
          .filter(Boolean)
          .join(" · ");
        return <span className="type-small text-muted-foreground">{text || "—"}</span>;
      },
    },
    {
      key: "createdAt",
      header: "Time",
      render: (entry) => (
        <span className="type-small whitespace-nowrap text-muted-foreground">
          {formatDateTime(entry.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <GlassCard contentClassName="p-5" tilt={4}>
      <div className="mb-4 flex items-center gap-2">
        <Activity aria-hidden="true" className="size-4 text-accent" />
        <h2 className="type-subsection-title text-foreground">Admin activity log</h2>
      </div>
      <AdminDataTable
        columns={columns}
        rows={items}
        rowKey={(entry) => entry._id}
        loading={loading}
        error={error}
        onRetry={reload}
        emptyTitle="No activity recorded yet"
        emptyDescription="Logins, content changes, uploads, and deletes will appear here."
        meta={meta}
        onPageChange={setPage}
        caption="Admin activity log"
      />
    </GlassCard>
  );
}

export function AnalyticsManager() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [page, setPage] = useState(1);
  const [eventTypeInput, setEventTypeInput] = useState("");
  const [eventType, setEventType] = useState("");
  const [startDate, setStartDate] = useState<string | undefined>(undefined);
  const [endDate, setEndDate] = useState<string | undefined>(undefined);

  const eventsUrl = buildListUrl("/admin/analytics/events", {
    page,
    limit: 10,
    eventType,
    startDate,
    endDate,
    sort: "createdAt",
    order: "desc",
  });
  const { items, meta, loading, error, reload } = useAdminList<AnalyticsEvent>(eventsUrl);

  function handleFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEventType(eventTypeInput.trim());
    setPage(1);
  }

  const columns: DataTableColumn<AnalyticsEvent>[] = [
    {
      key: "eventType",
      header: "Event",
      render: (event) => (
        <span className="font-medium capitalize text-foreground">
          {event.eventType.replace(/[_.-]/g, " ")}
        </span>
      ),
    },
    {
      key: "path",
      header: "Path",
      render: (event) => <span className="break-all text-foreground">{event.path}</span>,
    },
    {
      key: "referrer",
      header: "Referrer",
      render: (event) => (
        <span className="type-small break-all text-muted-foreground">
          {event.referrer || "Direct"}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Time",
      render: (event) => (
        <span className="type-small whitespace-nowrap text-muted-foreground">
          {formatDateTime(event.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <>
      <AdminPageHeader
        title="Analytics"
        description="Tracked page events and admin activity. Only recorded data is shown."
      />

      <div className="flex flex-col gap-6">
        <GlassCard contentClassName="p-5" tilt={4}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BarChart3 aria-hidden="true" className="size-4 text-accent" />
              <h2 className="type-subsection-title text-foreground">
                Portfolio traffic events
              </h2>
            </div>
            <form onSubmit={handleFilter} className="flex items-center gap-4">
              <Input
                value={eventTypeInput}
                onChange={(event) => setEventTypeInput(event.target.value)}
                placeholder="Filter by event type"
                aria-label="Filter events by type"
                className="h-9 w-44"
              />
              <Input
                type="date"
                value={startDate ?? ""}
                onChange={(event) => setStartDate(event.target.value)}
                placeholder="From"
                aria-label="Start date"
                className="h-9 w-36"
              />
              <Input
                type="date"
                value={endDate ?? ""}
                onChange={(event) => setEndDate(event.target.value)}
                placeholder="To"
                aria-label="End date"
                className="h-9 w-36"
              />
              <Button type="submit" variant="outline" size="sm">
                Filter
              </Button>
            </form>
          </div>
          <p className="type-small mb-4 text-muted-foreground">
            {meta ? `${meta.total} recorded ${meta.total === 1 ? "event" : "events"}.` : ""}
          </p>
          <AdminDataTable
            columns={columns}
            rows={items}
            rowKey={(event) => event._id}
            loading={loading}
            error={error}
            onRetry={reload}
            emptyTitle="No traffic data yet"
            emptyDescription="Page view events recorded by the public analytics endpoint will appear here."
            emptyIcon={BarChart3}
            meta={meta}
            onPageChange={setPage}
            caption="Portfolio traffic events"
          />
        </GlassCard>

        {isAdmin ? (
          <ActivityLogSection />
        ) : (
          <GlassCard contentClassName="p-5" tilt={4}>
            <div className="mb-2 flex items-center gap-2">
              <Activity aria-hidden="true" className="size-4 text-accent" />
              <h2 className="type-subsection-title text-foreground">Admin activity log</h2>
            </div>
            <p className="type-small text-muted-foreground">
              Activity logs are available to admin accounts only.
            </p>
          </GlassCard>
        )}
      </div>
    </>
  );
}
