"use client";

import {
  Activity,
  BarChart3,
  FileText,
  FolderGit2,
  Inbox,
  RefreshCw,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { adminApi, type AdminApiResult } from "@/lib/admin-api-client";
import { ApiClientError } from "@/lib/api-client";

type ContactItem = {
  _id?: string;
  name?: string;
  email?: string;
  subject?: string;
  status?: string;
  createdAt?: string;
};

type ActivityItem = {
  _id?: string;
  action?: string;
  entity?: string;
  createdAt?: string;
};

type RecentMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  status: string;
  createdAt: string;
};

type RecentActivityItem = {
  id: string;
  action: string;
  entity: string;
  createdAt: string;
};

type DashboardState = {
  loading: boolean;
  error: string | null;
  projects: number | null;
  skills: number | null;
  messages: number | null;
  blogPosts: number | null;
  messagesRestricted: boolean;
  activityRestricted: boolean;
  recentMessages: RecentMessage[];
  recentActivity: RecentActivityItem[];
  trafficEvents: number | null;
};

const initialState: DashboardState = {
  loading: true,
  error: null,
  projects: null,
  skills: null,
  messages: null,
  blogPosts: null,
  messagesRestricted: false,
  activityRestricted: false,
  recentMessages: [],
  recentActivity: [],
  trafficEvents: null,
};

function isForbidden(result: PromiseSettledResult<unknown>): boolean {
  return (
    result.status === "rejected" &&
    result.reason instanceof ApiClientError &&
    result.reason.status === 403
  );
}

