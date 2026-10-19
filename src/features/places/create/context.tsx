"use client";

import { createContext, useContext, useState } from "react";

// Shared draft ownership for the three-stage create wizard
// (basicInfo → location → business → preview). Only backend-supported
// fields live here — anything the POST /places whitelist DTO would 400
// on never enters the draft. Stage-local editing state stays in each
// stage; everything that must survive stage navigation lives here.

export type PlaceBasicDraft = {
  name: string;
  type: string;
  summary: string;
  tags: string[];
  coverImage: string;
  images: string[];
};

export type PlaceLocationDraft = {
  state: string;
  lat: string;
  long: string;
  city: string;
  country: string;
  address: string;
};

export type PlaceProfileDraft = {
  phoneNumber: string;
  email: string;
  website: string;
  category: string;
  logo: string;
  openingHours: Record<string, { open?: string; close?: string; closed?: boolean }>;
};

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
  basic: {
    name: "",
    type: "",
    summary: "",
    tags: [],
    coverImage: "",
    images: [],
  },
  setBasic: () => {},
  location: {
    state: "",
    lat: "",
    long: "",
    city: "",
    country: "",
    address: "",
  },
  setLocation: () => {},
  profile: null,
  setProfile: () => {},
  resetDraft: () => {},
};

const AddPlaceContext = createContext(defaultValue);

const freshBasic = (): PlaceBasicDraft => ({
  name: "",
  type: "",
  summary: "",
  tags: [],
  coverImage: "",
  images: [],
});

const freshLocation = (): PlaceLocationDraft => ({
  state: "",
  lat: "",
  long: "",
  city: "",
  country: "",
  address: "",
});

const AddPlaceProvider = ({ children }: { children: React.ReactNode }) => {
  const [basic, setBasic] = useState<PlaceBasicDraft>(freshBasic);
  const [location, setLocation] =
    useState<PlaceLocationDraft>(freshLocation);
  const [profile, setProfile] = useState<PlaceProfileDraft | null>(null);

  const resetDraft = () => {
    setBasic(freshBasic());
    setLocation(freshLocation());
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
