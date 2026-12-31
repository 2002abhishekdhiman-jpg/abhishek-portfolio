"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Field } from "@/components/admin/form-field";
import { ImageUploader } from "@/components/admin/image-uploader";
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
type Availability = "available" | "open_to_work" | "not_available";

type ProfileDoc = {
  name?: string;
  title?: string;
  shortBio?: string;
  location?: string;
  email?: string;
  availability?: Availability;
  resumeInfo?: string;
  profileImage?: string;
  socials?: Social[];
  about?: Partial<Record<keyof AboutForm, string>>;
};

type AboutForm = {
  introduction: string;
  background: string;
  developmentInterests: string;
  technicalInterests: string;
  careerGoals: string;
  journey: string;
};

type ProfileForm = {
  name: string;
  title: string;
  shortBio: string;
  location: string;
  email: string;
  availability: Availability;
  resumeInfo: string;
  profileImage: string;
  socials: Social[];
  about: AboutForm;
};

const EMPTY_FORM: ProfileForm = {
  name: "",
  title: "",
  shortBio: "",
  location: "",
  email: "",
  availability: "available",
  resumeInfo: "",
  profileImage: "",
  socials: [],
  about: {
    introduction: "",
    background: "",
    developmentInterests: "",
    technicalInterests: "",
    careerGoals: "",
    journey: "",
  },
};

function fromDoc(doc: ProfileDoc | null): ProfileForm {
  if (!doc) return EMPTY_FORM;
  return {
    name: doc.name ?? "",
    title: doc.title ?? "",
    shortBio: doc.shortBio ?? "",
    location: doc.location ?? "",
    email: doc.email ?? "",
    availability: doc.availability ?? "available",
    resumeInfo: doc.resumeInfo ?? "",
    profileImage: doc.profileImage ?? "",
    socials: doc.socials ?? [],
    about: {
      introduction: doc.about?.introduction ?? "",
      background: doc.about?.background ?? "",
      developmentInterests: doc.about?.developmentInterests ?? "",
      technicalInterests: doc.about?.technicalInterests ?? "",
      careerGoals: doc.about?.careerGoals ?? "",
      journey: doc.about?.journey ?? "",
    },
  };
}

const selectClassName =
  "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50";

