"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import type { Locale } from "@/i18n/dictionaries";

export default function DemoRequestPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const [sent, setSent] = React.useState(false);

  return (
    <div className="min-h-screen bg-canvas px-4 py-12">
      <div className="mx-auto max-w-xl space-y-6">
        <h1 className="text-2xl font-bold text-primary-deep">
          {isAr ? "اطلب عرضاً توضيحياً للمنصة" : "Request an Enterprise Demo"}
        </h1>
        <Card>
          <CardHeader><h2 className="text-base font-semibold">{isAr ? "بيانات المدرسة / المجموعة" : "Institution Details"}</h2></CardHeader>
          <CardContent>
            {sent ? (
              <p className="text-sm font-medium text-success">
                {isAr ? "تم تسجيل طلبك بنجاح." : "Your demo request has been recorded."}
              </p>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4">
                <Input label={isAr ? "اسم المدرسة أو المجموعة" : "School / Group Name"} required />
                <Input label={isAr ? "البريد الإلكتروني الرسمي" : "Official Email"} type="email" required />
                <Input label={isAr ? "رقم الجوال" : "Mobile Number"} required />
                <Button type="submit" className="w-full">{isAr ? "إرسال الطلب" : "Request Demo"}</Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
