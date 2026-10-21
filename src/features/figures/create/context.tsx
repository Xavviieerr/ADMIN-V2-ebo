"use client";

import { createContext, useContext, useState } from "react";
import type {
  BiographySection,
  FigureExternalLink,
  FamilyMember,
  TimelineEvent,
} from "../model/types";
import {
  createEmptyFigureBasic,
  type FigureBasicDraft,
} from "../model/draft";

// Shared draft ownership for the five-stage create wizard
// (basicInfo → biography → family → timelineLinks → preview).
// Only backend-supported fields live here — anything the POST /figures
// whitelist DTO would 400 on never enters the draft. Stage-local editing
// state stays in each stage; everything that must survive stage navigation
// lives here.
//
// There is no top-level `translation` slot: POST /figures 500s for any value
// of that field, so it is neither collected nor stored. Translations live on
// the biography/timeline entries themselves (`translations[]`), which the
// backend accepts.

export type FigureDraftContextValue = {
  basic: FigureBasicDraft;
  setBasic: React.Dispatch<React.SetStateAction<FigureBasicDraft>>;
  sections: BiographySection[];
  setSections: React.Dispatch<React.SetStateAction<BiographySection[]>>;
  family: FamilyMember[];
  setFamily: React.Dispatch<React.SetStateAction<FamilyMember[]>>;
  timeline: TimelineEvent[];
  setTimeline: React.Dispatch<React.SetStateAction<TimelineEvent[]>>;
  links: FigureExternalLink[];
  setLinks: React.Dispatch<React.SetStateAction<FigureExternalLink[]>>;
  resetDraft: () => void;
};

const defaultValue: FigureDraftContextValue = {
  basic: createEmptyFigureBasic(),
  setBasic: () => {},
  sections: [],
  setSections: () => {},
  family: [],
  setFamily: () => {},
  timeline: [],
  setTimeline: () => {},
  links: [],
  setLinks: () => {},
  resetDraft: () => {},
};

const AddFigureContext = createContext(defaultValue);

const AddFigureProvider = ({ children }: { children: React.ReactNode }) => {
  const [basic, setBasic] = useState<FigureBasicDraft>(createEmptyFigureBasic);
  const [sections, setSections] = useState<BiographySection[]>([]);
  const [family, setFamily] = useState<FamilyMember[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [links, setLinks] = useState<FigureExternalLink[]>([]);

  const resetDraft = () => {
    setBasic(createEmptyFigureBasic());
    setSections([]);
    setFamily([]);
    setTimeline([]);
    setLinks([]);
  };

  return (
    <AddFigureContext.Provider
      value={{
        basic,
        setBasic,
        sections,
        setSections,
        family,
        setFamily,
        timeline,
        setTimeline,
        links,
        setLinks,
        resetDraft,
      }}
    >
      {children}
    </AddFigureContext.Provider>
  );
};

export const useAddFigureDraft = () => useContext(AddFigureContext);
export default AddFigureProvider;
