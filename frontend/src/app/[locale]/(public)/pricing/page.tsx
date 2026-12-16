import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { Locale } from "@/i18n/dictionaries";

export default async function PricingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const plans = [
    { nameAr: "الباقة الأساسية", nameEn: "Starter School", limitAr: "حتى 500 طالب • فرع واحد", limitEn: "Up to 500 Students • 1 Campus" },
    { nameAr: "الباقة الاحترافية", nameEn: "Growth Campus", limitAr: "حتى 2,000 طالب • 3 فروع", limitEn: "Up to 2,000 Students • 3 Campuses" },
    { nameAr: "باقة المجموعات التعليمية", nameEn: "Enterprise Group", limitAr: "غير محدود • تعدد المدارس والفروع", limitEn: "Unlimited • Multi-School & Group BI" },
  ];

  return (
    <div className="min-h-screen bg-canvas px-4 py-12">
      <div className="mx-auto max-w-5xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-primary-deep">{isAr ? "الباقات والاشتراكات" : "Enterprise Plans"}</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {isAr ? "خطط مرنة تناسب المدارس الخاصة والعالمية والمجموعات التعليمية" : "Flexible SaaS plans for private, international, and school groups"}
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((p, idx) => (
            <Card key={p.nameEn}>
              <CardHeader className="flex flex-row items-center justify-between">
                <h2 className="text-base font-bold">{isAr ? p.nameAr : p.nameEn}</h2>
                {idx === 1 && <Badge variant="primary">{isAr ? "الأكثر طلباً" : "Popular"}</Badge>}
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-ink-secondary">{isAr ? p.limitAr : p.limitEn}</p>
                <Link
                  href={`/${locale}/demo`}
                  className="inline-flex h-9 w-full items-center justify-center rounded-[6px] bg-primary text-xs font-semibold text-white hover:bg-primary-hover"
                >
                  {isAr ? "اطلب عرض سعر" : "Request Quote"}
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
