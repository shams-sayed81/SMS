import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_spacing.dart';

class AdminOverviewPage extends StatelessWidget {
  const AdminOverviewPage({super.key});

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Scaffold(
      appBar: AppBar(title: const Text('لوحة الإدارة والاعتمادات')),
      body: ListView(
        padding: const EdgeInsets.all(AppSpacing.s4),
        children: [
          Card(
            child: ListTile(
              leading: Icon(Icons.fact_check_outlined, color: c.primary),
              title: const Text('الاعتمادات المعلقة'),
              subtitle: const Text('Pending approvals: exams, leaves, transfers'),
              trailing: const Icon(Icons.chevron_right),
            ),
          ),
          const SizedBox(height: AppSpacing.s3),
          Card(
            child: ListTile(
              leading: Icon(Icons.campaign_outlined, color: c.warning),
              title: const Text('بث تنبيه عاجل'),
              subtitle: const Text('Send campus announcement or emergency alert'),
              trailing: const Icon(Icons.chevron_right),
            ),
          ),
        ],
      ),
    );
  }
}
