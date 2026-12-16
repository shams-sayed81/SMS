"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { GraduationCap } from "lucide-react";
import { dictionaries, type Locale } from "@/i18n/dictionaries";
import { apiRequest, type ApiError } from "@/lib/api";
import { setAuthSession, dashboardPathForUser, type AuthUser } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";

interface LoginResponse {
  data: {
    token: string;
    user: AuthUser;
  };
}

export default function LoginPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const t = dictionaries[locale];
  const router = useRouter();

  const [identifier, setIdentifier] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!identifier.trim() || password.length < 6) {
      setError(
        locale === "ar"
          ? "يرجى إدخال البريد/الجوال وكلمة مرور لا تقل عن 6 أحرف."
          : "Please enter your email/phone and a password of at least 6 characters."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await apiRequest<LoginResponse>("/auth/login", {
        method: "POST",
        locale,
        body: JSON.stringify({ identifier, password, device_name: "web" }),
      });
      setAuthSession(res.data.token, res.data.user);
      router.push(dashboardPathForUser(res.data.user, locale));
    } catch (err) {
      const apiErr = err as ApiError;
      setError(
        apiErr?.message ??
          (locale === "ar"
            ? "تعذر الاتصال بالخادم. تأكد من تشغيل واجهة برمجة التطبيقات."
            : "Unable to reach API server. Verify backend is running.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-primary-deep text-white">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-ink">{t.brand}</h1>
          <p className="mt-1 text-sm text-ink-secondary">{t.login}</p>
        </div>

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs font-medium text-error"
                >
                  {error}
                </div>
              )}

              <Input
                label={t.emailOrPhone}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@school.sa"
                autoComplete="username"
                required
              />

              <Input
                label={t.password}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <Button type="submit" loading={loading} className="w-full">
                {t.signInBtn}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
