import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../core/widgets/sms_status_badge.dart';

enum AttendanceStatus { present, absent, late, excused }

class TeacherAttendancePage extends StatefulWidget {
  const TeacherAttendancePage({super.key, required this.sectionName});

  final String sectionName;

  @override
  State<TeacherAttendancePage> createState() => _TeacherAttendancePageState();
}

class _TeacherAttendancePageState extends State<TeacherAttendancePage> {
  // Populated from /api/v1/students?section_id=... in AttendanceCubit
  final List<({String id, String name, AttendanceStatus status})> _students = [];
  bool _offlineQueued = false;

  void _setStatus(int index, AttendanceStatus status) {
    setState(() {
      final item = _students[index];
      _students[index] = (id: item.id, name: item.name, status: status);
    });
  }

  @override
  Widget build(BuildContext context) {
    final c = context.colors;

    return Scaffold(
      appBar: AppBar(
        title: Text(widget.sectionName),
        actions: [
          if (_offlineQueued)
            const Padding(
              padding: EdgeInsetsDirectional.only(end: 12),
              child: SmsStatusBadge(label: 'Offline Queued', variant: SmsBadgeVariant.warning),
            ),
        ],
      ),
      body: _students.isEmpty
          ? Center(
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.s6),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.fact_check_outlined, size: 48, color: c.textMuted),
                    const SizedBox(height: AppSpacing.s3),
                    Text(
                      'اختر الشعبة لتحميل كشف الحضور',
                      style: Theme.of(context).textTheme.titleMedium,
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: AppSpacing.s1),
                    Text(
                      'Select a class section to record Present, Absent, Late, or Excused statuses.',
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(color: c.textSecondary),
                      textAlign: TextAlign.center,
                    ),
                  ],
                ),
              ),
            )
          : ListView.separated(
              padding: const EdgeInsets.all(AppSpacing.s4),
              itemCount: _students.length,
              separatorBuilder: (_, __) => const SizedBox(height: AppSpacing.s2),
              itemBuilder: (context, index) {
                final student = _students[index];
                return Card(
                  child: Padding(
                    padding: const EdgeInsets.all(AppSpacing.s3),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(student.name, style: const TextStyle(fontWeight: FontWeight.w600)),
                        const SizedBox(height: AppSpacing.s2),
                        Wrap(
                          spacing: AppSpacing.s2,
                          children: AttendanceStatus.values.map((st) {
                            final selected = student.status == st;
                            return ChoiceChip(
                              label: Text(st.name),
                              selected: selected,
                              onSelected: (_) => _setStatus(index, st),
                            );
                          }).toList(),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.s4),
          child: ElevatedButton(
            onPressed: _students.isEmpty
                ? null
                : () {
                    setState(() => _offlineQueued = true);
                  },
            child: const Text('حفظ وإرسال الحضور / Submit Attendance'),
          ),
        ),
      ),
    );
  }
}
