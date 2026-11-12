import { LocaleWrapper } from "@/features/shared";

export default function FolktalesLoading() {
  return (
    <div
      className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 bg-[#18191f] text-white pb-20"
      aria-busy="true"
    >
      <span className="sr-only">
        <LocaleWrapper item="common.loading" fallback="Loading..." />
      </span>
      <div className="animate-pulse space-y-8">
        <div className="h-8 w-52 rounded bg-white/10" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="h-32 rounded-2xl bg-white/10" />
          ))}
        </div>
        <div className="h-12 w-full max-w-xl rounded bg-white/10" />
        <div className="h-96 w-full rounded bg-white/10" />
      </div>
    </div>
  );
}
