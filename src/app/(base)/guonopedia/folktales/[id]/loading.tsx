import GuonoLoader from "@/components/ui/GuonoLoader";
import { LocaleWrapper } from "@/features/shared";

export default function FolktaleDetailLoading() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-[#18191f] p-3 text-white sm:p-4 md:p-6 lg:p-8"
      aria-busy="true"
    >
      <GuonoLoader
        label={
          <LocaleWrapper item="common.loading" fallback="Loading..." />
        }
      />
    </div>
  );
}
