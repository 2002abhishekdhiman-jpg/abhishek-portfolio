"use client";

import { Eye, EyeOff, LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GlassCard } from "@/components/ui/glass-card";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Logo } from "@/components/ui/logo";
import { ApiClientError } from "@/lib/api-client";
import { getCurrentAdmin, loginAdmin } from "@/services/admin-auth-service";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    getCurrentAdmin()
      .then(() => {
        if (active) {
          router.replace("/admin/dashboard");
        }
      })
      .catch(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  function validate() {
    const next: { email?: string; password?: string } = {};
    if (!emailPattern.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (password.length === 0) {
      next.password = "Please enter your password.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      await loginAdmin(email.trim(), password);
      router.replace("/admin/dashboard");
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof ApiClientError
          ? error.message
          : "Sign in failed. Please try again.",
      );
      setSubmitting(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <Spinner size="lg" label="Checking your session" />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-background px-5 py-12">

      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center justify-between">
          <Logo href="/" />
          <span className="type-label rounded-full border border-border bg-surface px-3 py-1 text-muted-foreground">
            Admin area
          </span>
        </div>

        <GlassCard tilt={4}>
          <CardHeader className="gap-2 p-7 pb-4">
            <p className="type-label text-accent">Secure access</p>
            <CardTitle className="text-2xl">Admin sign in</CardTitle>
            <CardDescription>
              Sign in to manage portfolio content and view site activity.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-7 pt-4">
            <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
              {formError ? (
                <div
                  role="alert"
                  className="type-small rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-destructive"
                >
                  {formError}
                </div>
              ) : null}

              <div className="flex flex-col gap-2">
                <label htmlFor="admin-email" className="type-label text-foreground">
                  Email
                </label>
                <Input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setErrors((current) => ({ ...current, email: undefined }));
                  }}
                  placeholder="admin@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "admin-email-error" : undefined}
                  disabled={submitting}
                />
                {errors.email ? (
                  <p id="admin-email-error" className="type-small text-destructive">
                    {errors.email}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="admin-password" className="type-label text-foreground">
                  Password
                </label>
                <div className="relative">
                  <Input
                    id="admin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setErrors((current) => ({ ...current, password: undefined }));
                    }}
                    placeholder="Enter your password"
                    className="pr-12"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? "admin-password-error" : undefined
                    }
                    disabled={submitting}
                  />
                  <IconButton
                    label={showPassword ? "Hide password" : "Show password"}
                    variant="ghost"
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute right-1 top-1/2 size-8 -translate-y-1/2"
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" className="size-4" />
                    ) : (
                      <Eye aria-hidden="true" className="size-4" />
                    )}
                  </IconButton>
                </div>
                {errors.password ? (
                  <p id="admin-password-error" className="type-small text-destructive">
                    {errors.password}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                variant="accent"
                size="lg"
                className="mt-1 w-full"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Spinner
                      size="sm"
                      label="Signing in"
                      className="text-accent-foreground"
                    />
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn aria-hidden="true" className="size-4" />
                    Sign in
                  </>
                )}
              </Button>
            </form>

            <p className="type-small mt-6 text-center text-muted-foreground">
              <Link
                href="/"
                className="rounded-sm underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Back to portfolio
              </Link>
            </p>
          </CardContent>
        </GlassCard>
      </div>
    </div>
  );
}
