import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { GitBranch, Star, GitFork, ExternalLink, Calendar, MapPin, Briefcase, Globe, AtSign } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import React, { Suspense } from "react";
import { ContentSkeleton } from "@/components/layout/content-skeleton";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { GlassCard } from "@/components/ui/glass-card";
import dynamic from "next/dynamic";

const ContributionSkyline = dynamic(() =>
  import("@/components/ui/contribution-skyline"),
);
import { PageHeader } from "@/features/shared/page-header";
import { getGitHubContributions, getGitHubRepos, getGitHubUser } from "@/services/github-service";
import type { GitHubContributions, GitHubRepo } from "@/types/github";

export const metadata: Metadata = {
  title: "GitHub",
  description: "GitHub profile and repositories for Abhishek Dhiman.",
};

function formatDate(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ensureUrl(value: string | null) {
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  return `https://${value}`;
}

async function GitHubContent() {
  "use cache";
  cacheLife("minutes");

  const [userResult, reposResult, contributionsResult] = await Promise.all([
    getGitHubUser(),
    getGitHubRepos(),
    getGitHubContributions(),
  ]);

  const user = userResult.user;
  const repos = reposResult.repos;
  const contributions = contributionsResult.contributions;

  const totalStars = repos.reduce((sum, repo) => sum + repo.stars, 0);
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks, 0);
  const languageCounts = repos.reduce<Record<string, number>>((counts, repo) => {
    if (repo.language) {
      counts[repo.language] = (counts[repo.language] ?? 0) + 1;
    }
    return counts;
  }, {});
  const topLanguages = Object.entries(languageCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  return (
    <div className="flex flex-col gap-10">
      {userResult.error && !user ? (
        <GlassCard tilt={4}>
          <EmptyState
            icon={GitBranch}
            title="GitHub profile unavailable"
            description={userResult.error}
          />
        </GlassCard>
      ) : null}

      {user ? (
        <GlassCard tilt={4} contentClassName="p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <img
              src={user.avatarUrl}
              alt={`${user.name ?? user.login} GitHub avatar`}
              width={96}
              height={96}
              loading="lazy"
              decoding="async"
              className="size-24 rounded-full border border-border object-cover"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <div>
                <h2 className="type-subsection-title text-foreground">
                  {user.name || user.login}
                </h2>
                <p className="type-small text-muted-foreground">@{user.login}</p>
                {user.bio ? (
                  <p className="mt-2 type-body text-muted-foreground">{user.bio}</p>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span>{user.publicRepos} repositories</span>
                <span>{user.followers} followers</span>
                <span>{user.following} following</span>
                <span>{user.publicGists} gists</span>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={user.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground transition-colors hover:border-accent/50"
                >
                  <FaGithub aria-hidden="true" className="size-4" />
                  Open GitHub
                  <ExternalLink aria-hidden="true" className="size-3.5" />
                </a>
                {ensureUrl(user.blog) ? (
                  <a
                    href={ensureUrl(user.blog)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Globe aria-hidden="true" className="size-4" />
                    Website
                  </a>
                ) : null}
                {user.twitterUsername ? (
                  <a
                    href={`https://twitter.com/${user.twitterUsername}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <AtSign aria-hidden="true" className="size-4" />
                    @{user.twitterUsername}
                  </a>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                {user.location ? (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin aria-hidden="true" className="size-4" />
                    {user.location}
                  </span>
                ) : null}
                {user.company ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase aria-hidden="true" className="size-4" />
                    {user.company}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1.5">
                  <Calendar aria-hidden="true" className="size-4" />
                  Joined {formatDate(user.createdAt)}
                </span>
                <span>Updated {formatDate(user.updatedAt)}</span>
                {user.hireable ? <span>Open to work</span> : null}
              </div>
            </div>
          </div>
        </GlassCard>
      ) : null}

      {contributionsResult.error && !contributions ? (
        <GlassCard tilt={4}>
          <EmptyState
            icon={GitBranch}
            title="Contributions unavailable"
            description={contributionsResult.error}
          />
        </GlassCard>
      ) : null}

      {contributions ? (
        <ContributionSkyline
          data={contributions.weeks.flatMap((week) =>
            week.days.map((day) => ({ date: day.date, count: day.count })),
          )}
        />
      ) : null}

      <section className="flex flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Repositories" value={String(user?.publicRepos ?? repos.length)} />
          <StatCard label="Total stars" value={String(totalStars)} />
          <StatCard label="Total forks" value={String(totalForks)} />
          <StatCard label="Followers" value={String(user?.followers ?? 0)} />
        </div>

        {topLanguages.length > 0 ? (
          <GlassCard tilt={4} contentClassName="p-5">
            <h3 className="type-subsection-title text-foreground">Languages</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {topLanguages.map(([language, count]) => (
                <span
                  key={language}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-muted-foreground"
                >
                  {language}
                  <span className="text-foreground">{count}</span>
                </span>
              ))}
            </div>
          </GlassCard>
        ) : null}
      </section>

      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="type-section-title text-foreground">Repositories</h2>
          <p className="type-body text-muted-foreground">
            Public repositories sorted by most recently updated.
          </p>
        </div>

        {reposResult.error ? (
          <GlassCard tilt={4}>
            <EmptyState icon={GitBranch} title="Repositories unavailable" description={reposResult.error} />
          </GlassCard>
        ) : repos.length === 0 ? (
          <GlassCard tilt={4}>
            <EmptyState
              icon={GitBranch}
              title="No repositories"
              description="Public repositories will appear here once they are available."
            />
          </GlassCard>
        ) : (
          <div className="flex flex-col gap-5">
            {repos.map((repo: GitHubRepo) => (
              <GlassCard key={repo.id} tilt={4} contentClassName="flex h-full flex-col gap-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <a
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="type-subsection-title text-foreground transition-colors hover:text-accent"
                  >
                    {repo.name}
                  </a>
                  <div className="flex shrink-0 flex-wrap gap-2 text-xs text-muted-foreground">
                    {repo.fork ? <span className="rounded-full border border-border px-2 py-0.5">Fork</span> : null}
                    {repo.archived ? (
                      <span className="rounded-full border border-border px-2 py-0.5">Archived</span>
                    ) : null}
                  </div>
                </div>

                <p className="type-small flex-1 text-muted-foreground">
                  {repo.description || "No description provided."}
                </p>

                {repo.topics.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {repo.topics.slice(0, 6).map((topic) => (
                      <span
                        key={topic}
                        className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                  {repo.language ? (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2.5 rounded-full bg-accent" />
                      {repo.language}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1.5">
                    <Star aria-hidden="true" className="size-4" />
                    {repo.stars}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <GitFork aria-hidden="true" className="size-4" />
                    {repo.forks}
                  </span>
                  <span>Updated {formatDate(repo.updatedAt)}</span>
                </div>

                {repo.homepage ? (
                  <a
                    href={ensureUrl(repo.homepage)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline"
                  >
                    Live site
                    <ExternalLink aria-hidden="true" className="size-3.5" />
                  </a>
                ) : null}
              </GlassCard>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

const StatCard = React.memo(function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <GlassCard tilt={3} contentClassName="p-4">
      <p className="type-label text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-foreground">{value}</p>
    </GlassCard>
  );
});

export default function GitHubPage() {
  return (
    <>
      <PageHeader
        eyebrow="GitHub"
        title="Code and repositories"
        description="My GitHub profile and public repositories."
      />
      <Container className="py-14 lg:py-20">
        <Suspense fallback={<ContentSkeleton cards={4} />}>
          <GitHubContent />
        </Suspense>
      </Container>
    </>
  );
}