export function ProfileManager() {
  const [form, setForm] = useState<ProfileForm>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [fieldError, setFieldError] = useState<Partial<Record<"name" | "title" | "email", string>>>({});

  useEffect(() => {
    let active = true;
    adminApi<ProfileDoc | null>("/admin/profile")
      .then((result) => {
        if (!active) return;
        setForm(fromDoc(result.data));
        setError(null);
        setLoading(false);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(adminErrorMessage(loadError, "The profile could not be loaded."));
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

  function update<K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateSocial(index: number, patch: Partial<Social>) {
    setForm((current) => ({
      ...current,
      socials: current.socials.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: Partial<Record<"name" | "title" | "email", string>> = {};
    if (!form.name.trim()) errors.name = "Name is required.";
    if (!form.title.trim()) errors.title = "Professional title is required.";
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    setFieldError(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    try {
      const result = await adminApi<ProfileDoc>("/admin/profile", {
        method: "PUT",
        body: {
          name: form.name.trim(),
          title: form.title.trim(),
          shortBio: form.shortBio.trim(),
          location: form.location.trim(),
          email: form.email.trim(),
          availability: form.availability,
          resumeInfo: form.resumeInfo.trim(),
          profileImage: form.profileImage,
          socials: form.socials
            .filter((social) => social.label.trim() && social.href.trim())
            .map((social) => ({
              label: social.label.trim(),
              href: social.href.trim(),
              platform: social.platform,
            })),
          about: {
            introduction: form.about.introduction.trim(),
            background: form.about.background.trim(),
            developmentInterests: form.about.developmentInterests.trim(),
            technicalInterests: form.about.technicalInterests.trim(),
            careerGoals: form.about.careerGoals.trim(),
            journey: form.about.journey.trim(),
          },
        },
      });
      setForm(fromDoc(result.data));
      toast.success("Profile saved.");
    } catch (saveError) {
      toast.error(adminErrorMessage(saveError, "The profile could not be saved."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Profile"
        description="Manage the public profile details shown on the portfolio website."
      />

      {loading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : error ? (
        <ErrorState
          title="Profile unavailable"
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
            <h2 className="type-subsection-title mb-5 text-foreground">Basic information</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Name" htmlFor="profile-name" required error={fieldError.name}>
                <Input
                  id="profile-name"
                  value={form.name}
                  onChange={(event) => update("name", event.target.value)}
                  disabled={saving}
                  aria-invalid={Boolean(fieldError.name)}
                />
              </Field>
              <Field label="Professional title" htmlFor="profile-title" required error={fieldError.title}>
                <Input
                  id="profile-title"
                  value={form.title}
                  onChange={(event) => update("title", event.target.value)}
                  disabled={saving}
                  aria-invalid={Boolean(fieldError.title)}
                />
              </Field>
              <Field label="Email" htmlFor="profile-email" error={fieldError.email}>
                <Input
                  id="profile-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                  disabled={saving}
                  aria-invalid={Boolean(fieldError.email)}
                />
              </Field>
              <Field label="Location" htmlFor="profile-location">
                <Input
                  id="profile-location"
                  value={form.location}
                  onChange={(event) => update("location", event.target.value)}
                  placeholder="City, Country"
                  disabled={saving}
                />
              </Field>
              <Field label="Availability status" htmlFor="profile-availability">
                <select
                  id="profile-availability"
                  className={selectClassName}
                  value={form.availability}
                  onChange={(event) => update("availability", event.target.value as Availability)}
                  disabled={saving}
                >
                  <option value="available">Available</option>
                  <option value="open_to_work">Open to work</option>
                  <option value="not_available">Not available</option>
                </select>
              </Field>
              <div className="sm:col-span-2">
                <Field label="Short bio" htmlFor="profile-bio" hint="One or two sentences for the hero and cards.">
                  <Textarea
                    id="profile-bio"
                    rows={3}
                    value={form.shortBio}
                    onChange={(event) => update("shortBio", event.target.value)}
                    disabled={saving}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Resume information" htmlFor="profile-resume-info" hint="Short highlight text shown with the resume section.">
                  <Textarea
                    id="profile-resume-info"
                    rows={3}
                    value={form.resumeInfo}
                    onChange={(event) => update("resumeInfo", event.target.value)}
                    disabled={saving}
                  />
                </Field>
              </div>
            </div>
          </GlassCard>

          <GlassCard contentClassName="p-6" tilt={4}>
            <h2 className="type-subsection-title mb-5 text-foreground">Profile image</h2>
            <div className="max-w-sm">
              <ImageUploader
                value={form.profileImage}
                onChange={(url) => update("profileImage", url)}
              />
            </div>
          </GlassCard>

          <GlassCard contentClassName="p-6" tilt={4}>
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="type-subsection-title text-foreground">Social links</h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => update("socials", [...form.socials, { label: "", href: "", platform: "website" }])}
                disabled={saving}
              >
                <Plus aria-hidden="true" />
                Add link
              </Button>
            </div>
            {form.socials.length === 0 ? (
              <p className="type-small text-muted-foreground">No social links yet.</p>
            ) : (
              <ul className="flex flex-col gap-4">
                {form.socials.map((social, index) => (
                  <li key={index} className="grid grid-cols-1 gap-3 rounded-lg border border-border p-4 sm:grid-cols-[1fr_1.5fr_140px_auto] sm:items-end">
                    <Field label="Label" htmlFor={`social-label-${index}`}>
                      <Input
                        id={`social-label-${index}`}
                        value={social.label}
                        onChange={(event) => updateSocial(index, { label: event.target.value })}
                        placeholder="GitHub"
                        disabled={saving}
                      />
                    </Field>
                    <Field label="URL" htmlFor={`social-href-${index}`}>
                      <Input
                        id={`social-href-${index}`}
                        value={social.href}
                        onChange={(event) => updateSocial(index, { href: event.target.value })}
                        placeholder="https://github.com/username"
                        disabled={saving}
                      />
                    </Field>
                    <Field label="Platform" htmlFor={`social-platform-${index}`}>
                      <select
                        id={`social-platform-${index}`}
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
                        update("socials", form.socials.filter((_, itemIndex) => itemIndex !== index))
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
            <h2 className="type-subsection-title mb-5 text-foreground">About section</h2>
            <div className="grid grid-cols-1 gap-5">
              {(
                [
                  ["introduction", "Introduction"],
                  ["background", "Background"],
                  ["developmentInterests", "Development interests"],
                  ["technicalInterests", "Technical interests"],
                  ["careerGoals", "Career goals"],
                  ["journey", "Journey"],
                ] as const
              ).map(([key, label]) => (
                <Field key={key} label={label} htmlFor={`about-${key}`}>
                  <Textarea
                    id={`about-${key}`}
                    rows={3}
                    value={form.about[key]}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        about: { ...current.about, [key]: event.target.value },
                      }))
                    }
                    disabled={saving}
                  />
                </Field>
              ))}
            </div>
          </GlassCard>

          <div className="sticky bottom-4 z-10 flex justify-end">
            <GlossySliderButton
              type="submit"
              variant="accent"
              disabled={saving}
              icon={
                saving ? (
                  <Spinner size="sm" label="Saving profile" className="text-accent-foreground" />
                ) : (
                  <Save aria-hidden="true" />
                )
              }
            >
              Save profile
            </GlossySliderButton>
          </div>
        </form>
      )}
    </>
  );
}
