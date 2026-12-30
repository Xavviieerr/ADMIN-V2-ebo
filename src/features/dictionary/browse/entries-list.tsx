import React from "react";
import { SingleWord } from "../lib";
import { LocaleWrapper, Stars, StatusCard } from "@/features/shared";
import moment from "moment";
import Link from "next/link";

const EntriesList = ({ data }: { data: SingleWord[] }) => {
  if (!data || data.length == 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 my-10">
        <p>
          <LocaleWrapper item="common.dictionary.noMatches" fallback="No matches found" />
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="md:space-y-5 space-y-3">
        {data.map((entry) => {
          return (
            <Link
              key={entry.id}
              className="flex items-center justify-between px-5 py-3 text-sm border transition-colors duration-300 input border-gray-txt-50/10 shadow max-md:bg-secondary-bg hover:border-foreground text-white rounded-2xl cursor-pointer"
              href={`/guonopedia/dictionary/${entry.id}`}
            >
              <div className="flex flex-col max-md:gap-4 gap-2 max-md:w-full min-w-0">
                <div className="flex justify-between items-center w-full gap-2">
                  <div className="flex min-w-0 items-start gap-2">
                    <h3 className="min-w-0 break-words text-lg font-medium leading-normal">
                      {(entry.ota ?? "").toLowerCase()}
                    </h3>
                    <span className="text-gray-txt-50 text-sm whitespace-nowrap shrink-0">
                      {(entry.oho ?? []).length}{" "}
                      <LocaleWrapper item="common.dictionary.senses" fallback="sense" />
                      {(entry.oho ?? []).length > 0 &&
                        ` | ${entry.oho[0].ekerota}`}
                    </span>
                  </div>

                  <div className="md:hidden">
                    <Stars rating={Math.floor(entry.averageRating ?? 0)} />
                  </div>
                </div>

                {/* Mobile Status and Date */}
                <div className="flex items-center w-full justify-between md:hidden gap-2">
                  <div className="shrink-0">
                    <StatusCard status={entry.status} />
                  </div>

                  <p className=" text-white/90 italic truncate min-w-0">
                    {entry.createdBy?.username ?? ""}
                  </p>

                  <p className="text-gray-txt-50 italic whitespace-nowrap shrink-0">
                    {moment(entry.createdAt).format("DD-MM-yyyy")}
                  </p>
                </div>

                <div className="flex w-full items-center gap-6 text-sm text-gray-txt-50 max-md:hidden">
                  <p className=" text-white/90">
                    <LocaleWrapper item="common.dictionary.createdBy" fallback="Created By" />:{" "}
                    {entry.createdBy?.username ?? ""}
                  </p>

                  <span className="text-gray-txt-50 ">
                    {moment(entry.createdAt).format("DD-MM-yyyy")}
                  </span>

                  <Stars rating={Math.floor(entry.averageRating ?? 0)} />
                </div>

                {/* Mobile Preview BTN */}
                {/* <div className="secondary-btn text-center w-full md:hidden">
                  View word
                </div> */}
              </div>

              <div className="flex items-center gap-2 max-md:hidden">
                <StatusCard size="md" status={entry.status} />

                <div className="secondary-btn rounded-full py-2 text-sm w-fit shrink-0">
                  <LocaleWrapper item="common.dictionary.view" fallback="View" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default EntriesList;
