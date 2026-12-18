import type { ClassApplicationStatus } from "./constants";

export type ClassApplication = {
  id: string;
  referenceNumber: string;
  fullName: string;
  email: string;
  whatsappPhone: string;
  basedIn: string;
  whoFor: string;
  urhoboLevel: string;
  goals: string[];
  dialect: string;
  dialectOther?: string | null;
  preferredSessionTime: string;
  packageInterest: string;
  minutesPerDay: number;
  coachStyle: string;
  message: string;
  status: ClassApplicationStatus | string;
  assignedCoach: string | null;
  internalNotes: string | null;
  contactedAt: string | null;
  placementTestAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ClassApplicationsPage = {
  items: ClassApplication[];
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
  page: number;
  limit: number;
};

export type ClassApplicationsListParams = {
  page: number;
  limit: number;
  status?: ClassApplicationStatus;
};

export type ClassApplicationsListQuery = {
  page: number;
  status: ClassApplicationStatus | "";
  search: string;
};

export type ClassApplicationsSearchParams = {
  page?: string;
  status?: string;
  search?: string;
};

export type UpdateClassApplicationStatusInput = {
  status: ClassApplicationStatus;
  assignedCoach: string;
  internalNotes: string;
};
