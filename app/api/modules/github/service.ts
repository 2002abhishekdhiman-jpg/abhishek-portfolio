import { env } from "../../config/env";

const GITHUB_API_BASE = "https://api.github.com";

const cacheDuration = 5 * 60 * 1000; // 5 minutes

// In-memory cache (process-level, suitable for single-instance deployment)
const githubCache = new Map<string, { data: unknown; timestamp: number }>();

function isCacheValid(timestamp: number): boolean {
  return Date.now() - timestamp < cacheDuration;
}

function getCacheKey(username: string, path: string): string {
  return `${username}:${path}`;
}

function githubHeaders(): Record<string, string> {
  const token = env.GITHUB_TOKEN || env.GITHUB_API_TOKEN;
  return {
    Accept: "application/vnd.github+json",
    "User-Agent": "abhishek-portfolio",
    "X-GitHub-Api-Version": "2022-11-28",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function rateLimitError(resp: Response): string | null {
  if (resp.status === 403 || resp.status === 429) {
    const remaining = resp.headers.get("x-ratelimit-remaining");
    if (resp.status === 429 || remaining === "0") {
      const rateLimitReset = resp.headers.get("x-ratelimit-reset");
      return rateLimitReset
        ? `GitHub API rate limit exceeded. Reset at ${new Date(
            Number(rateLimitReset) * 1000,
          ).toLocaleString()}`
        : "GitHub API rate limit exceeded";
    }
  }
  return null;
}

export type GitHubRepo = {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  watchers: number;
  openIssues: number;
  fork: boolean;
  archived: boolean;
  htmlUrl: string;
  homepage: string | null;
  topics: string[];
  defaultBranch: string;
  size: number;
  updatedAt: string;
  pushedAt: string | null;
  createdAt: string;
};

export type GitHubEvent = {
  id: string;
  type: string;
  repo: string;
  repoUrl: string;
  payload: unknown;
  createdAt: string;
};

export type GitHubUser = {
  login: string;
  name: string | null;
  bio: string | null;
  avatarUrl: string;
  htmlUrl: string;
  publicRepos: number;
  publicGists: number;
  followers: number;
  following: number;
  location: string | null;
  company: string | null;
  blog: string | null;
  twitterUsername: string | null;
  hireable: boolean | null;
  createdAt: string;
  updatedAt: string;
};

export async function fetchGitHubRepos(username: string): Promise<{
  success: boolean;
  repos: GitHubRepo[];
  error?: string;
}> {
  try {
    const cacheKey = getCacheKey(username, "repos");
    const cached = githubCache.get(cacheKey);
    if (cached && isCacheValid(cached.timestamp)) {
      return { success: true, repos: cached.data as GitHubRepo[] };
    }

    const reposUrl = `${GITHUB_API_BASE}/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated&direction=desc`;
    const reposResp = await fetch(reposUrl, { headers: githubHeaders() });

    const rateError = rateLimitError(reposResp);
    if (rateError) {
      return { success: false, repos: [], error: rateError };
    }

    if (reposResp.status === 404) {
      return { success: false, repos: [], error: `GitHub user "${username}" not found` };
    }

    if (!reposResp.ok) {
      const errBody = await reposResp.text();
      return {
        success: false,
        repos: [],
        error: `GitHub API error: ${reposResp.status} ${errBody.substring(0, 200)}`,
      };
    }

    const reposData = (await reposResp.json()) as Array<{
      id: number;
      name: string;
      full_name: string;
      description: string | null;
      language: string | null;
      stargazers_count: number;
      forks_count: number;
      watchers_count: number;
      open_issues_count: number;
      fork: boolean;
      archived: boolean;
      html_url: string;
      homepage: string | null;
      topics?: string[];
      default_branch: string;
      size: number;
      updated_at: string;
      pushed_at: string | null;
      created_at: string;
    }>;

    const repos: GitHubRepo[] = reposData.map((repo) => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description ?? null,
      language: repo.language ?? null,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      watchers: repo.watchers_count,
      openIssues: repo.open_issues_count,
      fork: repo.fork,
      archived: repo.archived,
      htmlUrl: repo.html_url,
      homepage: repo.homepage || null,
      topics: repo.topics ?? [],
      defaultBranch: repo.default_branch,
      size: repo.size,
      updatedAt: repo.updated_at,
      pushedAt: repo.pushed_at,
      createdAt: repo.created_at,
    }));

    githubCache.set(cacheKey, { data: repos, timestamp: Date.now() });
    return { success: true, repos };
  } catch (error) {
    return {
      success: false,
      repos: [],
      error: error instanceof Error ? error.message : "Unknown GitHub API error",
    };
  }
}

