"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { apiRequest, type ApiError } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

export default function PublicAdmissionsPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [applicationNo, setApplicationNo] = React.useState<string | null>(null);

  const [form, setForm] = React.useState({
    student_name_ar: "",
    student_name_en: "",
    dob: "2018-05-01",
    gender: "male",
    nationality: "SA",
    national_id_or_iqama: "",
    guardian_name_ar: "",
    guardian_phone: "+9665",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ data: { application_no: string } }>("/public/admissions/applications", {
        method: "POST",
        locale,
        body: JSON.stringify({ ...form, campaign_id: 1, campus_id: 1, grade_level_id: 1 }),
      });
      setApplicationNo(res.data.application_no);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(
        apiErr?.message ??
          (isAr
            ? "تعذر الاتصال بالخادم لإرسال الطلب. تأكد من تشغيل واجهة برمجة التطبيقات."
            : "Unable to reach backend API to submit application.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader locale={locale} />
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-12">
        <div>
          <h1 className="text-2xl font-bold text-primary-deep">
            {isAr ? "بوابة القبول والتسجيل الإلكترونية" : "Online Admissions Portal"}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {isAr ? "قدّم طلب التحاق جديد وتابع حالة الطلب إلكترونياً" : "Submit a new student admission application online"}
          </p>
        </div>

        <Card className="animate-fade-in-up">
          <CardHeader>
            <h2 className="text-base font-semibold">{isAr ? "نموذج طلب الالتحاق" : "Application Form"}</h2>
          </CardHeader>
          <CardContent>
            {applicationNo ? (
              <div className="rounded-[6px] border border-success/30 bg-success-bg p-4 text-sm text-success">
                {isAr
                  ? `تم استلام طلبك بنجاح! رقم الطلب: ${applicationNo}`
                  : `Application submitted successfully! Application #: ${applicationNo}`}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div role="alert" className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs text-error">
                    {error}
                  </div>
                )}
                <Input label={isAr ? "اسم الطالب (بالعربية)" : "Student Name (Arabic)"} value={form.student_name_ar} onChange={(e) => setForm({ ...form, student_name_ar: e.target.value })} required />
                <Input label={isAr ? "اسم الطالب (بالإنجليزية)" : "Student Name (English)"} value={form.student_name_en} onChange={(e) => setForm({ ...form, student_name_en: e.target.value })} required />
                <Input label={isAr ? "تاريخ الميلاد" : "Date of Birth"} type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} required />
                <Input label={isAr ? "رقم الهوية / الإقامة" : "National ID / Iqama"} value={form.national_id_or_iqama} onChange={(e) => setForm({ ...form, national_id_or_iqama: e.target.value })} />
                <Input label={isAr ? "اسم ولي الأمر" : "Guardian Name"} value={form.guardian_name_ar} onChange={(e) => setForm({ ...form, guardian_name_ar: e.target.value })} required />
                <Input label={isAr ? "جوال ولي الأمر (+966)" : "Guardian Mobile (+966)"} value={form.guardian_phone} onChange={(e) => setForm({ ...form, guardian_phone: e.target.value })} required />
                <Button type="submit" loading={loading} className="w-full">
                  {isAr ? "إرسال طلب القبول" : "Submit Application"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
