"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CalendarDays,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Users,
  Bus,
  BarChart3,
  FileCheck2,
  Languages,
  ChevronLeft,
  ChevronRight,
  Plug,
  Briefcase,
  BookOpen,
  HeartPulse,
  UserCheck,
  Package,
  MonitorPlay,
  HelpCircle,
  Sparkles,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { dictionaries, type Locale } from "@/i18n/dictionaries";
import { Modal } from "@/components/ui/Modal";
import {
  getStoredUserSnapshot,
  getStoredUserServerSnapshot,
  subscribeToStoredUser,
  logout,
} from "@/lib/auth";

interface DashboardShellProps {
  locale: Locale;
  children: React.ReactNode;
}

export function DashboardShell({ locale, children }: DashboardShellProps) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [dark, setDark] = React.useState(false);
  const [campus, setCampus] = React.useState("main");
  const [cmdOpen, setCmdOpen] = React.useState(false);
  const [cmdQuery, setCmdQuery] = React.useState("");
  const user = React.useSyncExternalStore(
    subscribeToStoredUser,
    getStoredUserSnapshot,
    getStoredUserServerSnapshot
  );
  const pathname = usePathname();
  const router = useRouter();
  const t = dictionaries[locale];
  const isRtl = locale === "ar";

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  };

  const switchLocale = () => {
    const nextLocale = locale === "ar" ? "en" : "ar";
    const rest = pathname.replace(/^\/(ar|en)/, "");
    router.push(`/${nextLocale}${rest || "/school/dashboard"}`);
  };

  const rootSegment = pathname.split("/").filter(Boolean)[1] ?? "school";
  const portal: "admin" | "teacher" | "student" | "parent" | "owner" | "super-admin" =
    rootSegment === "teacher"
      ? "teacher"
      : rootSegment === "student"
        ? "student"
        : rootSegment === "parent"
          ? "parent"
          : rootSegment === "owner"
            ? "owner"
            : rootSegment === "super-admin"
              ? "super-admin"
              : "admin";

  const adminNav = [
    { href: `/${locale}/school/dashboard`, label: t.dashboard, icon: LayoutDashboard },
    { href: `/${locale}/school/admissions`, label: t.admissions, icon: FileCheck2 },
    { href: `/${locale}/school/students`, label: t.students, icon: Users },
    { href: `/${locale}/school/academics`, label: t.academics, icon: GraduationCap },
    { href: `/${locale}/school/timetables`, label: t.timetables, icon: CalendarDays },
    { href: `/${locale}/school/attendance`, label: t.attendance, icon: UserCheck },
    { href: `/${locale}/school/exams`, label: t.exams, icon: GraduationCap },
    { href: `/${locale}/school/lms`, label: t.lms, icon: MonitorPlay },
    { href: `/${locale}/school/quizzes`, label: t.quizzes, icon: HelpCircle },
    { href: `/${locale}/school/ai-tasks`, label: t.aiTasks, icon: Sparkles },
    { href: `/${locale}/school/finance`, label: t.finance, icon: CreditCard },
    { href: `/${locale}/hr/dashboard`, label: t.hr, icon: Briefcase },
    { href: `/${locale}/school/transport`, label: t.transport, icon: Bus },
    { href: `/${locale}/library/dashboard`, label: isRtl ? "المكتبة" : "Library", icon: BookOpen },
    { href: `/${locale}/health/dashboard`, label: isRtl ? "العيادة الصحية" : "Health & Clinic", icon: HeartPulse },
    { href: `/${locale}/reception/dashboard`, label: isRtl ? "الاستقبال والزوار" : "Reception", icon: UserCheck },
    { href: `/${locale}/inventory/dashboard`, label: isRtl ? "المستودع والأصول" : "Inventory", icon: Package },
    { href: `/${locale}/school/integrations`, label: isRtl ? "التكاملات" : "Integrations", icon: Plug },
    { href: `/${locale}/school/reports`, label: t.reports, icon: BarChart3 },
    { href: `/${locale}/school/settings`, label: t.settings, icon: Settings },
  ];

  const teacherNav = [
    { href: `/${locale}/teacher/dashboard`, label: t.dashboard, icon: LayoutDashboard },
    { href: `/${locale}/school/timetables`, label: t.timetables, icon: CalendarDays },
    { href: `/${locale}/school/attendance`, label: t.attendance, icon: UserCheck },
    { href: `/${locale}/school/lms`, label: t.lms, icon: MonitorPlay },
    { href: `/${locale}/school/quizzes`, label: t.quizzes, icon: HelpCircle },
    { href: `/${locale}/school/exams`, label: isRtl ? "الدرجات والتقييم" : "Grading", icon: GraduationCap },
    { href: `/${locale}/school/ai-tasks`, label: t.aiTasks, icon: Sparkles },
  ];

  const studentNav = [
    { href: `/${locale}/student/dashboard`, label: t.dashboard, icon: LayoutDashboard },
    { href: `/${locale}/school/lms`, label: t.lms, icon: MonitorPlay },
    { href: `/${locale}/school/quizzes`, label: t.quizzes, icon: HelpCircle },
    { href: `/${locale}/student/analytics`, label: isRtl ? "تحليلات التعلم" : "Learning Analytics", icon: BarChart3 },
  ];

  const parentNav = [
    { href: `/${locale}/parent/dashboard`, label: t.dashboard, icon: LayoutDashboard },
    { href: `/${locale}/parent/analytics`, label: isRtl ? "تحليلات التعلم" : "Learning Analytics", icon: BarChart3 },
  ];

  const ownerNav = [{ href: `/${locale}/owner/dashboard`, label: t.dashboard, icon: LayoutDashboard }];
  const superAdminNav = [{ href: `/${locale}/super-admin/dashboard`, label: t.dashboard, icon: LayoutDashboard }];

  const navItems = {
    admin: adminNav,
    teacher: teacherNav,
    student: studentNav,
    parent: parentNav,
    owner: ownerNav,
    "super-admin": superAdminNav,
  }[portal];

  const portalLinks = [
    { href: `/${locale}/school/dashboard`, label: isRtl ? "إدارة المدرسة" : "School Admin" },
    { href: `/${locale}/teacher/dashboard`, label: isRtl ? "بوابة المعلم" : "Teacher Portal" },
    { href: `/${locale}/parent/dashboard`, label: isRtl ? "بوابة ولي الأمر" : "Parent Portal" },
    { href: `/${locale}/student/dashboard`, label: isRtl ? "بوابة الطالب" : "Student Portal" },
    { href: `/${locale}/owner/dashboard`, label: isRtl ? "مالك المجموعة" : "Group Owner" },
    { href: `/${locale}/super-admin/dashboard`, label: isRtl ? "مدير المنصة" : "Super Admin" },
  ];

  const filteredCmd = [...navItems, ...portalLinks.map((p) => ({ ...p, icon: LayoutDashboard }))].filter((i) =>
    i.label.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="min-h-screen bg-canvas text-ink flex">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-50 flex flex-col border-e border-border-base bg-surface transition-all duration-200 lg:static",
          collapsed ? "w-[72px]" : "w-[280px]",
          mobileOpen ? "translate-x-0" : isRtl ? "translate-x-full lg:translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-divider px-4">
          <Link href={`/${locale}`} className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-primary-deep text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            {!collapsed && (
              <span className="truncate text-sm font-bold text-primary-deep dark:text-ink">
                {t.brandShort}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Toggle sidebar"
            className="hidden h-7 w-7 items-center justify-center rounded-[6px] text-ink-muted hover:bg-elevated lg:flex"
          >
            {isRtl ? (
              collapsed ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />
            ) : collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="space-y-2 border-b border-divider p-3 lg:hidden">
          <div className="flex items-center gap-2 rounded-[6px] border border-border-base bg-elevated px-2.5 py-1.5">
            <Building2 className="h-4 w-4 shrink-0 text-primary" />
            <select
              aria-label={t.campusSwitcher}
              value={campus}
              onChange={(e) => setCampus(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-ink focus:outline-none"
            >
              <option value="main">{t.mainCampus}</option>
              <option value="girls">{t.girlsCampus}</option>
            </select>
          </div>
          <select
            aria-label={isRtl ? "تبديل البوابة" : "Switch Portal"}
            value={portalLinks.find((p) => pathname.startsWith(p.href.replace("/dashboard", "")))?.href ?? ""}
            onChange={(e) => {
              if (e.target.value) router.push(e.target.value);
            }}
            className="h-9 w-full rounded-[6px] border border-border-base bg-surface px-2.5 text-xs font-semibold text-ink"
          >
            <option value="">{isRtl ? "البوابات..." : "Portals..."}</option>
            {portalLinks.map((p) => (
              <option key={p.href} value={p.href}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-[6px] px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary-soft text-primary-deep font-semibold"
                    : "text-ink-secondary hover:bg-elevated hover:text-ink"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-divider bg-surface px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-border-base lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="hidden items-center gap-2 rounded-[6px] border border-border-base bg-elevated px-2.5 py-1.5 sm:flex">
              <Building2 className="h-4 w-4 text-primary" />
              <select
                aria-label={t.campusSwitcher}
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                className="bg-transparent text-xs font-semibold text-ink focus:outline-none"
              >
                <option value="main">{t.mainCampus}</option>
                <option value="girls">{t.girlsCampus}</option>
              </select>
            </div>

            <select
              aria-label={isRtl ? "تبديل البوابة" : "Switch Portal"}
              value={portalLinks.find((p) => pathname.startsWith(p.href.replace("/dashboard", "")))?.href ?? ""}
              onChange={(e) => {
                if (e.target.value) router.push(e.target.value);
              }}
              className="hidden h-8 rounded-[6px] border border-border-base bg-surface px-2.5 text-xs font-semibold text-ink md:block"
            >
              <option value="">{isRtl ? "البوابات..." : "Portals..."}</option>
              {portalLinks.map((p) => (
                <option key={p.href} value={p.href}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label={t.searchPlaceholder}
              className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-border-base text-ink-muted hover:bg-elevated md:hidden"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden h-9 items-center gap-2 rounded-[6px] border border-border-base bg-canvas px-3 text-xs text-ink-muted hover:bg-elevated md:flex"
            >
              <Search className="h-3.5 w-3.5" />
              <span>{t.searchPlaceholder}</span>
            </button>

            <button
              type="button"
              onClick={switchLocale}
              className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-border-base px-2.5 text-xs font-semibold text-ink-secondary hover:bg-elevated"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{locale === "ar" ? "EN" : "العربية"}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-border-base text-ink-secondary hover:bg-elevated"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {user && (
              <span className="hidden max-w-[140px] truncate text-xs font-semibold text-ink-secondary lg:inline">
                {isRtl ? user.name_ar : user.name_en}
              </span>
            )}

            <button
              type="button"
              onClick={() => logout(locale)}
              aria-label={isRtl ? "تسجيل الخروج" : "Log out"}
              title={isRtl ? "تسجيل الخروج" : "Log out"}
              className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-border-base text-ink-secondary hover:bg-error-bg hover:text-error"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 lg:p-6">{children}</main>
      </div>

      <Modal
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        title={isRtl ? "الانتقال السريع (Ctrl+K)" : "Quick Command Palette (Ctrl+K)"}
      >
        <div className="space-y-3">
          <input
            type="search"
            autoFocus
            value={cmdQuery}
            onChange={(e) => setCmdQuery(e.target.value)}
            placeholder={isRtl ? "ابحث عن صفحة أو بوابة..." : "Search pages or portals..."}
            className="h-10 w-full rounded-[6px] border border-border-base bg-canvas px-3 text-sm text-ink focus:border-primary focus:outline-none"
          />
          <div className="max-h-64 space-y-1 overflow-y-auto">
            {filteredCmd.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => {
                  setCmdOpen(false);
                  setCmdQuery("");
                  router.push(item.href);
                }}
                className="flex w-full items-center justify-between rounded-[6px] px-3 py-2 text-start text-sm hover:bg-elevated"
              >
                <span className="font-medium text-ink">{item.label}</span>
                <span className="text-xs text-ink-muted">{item.href}</span>
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}
