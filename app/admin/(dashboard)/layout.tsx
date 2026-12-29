import type { ReactNode } from "react";
import { Suspense } from "react";
import { AuthGuard } from "@/components/admin/auth-guard";
import { AdminShell } from "@/components/admin/admin-shell";
import { Spinner } from "@/components/ui/spinner";
import { AuthProvider } from "@/providers/auth-provider";

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-background">
          <Spinner size="lg" label="Loading admin dashboard" />
        </div>
      }
    >
      <AuthProvider>
        <AuthGuard>
          <AdminShell>{children}</AdminShell>
        </AuthGuard>
      </AuthProvider>
    </Suspense>
  );
}
