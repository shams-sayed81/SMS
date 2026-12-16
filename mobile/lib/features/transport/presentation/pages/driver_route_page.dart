import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_spacing.dart';

class DriverRoutePage extends StatelessWidget {
  const DriverRoutePage({super.key});

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Scaffold(
      appBar: AppBar(
        title: const Text('مسار الحافلة اليومي'),
        actions: [
          IconButton(
            onPressed: () {},
            icon: Icon(Icons.sos_rounded, color: c.error),
            tooltip: 'Emergency Alert',
          ),
        ],
      ),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.s6),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.directions_bus_outlined, size: 48, color: c.primary),
              const SizedBox(height: AppSpacing.s3),
              Text('جاهز لبدء الرحلة', style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: AppSpacing.s1),
              Text(
                'Assigned bus route, QR student boarding confirmation, and drop-off checklist.',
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
