"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { BadgeCheck, ShieldX } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { apiRequest, type ApiError } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface CredentialPayload {
  issuer: { name: string; name_ar: string };
  credentialSubject: {
    name: string;
    name_ar: string;
    achievement: { name: string; name_ar: string };
  };
}

interface VerifyResult {
  verification_code: string;
  issued_at: string;
  payload: CredentialPayload;
}

export default function VerifyCredentialPage() {
  return (
    <React.Suspense fallback={<VerifyFallback />}>
      <VerifyCredentialContent />
    </React.Suspense>
  );
}

function VerifyFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
      <p className="text-sm text-ink-muted">...</p>
    </div>
  );
}

function VerifyCredentialContent() {
  const params = useParams<{ locale: string; code: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const code = params?.code ?? "";

  const [result, setResult] = React.useState<VerifyResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!code) return;
    apiRequest<{ data: VerifyResult }>(`/public/credentials/verify/${code}`, { locale })
      .then((res) => setResult(res.data))
      .catch((e) => setError((e as ApiError).message ?? (isAr ? "لم يتم العثور على الشهادة." : "Credential not found.")))
      .finally(() => setLoading(false));
  }, [code, locale, isAr]);

  return (
    <div className="min-h-screen bg-canvas" dir={isAr ? "rtl" : "ltr"}>
      <PublicHeader locale={locale} />
      <div className="flex items-center justify-center p-4 pt-16">
      <Card className="w-full max-w-md animate-fade-in-up">
        <CardContent className="space-y-4 py-8 text-center">
          {loading ? (
            <p className="text-sm text-ink-muted">{isAr ? "جارٍ التحقق..." : "Verifying..."}</p>
          ) : result ? (
            <>
              <BadgeCheck className="mx-auto h-14 w-14 text-success" />
              <div>
                <h1 className="text-lg font-bold text-ink">{isAr ? "شهادة موثقة" : "Verified Credential"}</h1>
                <p className="text-xs text-ink-muted">{isAr ? "تم التحقق من هذه الشهادة بنجاح" : "This credential has been successfully verified"}</p>
              </div>
              <div className="space-y-2 rounded-[8px] bg-elevated p-4 text-start text-sm">
                <div className="flex justify-between">
                  <span className="text-ink-muted">{isAr ? "الطالب" : "Student"}</span>
                  <span className="font-semibold text-ink">
                    {isAr ? result.payload.credentialSubject.name_ar : result.payload.credentialSubject.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">{isAr ? "الإنجاز" : "Achievement"}</span>
                  <span className="font-semibold text-ink">
                    {isAr ? result.payload.credentialSubject.achievement.name_ar : result.payload.credentialSubject.achievement.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">{isAr ? "الجهة المانحة" : "Issued by"}</span>
                  <span className="font-semibold text-ink">
                    {isAr ? result.payload.issuer.name_ar : result.payload.issuer.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">{isAr ? "تاريخ الإصدار" : "Issued on"}</span>
                  <span className="font-semibold text-ink">{new Date(result.issued_at).toLocaleDateString(isAr ? "ar-SA" : "en-US")}</span>
                </div>
              </div>
              <p className="font-mono text-xs text-ink-muted">{result.verification_code}</p>
            </>
          ) : (
            <>
              <ShieldX className="mx-auto h-14 w-14 text-error" />
              <div>
                <h1 className="text-lg font-bold text-ink">{isAr ? "لم يتم العثور على الشهادة" : "Credential Not Found"}</h1>
                <p className="text-xs text-ink-muted">{error}</p>
              </div>
            </>
          )}
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
