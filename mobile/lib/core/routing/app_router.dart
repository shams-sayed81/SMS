import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../features/academics/presentation/pages/timetable_page.dart';
import '../../features/assignments/presentation/pages/assignments_page.dart';
import '../../features/attendance/presentation/pages/parent_absence_request_page.dart';
import '../../features/attendance/presentation/pages/teacher_attendance_page.dart';
import '../../features/authentication/presentation/pages/login_page.dart';
import '../../features/dashboard/presentation/pages/admin_overview_page.dart';
import '../../features/dashboard/presentation/pages/parent_home_page.dart';
import '../../features/exams/presentation/pages/grades_page.dart';
import '../../features/finance/presentation/pages/parent_fees_page.dart';
import '../../features/notifications/presentation/pages/notifications_page.dart';
import '../../features/transport/presentation/pages/driver_route_page.dart';
import '../../features/transport/presentation/pages/transport_supervisor_page.dart';

/// Role-based GoRouter configuration for the unified SMS mobile application.
class AppRouter {
  static GoRouter create({
    required Locale currentLocale,
    required ThemeMode currentThemeMode,
    required VoidCallback onToggleLocale,
    required VoidCallback onToggleTheme,
  }) {
    return GoRouter(
      initialLocation: '/login',
      routes: [
        GoRoute(
          path: '/login',
          builder: (context, state) => LoginPage(
            currentLocale: currentLocale,
            currentThemeMode: currentThemeMode,
            onToggleLocale: onToggleLocale,
            onToggleTheme: onToggleTheme,
          ),
        ),
        GoRoute(
          path: '/parent/home',
          builder: (context, state) => const ParentHomePage(),
        ),
        GoRoute(
          path: '/parent/fees',
          builder: (context, state) => const ParentFeesPage(),
        ),
        GoRoute(
          path: '/parent/absence-request',
          builder: (context, state) => const ParentAbsenceRequestPage(),
        ),
        GoRoute(
          path: '/student/grades',
          builder: (context, state) => const GradesPage(),
        ),
        GoRoute(
          path: '/student/assignments',
          builder: (context, state) => const AssignmentsPage(),
        ),
        GoRoute(
          path: '/student/home',
          builder: (context, state) => const _PlaceholderRoleScreen(title: 'Student Portal'),
        ),
        GoRoute(
          path: '/teacher/today',
          builder: (context, state) => const _PlaceholderRoleScreen(title: 'Teacher Portal'),
        ),
        GoRoute(
          path: '/teacher/attendance',
          builder: (context, state) => const TeacherAttendancePage(sectionName: 'الحضور اليومي'),
        ),
        GoRoute(
          path: '/student/schedule',
          builder: (context, state) => const TimetablePage(),
        ),
        GoRoute(
          path: '/driver/route',
          builder: (context, state) => const DriverRoutePage(),
        ),
        GoRoute(
          path: '/admin/overview',
          builder: (context, state) => const AdminOverviewPage(),
        ),
        GoRoute(
          path: '/transport/fleet',
          builder: (context, state) => const TransportSupervisorPage(),
        ),
        GoRoute(
          path: '/notifications',
          builder: (context, state) => const NotificationsPage(),
        ),
      ],
    );
  }
}

class _PlaceholderRoleScreen extends StatelessWidget {
  const _PlaceholderRoleScreen({required this.title});
  final String title;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: Center(child: Text(title)),
    );
  }
}
