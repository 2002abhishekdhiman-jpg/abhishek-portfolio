"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CheckboxField, Field } from "@/components/admin/form-field";
import { TagInput } from "@/components/admin/tag-input";
import { Button } from "@/components/ui/button";
import { GlossySliderButton } from "@/components/ui/glossy-slider-button";
import { GlassCard } from "@/components/ui/glass-card";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { adminErrorMessage } from "@/features/admin/lib/list-query";
import { adminApi } from "@/lib/admin-api-client";

type Social = { label: string; href: string; platform: string };

type SettingsDoc = {
  siteTitle?: string;
  siteDescription?: string;
  seoKeywords?: string[];
  contactEmail?: string;
  contactPhone?: string;
  contactLocation?: string;
  socialLinks?: Social[];
  availability?: "available" | "open_to_work" | "not_available";
  showProjects?: boolean;
  showSkills?: boolean;
  showExperience?: boolean;
  showEducation?: boolean;
  showServices?: boolean;
  showTestimonials?: boolean;
  showBlog?: boolean;
  showResume?: boolean;
  maintenanceMode?: boolean;
  analyticsEnabled?: boolean;
};

type SettingsForm = {
  siteTitle: string;
  siteDescription: string;
  seoKeywords: string[];
  contactEmail: string;
  contactPhone: string;
  contactLocation: string;
  socialLinks: Social[];
  availability: "available" | "open_to_work" | "not_available";
  showProjects: boolean;
  showSkills: boolean;
  showExperience: boolean;
  showEducation: boolean;
  showServices: boolean;
  showTestimonials: boolean;
  showBlog: boolean;
  showResume: boolean;
  maintenanceMode: boolean;
  analyticsEnabled: boolean;
};

const EMPTY_FORM: SettingsForm = {
  siteTitle: "",
  siteDescription: "",
  seoKeywords: [],
  contactEmail: "",
  contactPhone: "",
  contactLocation: "",
  socialLinks: [],
  availability: "available",
  showProjects: true,
  showSkills: true,
  showExperience: true,
  showEducation: true,
  showServices: true,
  showTestimonials: true,
  showBlog: true,
  showResume: true,
  maintenanceMode: false,
  analyticsEnabled: true,
};

function fromDoc(doc: SettingsDoc | null): SettingsForm {
  if (!doc) return EMPTY_FORM;
  return {
    siteTitle: doc.siteTitle ?? "",
    siteDescription: doc.siteDescription ?? "",
    seoKeywords: doc.seoKeywords ?? [],
    contactEmail: doc.contactEmail ?? "",
    contactPhone: doc.contactPhone ?? "",
    contactLocation: doc.contactLocation ?? "",
    socialLinks: doc.socialLinks ?? [],
    availability: doc.availability ?? "available",
    showProjects: doc.showProjects ?? true,
    showSkills: doc.showSkills ?? true,
    showExperience: doc.showExperience ?? true,
    showEducation: doc.showEducation ?? true,
    showServices: doc.showServices ?? true,
    showTestimonials: doc.showTestimonials ?? true,
    showBlog: doc.showBlog ?? true,
    showResume: doc.showResume ?? true,
    maintenanceMode: doc.maintenanceMode ?? false,
    analyticsEnabled: doc.analyticsEnabled ?? true,
  };
}

const selectClassName =
  "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50";

const DISPLAY_OPTIONS: { key: keyof SettingsForm; label: string; hint: string }[] = [
  { key: "showProjects", label: "Projects", hint: "Show the projects section." },
  { key: "showSkills", label: "Skills", hint: "Show the skills section." },
  { key: "showExperience", label: "Experience", hint: "Show the work experience section." },
  { key: "showEducation", label: "Education", hint: "Show the education section." },
  { key: "showServices", label: "Services", hint: "Show the services section." },
  { key: "showTestimonials", label: "Testimonials", hint: "Show approved testimonials." },
  { key: "showBlog", label: "Blog", hint: "Show published blog posts." },
  { key: "showResume", label: "Resume", hint: "Show the resume download section." },
];

