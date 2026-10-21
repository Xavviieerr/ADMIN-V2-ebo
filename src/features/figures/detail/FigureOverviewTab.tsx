import React from "react";
import { LocaleWrapper } from "../../shared";
import FigureEnumLabel from "./enum-label";
import DetailRow from "./DetailRow";
import type { FigureDetail } from "../model/types";

/** Overview tab: bio, life facts, translation and profile column. */
const FigureOverviewTab = ({ data }: { data: FigureDetail }) => (
  <div className="w-full grid md:grid-cols-5 grid-cols-1 gap-6">
    <div className="flex flex-col gap-6 md:col-span-3">
      <div className="flex flex-col md:px-8 px-4 py-6 gap-3 bg-gray-txt-100 rounded-md w-full">
        <p className="whitespace-pre-wrap">{data.shortBio || data.introBio || "N/A"}</p>
        {data.introBio && data.shortBio && (
          <p className="text-sm text-gray-300 whitespace-pre-wrap">{data.introBio}</p>
        )}
        {(data.tags ?? []).length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {(data.tags ?? []).map((tag) => (
              <span
                key={tag}
                className="px-4 py-1.5 rounded-full text-xs border border-white/15"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col md:px-8 px-4 py-6 gap-3 bg-gray-txt-100 rounded-md w-full">
        <DetailRow label="Gender" value={<FigureEnumLabel kind="gender" value={data.gender} />} />
        <DetailRow label="Date of birth" value={data.dateOfBirth} />
        <DetailRow label="Date of death" value={data.dateOfDeath} />
        <DetailRow label="Place of birth" value={data.placeOfBirth} />
        <DetailRow label="Nationality" value={data.nationality} />
        <DetailRow label="Ethnicity" value={data.ethnicity} />
        <DetailRow label="Religion" value={data.religion} />
        <DetailRow label="Era" value={data.era} />
        <DetailRow label="Region" value={data.region} />
        <DetailRow label="Occupation" value={<FigureEnumLabel kind="occupation" value={data.occupation} />} />
      </div>

      {data.translation && (
        <div className="flex flex-col md:px-8 px-4 py-6 gap-3 bg-gray-txt-100 rounded-md w-full">
          <h2 className="font-medium">
            <LocaleWrapper item="figures.detail.translationTitle" fallback="Translation" />
            {` (${data.translation.language})`}
          </h2>
          <p className="text-sm whitespace-pre-wrap">{data.translation.shortBio}</p>
          <p className="text-sm text-gray-300 whitespace-pre-wrap">{data.translation.introBio}</p>
        </div>
      )}
    </div>

    <div className="flex flex-col gap-6 md:col-span-2">
      <div className="flex flex-col px-4 py-6 gap-3 bg-gray-txt-100 rounded-md w-full">
        <h2 className="font-medium">Profile</h2>
        {data.profilePhoto ? (
          // object-contain keeps the whole portrait visible instead of
          // cropping it to a fixed banner; the link opens the original.
          <a
            href={data.profilePhoto}
            target="_blank"
            rel="noreferrer"
            className="block w-full cursor-zoom-in rounded-md bg-secondary-bg/40"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.profilePhoto}
              alt={data.fullName}
              className="mx-auto w-full max-h-[30rem] rounded-md object-contain"
            />
            <span className="block pt-2 text-xs text-gray-400">
              <LocaleWrapper
                item="figures.detail.openImage"
                fallback="Click to open the full image"
              />
            </span>
          </a>
        ) : (
          <p className="text-sm text-gray-400">No image</p>
        )}
      </div>

      <div className="bg-secondary-bg p-4 rounded-md text-sm flex flex-col gap-2">
        <DetailRow label="Status" value={data.status} />
        <DetailRow
          label="Created"
          value={data.createdAt ? new Date(data.createdAt).toLocaleDateString() : undefined}
        />
      </div>
    </div>
  </div>
);

export default FigureOverviewTab;
