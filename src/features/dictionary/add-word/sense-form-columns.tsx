"use client";
import React from "react";
import SenseCard from "./sense-card";
import { SenseData } from "@/features/dictionary/lib";

// The Urhobo card is the source sense: anything typed there is echoed as a
// reference label on the English and Korean cards so the translator can read it
// while writing the other languages.
const hasSenseContent = (sense: SenseData) =>
  [
    sense.headWord,
    sense.meaning,
    sense.partOfSpeech,
    sense.pronunciation,
    sense.IPA,
    sense.scientificName,
  ].some((value) => value?.trim()) ||
  sense.examples.some((example) => example.sentence?.trim()) ||
  sense.plurals.length > 0 ||
  sense.synonyms.length > 0 ||
  sense.antonyms.length > 0 ||
  sense.relatedWords.length > 0;

const SensesSection = ({
  urhData,
  engData,
  korData,
  setUrhData,
  setEngData,
  setKorData,
}: {
  urhData: SenseData;
  engData: SenseData;
  korData: SenseData;
  setUrhData: React.Dispatch<React.SetStateAction<SenseData>>;
  setEngData: React.Dispatch<React.SetStateAction<SenseData>>;
  setKorData: React.Dispatch<React.SetStateAction<SenseData>>;
}) => {
  const urhSource = hasSenseContent(urhData) ? urhData : undefined;

  return (
    <div className="flex flex-col md:px-8 px-2 md:py-6 py-2 bg-gray-txt-100 md:my-5 max-md:mb-5 md:rounded-md w-full relative">
      <div className="flex max-md:flex-col max-md:gap-6 max-w-full overflow-x-scroll custom-scrollbar gap-4 md:mt-6">
        <SenseCard data={urhData} setData={setUrhData} />
        <SenseCard
          data={engData}
          lang="eng"
          setData={setEngData}
          source={urhSource}
          sourceLang="URH"
        />
        <SenseCard
          data={korData}
          lang="kor"
          setData={setKorData}
          source={urhSource}
          sourceLang="URH"
        />
      </div>
    </div>
  );
};

export default SensesSection;
