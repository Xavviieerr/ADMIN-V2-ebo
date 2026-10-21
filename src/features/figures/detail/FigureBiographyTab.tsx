import React from "react";
import { LocaleWrapper } from "../../shared";
import type { FigureDetail } from "../model/types";

/** Biography tab: ordered chapters, entries, timeline and education. */
const FigureBiographyTab = ({ data }: { data: FigureDetail }) => (
  <div className="flex flex-col gap-4">
    {(data.biography ?? []).length === 0 && (
      <p className="text-sm text-gray-400">
        <LocaleWrapper item="figures.detail.noBiography" fallback="No biography yet" />
      </p>
    )}
    {(data.biography ?? [])
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((section, idx) => (
        <div
          key={section.id ?? `${section.title}-${idx}`}
          className="flex flex-col md:px-8 px-4 py-6 gap-3 bg-gray-txt-100 rounded-md w-full"
        >
          <h2 className="font-medium">{section.title}</h2>
          {section.overview && (
            <p className="text-sm text-gray-300 whitespace-pre-wrap">{section.overview}</p>
          )}
          {(section.entries ?? [])
            .slice()
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((entry, eIdx) => (
              <div
                key={entry.id ?? `${entry.title}-${eIdx}`}
                className="flex flex-col gap-2 border-t border-white/10 pt-3"
              >
                <h3 className="text-sm font-medium">{entry.title}</h3>
                <p className="text-sm whitespace-pre-wrap">{entry.content}</p>
                {(entry.photos ?? []).length > 0 && (
                  <div className="flex w-full overflow-x-auto gap-2 pb-2 custom-scrollbar">
                    {(entry.photos ?? []).map((url) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={url}
                        src={url}
                        alt={entry.title}
                        className="w-24 h-24 rounded-md object-cover shrink-0"
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
        </div>
      ))}
    {(data.timeline ?? []).length > 0 && (
      <div className="flex flex-col md:px-8 px-4 py-6 gap-3 bg-gray-txt-100 rounded-md w-full">
        <h2 className="font-medium">
          <LocaleWrapper item="figures.detail.timelineTitle" fallback="Timeline" />
        </h2>
        {(data.timeline ?? []).map((ev, idx) => (
          <div
            key={ev.id ?? `${ev.year}-${idx}`}
            className="flex flex-col gap-1 border-t border-white/10 pt-3"
          >
            <p className="text-sm font-medium">
              {ev.year} — {ev.title}
            </p>
            <p className="text-sm text-gray-300">{ev.description}</p>
          </div>
        ))}
      </div>
    )}
    {(data.education ?? []).length > 0 && (
      <div className="flex flex-col md:px-8 px-4 py-6 gap-3 bg-gray-txt-100 rounded-md w-full">
        <h2 className="font-medium">
          <LocaleWrapper item="figures.detail.educationTitle" fallback="Education" />
        </h2>
        {(data.education ?? []).map((ed, idx) => (
          <p key={ed.id ?? `${ed.institution}-${idx}`} className="text-sm">
            {ed.institution}
            {ed.degree ? ` — ${ed.degree}` : ""}
          </p>
        ))}
      </div>
    )}
  </div>
);

export default FigureBiographyTab;
