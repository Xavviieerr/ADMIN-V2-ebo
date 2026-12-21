"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { FolktaleDetail, FolktaleIllustration } from "../model/types";
import { resolveCoverImageUrl } from "./coverImage";

const ANCHOR_SPLIT = /(\{\{\s*[^{}]*?\s*\}\})/g;
const ANCHOR_MARKER = /^\{\{\s*[^{}]*?\s*\}\}$/;
const HEADING_PATTERN = /^(#{1,6})\s+(.+)$/;

function anchorName(marker: string): string {
  return marker.replace(/^\{\{\s*/, "").replace(/\s*\}\}$/, "").trim();
}

type StoryBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "heading"; level: number; text: string };

type IndexedIllustration = {
  illustration: FolktaleIllustration;
  index: number;
};

type StoryNode =
  | { kind: "text"; key: string; blocks: StoryBlock[] }
  | ({ kind: "illustration"; key: string } & IndexedIllustration)
  | { kind: "missing"; key: string; anchor: string };

/**
 * Converts plain story text into readable blocks. Blank lines separate
 * paragraphs, single newlines become line breaks, and markdown-style
 * `#`/`##`/`###` lines become headings when authors use them.
 */
function parseTextBlocks(raw: string): StoryBlock[] {
  const blocks: StoryBlock[] = [];
  const normalized = raw.replace(/\r\n?/g, "\n");
  const chunks = normalized.split(/\n\s*\n+/);

  for (const chunk of chunks) {
    const trimmedChunk = chunk.replace(/^\n+|\n+$/g, "").trim();
    if (!trimmedChunk) continue;

    const lines = trimmedChunk.split("\n");
    let paragraphLines: string[] = [];

    const flushParagraph = () => {
      const text = paragraphLines.join("\n").trim();
      if (text) blocks.push({ kind: "paragraph", text });
      paragraphLines = [];
    };

    for (const line of lines) {
      const headingMatch = line.match(HEADING_PATTERN);
      if (headingMatch) {
        flushParagraph();
        const text = headingMatch[2].trim();
        if (text) {
          blocks.push({
            kind: "heading",
            level: headingMatch[1].length,
            text,
          });
        }
      } else if (!line.trim()) {
        flushParagraph();
      } else {
        paragraphLines.push(line.replace(/\s+$/, ""));
      }
    }

    flushParagraph();
  }

  return blocks;
}

function buildStoryModel(data: FolktaleDetail): {
  nodes: StoryNode[];
  unused: IndexedIllustration[];
} {
  const illustrations = Array.isArray(data.illustrations)
    ? data.illustrations
    : [];
  const sorted = [...illustrations].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  );

  const byAnchor = new Map<string, IndexedIllustration[]>();
  sorted.forEach((illustration, index) => {
    const anchor = illustration.anchorKey?.trim();
    if (!anchor) return;
    const list = byAnchor.get(anchor) ?? [];
    list.push({ illustration, index });
    byAnchor.set(anchor, list);
  });

  const placedIds = new Set<string>();
  const nodes: StoryNode[] = [];
  const body = typeof data.body === "string" ? data.body : "";

  body.split(ANCHOR_SPLIT).forEach((segment, segmentIndex) => {
    if (!segment) return;

    if (ANCHOR_MARKER.test(segment)) {
      const anchor = anchorName(segment);
      const matches = byAnchor.get(anchor) ?? [];
      if (matches.length === 0) {
        nodes.push({
          kind: "missing",
          key: `missing-${segmentIndex}`,
          anchor,
        });
        return;
      }

      matches.forEach((match, matchIndex) => {
        placedIds.add(match.illustration.id);
        nodes.push({
          kind: "illustration",
          key: `illustration-${segmentIndex}-${matchIndex}-${match.illustration.id}`,
          ...match,
        });
      });
      return;
    }

    const blocks = parseTextBlocks(segment);
    if (blocks.length > 0) {
      nodes.push({ kind: "text", key: `text-${segmentIndex}`, blocks });
    }
  });

  const unused = sorted
    .map((illustration, index) => ({ illustration, index }))
    .filter(({ illustration }) => !placedIds.has(illustration.id));

  return { nodes, unused };
}

/**
 * Reader-facing rendering of the story, laid out like a short book chapter:
 * cover hero, readable body with inline artwork, a moral callout, and a
 * gallery for any illustrations whose anchors are not in the body.
 */
