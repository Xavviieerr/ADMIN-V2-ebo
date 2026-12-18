import type { ClassApplication } from "./types";

function classApplicationSearchText(application: ClassApplication): string {
  return [
    application.fullName,
    application.referenceNumber,
    application.email,
    application.whatsappPhone,
    application.basedIn,
    application.assignedCoach,
    application.internalNotes,
    application.message,
    application.dialectOther,
  ]
    .filter((value): value is string => typeof value === "string" && value.length > 0)
    .join(" ")
    .toLowerCase();
}

/**
 * The class applications endpoint only supports status and pagination, so the
 * admin search is applied to the fetched applications in the dashboard.
 */
export function filterClassApplications(
  applications: ClassApplication[],
  search: string,
): ClassApplication[] {
  const tokens = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return applications;

  return applications.filter((application) => {
    const haystack = classApplicationSearchText(application);
    return tokens.every((token) => haystack.includes(token));
  });
}
