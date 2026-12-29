import type { Request, Response } from "express";
import { z } from "zod";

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

export async function fetchGitHubRepos(
  username: string,
  callbackUrl?: string
): Promise<{
  success: boolean;
  repos: Array<{
    name: string;
    description: string | null;
    language: string | null;
    stars: number;
    fork: boolean;
    htmlUrl: string;
  }>;
  error?: string;
}> {
  try {
    const cacheKey = getCacheKey(username, "repos");
    const cached = githubCache.get(cacheKey);

    if (cached && isCacheValid(cached.timestamp)) {
      return {
        success: true,
        repos: cached.data as Array<{
          name: string;
          description: string | null;
          language: string | null;
          stars: number;
          fork: boolean;
          htmlUrl: string;
        }>,
      };
    }

    // Handle rate limiting headers
    const reposUrl = `${GITHUB_API_BASE}/users/${username}/repos?per_page=100&sort=updated&direction=desc`;
    const reposResp = await fetch(reposUrl, {
      headers: {
        Accept: "application/vnd.github.v3+json",
        ...(process.env.GITHUB_API_TOKEN ? { Authorization: `token ${process.env.GITHUB_API_TOKEN}` } : {}),
      },
    });

    if (reposResp.status === 403) {
      const rateLimitReset = reposResp.headers.get("x-ratelimit-reset");
      return {
        success: false,
        repos: [],
        error: rateLimitReset
          ? `GitHub API rate limit exceeded. Reset at ${new Date(
              Number(rateLimitReset) * 1000
            ).toLocaleString()}`
          : "GitHub API rate limit exceeded",
      };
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
      name: string;
      description: string | null;
      language: string | null;
      stargazers_count: number;
      fork: boolean;
      html_url: string;
    }>;

    const repos = reposData.map((repo) => ({
      name: repo.name,
      description: repo.description ?? null,
      language: repo.language ?? null,
      stars: repo.stargazers_count,
      fork: repo.fork,
      htmlUrl: repo.html_url,
    }));

    // Cache the result
    githubCache.set(cacheKey, {
      data: repos,
      timestamp: Date.now(),
    });

    return {
      success: true,
      repos,
    };
  } catch (error) {
    return {
      success: false,
      repos: [],
      error: error instanceof Error ? error.message : "Unknown GitHub API error",
    };
  }
}

export async function fetchGitHubPublicActivity(
  username: string
): Promise<{
  success: boolean;
  events: Array<{
    type: string;
    repo: string;
    payload: unknown;
    createdAt: string;
  }>;
  error?: string;
}> {
  try {
    const cacheKey = getCacheKey(username, "activity");
    const cached = githubCache.get(cacheKey);

    if (cached && isCacheValid(cached.timestamp)) {
      return {
        success: true,
        events: cached.data as Array<{
          type: string;
          repo: string;
          payload: unknown;
          createdAt: string;
        }>,
      };
    }

    const activityUrl = `${GITHUB_API_BASE}/users/${username}/events/public?per_page=30`;
    const activityResp = await fetch(activityUrl, {
      headers: {
        Accept: "application/vnd.github.v3+json",
        ...(process.env.GITHUB_API_TOKEN ? { Authorization: `token ${process.env.GITHUB_API_TOKEN}` } : {}),
      },
    });

    if (activityResp.status === 403) {
      const rateLimitReset = activityResp.headers.get("x-ratelimit-reset");
      return {
        success: false,
        events: [],
        error: rateLimitReset
          ? `GitHub API rate limit exceeded. Reset at ${new Date(
              Number(rateLimitReset) * 1000
            ).toLocaleString()}`
          : "GitHub API rate limit exceeded",
      };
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
      type: string;
      repo: { name: string };
      payload: unknown;
      created_at: string;
    }>;

    const events = eventsData.map((event) => ({
      type: event.type,
      repo: event.repo?.name ?? "unknown",
      payload: event.payload,
      createdAt: event.created_at,
    }));

    // Cache the result
    githubCache.set(cacheKey, {
      data: events,
      timestamp: Date.now(),
    });

    return {
      success: true,
      events,
    };
  } catch (error) {
    return {
      success: false,
      events: [],
      error: error instanceof Error ? error.message : "Unknown GitHub API error",
    };
  }
}

export async function fetchGitHubUserInfo(
  username: string
): Promise<{
  success: boolean;
  user: {
    login: string;
    name: string | null;
    bio: string | null;
    avatarUrl: string;
    htmlUrl: string;
    publicRepos: number;
    followers: number;
    following: number;
  };
  error?: string;
}> {
  try {
    const cacheKey = getCacheKey(username, "user");
    const cached = githubCache.get(cacheKey);

    if (cached && isCacheValid(cached.timestamp)) {
      return {
        success: true,
        user: cached.data as {
          login: string;
          name: string | null;
          bio: string | null;
          avatarUrl: string;
          htmlUrl: string;
          publicRepos: number;
          followers: number;
          following: number;
        },
      };
    }

    const userUrl = `${GITHUB_API_BASE}/users/${username}`;
    const userResp = await fetch(userUrl, {
      headers: {
        Accept: "application/vnd.github.v3+json",
        ...(process.env.GITHUB_API_TOKEN ? { Authorization: `token ${process.env.GITHUB_API_TOKEN}` } : {}),
      },
    });

    if (userResp.status === 404) {
      return {
        success: false,
        user: {} as any,
        error: `GitHub user "${username}" not found`,
      };
    }

    if (userResp.status === 403) {
      const rateLimitReset = userResp.headers.get("x-ratelimit-reset");
      return {
        success: false,
        user: {} as any,
        error: rateLimitReset
          ? `GitHub API rate limit exceeded. Reset at ${new Date(
              Number(rateLimitReset) * 1000
            ).toLocaleString()}`
          : "GitHub API rate limit exceeded",
      };
    }

    if (!userResp.ok) {
      const errBody = await userResp.text();
      return {
        success: false,
        user: {} as any,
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
      followers: number;
      following: number;
    };

    const user = {
      login: userData.login,
      name: userData.name ?? null,
      bio: userData.bio ?? null,
      avatarUrl: userData.avatar_url,
      htmlUrl: userData.html_url,
      publicRepos: userData.public_repos,
      followers: userData.followers,
      following: userData.following,
    };

    // Cache the result
    githubCache.set(cacheKey, {
      data: user,
      timestamp: Date.now(),
    });

    return {
      success: true,
      user,
    };
  } catch (error) {
    return {
      success: false,
      user: {} as any,
      error: error instanceof Error ? error.message : "Unknown GitHub API error",
    };
  }
}