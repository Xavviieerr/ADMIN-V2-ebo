"use client";

import { useState } from "react";
import { useAddFigureDraft } from "../context";
import { newFigureDraftId } from "../../model/draft";
import {
  FIGURE_DEFAULT_RELATIONSHIP,
  validateFamilyMember,
} from "../../model/validation";
import type { FamilyMember } from "../../model/types";

/**
 * Composer state + draft mutations for the family stage.
 * The stage shell only renders; the form receives this controller.
 */
export function useFamilyMemberForm() {
  const { family, setFamily } = useAddFigureDraft();

  const [name, setName] = useState("");
  // First value of the verified backend enum (the old "parent" default 400'd).
  const [relationship, setRelationship] = useState(FIGURE_DEFAULT_RELATIONSHIP);
  const [occupation, setOccupation] = useState("");
  const [bio, setBio] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [dateOfDeath, setDateOfDeath] = useState("");
  const [marriageYear, setMarriageYear] = useState("");
  const [divorceYear, setDivorceYear] = useState("");
  const [photo, setPhoto] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const reset = () => {
    setName("");
    setRelationship(FIGURE_DEFAULT_RELATIONSHIP);
    setOccupation("");
    setBio("");
    setDateOfBirth("");
    setDateOfDeath("");
    setMarriageYear("");
    setDivorceYear("");
    setPhoto("");
    setEditingIndex(null);
  };

  const add = () => {
    const existing = editingIndex !== null ? family[editingIndex] : undefined;
    const member: FamilyMember = {
      id: existing?.id ?? newFigureDraftId(),
      name: name.trim(),
      relationship,
      ...(occupation ? { occupation } : {}),
      ...(bio ? { bio } : {}),
      ...(photo ? { photo } : {}),
      ...(dateOfBirth ? { dateOfBirth } : {}),
      ...(dateOfDeath ? { dateOfDeath } : {}),
      ...(marriageYear ? { marriageYear } : {}),
      ...(divorceYear ? { divorceYear } : {}),
    };

    if (editingIndex !== null) {
      setFamily((current) =>
        current.map((item, index) => (index === editingIndex ? member : item)),
      );
    } else {
      setFamily((current) => [...current, member]);
    }
    reset();
  };

  const edit = (index: number) => {
    const member = family[index];
    if (!member) return;
    setName(member.name);
    setRelationship(member.relationship);
    setOccupation(member.occupation ?? "");
    setBio(member.bio ?? "");
    setDateOfBirth(member.dateOfBirth ?? "");
    setDateOfDeath(member.dateOfDeath ?? "");
    setMarriageYear(member.marriageYear ?? "");
    setDivorceYear(member.divorceYear ?? "");
    setPhoto(member.photo ?? "");
    setEditingIndex(index);
  };

  const validate = () => validateFamilyMember(name);

  return {
    family,
    setFamily,
    name,
    setName,
    relationship,
    setRelationship,
    occupation,
    setOccupation,
    bio,
    setBio,
    dateOfBirth,
    setDateOfBirth,
    dateOfDeath,
    setDateOfDeath,
    marriageYear,
    setMarriageYear,
    divorceYear,
    setDivorceYear,
    photo,
    setPhoto,
    editingIndex,
    reset,
    add,
    edit,
    validate,
  };
}

export type FamilyMemberFormController = ReturnType<typeof useFamilyMemberForm>;