const FolktaleStoryTab = ({ data }: { data: FolktaleDetail }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const coverImageUrl = resolveCoverImageUrl(data.coverImage);
  const { nodes, unused } = React.useMemo(() => buildStoryModel(data), [data]);
  const moral = data.moral?.trim();
  const glossary = Array.isArray(data.glossary) ? data.glossary : [];

  const illustrationLabel = (item: FolktaleIllustration, index: number) =>
    item.caption?.trim() ||
    `${t("folktales.form.illustrationNumber", "Illustration")} ${index + 1}`;

  const renderFigure = (
    { illustration, index }: IndexedIllustration,
    key: string,
    variant: "inline" | "gallery",
  ) => {
    const caption = illustration.caption?.trim();
    const illustrator = illustration.illustrator?.trim();
    const alt =
      illustration.altText?.trim() ||
      caption ||
      illustrationLabel(illustration, index);

    return (
      <figure
        key={key}
        className={`overflow-hidden rounded-xl border border-white/10 bg-black/20 ${
          variant === "gallery" ? "flex flex-col" : "my-1"
        }`}
      >
        <a
          href={illustration.imageUrl}
          target="_blank"
          rel="noreferrer"
          className="block bg-black/20"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={illustration.imageUrl}
            alt={alt}
            loading="lazy"
            className={`mx-auto w-full object-contain ${
              variant === "gallery" ? "max-h-72" : "max-h-[34rem]"
            }`}
          />
        </a>
        {(caption || illustrator) && (
          <figcaption className="flex flex-wrap gap-x-1.5 gap-y-1 px-4 py-3 text-sm text-gray-300">
            {caption && <span>{caption}</span>}
            {caption && illustrator && <span aria-hidden="true">·</span>}
            {illustrator && (
              <span className="text-gray-400">
                {t("folktales.detail.illustratedBy", "Illustration by")}{" "}
                {illustrator}
              </span>
            )}
          </figcaption>
        )}
      </figure>
    );
  };

  return (
    <div className="grid md:grid-cols-5 grid-cols-1 gap-6">
      <article className="md:col-span-3 min-w-0 flex flex-col gap-6">
        {coverImageUrl && (
          <figure className="overflow-hidden rounded-xl border border-white/10 bg-black/30">
            <a
              href={coverImageUrl}
              target="_blank"
              rel="noreferrer"
              className="block cursor-zoom-in"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverImageUrl}
                alt={data.title || t("folktales.detail.coverImage", "Cover image")}
                className="mx-auto max-h-[32rem] w-full object-contain"
              />
            </a>
          </figure>
        )}

        <section className="bg-gray-txt-100 rounded-xl px-5 sm:px-8 py-6 sm:py-8">
          <h2 className="font-medium text-lg sm:text-xl mb-5">
            {t("folktales.detail.storyBody", "Story")}
          </h2>
          {nodes.length > 0 ? (
            <div className="flex flex-col gap-5 text-base sm:text-[1.0625rem] leading-8 text-gray-100">
              {nodes.map((node) => {
                if (node.kind === "text") {
                  return (
                    <React.Fragment key={node.key}>
                      {node.blocks.map((block, blockIndex) => {
                        if (block.kind === "heading") {
                          const HeadingTag = block.level <= 2 ? "h3" : "h4";
                          const sizeClass =
                            block.level <= 2
                              ? "text-xl sm:text-2xl"
                              : block.level === 3
                                ? "text-lg sm:text-xl"
                                : "text-base sm:text-lg";
                          return (
                            <HeadingTag
                              key={`${node.key}-h-${blockIndex}`}
                              className={`${sizeClass} font-semibold text-white mt-3 first:mt-0`}
                            >
                              {block.text}
                            </HeadingTag>
                          );
                        }

                        return (
                          <p
                            key={`${node.key}-p-${blockIndex}`}
                            className="whitespace-pre-line"
                          >
                            {block.text}
                          </p>
                        );
                      })}
                    </React.Fragment>
                  );
                }

                if (node.kind === "illustration") {
                  return renderFigure(node, node.key, "inline");
                }

                return (
                  <p
                    key={node.key}
                    className="rounded-md border border-dashed border-red-400/50 bg-red-400/10 px-3 py-2 text-xs text-red-200"
                  >
                    {t(
                      "folktales.detail.missingIllustration",
                      "This illustration is not available.",
                    )}
                  </p>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-400">
              {t("folktales.detail.noBody", "No story text yet.")}
            </p>
          )}
        </section>

        {moral && (
          <section className="rounded-xl border-l-4 border-base-green bg-base-green/10 px-5 sm:px-7 py-5">
            <h2 className="font-medium text-sm uppercase tracking-wide text-base-green mb-2">
              {t("folktales.detail.moral", "Moral or lesson")}
            </h2>
            <p className="text-base leading-7 text-gray-100 whitespace-pre-wrap">
              {moral}
            </p>
          </section>
        )}

        {unused.length > 0 && (
          <section className="bg-gray-txt-100 rounded-xl px-5 sm:px-8 py-6">
            <h2 className="font-medium text-lg mb-4">
              {t("folktales.detail.illustrationsHeading", "Illustrations")}
            </h2>
            <div className="grid sm:grid-cols-2 grid-cols-1 gap-4">
              {unused.map((item) =>
                renderFigure(
                  item,
                  `gallery-${item.illustration.id}`,
                  "gallery",
                ),
              )}
            </div>
          </section>
        )}
      </article>

      <aside className="md:col-span-2 flex flex-col gap-4">
        <section className="bg-secondary-bg rounded-md p-4">
          <h3 className="font-medium mb-3">
            {t("folktales.detail.glossaryPreview", "Glossary")}
          </h3>
          {glossary.length === 0 ? (
            <p className="text-sm text-gray-400">
              {t("folktales.detail.noGlossary", "No glossary terms.")}
            </p>
          ) : (
            <ul className="flex flex-col gap-3 text-sm">
              {glossary.map((term) => (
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
