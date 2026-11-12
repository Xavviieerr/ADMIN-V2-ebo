"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { FolktaleDetail } from "../model/types";
import { extractAnchors } from "../model/validation";

const ANCHOR_SPLIT = /(\{\{\s*[^{}]*?\s*\}\})/g;

function anchorName(marker: string): string {
  return marker.replace(/^\{\{\s*/, "").replace(/\s*\}\}$/, "");
}

/**
 * Reader-facing rendering of the story. Illustration markers become inline
 * figures instead of leaking `{{anchor}}` syntax into the admin view.
 */
const FolktaleStoryTab = ({ data }: { data: FolktaleDetail }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const illustrations = React.useMemo(() => {
    const map = new Map<string, FolktaleDetail["illustrations"][number]>();
    data.illustrations.forEach((item) => {
      if (item.anchorKey) map.set(item.anchorKey.trim(), item);
    });
    return map;
  }, [data.illustrations]);

  const anchors = extractAnchors(data.body);
  const segments = data.body.split(ANCHOR_SPLIT);

  return (
    <div className="grid md:grid-cols-5 grid-cols-1 gap-6">
      <div className="md:col-span-3 flex flex-col gap-4">
        <section className="bg-gray-txt-100 rounded-md px-4 md:px-8 py-6">
          <h2 className="font-medium text-lg mb-4">
            {t("folktales.detail.storyBody", "Story")}
          </h2>
          {data.body.trim() ? (
            <div className="flex flex-col gap-4 text-sm sm:text-base leading-relaxed text-gray-100">
              {segments.map((segment, index) => {
                if (!segment.startsWith("{{")) {
                  return (
                    <p key={`text-${index}`} className="whitespace-pre-wrap">
                      {segment}
                    </p>
                  );
                }

                const key = anchorName(segment);
                const illustration = illustrations.get(key);
                if (!illustration) {
                  return (
                    <p
                      key={`missing-${index}`}
                      className="rounded-md border border-dashed border-red-400/50 bg-red-400/10 px-3 py-2 text-xs text-red-200"
                    >
                      {t(
                        "folktales.detail.missingIllustration",
                        "This illustration is not available.",
                      )}
                    </p>
                  );
                }

                return (
                  <figure key={`figure-${index}`} className="my-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={illustration.imageUrl}
                      alt={illustration.altText || illustration.caption || data.title}
                      className="w-full rounded-md object-contain bg-black/20 max-h-[34rem]"
                    />
                    {(illustration.caption || illustration.illustrator) && (
                      <figcaption className="text-xs text-gray-400 pt-2">
                        {illustration.caption}
                        {illustration.caption && illustration.illustrator ? " · " : ""}
                        {illustration.illustrator
                          ? `${t("folktales.detail.illustratedBy", "Illustration by")} ${illustration.illustrator}`
                          : ""}
                      </figcaption>
                    )}
                  </figure>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-400">
              {t("folktales.detail.noBody", "No story text yet.")}
            </p>
          )}
        </section>

        {data.moral && (
          <section className="bg-gray-txt-100 rounded-md px-4 md:px-8 py-6">
            <h2 className="font-medium mb-2">
              {t("folktales.detail.moral", "Moral or lesson")}
            </h2>
            <p className="text-sm text-gray-200 whitespace-pre-wrap">{data.moral}</p>
          </section>
        )}
      </div>

      <aside className="md:col-span-2 flex flex-col gap-4">
        <section className="bg-secondary-bg rounded-md p-4">
          <h3 className="font-medium mb-3">
            {t("folktales.detail.illustrationsHeading", "Illustrations")}
          </h3>
          {data.illustrations.length === 0 ? (
            <p className="text-sm text-gray-400">
              {t("folktales.detail.noIllustrations", "No illustrations attached yet.")}
            </p>
          ) : (
            <ul className="flex flex-col gap-2 text-sm">
              {data.illustrations.map((item, index) => {
                const placed = Boolean(
                  item.anchorKey && anchors.includes(item.anchorKey.trim()),
                );
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="truncate text-gray-200">
                      {item.caption ||
                        `${t("folktales.form.illustrationNumber", "Illustration")} ${index + 1}`}
                    </span>
                    <span
                      className={`shrink-0 text-xs ${
                        placed ? "text-base-green" : "text-[#ffe6b0]"
                      }`}
                    >
                      {placed
                        ? t("folktales.detail.anchorLinked", "In the story")
                        : t("folktales.detail.anchorMissing", "Not placed")}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="bg-secondary-bg rounded-md p-4">
          <h3 className="font-medium mb-3">
            {t("folktales.detail.glossaryPreview", "Glossary")}
          </h3>
          {data.glossary.length === 0 ? (
            <p className="text-sm text-gray-400">
              {t("folktales.detail.noGlossary", "No glossary terms.")}
            </p>
          ) : (
            <ul className="flex flex-col gap-3 text-sm">
              {data.glossary.map((term) => (
                <li key={term.id}>
                  <p className="font-medium">{term.term}</p>
                  {term.pronunciation && (
                    <p className="text-xs text-gray-400">{term.pronunciation}</p>
                  )}
                  {(term.definition || term.linkedWordId) && (
                    <p className="text-gray-300">
                      {term.definition || term.linkedWordId}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </aside>
    </div>
  );
};

export default FolktaleStoryTab;
