import { apiGet } from "@/lib/api-client";
import type { GitHubContributions, GitHubEvent, GitHubRepo, GitHubUser } from "@/types/github";

export type GitHubUserResult = {
  user: GitHubUser | null;
  error?: string;
};

export type GitHubReposResult = {
  repos: GitHubRepo[];
  error?: string;
};

export type GitHubActivityResult = {
  events: GitHubEvent[];
  error?: string;
};

export type GitHubContributionsResult = {
  contributions: GitHubContributions | null;
  error?: string;
};

export async function getGitHubUser(): Promise<GitHubUserResult> {
  try {
    const result = await apiGet<GitHubUserResult>("/github/user");
    return { user: result.user ?? null, error: result.error };
  } catch (error) {
    return { user: null, error: error instanceof Error ? error.message : "Request failed" };
  }
}

export async function getGitHubRepos(): Promise<GitHubReposResult> {
  try {
    const result = await apiGet<GitHubReposResult>("/github/repos");
    return { repos: result.repos ?? [], error: result.error };
  } catch (error) {
    return { repos: [], error: error instanceof Error ? error.message : "Request failed" };
  }
}

export async function getGitHubActivity(): Promise<GitHubActivityResult> {
  try {
    const result = await apiGet<GitHubActivityResult>("/github/activity");
    return { events: result.events ?? [], error: result.error };
  } catch (error) {
    return { events: [], error: error instanceof Error ? error.message : "Request failed" };
  }
}

export async function getGitHubContributions(): Promise<GitHubContributionsResult> {
  try {
    const result = await apiGet<GitHubContributionsResult>("/github/contributions");
    return { contributions: result.contributions ?? null, error: result.error };
  } catch (error) {
    return { contributions: null, error: error instanceof Error ? error.message : "Request failed" };
  }
}
