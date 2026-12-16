import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { dictionaries, type Locale } from "@/i18n/dictionaries";

export function PublicHeader({ locale }: { locale: Locale }) {
  const t = dictionaries[locale];
  return (
    <header className="border-b border-divider bg-surface">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center px-4">
        <Link href={`/${locale}`} className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-primary-deep text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-sm font-bold text-primary-deep">{t.brandShort}</span>
        </Link>
      </div>
    </header>
  );
}
