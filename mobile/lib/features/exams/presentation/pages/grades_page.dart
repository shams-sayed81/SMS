import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_spacing.dart';

class GradesPage extends StatelessWidget {
  const GradesPage({super.key});

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Scaffold(
      appBar: AppBar(title: const Text('الدرجات والشهادات')),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.s6),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.assessment_outlined, size: 48, color: c.textMuted),
              const SizedBox(height: AppSpacing.s3),
              Text('لا توجد نتائج منشورة بعد', style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: AppSpacing.s1),
              Text(
                'Published exam grades and report cards will appear here once approved.',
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
