import React from "react";
import { LocaleWrapper } from "@/features/shared";
import { DetailRow, SectionCard } from "../components/section-card";
import type { BusinessProfile } from "../model/types";

// Read-only business-profile display. Rendered only when a profile exists;
// the dashboard never edits profiles (owner-controlled).
const BusinessProfileSection = ({ profile }: { profile: BusinessProfile | null }) => {
  if (!profile) return null;

  const hoursEntries = profile.openingHours ? Object.entries(profile.openingHours) : [];

  return (
    <SectionCard
      title={<LocaleWrapper item="places.detail.businessTitle" fallback="Business Profile" />}
      action={
        <span
          className={`text-xs px-3 py-1 rounded-full shrink-0 ${
            profile.isClaimed ? "bg-base-green/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"
          }`}
        >
          <LocaleWrapper
            item={profile.isClaimed ? "places.detail.claimedBadge" : "places.detail.unclaimedBadge"}
            fallback={profile.isClaimed ? "Claimed" : "Unclaimed"}
          />
        </span>
      }
    >
      <DetailRow
        label={<LocaleWrapper item="places.form.categoryLabel" fallback="Category" />}
        value={profile.category}
      />
      <DetailRow
        label={<LocaleWrapper item="places.form.phoneLabel" fallback="Phone number" />}
        value={profile.phoneNumber}
      />
      <DetailRow
        label={<LocaleWrapper item="places.form.emailLabel" fallback="Email" />}
        value={profile.email}
      />
      <DetailRow
        label={<LocaleWrapper item="places.form.websiteLabel" fallback="Website" />}
        value={profile.website}
      />
      {typeof profile.reviewCount === "number" && (
        <DetailRow
          label={<LocaleWrapper item="places.detail.reviewsTitle" fallback="Reviews" />}
          value={String(profile.reviewCount)}
        />
      )}

      {hoursEntries.length > 0 && (
        <div className="flex flex-col gap-1 mt-1">
          <p className="text-sm font-medium">
            <LocaleWrapper item="places.form.hoursTitle" fallback="Opening hours" />
          </p>
          {hoursEntries.map(([day, hours]) => (
            <p key={day} className="text-sm text-gray-300 capitalize">
              {day}:{" "}
              {hours.closed
                ? (
                  <LocaleWrapper item="places.form.dayClosed" fallback="Closed" />
                )
                : [hours.open, hours.close].filter(Boolean).join(" – ") || "N/A"}
            </p>
          ))}
        </div>
      )}
    </SectionCard>
  );
};

export default BusinessProfileSection;
