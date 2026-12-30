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