export async function fetchGitHubPublicActivity(username: string): Promise<{
  success: boolean;
  events: GitHubEvent[];
  error?: string;
}> {
  try {
    const cacheKey = getCacheKey(username, "activity");
    const cached = githubCache.get(cacheKey);
    if (cached && isCacheValid(cached.timestamp)) {
      return { success: true, events: cached.data as GitHubEvent[] };
    }

    const activityUrl = `${GITHUB_API_BASE}/users/${encodeURIComponent(username)}/events/public?per_page=30`;
    const activityResp = await fetch(activityUrl, { headers: githubHeaders() });

    const rateError = rateLimitError(activityResp);
    if (rateError) {
      return { success: false, events: [], error: rateError };
    }

    if (!activityResp.ok) {
      const errBody = await activityResp.text();
      return {
        success: false,
        events: [],
        error: `GitHub API error: ${activityResp.status} ${errBody.substring(0, 200)}`,
      };
    }

    const eventsData = (await activityResp.json()) as Array<{
      id: string;
      type: string;
      repo: { name: string; url?: string };
      payload: unknown;
      created_at: string;
    }>;

    const events: GitHubEvent[] = eventsData.map((event) => ({
      id: event.id,
      type: event.type,
      repo: event.repo?.name ?? "unknown",
      repoUrl: event.repo?.name
        ? `https://github.com/${event.repo.name}`
        : "https://github.com",
      payload: event.payload,
      createdAt: event.created_at,
    }));

    githubCache.set(cacheKey, { data: events, timestamp: Date.now() });
    return { success: true, events };
  } catch (error) {
    return {
      success: false,
      events: [],
      error: error instanceof Error ? error.message : "Unknown GitHub API error",
    };
  }
}

export async function fetchGitHubUserInfo(username: string): Promise<{
  success: boolean;
  user: GitHubUser | null;
  error?: string;
}> {
  try {
    const cacheKey = getCacheKey(username, "user");
    const cached = githubCache.get(cacheKey);
    if (cached && isCacheValid(cached.timestamp)) {
      return { success: true, user: cached.data as GitHubUser };
    }

    const userUrl = `${GITHUB_API_BASE}/users/${encodeURIComponent(username)}`;
    const userResp = await fetch(userUrl, { headers: githubHeaders() });

    if (userResp.status === 404) {
      return { success: false, user: null, error: `GitHub user "${username}" not found` };
    }

    const rateError = rateLimitError(userResp);
    if (rateError) {
      return { success: false, user: null, error: rateError };
    }

    if (!userResp.ok) {
      const errBody = await userResp.text();
      return {
        success: false,
        user: null,
        error: `GitHub API error: ${userResp.status} ${errBody.substring(0, 200)}`,
      };
    }

    const userData = (await userResp.json()) as {
      login: string;
      name: string | null;
      bio: string | null;
      avatar_url: string;
      html_url: string;
      public_repos: number;
      public_gists: number;
      followers: number;
      following: number;
      location: string | null;
      company: string | null;
      blog: string | null;
      twitter_username: string | null;
      hireable: boolean | null;
      created_at: string;
      updated_at: string;
    };

    const user: GitHubUser = {
      login: userData.login,
      name: userData.name ?? null,
      bio: userData.bio ?? null,
      avatarUrl: userData.avatar_url,
      htmlUrl: userData.html_url,
      publicRepos: userData.public_repos,
      publicGists: userData.public_gists,
      followers: userData.followers,
      following: userData.following,
      location: userData.location ?? null,
      company: userData.company ?? null,
      blog: userData.blog || null,
      twitterUsername: userData.twitter_username ?? null,
      hireable: userData.hireable,
      createdAt: userData.created_at,
      updatedAt: userData.updated_at,
    };

    githubCache.set(cacheKey, { data: user, timestamp: Date.now() });
    return { success: true, user };
  } catch (error) {
    return {
      success: false,
      user: null,
      error: error instanceof Error ? error.message : "Unknown GitHub API error",
    };
  }
}

