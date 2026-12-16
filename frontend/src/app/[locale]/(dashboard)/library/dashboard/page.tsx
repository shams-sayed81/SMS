"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Plus, Undo2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { apiRequest, type ApiError } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface Book {
  id: number;
  title_ar: string;
  title_en: string | null;
  author: string;
  total_copies: number;
  available_copies: number;
}

interface Loan {
  id: number;
  book_id: number;
  borrowed_at: string;
  due_at: string;
  returned_at: string | null;
  title_ar: string;
  title_en: string | null;
  borrower_name_ar: string;
  borrower_name_en: string;
}

interface StudentOption {
  id: number;
  user_id: number | null;
  first_name_ar: string;
  family_name_ar: string;
  first_name_en: string;
  family_name_en: string;
}

export default function LibraryPortalPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const { showToast } = useToast();

  const [books, setBooks] = React.useState<Book[]>([]);
  const [loans, setLoans] = React.useState<Loan[]>([]);
  const [students, setStudents] = React.useState<StudentOption[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [bookModalOpen, setBookModalOpen] = React.useState(false);
  const [loanModalOpen, setLoanModalOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [bookForm, setBookForm] = React.useState({ isbn: "", title_ar: "", title_en: "", author: "", total_copies: "1" });
  const [loanForm, setLoanForm] = React.useState({ book_id: "", borrower_user_id: "" });

  const load = React.useCallback(() => {
    Promise.all([
      apiRequest<{ data: { data: Book[] } }>("/library/books", { locale }),
      apiRequest<{ data: { data: Loan[] } }>("/library/loans", { locale }),
      apiRequest<{ data: { data: StudentOption[] } }>("/students", { locale }),
    ])
      .then(([b, l, s]) => {
        setBooks(b.data.data);
        setLoans(l.data.data);
        setStudents(s.data.data);
      })
      .finally(() => setLoading(false));
  }, [locale]);

  React.useEffect(() => {
    load();
  }, [load]);

  const activeLoans = loans.filter((l) => !l.returned_at);
  const overdueLoans = activeLoans.filter((l) => new Date(l.due_at) < new Date());

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest("/library/books", {
        method: "POST",
        locale,
        body: JSON.stringify({ ...bookForm, total_copies: Number(bookForm.total_copies) }),
      });
      setBookModalOpen(false);
      setBookForm({ isbn: "", title_ar: "", title_en: "", author: "", total_copies: "1" });
      setLoading(true);
      load();
      showToast(isAr ? "تمت إضافة الكتاب." : "Book added.", "success");
    } catch (err) {
      setError((err as ApiError).message ?? (isAr ? "تعذر الإضافة." : "Could not add."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleBorrow = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest("/library/loans", {
        method: "POST",
        locale,
        body: JSON.stringify({ book_id: Number(loanForm.book_id), borrower_user_id: Number(loanForm.borrower_user_id) }),
      });
      setLoanModalOpen(false);
      setLoanForm({ book_id: "", borrower_user_id: "" });
      setLoading(true);
      load();
      showToast(isAr ? "تم تسجيل الإعارة." : "Loan recorded.", "success");
    } catch (err) {
      setError((err as ApiError).message ?? (isAr ? "تعذر الإعارة." : "Could not borrow."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturn = async (loanId: number) => {
    try {
      await apiRequest(`/library/loans/${loanId}/return`, { method: "POST", locale });
      setLoading(true);
      load();
      showToast(isAr ? "تم إرجاع الكتاب." : "Book returned.", "success");
    } catch (err) {
      showToast((err as ApiError).message ?? (isAr ? "تعذر الإرجاع." : "Could not return."), "error");
    }
  };

  const borrowableStudents = students.filter((s) => s.user_id);

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-ink">{isAr ? "إدارة المكتبة" : "Library Portal"}</h1>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">{isAr ? "فهرس الكتب" : "Book Catalog"}</h2>
              <Button size="sm" variant="outline" onClick={() => setBookModalOpen(true)}>
                <Plus className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="text-xs text-ink-muted">
              {loading ? (isAr ? "جاري التحميل..." : "Loading...") : `${books.length} ${isAr ? "عنوان" : "titles"}`}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">{isAr ? "الإعارة والإرجاع" : "Loans & Returns"}</h2>
              <Button size="sm" variant="outline" onClick={() => setLoanModalOpen(true)}>
                <Plus className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="text-xs text-ink-muted">
              {loading ? (isAr ? "جاري التحميل..." : "Loading...") : `${activeLoans.length} ${isAr ? "إعارة نشطة" : "active loans"}`}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><h2 className="text-sm font-semibold">{isAr ? "المتأخرات" : "Overdue"}</h2></CardHeader>
            <CardContent className="text-xs">
              {loading ? (
                <span className="text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</span>
              ) : (
                <Badge variant={overdueLoans.length > 0 ? "error" : "success"}>
                  {overdueLoans.length} {isAr ? "متأخرة" : "overdue"}
                </Badge>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><h2 className="text-sm font-semibold">{isAr ? "فهرس الكتب" : "Book Catalog"}</h2></CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-xs text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-ink-muted">
                    <th className="py-2 text-start">{isAr ? "العنوان" : "Title"}</th>
                    <th className="py-2 text-start">{isAr ? "المؤلف" : "Author"}</th>
                    <th className="py-2 text-start">{isAr ? "النسخ المتاحة" : "Available"}</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((b) => (
                    <tr key={b.id} className="border-t border-border-base">
                      <td className="py-2">{isAr ? b.title_ar : (b.title_en ?? b.title_ar)}</td>
                      <td className="py-2 text-ink-secondary">{b.author}</td>
                      <td className="py-2 tabular-nums">{b.available_copies} / {b.total_copies}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><h2 className="text-sm font-semibold">{isAr ? "الإعارات النشطة" : "Active Loans"}</h2></CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-xs text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</p>
            ) : activeLoans.length === 0 ? (
              <p className="text-xs text-ink-muted">{isAr ? "لا توجد إعارات نشطة." : "No active loans."}</p>
            ) : (
              <ul className="divide-y divide-border-base">
                {activeLoans.map((l) => {
                  const overdue = new Date(l.due_at) < new Date();
                  return (
                    <li key={l.id} className="flex items-center justify-between py-2 text-sm">
                      <span>
                        {isAr ? l.title_ar : (l.title_en ?? l.title_ar)} — <span className="text-ink-secondary">{isAr ? l.borrower_name_ar : l.borrower_name_en}</span>{" "}
                        <Badge variant={overdue ? "error" : "neutral"}>{isAr ? "الاستحقاق" : "due"} {l.due_at}</Badge>
                      </span>
                      <button onClick={() => handleReturn(l.id)} title={isAr ? "إرجاع" : "Return"}>
                        <Undo2 className="h-4 w-4 text-primary hover:opacity-70" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Modal open={bookModalOpen} onClose={() => setBookModalOpen(false)} title={isAr ? "إضافة كتاب جديد" : "Add New Book"}>
        <form onSubmit={handleCreateBook} className="space-y-3">
          {error && <div className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs text-error">{error}</div>}
          <Input label={isAr ? "العنوان (عربي)" : "Title (Arabic)"} value={bookForm.title_ar} onChange={(e) => setBookForm({ ...bookForm, title_ar: e.target.value })} required />
          <Input label={isAr ? "العنوان (إنجليزي)" : "Title (English)"} value={bookForm.title_en} onChange={(e) => setBookForm({ ...bookForm, title_en: e.target.value })} />
          <Input label={isAr ? "المؤلف" : "Author"} value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} required />
          <Input label="ISBN" value={bookForm.isbn} onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })} />
          <Input label={isAr ? "عدد النسخ" : "Total Copies"} type="number" value={bookForm.total_copies} onChange={(e) => setBookForm({ ...bookForm, total_copies: e.target.value })} required />
          <Button type="submit" loading={submitting} className="w-full">{isAr ? "إضافة" : "Add"}</Button>
        </form>
      </Modal>

      <Modal open={loanModalOpen} onClose={() => setLoanModalOpen(false)} title={isAr ? "تسجيل إعارة" : "Record Loan"}>
        <form onSubmit={handleBorrow} className="space-y-3">
          {error && <div className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs text-error">{error}</div>}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ink">{isAr ? "الكتاب" : "Book"}</label>
            <select value={loanForm.book_id} onChange={(e) => setLoanForm({ ...loanForm, book_id: e.target.value })} required className="h-10 rounded-[6px] border border-border-base bg-surface px-3 text-sm text-ink">
              <option value="">{isAr ? "اختر كتاباً" : "Select a book"}</option>
              {books.filter((b) => b.available_copies > 0).map((b) => (
                <option key={b.id} value={b.id}>{isAr ? b.title_ar : (b.title_en ?? b.title_ar)} ({b.available_copies} {isAr ? "متاح" : "available"})</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ink">{isAr ? "المستعير" : "Borrower"}</label>
            <select value={loanForm.borrower_user_id} onChange={(e) => setLoanForm({ ...loanForm, borrower_user_id: e.target.value })} required className="h-10 rounded-[6px] border border-border-base bg-surface px-3 text-sm text-ink">
              <option value="">{isAr ? "اختر طالباً" : "Select a student"}</option>
              {borrowableStudents.map((s) => (
                <option key={s.id} value={s.user_id!}>{isAr ? `${s.first_name_ar} ${s.family_name_ar}` : `${s.first_name_en} ${s.family_name_en}`}</option>
              ))}
            </select>
          </div>
          <Button type="submit" loading={submitting} className="w-full">{isAr ? "تأكيد الإعارة" : "Confirm Loan"}</Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
