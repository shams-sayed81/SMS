import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_spacing.dart';

class TransportSupervisorPage extends StatelessWidget {
  const TransportSupervisorPage({super.key});

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Scaffold(
      appBar: AppBar(title: const Text('مراقبة الأسطول والرحلات')),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.s6),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.route_outlined, size: 48, color: c.primary),
              const SizedBox(height: AppSpacing.s3),
              Text('إدارة الحافلات والمسارات', style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: AppSpacing.s1),
              Text(
                'Active buses, boarding counts, and verified GPS telemetry.',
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
