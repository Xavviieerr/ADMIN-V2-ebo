// Draft shapes for the create wizard. Kept in the model layer so payload
// mapping, stage status and the context all share one definition; only
// backend-supported fields live here.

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

export function createEmptyPlaceBasic(): PlaceBasicDraft {
  return {
    name: "",
    type: "",
    summary: "",
    tags: [],
    coverImage: "",
    images: [],
  };
}

export function createEmptyPlaceLocation(): PlaceLocationDraft {
  return {
    state: "",
    lat: "",
    long: "",
    city: "",
    country: "",
    address: "",
  };
}

export function createEmptyPlaceProfile(): PlaceProfileDraft {
  return {
    phoneNumber: "",
    email: "",
    website: "",
    category: "",
    logo: "",
    openingHours: {},
  };
}
