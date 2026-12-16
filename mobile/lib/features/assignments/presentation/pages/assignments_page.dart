import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_spacing.dart';

class AssignmentsPage extends StatelessWidget {
  const AssignmentsPage({super.key});

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Scaffold(
      appBar: AppBar(title: const Text('الواجبات والمهام')),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.s6),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.assignment_outlined, size: 48, color: c.textMuted),
              const SizedBox(height: AppSpacing.s3),
              Text('لا توجد واجبات مستحقة', style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: AppSpacing.s1),
              Text(
                'LMS assignments and file upload submissions appear here.',
                style: Theme.of(context).textTheme.bodySmall?.copyWith(color: c.textSecondary),
                textAlign: TextAlign.center,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
