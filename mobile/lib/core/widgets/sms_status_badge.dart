import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';

enum SmsBadgeVariant { success, warning, error, info, neutral }

class SmsStatusBadge extends StatelessWidget {
  const SmsStatusBadge({
    super.key,
    required this.label,
    this.variant = SmsBadgeVariant.neutral,
  });

  final String label;
  final SmsBadgeVariant variant;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final (bg, fg) = switch (variant) {
      SmsBadgeVariant.success => (c.successBg, c.success),
      SmsBadgeVariant.warning => (c.warningBg, c.warning),
      SmsBadgeVariant.error => (c.errorBg, c.error),
      SmsBadgeVariant.info => (c.infoBg, c.info),
      SmsBadgeVariant.neutral => (c.elevated, c.textSecondary),
    };

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(AppRadius.sm),
      ),
      child: Text(
        label,
        style: TextStyle(color: fg, fontSize: 12, fontWeight: FontWeight.w600),
      ),
    );
  }
}
