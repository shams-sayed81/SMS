"use client";

import * as React from "react";
import { Badge } from "@/components/ui/Badge";
import { formatDateDual } from "@/lib/utils";
import type { Locale } from "@/i18n/dictionaries";

export function DualDateBadges({ locale }: { locale: Locale }) {
  const [dates, setDates] = React.useState<{ hijri: string; gregorian: string } | null>(null);

  React.useEffect(() => {
    // Deliberately deferred to the client: formatDateDual uses the runtime's local
    // timezone, so computing it during SSR could render a different calendar day
    // than the client and trigger a hydration mismatch.
    const now = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDates({
      hijri: formatDateDual(now, locale, "hijri"),
      gregorian: formatDateDual(now, locale, "gregorian"),
    });
  }, [locale]);

  if (!dates) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="primary">{dates.hijri}</Badge>
      <Badge variant="neutral">{dates.gregorian}</Badge>
    </div>
  );
}
