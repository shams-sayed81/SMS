"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Plus, Minus } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { apiRequest, type ApiError } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface InventoryItem {
  id: number;
  sku: string;
  name_ar: string;
  name_en: string;
  quantity: number;
  reorder_level: number;
}

export default function InventoryPortalPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const { showToast } = useToast();

  const [items, setItems] = React.useState<InventoryItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [form, setForm] = React.useState({ sku: "", name_ar: "", name_en: "", quantity: "0", reorder_level: "10" });

  const load = React.useCallback(() => {
    apiRequest<{ data: { data: InventoryItem[] } }>("/inventory/items", { locale })
      .then((res) => setItems(res.data.data))
      .finally(() => setLoading(false));
  }, [locale]);

  React.useEffect(() => {
    load();
  }, [load]);

  const lowStock = items.filter((i) => i.quantity <= i.reorder_level);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest("/inventory/items", {
        method: "POST",
        locale,
        body: JSON.stringify({ ...form, quantity: Number(form.quantity), reorder_level: Number(form.reorder_level) }),
      });
      setModalOpen(false);
      setForm({ sku: "", name_ar: "", name_en: "", quantity: "0", reorder_level: "10" });
      setLoading(true);
      load();
      showToast(isAr ? "تمت إضافة الصنف." : "Item added.", "success");
    } catch (err) {
      setError((err as ApiError).message ?? (isAr ? "تعذر الإضافة." : "Could not add."));
    } finally {
      setSubmitting(false);
    }
  };

  const adjust = async (id: number, delta: number) => {
    try {
      await apiRequest(`/inventory/items/${id}/adjust`, { method: "POST", locale, body: JSON.stringify({ delta }) });
      setLoading(true);
      load();
    } catch (err) {
      showToast((err as ApiError).message ?? (isAr ? "تعذر التحديث." : "Could not update."), "error");
    }
  };

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">{isAr ? "المستودعات والمشتريات والأصول" : "Inventory, Purchasing & Assets"}</h1>
          <p className="text-sm text-ink-secondary">
            {isAr ? "إدارة المخزون، أوامر الشراء، الموردين، وسجل الأصول الثابتة" : "Warehouses, stock movements, purchase orders, suppliers, and fixed assets"}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">{isAr ? "أصناف المخزون" : "Stock Items"}</h2>
              <Button size="sm" variant="outline" onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /></Button>
            </CardHeader>
            <CardContent className="text-xs text-ink-muted">
              {loading ? (isAr ? "جاري التحميل..." : "Loading...") : `${items.length} ${isAr ? "صنف" : "items"}`}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><h2 className="text-sm font-semibold">{isAr ? "تنبيهات حد إعادة الطلب" : "Reorder Alerts"}</h2></CardHeader>
            <CardContent className="text-xs">
              {loading ? (
                <span className="text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</span>
              ) : (
                <Badge variant={lowStock.length > 0 ? "warning" : "success"}>{lowStock.length} {isAr ? "صنف منخفض" : "low stock"}</Badge>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><h2 className="text-sm font-semibold">{isAr ? "طلبات الشراء والأصول الثابتة" : "Purchase Orders & Fixed Assets"}</h2></CardHeader>
            <CardContent className="text-xs text-ink-muted">{isAr ? "قيد التطوير في إصدار لاحق." : "Coming in a future release."}</CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><h2 className="text-sm font-semibold">{isAr ? "أصناف المخزون" : "Stock Items"}</h2></CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-xs text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</p>
            ) : items.length === 0 ? (
              <p className="text-xs text-ink-muted">{isAr ? "لا توجد أصناف بعد." : "No items yet."}</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-ink-muted">
                    <th className="py-2 text-start">{isAr ? "الرمز" : "SKU"}</th>
                    <th className="py-2 text-start">{isAr ? "الاسم" : "Name"}</th>
                    <th className="py-2 text-start">{isAr ? "الكمية" : "Quantity"}</th>
                    <th className="py-2 text-start">{isAr ? "إجراء" : "Action"}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((i) => (
                    <tr key={i.id} className="border-t border-border-base">
                      <td className="py-2 font-mono text-xs">{i.sku}</td>
                      <td className="py-2">{isAr ? i.name_ar : i.name_en}</td>
                      <td className="py-2 tabular-nums">
                        {i.quantity}
                        {i.quantity <= i.reorder_level && <Badge variant="warning" className="ms-2">{isAr ? "منخفض" : "low"}</Badge>}
                      </td>
                      <td className="py-2">
                        <div className="flex items-center gap-2">
                          <button onClick={() => adjust(i.id, -1)}><Minus className="h-4 w-4 text-error hover:opacity-70" /></button>
                          <button onClick={() => adjust(i.id, 1)}><Plus className="h-4 w-4 text-success hover:opacity-70" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={isAr ? "إضافة صنف جديد" : "Add New Item"}>
        <form onSubmit={handleCreate} className="space-y-3">
          {error && <div className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs text-error">{error}</div>}
          <Input label={isAr ? "الرمز (SKU)" : "SKU"} value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
          <Input label={isAr ? "الاسم (عربي)" : "Name (Arabic)"} value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} required />
          <Input label={isAr ? "الاسم (إنجليزي)" : "Name (English)"} value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} required />
          <Input label={isAr ? "الكمية" : "Quantity"} type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required />
          <Input label={isAr ? "حد إعادة الطلب" : "Reorder Level"} type="number" value={form.reorder_level} onChange={(e) => setForm({ ...form, reorder_level: e.target.value })} required />
          <Button type="submit" loading={submitting} className="w-full">{isAr ? "إضافة" : "Add"}</Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