function formatDateTime(value: string | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function statusVariant(status: string | undefined) {
  if (status === "read") return "secondary" as const;
  if (status === "replied") return "success" as const;
  if (status === "archived") return "outline" as const;
  return "warning" as const;
}

async function fetchDashboardData(): Promise<Omit<DashboardState, "loading">> {
  const results = await Promise.allSettled([
    adminApi<unknown[]>("/admin/projects?limit=1&page=1"),
    adminApi<unknown[]>("/admin/skills?limit=1&page=1"),
    adminApi<ContactItem[]>("/admin/contact?limit=5&page=1"),
    adminApi<unknown[]>("/admin/blog?limit=1&page=1"),
    adminApi<ActivityItem[]>("/admin/analytics/activity?limit=5&page=1"),
    adminApi<unknown[]>("/admin/analytics/events?limit=1&page=1"),
  ]);

  const [projectsRes, skillsRes, contactRes, blogRes, activityRes, eventsRes] =
    results;

  const summaryResults = [projectsRes, skillsRes, contactRes, blogRes];
  if (summaryResults.every((result) => result.status === "rejected")) {
    return {
      ...initialState,
      error:
        "The dashboard data could not be loaded. Check that the API is running, then try again.",
    };
  }

  const totalOf = (
    result: PromiseSettledResult<AdminApiResult<unknown[]>>,
  ): number | null =>
    result.status === "fulfilled" ? (result.value.meta?.total ?? null) : null;

  const contactItems =
    contactRes.status === "fulfilled" ? (contactRes.value.data ?? []) : [];
  const activityItems =
    activityRes.status === "fulfilled" ? (activityRes.value.data ?? []) : [];

  return {
    error: null,
    projects: totalOf(projectsRes),
    skills: totalOf(skillsRes),
    messages: totalOf(contactRes),
    blogPosts: totalOf(blogRes),
    messagesRestricted: isForbidden(contactRes),
    activityRestricted: isForbidden(activityRes),
    recentMessages: contactItems.map((item, index) => ({
      id: String(item._id ?? index),
      name: item.name ?? "Unknown sender",
      email: item.email ?? "",
      subject: item.subject ?? "No subject",
      status: item.status ?? "new",
      createdAt: item.createdAt ?? "",
    })),
    recentActivity: activityItems.map((item, index) => ({
      id: String(item._id ?? index),
      action: item.action ?? "activity",
      entity: item.entity ?? "Record",
      createdAt: item.createdAt ?? "",
    })),
    trafficEvents: totalOf(eventsRes),
  };
}

export function AdminDashboard() {
  const [state, setState] = useState<DashboardState>(initialState);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    fetchDashboardData().then((result) => {
      if (active) {
        setState({ ...result, loading: false });
      }
    });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function refresh() {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    setReloadKey((key) => key + 1);
  }

  const stats: {
    label: string;
    value: number | null;
    hint: string;
    icon: LucideIcon;
  }[] = [
    {
      label: "Total projects",
      value: state.projects,
      hint: state.projects === null ? "Not available" : "In the projects collection",
      icon: FolderGit2,
    },
    {
      label: "Total skills",
      value: state.skills,
      hint: state.skills === null ? "Not available" : "In the skills collection",
      icon: Wrench,
    },
    {
      label: "Total messages",
      value: state.messages,
      hint: state.messagesRestricted
        ? "Admin only"
        : state.messages === null
          ? "Not available"
          : "Contact form submissions",
      icon: Inbox,
    },
    {
      label: "Total blog posts",
      value: state.blogPosts,
      hint: state.blogPosts === null ? "Not available" : "In the blog collection",
      icon: FileText,
    },
  ];

  return (
    <>
      <AdminPageHeader
        title="Dashboard overview"
        description="Live counts and recent activity from your portfolio API. Nothing here is demo data."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={state.loading}
          >
            {state.loading ? (
              <Spinner size="sm" label="Refreshing dashboard" />
            ) : (
              <RefreshCw aria-hidden="true" />
            )}
            Refresh
          </Button>
        }
      />

      {state.error ? (
        <ErrorState
          title="Dashboard unavailable"
          description={state.error}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={refresh}
            >
              Try again
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <GlassCard key={stat.label} contentClassName="p-5" tilt={4}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <p className="type-label text-muted-foreground">
                        {stat.label}
                      </p>
                      {state.loading ? (
                        <Skeleton className="h-8 w-16" />
                      ) : (
                        <p className="text-3xl font-semibold tracking-tight text-foreground">
                          {stat.value === null ? "—" : stat.value}
                        </p>
                      )}
                    </div>
                    <span className="flex size-9 items-center justify-center rounded-lg border border-border bg-secondary/60 text-accent">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                  </div>
                  <p className="type-small mt-3 text-muted-foreground">
                    {stat.hint}
                  </p>
                </GlassCard>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <GlassCard contentClassName="flex flex-col" tilt={4}>
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div className="flex items-center gap-2">
                  <Inbox aria-hidden="true" className="size-4 text-accent" />
                  <h2 className="type-subsection-title text-foreground">
                    Recent messages
                  </h2>
                </div>
                <Link
                  href="/admin/messages"
                  className="type-small text-muted-foreground transition-colors hover:text-foreground"
                >
                  View messages
                </Link>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                {state.loading ? (
                  <>
                    <Skeleton className="h-14 w-full" />
                    <Skeleton className="h-14 w-full" />
                    <Skeleton className="h-14 w-full" />
                  </>
                ) : state.messagesRestricted ? (
                  <p className="type-small text-muted-foreground">
                    Recent messages are available to admin accounts only.
                  </p>
                ) : state.recentMessages.length === 0 ? (
                  <GlassCard tilt={4}>
                    <EmptyState
                      icon={Inbox}
                      title="No messages yet"
                      description="New contact form submissions will appear here."
                    />
                  </GlassCard>
                ) : (
                  <ul className="flex flex-col divide-y divide-border">
                    {state.recentMessages.map((message) => (
                      <li
                        key={message.id}
                        className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">
                            {message.name}
                          </p>
                          <p className="type-small truncate text-muted-foreground">
                            {message.subject}
                          </p>
                          {message.email ? (
                            <p className="type-small truncate text-muted-foreground">
                              {message.email}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                          <Badge variant={statusVariant(message.status)}>
                            {message.status}
                          </Badge>
                          <span className="type-small text-muted-foreground">
                            {formatDateTime(message.createdAt)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </GlassCard>

            <GlassCard contentClassName="flex flex-col" tilt={4}>
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div className="flex items-center gap-2">
                  <Activity aria-hidden="true" className="size-4 text-accent" />
                  <h2 className="type-subsection-title text-foreground">
                    Recent activity
                  </h2>
                </div>
                <Link
                  href="/admin/analytics"
                  className="type-small text-muted-foreground transition-colors hover:text-foreground"
                >
                  View analytics
                </Link>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                {state.loading ? (
                  <>
                    <Skeleton className="h-14 w-full" />
                    <Skeleton className="h-14 w-full" />
                    <Skeleton className="h-14 w-full" />
                  </>
                ) : state.activityRestricted ? (
                  <p className="type-small text-muted-foreground">
                    Recent activity logs are available to admin accounts only.
                  </p>
                ) : state.recentActivity.length === 0 ? (
                  <GlassCard tilt={4}>
                    <EmptyState
                      icon={Activity}
                      title="No activity recorded yet"
                      description="Sign-ins and content changes will be listed here."
                    />
                  </GlassCard>
                ) : (
                  <ul className="flex flex-col divide-y divide-border">
                    {state.recentActivity.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium capitalize text-foreground">
                            {item.action.replace(/[_.-]/g, " ")}
                          </p>
                          <p className="type-small text-muted-foreground">
                            {item.entity}
                          </p>
                        </div>
                        <span className="type-small shrink-0 text-muted-foreground">
                          {formatDateTime(item.createdAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </GlassCard>
          </div>

          <GlassCard tilt={4}>
            <div className="flex items-center gap-2 border-b border-border px-5 py-4">
              <BarChart3 aria-hidden="true" className="size-4 text-accent" />
              <h2 className="type-subsection-title text-foreground">
                Portfolio traffic
              </h2>
            </div>
            <div className="p-5">
              {state.loading ? (
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-20 w-full" />
                </div>
              ) : state.trafficEvents === null ? (
                <p className="type-small text-muted-foreground">
                  Traffic data is not available right now.
                </p>
              ) : state.trafficEvents === 0 ? (
                <GlassCard tilt={4}>
                  <EmptyState
                    icon={BarChart3}
                    title="No traffic data yet"
                    description="Page view events recorded by the analytics endpoint will appear here."
                  />
                </GlassCard>
              ) : (
                <div className="flex flex-col gap-2">
                  <p className="text-3xl font-semibold tracking-tight text-foreground">
                    {state.trafficEvents}
                  </p>
                  <p className="type-small text-muted-foreground">
                    Total tracked events recorded by the analytics API. Detailed
                    traffic charts will be added in a later chunk.
                  </p>
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      )}
    </>
  );
}