export type GitHubContributionDay = {
  date: string;
  count: number;
  color: string;
  weekday: number;
};

export type GitHubContributionWeek = {
  days: GitHubContributionDay[];
};

export type GitHubContributions = {
  totalContributions: number;
  weeks: GitHubContributionWeek[];
};

export async function fetchGitHubContributions(username: string): Promise<{
  success: boolean;
  contributions: GitHubContributions | null;
  error?: string;
}> {
  try {
    const cacheKey = getCacheKey(username, "contributions");
    const cached = githubCache.get(cacheKey);
    if (cached && isCacheValid(cached.timestamp)) {
      return { success: true, contributions: cached.data as GitHubContributions };
    }

    const token = env.GITHUB_TOKEN || env.GITHUB_API_TOKEN;
    if (!token) {
      return {
        success: false,
        contributions: null,
        error: "GitHub token is required to fetch contributions",
      };
    }

    const query = `
      query($login: String!) {
        user(login: $login) {
          contributionsCollection {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  date
                  contributionCount
                  color
                  weekday
                }
              }
            }
          }
        }
      }
    `;

    const resp = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "abhishek-portfolio",
      },
      body: JSON.stringify({ query, variables: { login: username } }),
    });

    if (resp.status === 404) {
      return {
        success: false,
        contributions: null,
        error: `GitHub user "${username}" not found`,
      };
    }

    if (!resp.ok) {
      const errBody = await resp.text();
      return {
        success: false,
        contributions: null,
        error: `GitHub API error: ${resp.status} ${errBody.substring(0, 200)}`,
      };
    }

    const json = (await resp.json()) as {
      data?: {
        user?: {
          contributionsCollection?: {
            contributionCalendar?: {
              totalContributions: number;
              weeks: Array<{
                contributionDays: Array<{
                  date: string;
                  contributionCount: number;
                  color: string;
                  weekday: number;
                }>;
              }>;
            };
          };
        };
      };
      errors?: Array<{ message: string }>;
    };

    if (json.errors && json.errors.length > 0) {
      return {
        success: false,
        contributions: null,
        error: json.errors.map((e) => e.message).join("; "),
      };
    }

    const calendar = json.data?.user?.contributionsCollection?.contributionCalendar;
    if (!calendar) {
      return {
        success: false,
        contributions: null,
        error: `GitHub user "${username}" not found`,
      };
    }

    const contributions: GitHubContributions = {
      totalContributions: calendar.totalContributions,
      weeks: calendar.weeks.map((week) => ({
        days: week.contributionDays.map((day) => ({
          date: day.date,
          count: day.contributionCount,
          color: day.color,
          weekday: day.weekday,
        })),
      })),
    };

    githubCache.set(cacheKey, { data: contributions, timestamp: Date.now() });
    return { success: true, contributions };
  } catch (error) {
    return {
      success: false,
      contributions: null,
      error: error instanceof Error ? error.message : "Unknown GitHub API error",
    };
  }
}
