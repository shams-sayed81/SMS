import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_spacing.dart';

class TimetablePage extends StatelessWidget {
  const TimetablePage({super.key});

  static const _daysAr = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return DefaultTabController(
      length: _daysAr.length,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('الجدول الدراسي'),
          bottom: TabBar(
            isScrollable: true,
            labelColor: c.primary,
            indicatorColor: c.primary,
            tabs: _daysAr.map((d) => Tab(text: d)).toList(),
          ),
        ),
        body: TabBarView(
          children: _daysAr.map((day) {
            return Center(
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.s6),
                child: Text(
                  'جدول يوم $day — مرتبط بـ /api/v1/timetables',
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: c.textSecondary),
                ),
              ),
            );
          }).toList(),
        ),
      ),
    );
  }
}