export function SettingsManager() {
  const [form, setForm] = useState<SettingsForm>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [emailError, setEmailError] = useState("");

  useEffect(() => {
    let active = true;
    adminApi<SettingsDoc | null>("/admin/settings")
      .then((result) => {
        if (!active) return;
        setForm(fromDoc(result.data));
        setError(null);
        setLoading(false);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(adminErrorMessage(loadError, "Settings could not be loaded."));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function retry() {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  function update<K extends keyof SettingsForm>(key: K, value: SettingsForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateSocial(index: number, patch: Partial<Social>) {
    setForm((current) => ({
      ...current,
      socialLinks: current.socialLinks.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
      setEmailError("Enter a valid email address.");
      return;
    }
    setEmailError("");
    setSaving(true);
    try {
      const result = await adminApi<SettingsDoc>("/admin/settings", {
        method: "PUT",
        body: {
          siteTitle: form.siteTitle.trim(),
          siteDescription: form.siteDescription.trim(),
          seoKeywords: form.seoKeywords,
          contactEmail: form.contactEmail.trim(),
          contactPhone: form.contactPhone.trim(),
          contactLocation: form.contactLocation.trim(),
          socialLinks: form.socialLinks
            .filter((social) => social.label.trim() && social.href.trim())
            .map((social) => ({
              label: social.label.trim(),
              href: social.href.trim(),
              platform: social.platform,
            })),
          availability: form.availability,
          showProjects: form.showProjects,
          showSkills: form.showSkills,
          showExperience: form.showExperience,
          showEducation: form.showEducation,
          showServices: form.showServices,
          showTestimonials: form.showTestimonials,
          showBlog: form.showBlog,
          showResume: form.showResume,
          maintenanceMode: form.maintenanceMode,
          analyticsEnabled: form.analyticsEnabled,
        },
      });
      setForm(fromDoc(result.data));
      toast.success("Settings saved.");
    } catch (saveError) {
      toast.error(adminErrorMessage(saveError, "Settings could not be saved."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Settings"
        description="Website details, contact information, SEO defaults, and public display options."
      />

      {loading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : error ? (
        <ErrorState
          title="Settings unavailable"
          description={error}
          action={
            <Button type="button" variant="outline" size="sm" onClick={retry}>
              Try again
            </Button>
          }
        />
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
          <GlassCard contentClassName="p-6" tilt={4}>
            <h2 className="type-subsection-title mb-5 text-foreground">Website and SEO defaults</h2>
            <div className="grid grid-cols-1 gap-5">
              <Field label="Website title" htmlFor="settings-title">
                <Input
                  id="settings-title"
                  value={form.siteTitle}
                  onChange={(event) => update("siteTitle", event.target.value)}
                  disabled={saving}
                />
              </Field>
              <Field label="Website description" htmlFor="settings-description">
                <Textarea
                  id="settings-description"
                  rows={3}
                  value={form.siteDescription}
                  onChange={(event) => update("siteDescription", event.target.value)}
                  disabled={saving}
                />
              </Field>
              <Field label="SEO keywords" htmlFor="settings-keywords" hint="Press Enter or comma after each keyword.">
                <TagInput
                  id="settings-keywords"
                  value={form.seoKeywords}
                  onChange={(next) => update("seoKeywords", next)}
                  placeholder="full stack developer, react, node.js"
                  disabled={saving}
                />
              </Field>
            </div>
          </GlassCard>

          <GlassCard contentClassName="p-6" tilt={4}>
            <h2 className="type-subsection-title mb-5 text-foreground">Contact information</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Contact email" htmlFor="settings-email" error={emailError}>
                <Input
                  id="settings-email"
                  type="email"
                  value={form.contactEmail}
                  onChange={(event) => update("contactEmail", event.target.value)}
                  disabled={saving}
                  aria-invalid={Boolean(emailError)}
                />
              </Field>
              <Field label="Contact phone" htmlFor="settings-phone">
                <Input
                  id="settings-phone"
                  value={form.contactPhone}
                  onChange={(event) => update("contactPhone", event.target.value)}
                  disabled={saving}
                />
              </Field>
              <Field label="Contact location" htmlFor="settings-location">
                <Input
                  id="settings-location"
                  value={form.contactLocation}
                  onChange={(event) => update("contactLocation", event.target.value)}
                  disabled={saving}
                />
              </Field>
              <Field label="Availability status" htmlFor="settings-availability">
                <select
                  id="settings-availability"
                  className={selectClassName}
                  value={form.availability}
                  onChange={(event) =>
                    update("availability", event.target.value as SettingsForm["availability"])
                  }
                  disabled={saving}
                >
                  <option value="available">Available</option>
                  <option value="open_to_work">Open to work</option>
                  <option value="not_available">Not available</option>
                </select>
              </Field>
            </div>
          </GlassCard>

          <GlassCard contentClassName="p-6" tilt={4}>
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="type-subsection-title text-foreground">Social links</h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  update("socialLinks", [
                    ...form.socialLinks,
                    { label: "", href: "", platform: "website" },
                  ])
                }
                disabled={saving}
              >
                <Plus aria-hidden="true" />
                Add link
              </Button>
            </div>
            {form.socialLinks.length === 0 ? (
              <p className="type-small text-muted-foreground">No social links configured.</p>
            ) : (
              <ul className="flex flex-col gap-4">
                {form.socialLinks.map((social, index) => (
                  <li key={index} className="grid grid-cols-1 gap-3 rounded-lg border border-border p-4 sm:grid-cols-[1fr_1.5fr_140px_auto] sm:items-end">
                    <Field label="Label" htmlFor={`settings-social-label-${index}`}>
                      <Input
                        id={`settings-social-label-${index}`}
                        value={social.label}
                        onChange={(event) => updateSocial(index, { label: event.target.value })}
                        disabled={saving}
                      />
                    </Field>
                    <Field label="URL" htmlFor={`settings-social-href-${index}`}>
                      <Input
                        id={`settings-social-href-${index}`}
                        value={social.href}
                        onChange={(event) => updateSocial(index, { href: event.target.value })}
                        disabled={saving}
                      />
                    </Field>
                    <Field label="Platform" htmlFor={`settings-social-platform-${index}`}>
                      <select
                        id={`settings-social-platform-${index}`}
                        className={selectClassName}
                        value={social.platform}
                        onChange={(event) => updateSocial(index, { platform: event.target.value })}
                        disabled={saving}
                      >
                        <option value="github">GitHub</option>
                        <option value="linkedin">LinkedIn</option>
                        <option value="x">X</option>
                        <option value="mail">Email</option>
                        <option value="website">Website</option>
                      </select>
                    </Field>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove social link ${index + 1}`}
                      onClick={() =>
                        update(
                          "socialLinks",
                          form.socialLinks.filter((_, itemIndex) => itemIndex !== index),
                        )
                      }
                      disabled={saving}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </GlassCard>

          <GlassCard contentClassName="p-6" tilt={4}>
            <h2 className="type-subsection-title mb-2 text-foreground">Public display preferences</h2>
            <p className="type-small mb-5 text-muted-foreground">
              Choose which sections visitors should see on the public website.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DISPLAY_OPTIONS.map((option) => (
                <CheckboxField
                  key={option.key}
                  id={`settings-${option.key}`}
                  label={option.label}
                  hint={option.hint}
                  checked={Boolean(form[option.key])}
                  onChange={(checked) => update(option.key, checked)}
                  disabled={saving}
                />
              ))}
            </div>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <CheckboxField
                id="settings-maintenance"
                label="Maintenance mode"
                hint="Internal flag for maintenance work."
                checked={form.maintenanceMode}
                onChange={(checked) => update("maintenanceMode", checked)}
                disabled={saving}
              />
              <CheckboxField
                id="settings-analytics"
                label="Analytics tracking"
                hint="Keep public page view tracking enabled."
                checked={form.analyticsEnabled}
                onChange={(checked) => update("analyticsEnabled", checked)}
                disabled={saving}
              />
            </div>
          </GlassCard>

          <div className="sticky bottom-4 z-10 flex justify-end">
            <GlossySliderButton
              type="submit"
              variant="accent"
              disabled={saving}
              icon={
                saving ? (
                  <Spinner size="sm" label="Saving settings" className="text-accent-foreground" />
                ) : (
                  <Save aria-hidden="true" />
                )
              }
            >
              Save settings
            </GlossySliderButton>
          </div>
        </form>
      )}
    </>
  );
}
