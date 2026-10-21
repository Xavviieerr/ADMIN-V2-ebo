"use client";

import { useState } from "react";
import { useAddFigureDraft } from "../context";
import { newFigureDraftId } from "../../model/draft";
import { validateExternalLink } from "../../model/validation";
import { FIGURE_DEFAULT_LINK_TYPE } from "./link-type-options";
import type { FigureExternalLink } from "../../model/types";

/** Composer state + draft mutations for the external-links editor. */
export function useLinkForm() {
  const { links, setLinks } = useAddFigureDraft();

  const [linkTitle, setLinkTitle] = useState("");
  const [linkType, setLinkType] = useState<string>(FIGURE_DEFAULT_LINK_TYPE);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkDate, setLinkDate] = useState("");
  const [linkSource, setLinkSource] = useState("");
  const [linkCreator, setLinkCreator] = useState("");
  const [linkDescription, setLinkDescription] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const reset = () => {
    setLinkTitle("");
    setLinkType(FIGURE_DEFAULT_LINK_TYPE);
    setLinkUrl("");
    setLinkDate("");
    setLinkSource("");
    setLinkCreator("");
    setLinkDescription("");
    setEditingIndex(null);
  };

  const add = () => {
    const existing = editingIndex !== null ? links[editingIndex] : undefined;
    const link: FigureExternalLink = {
      id: existing?.id ?? newFigureDraftId(),
      title: linkTitle.trim(),
      type: linkType,
      ...(linkUrl.trim() ? { url: linkUrl.trim() } : {}),
      ...(linkDate ? { date: linkDate } : {}),
      ...(linkSource.trim() ? { source: linkSource.trim() } : {}),
      ...(linkCreator.trim() ? { creator: linkCreator.trim() } : {}),
      ...(linkDescription.trim() ? { description: linkDescription.trim() } : {}),
    };

    if (editingIndex !== null) {
      setLinks((current) =>
        current.map((item, index) => (index === editingIndex ? link : item)),
      );
    } else {
      setLinks((current) => [...current, link]);
    }
    reset();
  };

  const edit = (index: number) => {
    const link = links[index];
    if (!link) return;
    setLinkTitle(link.title);
    setLinkType(link.type);
    setLinkUrl(link.url ?? "");
    setLinkDate(link.date ?? "");
    setLinkSource(link.source ?? "");
    setLinkCreator(link.creator ?? "");
    setLinkDescription(link.description ?? "");
    setEditingIndex(index);
  };

  const validate = () => validateExternalLink(linkTitle, linkUrl);

  return {
    links,
    setLinks,
    linkTitle,
    setLinkTitle,
    linkType,
    setLinkType,
    linkUrl,
    setLinkUrl,
    linkDate,
    setLinkDate,
    linkSource,
    setLinkSource,
    linkCreator,
    setLinkCreator,
    linkDescription,
    setLinkDescription,
    editingIndex,
    reset,
    add,
    edit,
    validate,
  };
}

export type LinkFormController = ReturnType<typeof useLinkForm>;
