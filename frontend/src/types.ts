export type AppRoute =
  | 'landing'
  | 'contribute'
  | 'collaborate'
  | 'create-project'
  | 'my-work'
  | 'profile'
  | 'portfolio'
  | 'admin';

export type UserRole = 'student' | 'admin' | 'visitor';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Hard';
export type RoleCategory = 'Development' | 'Design' | 'Testing' | 'Marketing' | 'Content Creation';
export type ProjectStatus = 'Recruiting' | 'Closed' | 'Completed';
export type ClaimStatus = 'Verified' | 'Pending' | 'Rejected';

export interface RepositoryItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  techStack: string[];
  stars: number;
  openIssuesCount: number;
  lastActive: string;
  guidelinesSummary: string;
  guidelinesUrl: string;
  license: string;
  maintainerOrg: string;
  url: string;
}

export interface IssueItem {
  id: string;
  repoId: string;
  repoSlug: string;
  number: number;
  title: string;
  summary: string;
  fullDescription: string;
  difficulty: Difficulty;
  skills: string[];
  reviewerName: string;
  reviewerHandle: string;
  reviewerSla: string;
  createdAt: string;
  estimatedHours: string;
  githubUrl: string;
  whereToStart: {
    files: string[];
    steps: string[];
  };
  isClosed?: boolean;
}

export interface ProjectRole {
  id: string;
  category: RoleCategory;
  title: string;
  skills: string[];
  spotsNeeded: number;
  spotsFilled: number;
}

export interface TeamMember {
  id: string;
  name: string;
  handle: string;
  college: string;
  roleTitle: string;
  isOwner?: boolean;
  shareContact: boolean;
  contactLine?: string;
}

export interface ProjectApplicant {
  id: string;
  name: string;
  handle: string;
  college: string;
  roleId: string;
  roleTitle: string;
  message: string;
  portfolioUrl?: string;
  appliedAt: string;
  status: 'Pending' | 'Accepted' | 'Declined';
}

export interface CollabProject {
  id: string;
  title: string;
  pitch: string;
  description: string;
  status: ProjectStatus;
  ownerId: string;
  ownerName: string;
  ownerHandle: string;
  ownerCollege: string;
  targetSize: number;
  createdAt: string;
  roles: ProjectRole[];
  members: TeamMember[];
  applicants: ProjectApplicant[];
  milestones: string[];
}

export interface PRClaim {
  id: string;
  prUrl: string;
  repoSlug: string;
  prNumber: number;
  title: string;
  submittedAt: string;
  status: ClaimStatus;
  feedback: string;
  authorMatches: boolean;
  mergedOnGitHub: boolean;
  additions: number;
  deletions: number;
  portfolioSummary: string;
  showOnPortfolio: boolean;
}

export interface NotificationItem {
  id: string;
  category: 'team' | 'pr' | 'review';
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  targetRoute: AppRoute;
}

export interface PendingSubmission {
  id: string;
  repoUrl: string;
  issueUrl: string;
  repoSlug: string;
  issueTitle: string;
  summary: string;
  submittedBy: string;
  submittedAt: string;
  suggestedDifficulty: Difficulty;
  suggestedTags: string[];
  duplicateWarning?: string;
  issueState: 'open' | 'closed';
  note?: string;
}

export interface CsvImportRow {
  id: string;
  repoSlug: string;
  issueNumber: number;
  issueTitle: string;
  skills: string[];
  difficulty: Difficulty;
  validation: 'valid' | 'duplicate' | 'closed';
  detail: string;
}

export interface ModerationReport {
  id: string;
  type: 'Listing Report' | 'PR Audit Dispute';
  subject: string;
  reporter: string;
  reason: string;
  createdAt: string;
  status: 'Open' | 'Resolved';
}

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  githubHandle: string;
  college: string;
  graduationYear: string;
  bio: string;
  skills: string[];
  githubUrl: string;
  linkedinUrl: string;
  websiteUrl: string;
  isPublic: boolean;
  visibility: {
    education: boolean;
    bio: boolean;
    skills: boolean;
    links: boolean;
    contributions: boolean;
    projects: boolean;
  };
  completedProjectsOnPortfolio: {
    id: string;
    title: string;
    role: string;
    teamSize: number;
    outcome: string;
    skills: string[];
    showOnPortfolio: boolean;
  }[];
}
