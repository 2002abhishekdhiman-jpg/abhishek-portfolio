import { Award, ExternalLink } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import type { CertificationEntry } from "@/types/portfolio";

export function CertificationList({
  entries,
}: {
  entries: CertificationEntry[];
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {entries.map((entry) => (
        <GlassCard key={entry.id} tilt={3} contentClassName="flex flex-col gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent"
            >
              <Award className="size-5" />
            </span>
            <div className="min-w-0">
              <h3 className="type-subsection-title text-foreground">
                {entry.title}
              </h3>
              <p className="type-small text-accent">{entry.issuer}</p>
            </div>
          </div>

          <p className="type-label text-muted-foreground">
            Issued {entry.issueDate}
            {entry.expiryDate ? ` · Expires ${entry.expiryDate}` : ""}
          </p>

          {entry.summary ? (
            <p className="type-body text-muted-foreground">{entry.summary}</p>
          ) : null}

          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2">
            {entry.credentialId ? (
              <span className="type-small text-muted-foreground">
                Credential ID: {entry.credentialId}
              </span>
            ) : null}
            {entry.credentialUrl ? (
              <a
                href={entry.credentialUrl}
                target="_blank"
                rel="noreferrer"
                className="type-small inline-flex items-center gap-1 text-accent underline-offset-4 hover:underline"
              >
                View credential
                <ExternalLink aria-hidden="true" className="size-3.5" />
              </a>
            ) : null}
          </div>
        </GlassCard>
      ))}
    </div>
  );
}
