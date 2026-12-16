import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_spacing.dart';

class ParentHomePage extends StatelessWidget {
  const ParentHomePage({super.key});

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Scaffold(
      appBar: AppBar(
        title: const Text('بوابة ولي الأمر'),
        actions: [
          IconButton(onPressed: () {}, icon: const Icon(Icons.notifications_outlined)),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(AppSpacing.s4),
        children: [
          Card(
            child: ListTile(
              leading: CircleAvatar(backgroundColor: c.primarySoft, child: Icon(Icons.child_care, color: c.primaryDeep)),
              title: const Text('تبديل الابن المرتبط'),
              subtitle: const Text('Switch between linked children'),
              trailing: const Icon(Icons.keyboard_arrow_down),
              onTap: () {},
            ),
          ),
          const SizedBox(height: AppSpacing.s3),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(AppSpacing.s4),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('ملخص اليوم', style: Theme.of(context).textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w700)),
                  const SizedBox(height: AppSpacing.s2),
                  Text(
                    'الحضور، الرسوم المستحقة، وحالة الحافلة المدرسية.',
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(color: c.textSecondary),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
