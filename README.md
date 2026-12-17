# Enterprise School Management System (SMS — Saudi Arabia)

Multi-tenant, Arabic-first (RTL/LTR) enterprise School Management System built for Saudi Arabian private, international, and school-group institutions.

## Monorepo Structure
- `backend/` — **Laravel 11** Modular Monolith REST API (`/api/v1/*`), Sanctum Auth, RBAC (27 roles), `BelongsToTenant` isolation, ZATCA Phase 1 TLV QR, and Pest tests.
- `frontend/` — **Next.js 16 (App Router) + React + TypeScript + Tailwind CSS v4** with Light/Dark themes, Arabic RTL / English LTR, Public Website, Online Admissions, and dedicated Role Portals.
- `mobile/` — **Flutter 3.35 + Dart** Clean Architecture unified app (Parent, Student, Teacher, Admin, Transport Supervisor, Bus Driver) with Arabic/English ARB localization and Light/Dark `ThemeData`.
- `docker-compose.yml` — MySQL 8.0 (`utf8mb4`), Redis 7, Meilisearch v1.11, Mailpit.

## Quick Start

### 1. Infrastructure
```bash
docker compose up -d
```

### 2. Web Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run build
npm run dev
```

### 3. Mobile App (`mobile/`)
```bash
cd mobile
flutter pub get
flutter gen-l10n
flutter analyze
flutter test
```

### 4. Backend API (`backend/`)
> Requires PHP 8.2+ and Composer.
```bash
cd backend
composer install
php artisan migrate --seed
php artisan test
```

## Demo Accounts

Running `php artisan migrate --seed` loads `DemoDataSeeder`, which creates a demo tenant (`demo-school`) with realistic, click-through-ready data and one login per role. All demo accounts share the password:

```
Passw0rd!
```

| Role | Email | Notes |
|---|---|---|
| School Admin | `admin.demo@sms.test` | Full tenant administration |
| Teacher (Math) | `teacher.demo@sms.test` | Homeroom + grading demo data |
| Teacher (Science) | `teacher2.demo@sms.test` | Second subject/teacher for cross-checks |
| Student | `student.demo@sms.test` | Richest demo data (grades, assignments, library loans, health records) |
| Student | `student2.demo@sms.test` – `student5.demo@sms.test` | Additional students, incl. siblings used for parent/sibling scenarios |
| Parent | `parent.demo@sms.test` | One linked child |
| Parent | `parent2.demo@sms.test` | Two linked children (siblings) |
| HR Manager | `hr.demo@sms.test` | Staff records, leave requests/approvals |
| Librarian | `librarian.demo@sms.test` | Library catalog & loans |
| Inventory Officer | `inventory.demo@sms.test` | Asset/inventory tracking |
| Nurse | `nurse.demo@sms.test` | Student health records |

Log in at `/[locale]/login` (e.g. `/en/login` or `/ar/login`) with any email above and the shared password. The seeder is safe to re-run — it skips automatically if the `demo-school` tenant already exists.
