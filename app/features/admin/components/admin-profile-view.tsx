"use client";

import { ShieldCheck } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/components/ui/glass-card";
import { useAuth } from "@/providers/auth-provider";

export function AdminProfileView() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const accessLabel =
    user.role === "admin"
      ? "Full access, including messages, users, settings, and activity logs"
      : "Content editing and analytics access";

  return (
    <>
      <AdminPageHeader
        title="Profile"
        description="Your signed-in admin account details."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <GlassCard contentClassName="flex flex-col items-center gap-3 p-6 text-center" tilt={4}>
          <Avatar name={user.name} size="xl" />
          <div className="flex flex-col gap-1">
            <p className="text-lg font-semibold tracking-tight text-foreground">
              {user.name}
            </p>
            <p className="type-small text-muted-foreground">{user.email}</p>
          </div>
          <Badge variant={user.role === "admin" ? "accent" : "secondary"}>
            <ShieldCheck aria-hidden="true" className="size-3.5" />
            {user.role === "admin" ? "Admin" : "Editor"}
          </Badge>
        </GlassCard>

        <GlassCard className="lg:col-span-2" contentClassName="p-6" tilt={4}>
          <h2 className="type-subsection-title text-foreground">
            Account details
          </h2>
          <dl className="mt-4 flex flex-col divide-y divide-border">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="type-small text-muted-foreground">Name</dt>
              <dd className="text-sm font-medium text-foreground">{user.name}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="type-small text-muted-foreground">Email</dt>
              <dd className="text-sm font-medium text-foreground">{user.email}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="type-small text-muted-foreground">Role</dt>
              <dd className="text-sm font-medium capitalize text-foreground">
                {user.role}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="type-small text-muted-foreground">Access</dt>
              <dd className="type-small max-w-xs text-right text-foreground">
                {accessLabel}
              </dd>
            </div>
          </dl>
          <p className="type-small mt-4 text-muted-foreground">
            Profile editing and password changes will be added with account
            management.
          </p>
        </GlassCard>
      </div>
    </>
  );
}
