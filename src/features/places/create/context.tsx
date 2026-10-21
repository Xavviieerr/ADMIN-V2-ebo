"use client";

import { createContext, useContext, useState } from "react";
import {
  createEmptyPlaceBasic,
  createEmptyPlaceLocation,
  type PlaceBasicDraft,
  type PlaceLocationDraft,
  type PlaceProfileDraft,
} from "../model/draft";

// Shared draft ownership for the three-stage create wizard
// (basicInfo → location → business → preview). Only backend-supported
// fields live here — anything the POST /places whitelist DTO would 400
// on never enters the draft. Stage-local editing state stays in each
// stage; everything that must survive stage navigation lives here.

export type { PlaceBasicDraft, PlaceLocationDraft, PlaceProfileDraft };

type PlaceDraftContextValue = {
  basic: PlaceBasicDraft;
  setBasic: React.Dispatch<React.SetStateAction<PlaceBasicDraft>>;
  location: PlaceLocationDraft;
  setLocation: React.Dispatch<React.SetStateAction<PlaceLocationDraft>>;
  profile: PlaceProfileDraft | null;
  setProfile: React.Dispatch<React.SetStateAction<PlaceProfileDraft | null>>;
  resetDraft: () => void;
};

const defaultValue: PlaceDraftContextValue = {
  basic: createEmptyPlaceBasic(),
  setBasic: () => {},
  location: createEmptyPlaceLocation(),
  setLocation: () => {},
  profile: null,
  setProfile: () => {},
  resetDraft: () => {},
};

const AddPlaceContext = createContext(defaultValue);

const AddPlaceProvider = ({ children }: { children: React.ReactNode }) => {
  const [basic, setBasic] = useState<PlaceBasicDraft>(createEmptyPlaceBasic);
  const [location, setLocation] =
    useState<PlaceLocationDraft>(createEmptyPlaceLocation);
  const [profile, setProfile] = useState<PlaceProfileDraft | null>(null);

  const resetDraft = () => {
    setBasic(createEmptyPlaceBasic());
    setLocation(createEmptyPlaceLocation());
    setProfile(null);
  };

  return (
    <AddPlaceContext.Provider
      value={{
        basic,
        setBasic,
        location,
        setLocation,
        profile,
        setProfile,
        resetDraft,
      }}
    >
      {children}
    </AddPlaceContext.Provider>
  );
};

export const useAddPlaceDraft = () => useContext(AddPlaceContext);
export default AddPlaceProvider;
