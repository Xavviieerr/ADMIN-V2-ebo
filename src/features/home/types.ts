export type GrowthPoint = {
  label: string;
  count: number;
};

import type { ContributorScope } from "../users/types";

export type ContributorBreakdownEntry = {
  scope: ContributorScope | null;
  status: string;
  count: number;
};

export type ContributorsSummary = {
  breakdown: ContributorBreakdownEntry[];
  total: number;
};

export type HomeStatsSummary = {
  totalUsers: number;
  contributors?: ContributorsSummary;
  activeUsersToday: number;
  activeUsersThisWeek: number;
  activeUsersThisMonth: number;
  flaggedPosts: number;
};

export type ClassApplicationStats = {
  total?: number;
  applied?: number;
  matched?: number;
  placementTestDone?: number;
  contacted?: number;
  cancelled?: number;
  trailDone?: number;
  enrolled?: number;
  declined?: number;
};

export type SupportTicketStats = {
  total?: number;
  open?: number;
  inProgress?: number;
  resolved?: number;
  closed?: number;
};

export type WordOfTheDay = {
  ota: string;
  metadata?: {
    generatedAt: string;
    source: string;
  };
};

export type HomeUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  profilePictureUrl: string | null;
  gender: string;
  DOB: string | null;
  province: string | null;
  town: string | null;
  platform: string | null;
  deviceType: string | null;
  role: string;
  status: string;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
  activityStats: {
    totalLogins: number;
    lastLogin: string | null;
    totalActiveDays: number;
    activityMilestones: Record<string, unknown>;
  };
};

export type HomeWord = {
  id: string;
  ota: string;
  erevwe?: string | null;
  status: string;
  createdAt: string;
  updatedAt?: string;
  directQueryCount?: number;
  oka?: number;
  otaOkpopko?: boolean;
  metadata?: {
    query_count?: number;
    last_accessed?: string | null;
  }[];
  oho?: {
    kere?: number;
    erevwe?: string | null;
    ekerota?: string[] | null;
    idje?: { sentence?: string; audioUrl?: string | null }[] | null;
  }[];
  efaEng?: {
    kere?: number;
    otaWord?: string;
    isApproved?: boolean | null;
    isRejected?: boolean | null;
    details?: {
      ekerota?: string[] | null;
      oto?: string | null;
    } | null;
  }[];
  efaKor?: {
    kere?: number;
    otaWord?: string;
    isApproved?: boolean | null;
    isRejected?: boolean | null;
    details?: {
      ekerota?: string[] | null;
      oto?: string | null;
    } | null;
  }[];
};

export type TrendingWord = {
  id: string;
  ota: string;
  directQueryCount: number;
  lastAccessed: string | null;
};

export type TopUser = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  active_days: string;
};

export type TopContributor = {
  id: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  active_days?: string;
  contributions?: number;
  approved_contributions?: number;
  total_contributions?: number;
  count?: number;
  total?: number;
  user?: {
    id?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    username?: string;
  };
};

export type ScheduledWord = {
  id: string;
  word?: {
    id: string;
    ota: string;
  };
  wordId: string;
  culturalNote: string;
  scheduledDate: string;
  isPublished: boolean;
  publishedAt: string | null;
  createdAt: string;
};

export type PlatformRegistration = {
  platform: string | null;
  total: string;
};

export type DailyActiveUsers = {
  todayLive: number;
  daily: {
    label: string;
    date: string;
    count: number;
  }[];
  totalLogins: number;
  avgActiveDaysPerUser: string;
  sevenDayRetention: number;
};

export type HealthSection = {
  count: number;
  total?: number;
  approved: number;
  pending: number;
  rejected: number;
  lastAdded: string | null;
  lastAddedLabel: string | null;
};

export type ContentHealth = {
  nameHealth?: HealthSection;
  namesHealth?: HealthSection;
  names?: HealthSection;
  dictionaryHealth?: HealthSection;
  dictionary?: HealthSection;
  expressionHealth?: HealthSection;
  expressionsHealth?: HealthSection;
  expressions?: HealthSection;
  placeHealth?: HealthSection;
  placesHealth?: HealthSection;
  places?: HealthSection;
  notableFigureHealth?: HealthSection;
  figuresHealth?: HealthSection;
  figures?: HealthSection;
  customHealth?: HealthSection;
  customsHealth?: HealthSection;
  customs?: HealthSection;
  folktaleHealth?: HealthSection;
  folktalesHealth?: HealthSection;
  folktales?: HealthSection;
};

export type HomeStats = {
  stats?: HomeStatsSummary;
  classApplication?: ClassApplicationStats;
  supportTicket?: SupportTicketStats;
  wordOfTheDay?: WordOfTheDay | null;
  recentUsers?: HomeUser[];
  recentWords?: HomeWord[];
  wordGrowthWeeklyStats?: GrowthPoint[];
  wordGrowthMonthlyStats?: GrowthPoint[];
  trendingWords?: TrendingWord[];
  topUsers?: TopUser[];
  topContributors?: TopContributor[];
  scheduledWords?: ScheduledWord[];
  registrationByPlatform?: PlatformRegistration[];
  dailyActiveUsers?: DailyActiveUsers;
  contentHealth?: ContentHealth;
};

export type ModerationType =
  | "word"
  | "customs"
  | "places"
  | "names"
  | "figures"
  | "folktales";

export type RecentModerationRecord = {
  id: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  ota?: string;
  erevwe?: string | null;
  title?: string;
  summary?: string | null;
  localTitle?: string | null;
  name?: string;
  fullName?: string;
  meaning?: string | null;
  pronunciation?: string | null;
  type?: string | null;
  occupation?: string | null;
  era?: string | null;
  submittedById?: string | null;
  createdById?: string | null;
  suggestedById?: string | null;
  [key: string]: unknown;
};

export type RecentModerationResponse = {
  data?: RecentModerationRecord[];
  message?: string;
};

export type ModerationItem = {
  key: string;
  type: ModerationType;
  id: string;
  title: string;
  subtitle: string;
  status: string;
  createdAt: string;
  submitterName?: string;
  submitterId?: string;
  raw: RecentModerationRecord;
};

export type WordRecord = {
  id: string;
  ota: string;
  erevwe?: string;
  creationReason?: string;
  directQueryCount?: number;
  wordRatings?: { rating: number | null; isReply: boolean }[];
  efaEng: {
    otaWord: string;
    details: { ekerota: string[]; idje: { sentence: string }[]; oto: string };
  }[];
  oho: {
    ekerota: string[];
    oma: { url: string }[];
    upho: string;
    uphoesio: string;
    idje?: { sentence: string }[];
  }[];
  pos?: string[];
  createdAt: string;
  status: string;
};

export type SimpleRecord = {
  id: string;
  ota: string;
  efaEng: string[];
  oho: {
    ekerota: string[];
    oma: { url: string }[];
    upho: string;
    uphoesio: string;
  }[];
  pos: string[];
  oto: string[];
  idje: string[];
  createdAt: string;
  status: string;
};
