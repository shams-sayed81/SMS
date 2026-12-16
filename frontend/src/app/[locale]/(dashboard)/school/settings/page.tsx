"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Plus, Trash2, Building2, GraduationCap, CalendarDays, Landmark } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { apiRequest, type ApiError } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface SchoolProfile {
  name_ar: string;
  name_en: string;
  moe_license_no: string | null;
  curriculum_type: string;
  default_calendar: string;
  currency: string;
  tax_number: string | null;
}

interface Campus {
  id: number;
  name_ar: string;
  name_en: string;
  gender_type: string;
  city: string;
  district: string | null;
  phone: string | null;
}

interface Building {
  id: number;
  campus_id: number;
  name_ar: string;
  name_en: string;
}

interface Room {
  id: number;
  campus_id: number;
  building_id: number | null;
  code: string;
  name_ar: string;
  name_en: string;
  room_type: string;
  capacity: number;
}

interface Department {
  id: number;
  name_ar: string;
  name_en: string;
}

interface Holiday {
  id: number;
  title_ar: string;
  title_en: string;
  start_date: string;
  end_date: string;
}

type Tab = "profile" | "facilities" | "departments" | "holidays";

export default function SchoolSettingsPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const { showToast } = useToast();

  const [tab, setTab] = React.useState<Tab>("profile");

  const tabs: { key: Tab; ar: string; en: string; icon: React.ElementType }[] = [
    { key: "profile", ar: "ملف المدرسة والهوية البصرية", en: "School Profile", icon: Landmark },
    { key: "facilities", ar: "الفروع والمباني والقاعات", en: "Campuses & Facilities", icon: Building2 },
    { key: "departments", ar: "الأقسام الأكاديمية والإدارية", en: "Departments", icon: GraduationCap },
    { key: "holidays", ar: "التقويم المدرسي والإجازات الرسمية", en: "Calendar & Holidays", icon: CalendarDays },
  ];

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">{isAr ? "إعدادات المدرسة" : "School Configuration"}</h1>
          <p className="text-sm text-ink-secondary">
            {isAr ? "إدارة الفروع والمرافق والتقويم والسياسات المدرسية" : "Manage campuses, facilities, calendars, and school policies"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-border-base pb-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex items-center gap-2 rounded-[6px] px-3 py-2 text-sm font-semibold transition-colors ${
                  tab === t.key ? "bg-primary text-white" : "text-ink-secondary hover:bg-elevated"
                }`}
              >
                <Icon className="h-4 w-4" />
                {isAr ? t.ar : t.en}
              </button>
            );
          })}
        </div>

        {tab === "profile" && <ProfileTab locale={locale} isAr={isAr} showToast={showToast} />}
        {tab === "facilities" && <FacilitiesTab locale={locale} isAr={isAr} showToast={showToast} />}
        {tab === "departments" && <DepartmentsTab locale={locale} isAr={isAr} showToast={showToast} />}
        {tab === "holidays" && <HolidaysTab locale={locale} isAr={isAr} showToast={showToast} />}
      </div>
    </DashboardShell>
  );
}

type ToastFn = (message: string, variant?: "success" | "error" | "info") => void;

function ProfileTab({ locale, isAr, showToast }: { locale: Locale; isAr: boolean; showToast: ToastFn }) {
  const [profile, setProfile] = React.useState<SchoolProfile | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(() => {
    apiRequest<{ data: SchoolProfile }>("/settings/school/profile", { locale })
      .then((res) => setProfile(res.data))
      .finally(() => setLoading(false));
  }, [locale]);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const res = await apiRequest<{ data: SchoolProfile }>("/settings/school/profile", {
        method: "PUT",
        locale,
        body: JSON.stringify(profile),
      });
      setProfile(res.data);
      showToast(isAr ? "تم حفظ بيانات المدرسة." : "School profile saved.", "success");
    } catch (err) {
      showToast((err as ApiError).message ?? (isAr ? "تعذر الحفظ." : "Could not save."), "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) {
    return <Card><CardContent className="py-8 text-center text-sm text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</CardContent></Card>;
  }

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleSave} className="grid gap-4 py-2 sm:grid-cols-2">
          <Input
            label={isAr ? "اسم المدرسة (عربي)" : "School Name (Arabic)"}
            value={profile.name_ar}
            onChange={(e) => setProfile({ ...profile, name_ar: e.target.value })}
            required
          />
          <Input
            label={isAr ? "اسم المدرسة (إنجليزي)" : "School Name (English)"}
            value={profile.name_en}
            onChange={(e) => setProfile({ ...profile, name_en: e.target.value })}
            required
          />
          <Input
            label={isAr ? "رقم ترخيص وزارة التعليم" : "MOE License No."}
            value={profile.moe_license_no ?? ""}
            onChange={(e) => setProfile({ ...profile, moe_license_no: e.target.value })}
          />
          <Input
            label={isAr ? "الرقم الضريبي" : "Tax Number"}
            value={profile.tax_number ?? ""}
            onChange={(e) => setProfile({ ...profile, tax_number: e.target.value })}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ink">{isAr ? "نوع المنهج" : "Curriculum Type"}</label>
            <select
              value={profile.curriculum_type}
              onChange={(e) => setProfile({ ...profile, curriculum_type: e.target.value })}
              className="h-10 rounded-[6px] border border-border-base bg-surface px-3 text-sm text-ink"
            >
              {["national", "international", "american", "british", "ib", "custom"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ink">{isAr ? "التقويم الافتراضي" : "Default Calendar"}</label>
            <select
              value={profile.default_calendar}
              onChange={(e) => setProfile({ ...profile, default_calendar: e.target.value })}
              className="h-10 rounded-[6px] border border-border-base bg-surface px-3 text-sm text-ink"
            >
              <option value="hijri">{isAr ? "هجري" : "Hijri"}</option>
              <option value="gregorian">{isAr ? "ميلادي" : "Gregorian"}</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" loading={saving}>
              {isAr ? "حفظ التغييرات" : "Save Changes"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function FacilitiesTab({ locale, isAr, showToast }: { locale: Locale; isAr: boolean; showToast: ToastFn }) {
  const [campuses, setCampuses] = React.useState<Campus[]>([]);
  const [buildings, setBuildings] = React.useState<Building[]>([]);
  const [rooms, setRooms] = React.useState<Room[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedCampus, setSelectedCampus] = React.useState<number | null>(null);
  const [campusModalOpen, setCampusModalOpen] = React.useState(false);
  const [roomModalOpen, setRoomModalOpen] = React.useState(false);
  const [buildingModalOpen, setBuildingModalOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [campusForm, setCampusForm] = React.useState({ name_ar: "", name_en: "", gender_type: "mixed_kg", city: "", district: "", phone: "" });
  const [buildingForm, setBuildingForm] = React.useState({ name_ar: "", name_en: "" });
  const [roomForm, setRoomForm] = React.useState({ code: "", name_ar: "", name_en: "", room_type: "classroom", capacity: "30", building_id: "" });

  const load = React.useCallback(() => {
    Promise.all([
      apiRequest<{ data: Campus[] }>("/settings/school/campuses", { locale }),
      apiRequest<{ data: Building[] }>("/settings/school/buildings", { locale }),
      apiRequest<{ data: Room[] }>("/settings/school/rooms", { locale }),
    ])
      .then(([c, b, r]) => {
        setCampuses(c.data);
        setBuildings(b.data);
        setRooms(r.data);
        setSelectedCampus((prev) => prev ?? c.data[0]?.id ?? null);
      })
      .finally(() => setLoading(false));
  }, [locale]);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleCreateCampus = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest("/settings/school/campuses", { method: "POST", locale, body: JSON.stringify(campusForm) });
      setCampusModalOpen(false);
      setCampusForm({ name_ar: "", name_en: "", gender_type: "mixed_kg", city: "", district: "", phone: "" });
      setLoading(true);
      load();
      showToast(isAr ? "تمت إضافة الفرع." : "Campus added.", "success");
    } catch (err) {
      setError((err as ApiError).message ?? (isAr ? "تعذر الإضافة." : "Could not add."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCampus = async (id: number) => {
    try {
      await apiRequest(`/settings/school/campuses/${id}`, { method: "DELETE", locale });
      setLoading(true);
      load();
      showToast(isAr ? "تم حذف الفرع." : "Campus deleted.", "success");
    } catch (err) {
      showToast((err as ApiError).message ?? (isAr ? "تعذر الحذف." : "Could not delete."), "error");
    }
  };

  const handleCreateBuilding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampus) return;
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest("/settings/school/buildings", {
        method: "POST",
        locale,
        body: JSON.stringify({ ...buildingForm, campus_id: selectedCampus }),
      });
      setBuildingModalOpen(false);
      setBuildingForm({ name_ar: "", name_en: "" });
      setLoading(true);
      load();
      showToast(isAr ? "تمت إضافة المبنى." : "Building added.", "success");
    } catch (err) {
      setError((err as ApiError).message ?? (isAr ? "تعذر الإضافة." : "Could not add."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBuilding = async (id: number) => {
    await apiRequest(`/settings/school/buildings/${id}`, { method: "DELETE", locale }).catch(() => {});
    setLoading(true);
    load();
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampus) return;
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest("/settings/school/rooms", {
        method: "POST",
        locale,
        body: JSON.stringify({
          ...roomForm,
          capacity: Number(roomForm.capacity),
          building_id: roomForm.building_id ? Number(roomForm.building_id) : null,
          campus_id: selectedCampus,
        }),
      });
      setRoomModalOpen(false);
      setRoomForm({ code: "", name_ar: "", name_en: "", room_type: "classroom", capacity: "30", building_id: "" });
      setLoading(true);
      load();
      showToast(isAr ? "تمت إضافة القاعة." : "Room added.", "success");
    } catch (err) {
      setError((err as ApiError).message ?? (isAr ? "تعذر الإضافة." : "Could not add."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRoom = async (id: number) => {
    await apiRequest(`/settings/school/rooms/${id}`, { method: "DELETE", locale }).catch(() => {});
    setLoading(true);
    load();
  };

  const campusBuildings = buildings.filter((b) => b.campus_id === selectedCampus);
  const campusRooms = rooms.filter((r) => r.campus_id === selectedCampus);

  return (
    <div className="space-y-4">
      <Card>
        <CardContent>
          <div className="flex items-center justify-between py-1">
            <h2 className="text-sm font-bold text-ink">{isAr ? "الفروع" : "Campuses"}</h2>
            <Button size="sm" onClick={() => setCampusModalOpen(true)}>
              <Plus className="h-4 w-4" />
              {isAr ? "إضافة فرع" : "Add Campus"}
            </Button>
          </div>
          {loading ? (
            <p className="py-4 text-xs text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</p>
          ) : campuses.length === 0 ? (
            <p className="py-4 text-xs text-ink-muted">{isAr ? "لا توجد فروع بعد." : "No campuses yet."}</p>
          ) : (
            <div className="flex flex-wrap gap-2 py-2">
              {campuses.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCampus(c.id)}
                  className={`flex items-center gap-2 rounded-[6px] border px-3 py-2 text-xs font-semibold ${
                    selectedCampus === c.id ? "border-primary bg-primary-soft text-primary-deep" : "border-border-base text-ink-secondary hover:bg-elevated"
                  }`}
                >
                  {isAr ? c.name_ar : c.name_en}
                  <span className="text-ink-muted">({c.city})</span>
                  <Trash2
                    className="h-3.5 w-3.5 text-error hover:opacity-70"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCampus(c.id);
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedCampus && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardContent>
              <div className="flex items-center justify-between py-1">
                <h2 className="text-sm font-bold text-ink">{isAr ? "المباني" : "Buildings"}</h2>
                <Button size="sm" variant="outline" onClick={() => setBuildingModalOpen(true)}>
                  <Plus className="h-4 w-4" />
                  {isAr ? "إضافة" : "Add"}
                </Button>
              </div>
              <ul className="divide-y divide-border-base">
                {campusBuildings.length === 0 && (
                  <li className="py-3 text-xs text-ink-muted">{isAr ? "لا توجد مبانٍ." : "No buildings."}</li>
                )}
                {campusBuildings.map((b) => (
                  <li key={b.id} className="flex items-center justify-between py-2 text-sm">
                    <span>{isAr ? b.name_ar : b.name_en}</span>
                    <button onClick={() => handleDeleteBuilding(b.id)}>
                      <Trash2 className="h-4 w-4 text-error hover:opacity-70" />
                    </button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <div className="flex items-center justify-between py-1">
                <h2 className="text-sm font-bold text-ink">{isAr ? "القاعات" : "Rooms"}</h2>
                <Button size="sm" variant="outline" onClick={() => setRoomModalOpen(true)}>
                  <Plus className="h-4 w-4" />
                  {isAr ? "إضافة" : "Add"}
                </Button>
              </div>
              <ul className="divide-y divide-border-base">
                {campusRooms.length === 0 && (
                  <li className="py-3 text-xs text-ink-muted">{isAr ? "لا توجد قاعات." : "No rooms."}</li>
                )}
                {campusRooms.map((r) => (
                  <li key={r.id} className="flex items-center justify-between py-2 text-sm">
                    <span>
                      <span className="font-mono text-xs text-ink-muted">{r.code}</span> {isAr ? r.name_ar : r.name_en}{" "}
                      <Badge variant="neutral">{r.room_type}</Badge>
                    </span>
                    <button onClick={() => handleDeleteRoom(r.id)}>
                      <Trash2 className="h-4 w-4 text-error hover:opacity-70" />
                    </button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}

      <Modal open={campusModalOpen} onClose={() => setCampusModalOpen(false)} title={isAr ? "إضافة فرع جديد" : "Add New Campus"}>
        <form onSubmit={handleCreateCampus} className="space-y-3">
          {error && <div className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs text-error">{error}</div>}
          <Input label={isAr ? "الاسم (عربي)" : "Name (Arabic)"} value={campusForm.name_ar} onChange={(e) => setCampusForm({ ...campusForm, name_ar: e.target.value })} required />
          <Input label={isAr ? "الاسم (إنجليزي)" : "Name (English)"} value={campusForm.name_en} onChange={(e) => setCampusForm({ ...campusForm, name_en: e.target.value })} required />
          <Input label={isAr ? "المدينة" : "City"} value={campusForm.city} onChange={(e) => setCampusForm({ ...campusForm, city: e.target.value })} required />
          <Input label={isAr ? "الحي" : "District"} value={campusForm.district} onChange={(e) => setCampusForm({ ...campusForm, district: e.target.value })} />
          <Input label={isAr ? "الهاتف" : "Phone"} value={campusForm.phone} onChange={(e) => setCampusForm({ ...campusForm, phone: e.target.value })} />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ink">{isAr ? "نوع الطلاب" : "Gender Type"}</label>
            <select
              value={campusForm.gender_type}
              onChange={(e) => setCampusForm({ ...campusForm, gender_type: e.target.value })}
              className="h-10 rounded-[6px] border border-border-base bg-surface px-3 text-sm text-ink"
            >
              <option value="boys">{isAr ? "بنين" : "Boys"}</option>
              <option value="girls">{isAr ? "بنات" : "Girls"}</option>
              <option value="mixed_kg">{isAr ? "مختلط (رياض أطفال)" : "Mixed (KG)"}</option>
            </select>
          </div>
          <Button type="submit" loading={submitting} className="w-full">{isAr ? "إضافة" : "Add"}</Button>
        </form>
      </Modal>

      <Modal open={buildingModalOpen} onClose={() => setBuildingModalOpen(false)} title={isAr ? "إضافة مبنى" : "Add Building"}>
        <form onSubmit={handleCreateBuilding} className="space-y-3">
          {error && <div className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs text-error">{error}</div>}
          <Input label={isAr ? "الاسم (عربي)" : "Name (Arabic)"} value={buildingForm.name_ar} onChange={(e) => setBuildingForm({ ...buildingForm, name_ar: e.target.value })} required />
          <Input label={isAr ? "الاسم (إنجليزي)" : "Name (English)"} value={buildingForm.name_en} onChange={(e) => setBuildingForm({ ...buildingForm, name_en: e.target.value })} required />
          <Button type="submit" loading={submitting} className="w-full">{isAr ? "إضافة" : "Add"}</Button>
        </form>
      </Modal>

      <Modal open={roomModalOpen} onClose={() => setRoomModalOpen(false)} title={isAr ? "إضافة قاعة" : "Add Room"}>
        <form onSubmit={handleCreateRoom} className="space-y-3">
          {error && <div className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs text-error">{error}</div>}
          <Input label={isAr ? "الرمز" : "Code"} value={roomForm.code} onChange={(e) => setRoomForm({ ...roomForm, code: e.target.value })} required />
          <Input label={isAr ? "الاسم (عربي)" : "Name (Arabic)"} value={roomForm.name_ar} onChange={(e) => setRoomForm({ ...roomForm, name_ar: e.target.value })} required />
          <Input label={isAr ? "الاسم (إنجليزي)" : "Name (English)"} value={roomForm.name_en} onChange={(e) => setRoomForm({ ...roomForm, name_en: e.target.value })} required />
          <Input label={isAr ? "السعة" : "Capacity"} type="number" value={roomForm.capacity} onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })} required />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ink">{isAr ? "نوع القاعة" : "Room Type"}</label>
            <select
              value={roomForm.room_type}
              onChange={(e) => setRoomForm({ ...roomForm, room_type: e.target.value })}
              className="h-10 rounded-[6px] border border-border-base bg-surface px-3 text-sm text-ink"
            >
              {["classroom", "lab", "computer_lab", "library", "hall", "clinic"].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          {campusBuildings.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-ink">{isAr ? "المبنى (اختياري)" : "Building (optional)"}</label>
              <select
                value={roomForm.building_id}
                onChange={(e) => setRoomForm({ ...roomForm, building_id: e.target.value })}
                className="h-10 rounded-[6px] border border-border-base bg-surface px-3 text-sm text-ink"
              >
                <option value="">{isAr ? "بدون" : "None"}</option>
                {campusBuildings.map((b) => (
                  <option key={b.id} value={b.id}>{isAr ? b.name_ar : b.name_en}</option>
                ))}
              </select>
            </div>
          )}
          <Button type="submit" loading={submitting} className="w-full">{isAr ? "إضافة" : "Add"}</Button>
        </form>
      </Modal>
    </div>
  );
}

function DepartmentsTab({ locale, isAr, showToast }: { locale: Locale; isAr: boolean; showToast: ToastFn }) {
  const [rows, setRows] = React.useState<Department[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [form, setForm] = React.useState({ name_ar: "", name_en: "" });

  const load = React.useCallback(() => {
    apiRequest<{ data: Department[] }>("/settings/school/departments", { locale })
      .then((res) => setRows(res.data))
      .finally(() => setLoading(false));
  }, [locale]);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest("/settings/school/departments", { method: "POST", locale, body: JSON.stringify(form) });
      setModalOpen(false);
      setForm({ name_ar: "", name_en: "" });
      setLoading(true);
      load();
      showToast(isAr ? "تمت إضافة القسم." : "Department added.", "success");
    } catch (err) {
      setError((err as ApiError).message ?? (isAr ? "تعذر الإضافة." : "Could not add."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    await apiRequest(`/settings/school/departments/${id}`, { method: "DELETE", locale }).catch(() => {});
    setLoading(true);
    load();
    showToast(isAr ? "تم حذف القسم." : "Department deleted.", "success");
  };

  return (
    <Card>
      <CardContent>
        <div className="flex items-center justify-between py-1">
          <h2 className="text-sm font-bold text-ink">{isAr ? "الأقسام" : "Departments"}</h2>
          <Button size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            {isAr ? "إضافة قسم" : "Add Department"}
          </Button>
        </div>
        {loading ? (
          <p className="py-4 text-xs text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</p>
        ) : rows.length === 0 ? (
          <p className="py-4 text-xs text-ink-muted">{isAr ? "لا توجد أقسام بعد." : "No departments yet."}</p>
        ) : (
          <ul className="divide-y divide-border-base">
            {rows.map((d) => (
              <li key={d.id} className="flex items-center justify-between py-3 text-sm">
                <span className="font-semibold text-ink">{isAr ? d.name_ar : d.name_en}</span>
                <button onClick={() => handleDelete(d.id)}>
                  <Trash2 className="h-4 w-4 text-error hover:opacity-70" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={isAr ? "إضافة قسم جديد" : "Add New Department"}>
        <form onSubmit={handleCreate} className="space-y-3">
          {error && <div className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs text-error">{error}</div>}
          <Input label={isAr ? "الاسم (عربي)" : "Name (Arabic)"} value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} required />
          <Input label={isAr ? "الاسم (إنجليزي)" : "Name (English)"} value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} required />
          <Button type="submit" loading={submitting} className="w-full">{isAr ? "إضافة" : "Add"}</Button>
        </form>
      </Modal>
    </Card>
  );
}

function HolidaysTab({ locale, isAr, showToast }: { locale: Locale; isAr: boolean; showToast: ToastFn }) {
  const [rows, setRows] = React.useState<Holiday[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [form, setForm] = React.useState({ title_ar: "", title_en: "", start_date: "", end_date: "" });

  const load = React.useCallback(() => {
    apiRequest<{ data: Holiday[] }>("/settings/school/holidays", { locale })
      .then((res) => setRows(res.data))
      .finally(() => setLoading(false));
  }, [locale]);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest("/settings/school/holidays", { method: "POST", locale, body: JSON.stringify(form) });
      setModalOpen(false);
      setForm({ title_ar: "", title_en: "", start_date: "", end_date: "" });
      setLoading(true);
      load();
      showToast(isAr ? "تمت إضافة الإجازة." : "Holiday added.", "success");
    } catch (err) {
      setError((err as ApiError).message ?? (isAr ? "تعذر الإضافة." : "Could not add."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    await apiRequest(`/settings/school/holidays/${id}`, { method: "DELETE", locale }).catch(() => {});
    setLoading(true);
    load();
    showToast(isAr ? "تم حذف الإجازة." : "Holiday deleted.", "success");
  };

  return (
    <Card>
      <CardContent>
        <div className="flex items-center justify-between py-1">
          <h2 className="text-sm font-bold text-ink">{isAr ? "الإجازات الرسمية" : "Official Holidays"}</h2>
          <Button size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            {isAr ? "إضافة إجازة" : "Add Holiday"}
          </Button>
        </div>
        {loading ? (
          <p className="py-4 text-xs text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</p>
        ) : rows.length === 0 ? (
          <p className="py-4 text-xs text-ink-muted">{isAr ? "لا توجد إجازات بعد." : "No holidays yet."}</p>
        ) : (
          <ul className="divide-y divide-border-base">
            {rows.map((h) => (
              <li key={h.id} className="flex items-center justify-between py-3 text-sm">
                <span>
                  <span className="font-semibold text-ink">{isAr ? h.title_ar : h.title_en}</span>{" "}
                  <span className="tabular-nums text-ink-muted">({h.start_date} → {h.end_date})</span>
                </span>
                <button onClick={() => handleDelete(h.id)}>
                  <Trash2 className="h-4 w-4 text-error hover:opacity-70" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={isAr ? "إضافة إجازة جديدة" : "Add New Holiday"}>
        <form onSubmit={handleCreate} className="space-y-3">
          {error && <div className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs text-error">{error}</div>}
          <Input label={isAr ? "العنوان (عربي)" : "Title (Arabic)"} value={form.title_ar} onChange={(e) => setForm({ ...form, title_ar: e.target.value })} required />
          <Input label={isAr ? "العنوان (إنجليزي)" : "Title (English)"} value={form.title_en} onChange={(e) => setForm({ ...form, title_en: e.target.value })} required />
          <Input label={isAr ? "تاريخ البداية" : "Start Date"} type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} required />
          <Input label={isAr ? "تاريخ النهاية" : "End Date"} type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} required />
          <Button type="submit" loading={submitting} className="w-full">{isAr ? "إضافة" : "Add"}</Button>
        </form>
      </Modal>
    </Card>
  );
}
