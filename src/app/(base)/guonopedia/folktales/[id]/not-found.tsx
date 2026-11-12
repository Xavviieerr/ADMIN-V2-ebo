import { LocaleWrapper } from "@/features/shared";
import Link from "next/link";

export default function FolktaleNotFound() {
  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white">
      <div className="dark-box px-4 w-full py-16 flex flex-col items-center gap-4 text-center">
        <h2 className="text-xl font-medium">
          <LocaleWrapper
            item="folktales.detail.notFoundTitle"
            fallback="Folktale not found"
          />
        </h2>
        <p className="text-sm text-gray-300">
          <LocaleWrapper
            item="folktales.detail.notFoundBody"
            fallback="This folktale does not exist or may have been deleted."
          />
        </p>
        <Link href="/guonopedia/folktales" className="secondary-btn">
          <LocaleWrapper
            item="folktales.detail.backToList"
            fallback="Back to folktales"
          />
        </Link>
      </div>
    </div>
  );
}
