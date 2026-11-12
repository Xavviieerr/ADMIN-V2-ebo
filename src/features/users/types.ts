export type AdminData = {
  approvedBy: string;
  createdAt: string;
  createdBy: string;
  id: string;
  isActive: boolean;
  permissions: {
    add_media: boolean;
    add_word: boolean;
    create_province: boolean;
    create_user: boolean;
    delete_media: boolean;
    delete_province: boolean;
    delete_user: boolean;
    delete_word: boolean;
    edit_province: boolean;
    edit_user: boolean;
    edit_word: boolean;
    moderate_word: boolean;
    view_province: boolean;
    view_user: boolean;
    view_word: boolean;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rejectionReason: any | null;
  status:
    | "active"
    | "approved"
    | "pending"
    | "inactive"
    | "suspended"
    | "rejected";
  updatedAt: string;
  user: {
    DOB: string | null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    activityMilestones: any;
    createdAt: string;
    email: string;
    emailVerificationExpires: string | null;
    emailVerificationToken: string | null;
    firstName: string;
    gender: string;
    id: string;
    isActive: boolean;
    isApproved: boolean;
    isDeleted: boolean;
    isEmailVerified: boolean;
    isOtpVerified: boolean;
    isVerified: boolean;
    lastLogin: string;
    lastLoginAt: string | null;
    lastName: string;
    loginAttempts: {
      count: number;
      lastAttempt: string;
    };
    loginHistory: {
      date: string;
      ipAddress: string;
      userAgent: string;
    }[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    otpAttempts: any | null;
    otpExpires: string | null;
    otpToken: string | null;
    password: string;
    profilePicturePublicId: string | null;
    profilePictureUrl: string | null;
    province: string | null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    refreshTokens: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resetAttempts: any | null;
    resetToken: string | null;
    resetTokenExpires: string | null;
    role: string;
    securityAuditLog: never[];
    status: string;
    suspensionReason: string | null;
    termsAcceptedAt: string | null;
    termsAcceptedIp: string | null;
    termsVersion: string | null;
    totalActiveDays: number;
    town: string | null;
    updatedAt: string;
    username: string;
  };
  userId: string;
};

export type UserData = {
  DOB: string | null;
  activityStats?: {
    totalLogins: number;
    lastLogin: string;
    totalActiveDays: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    activityMilestones: any;
  };
  contributionCount?: number;
  createdAt: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dailyActivities?: any[];
  email: string;
  favoriteWordsCount?: number;
  firstName: string;
  gender: string;
  id: string;
  isApproved: boolean;
  isDeleted: boolean;
  isEmailVerified: boolean;
  isOtpVerified: boolean;
  isVerified: boolean;
  lastName: string;
  loginAttempts: {
    count: number;
    lastAttempt: string;
  };
  profilePictureUrl: string | null;
  province: string | null;
  recentActivityCount?: number | null;
  role: string;
  status:
    | "active"
    | "approved"
    | "pending"
    | "inactive"
    | "suspended"
    | "rejected"
    | string;
  suspensionReason: string | null;
  termsAcceptedAt: string | null;
  termsVersion: string | null;
  totalActiveDays: number;
  town: string | null;
  updatedAt: string;
  username: string;
};

export type ContributorApplicationStage =
  | "accountInfo"
  | "rightsRoles"
  | "uploadedTracks"
  | "monetizationSettings";

export type UserStats = {
  totalUsers: number;
  suspendedUsers: number;
  activeUsers: number;
  adminUsers: number;
  contributors: number;
};

export const CONTRIBUTOR_SCOPES = [
  "lyrics",
  "customs",
  "folktales",
  "dictionary",
  "name",
  "figure",
  "place",
  "culture",
  "community",
  "music",
  "education",
  "other",
] as const;

export type ContributorScope = (typeof CONTRIBUTOR_SCOPES)[number];

export type ContributorStatus = "approved" | "pending" | "rejected" | "suspended";

export type ContributorReviewer = {
  id: string;
  firstName: string;
  lastName: string;
};

export type Contributor = {
  id: string;
  user: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    email?: string;
    role?: string;
    profilePictureUrl?: string | null;
  };
  scope?: ContributorScope | null;
  status: ContributorStatus;
  applicationNote: string;
  expertise: string;
  submissionCount: number;
  approvedCount: number;
  approvedBy: string | null;
  approvedAt: string | null;
  suspendedBy: string | null;
  suspensionReason: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
};

/**
 * A contributor record grouped by scope. The scopes endpoint is keyed by the
 * contributor's user id and returns one record per scope application.
 */
export type ContributorScopeRecord = {
  id: string;
  scope: ContributorScope | null;
  status: ContributorStatus;
  expertise: string;
  submissionCount: number;
  approvedCount: number;
  approvedBy: ContributorReviewer | null;
  rejectedBy: ContributorReviewer | null;
  suspendedBy: ContributorReviewer | null;
};

export type ContributorStats = {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  suspended: number;
};

export type ContributorListResponse = {
  items: Contributor[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};
