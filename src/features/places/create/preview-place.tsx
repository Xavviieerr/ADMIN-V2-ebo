"use client";

import { ErrorWidget, KeyValueParagraph, PermissionGate, PlaceInfoStage } from "@/features/shared";
import { SectionCard } from "../components/section-card";
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCheck, ImageOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useAddPlaceDraft } from "./context";
import ClearDraftButton from "./clear-draft-button";
import { buildPlaceCreatePayload } from "../model/payload";
import {
  PLACE_VALIDATION_EN,
  validateBusinessProfile,
  validateCoordinateRange,
  validateLocationCountry,
  validatePlaceRecord,
} from "../model/validation";
import { createPlace } from "../api/places";
import { getPlaceErrorMessage } from "../api/errors";
import { BUSINESS_CATEGORY_OPTIONS, WEEK_DAYS, placeTypeLabel } from "../model/filter-options";

// Preview renders the exact submission payload mapped from the draft, so
// what the admin sees here is byte-for-byte what POST /places receives.
// Draft-only fields no longer exist — every visible field is submitted.
const PreviewPlace = ({ stage }: { stage: PlaceInfoStage }) => {
  const { basic, location, profile, resetDraft } = useAddPlaceDraft();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const payload = buildPlaceCreatePayload(basic, location, profile);
  const empty = t("places.preview.noValue", "No information available");

  const categoryLabel = (value: string | undefined) => {
    if (!value) return empty;
    const option = BUSINESS_CATEGORY_OPTIONS.find((o) => o.value === value);
    return option
      ? option.labelKey
        ? t(option.labelKey, option.label)
        : option.label
      : value;
  };

  const fail = (key: string) => {
    const msg = t(key, PLACE_VALIDATION_EN[key] ?? key);
    setError(msg);
    toast.error(msg);
  };

  const handleSubmit = async () => {
    setError("");
    const countryError = validateLocationCountry(location);
    if (countryError) return fail(countryError);
    const rangeErrors = validateCoordinateRange(location.lat, location.long);
    const rangeFirst = rangeErrors.latitude ?? rangeErrors.longitude;
    if (rangeFirst) return fail(rangeFirst);
    const recordErrors = validatePlaceRecord({
      name: basic.name,
      description: basic.summary,
      type: basic.type,
      latitude: location.lat,
      longitude: location.long,
    });
    if (Object.keys(recordErrors).length > 0) {
      return fail(
        recordErrors[Object.keys(recordErrors)[0] as keyof typeof recordErrors] ??
          "places.validation.genericRequired",
      );
    }
    if (basic.type === "business" && profile) {
      const profileErrors = validateBusinessProfile(profile);
      if (Object.keys(profileErrors).length > 0) {
        return fail(
          profileErrors[Object.keys(profileErrors)[0] as keyof typeof profileErrors] ??
            "places.validation.genericRequired",
        );
      }
    }

    setLoading(true);
    try {
      const created = await createPlace(payload, tokenStorage.getAccessToken());
      resetDraft();
      toast.success(t("places.form.addedSuccess", "Place Created Successfully"));
      router.replace(`/guonopedia/places/${created.id}`);
    } catch (err) {
      const msg = getPlaceErrorMessage(
        err,
        t("places.form.addFailed", "Failed to Create Place"),
      );
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const gallery = [
    ...(payload.coverImage ? [payload.coverImage] : []),
    ...(payload.images ?? []),
  ];

  const hoursEntries = Object.entries(profile?.openingHours ?? {});

  return (
    <>
      {stage === "preview" && (
        <div className="dark-box max-md:px-0 w-full">
          <div className="flex items-center justify-between gap-4 max-md:px-3 max-md:flex-col max-md:items-start">
            <h2 className="text-white font-medium text-lg">
              {t("places.form.previewTitle", "Preview Place")}
            </h2>

            <div className="flex items-center gap-4 max-md:w-full max-md:flex-col">
              <ClearDraftButton className="secondary-btn px-5" />
              <PermissionGate permission="create_place">
                <button
                  disabled={loading}
                  onClick={handleSubmit}
                  className="flex items-center gap-2 px-5 md:py-3 py-2 bg-base-green text-white cursor-pointer font-medium text-base rounded-md transition-colors disabled:opacity-70"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <>
                      <CheckCheck size={18} />
                      <span>{t("places.form.submitPlace", "Submit Place")}</span>
                    </>
                  )}
                </button>
              </PermissionGate>
            </div>
          </div>

          <ErrorWidget message={error} action={() => setError("")} />

          <div className="grid md:grid-cols-5 grid-cols-1 w-full gap-6 mt-8">
            <div className="flex flex-col md:col-span-3 max-md:order-1 gap-6 w-full">
              <SectionCard
                title={t("places.preview.basicTitle", "Place Details")}
                action={
                  <Link
                    href="/guonopedia/places/add?stage=basicInfo"
                    className="text-sm underline text-gray-300 hover:text-white shrink-0"
                  >
                    {t("places.stages.editDetails", "Edit Details")}
                  </Link>
                }
              >
                <KeyValueParagraph item={t("places.form.nameLabel", "Name")} value={basic.name || empty} />
                <KeyValueParagraph
                  item={t("places.form.typeLabel", "Type")}
                  value={basic.type ? placeTypeLabel(basic.type) : empty}
                />
                <KeyValueParagraph
                  item={t("places.form.descriptionLabel", "Description")}
                  value={basic.summary || empty}
                />
                    <KeyValueParagraph
                      item={t("places.form.tagsLabel", "Tags")}
                      value={basic.tags.length > 0 ? basic.tags.join(", ") : empty}
                    />
              </SectionCard>

              <SectionCard
                title={t("places.preview.locationTitle", "Location Information")}
                action={
                  <Link
                    href="/guonopedia/places/add?stage=location"
                    className="text-sm underline text-gray-300 hover:text-white shrink-0"
                  >
                    {t("places.stages.editDetails", "Edit Details")}
                  </Link>
                }
              >
                <KeyValueParagraph item={t("places.form.cityLabel", "City")} value={location.city || empty} />
                <KeyValueParagraph item={t("places.form.stateLabel", "State")} value={location.state || empty} />
                <KeyValueParagraph item={t("places.form.countryLabel", "Country")} value={location.country || empty} />
                <KeyValueParagraph item={t("places.form.addressLabel", "Address")} value={location.address || empty} />
                <KeyValueParagraph item={t("places.form.latLabel", "Latitude")} value={location.lat || empty} />
                <KeyValueParagraph item={t("places.form.longLabel", "Longitude")} value={location.long || empty} />
              </SectionCard>

              {basic.type === "business" && (
                <SectionCard
                  title={t("places.preview.businessTitle", "Business Information")}
                  action={
                    <Link
                      href="/guonopedia/places/add?stage=business"
                      className="text-sm underline text-gray-300 hover:text-white shrink-0"
                    >
                      {t("places.stages.editDetails", "Edit Details")}
                    </Link>
                  }
                >
                  {profile ? (
                    <>
                      <KeyValueParagraph
                        item={t("places.form.categoryLabel", "Category")}
                        value={categoryLabel(profile.category)}
                      />
                      <KeyValueParagraph
                        item={t("places.form.phoneLabel", "Phone number")}
                        value={profile.phoneNumber.trim() || empty}
                      />
                      <KeyValueParagraph
                        item={t("places.form.emailLabel", "Email")}
                        value={profile.email.trim() || empty}
                      />
                      <KeyValueParagraph
                        item={t("places.form.websiteLabel", "Website")}
                        value={profile.website.trim() || empty}
                      />
                      <KeyValueParagraph
                        item={t("places.form.logoLabel", "Logo")}
                        value={profile.logo.trim() || empty}
                      />
                      {WEEK_DAYS.map((day) => {
                        const hours = profile.openingHours[day];
                        return (
                          <KeyValueParagraph
                            key={day}
                            item={day}
                            value={
                              !hours
                                ? empty
                                : hours.closed
                                  ? t("places.form.dayClosed", "Closed")
                                  : `${hours.open ?? "—"} – ${hours.close ?? "—"}`
                            }
                          />
                        );
                      })}
                      {hoursEntries.length === 0 && (
                        <p className="text-sm text-gray-400">{empty}</p>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-gray-400">{empty}</p>
                  )}
                </SectionCard>
              )}
            </div>

            <div className="flex flex-col md:col-span-2 md:px-4 px-0 md:py-6 md:bg-gray-txt-100 rounded-md w-full h-fit md:sticky top-0 gap-5">
              <div className="w-full md:h-68 h-40 bg-secondary-bg rounded-md max-md:mb-5">
                <div className="relative w-full max-h-full h-full aspect-video max-md:border border-gray-50/50 border-dashed rounded-md">
                  {gallery.length > 0 && (
                    <Image
                      src={gallery[0]}
                      alt={basic.name}
                      fill
                      unoptimized
                      className="object-contain rounded-md"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  )}
                </div>

                {gallery.length === 0 && (
                  <div className="flex flex-col justify-center items-center gap-5 w-full h-full border border-gray-50/50 border-dashed rounded-md">
                    <ImageOff size={28} strokeWidth={1.2} />
                    <p>{t("places.detail.noImages", "No images")}</p>
                  </div>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="flex w-full overflow-x-auto custom-scrollbar gap-2 pb-2">
                  {gallery.slice(1).map((url) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={url}
                      src={url}
                      alt={basic.name}
                      className="w-24 h-24 rounded-md object-cover shrink-0"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PreviewPlace;
