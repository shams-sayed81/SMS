import 'package:flutter/material.dart';

/// Brand and semantic color tokens matching the unified SMS Design System.
@immutable
class AppColors extends ThemeExtension<AppColors> {
  const AppColors({
    required this.primary,
    required this.primaryHover,
    required this.primaryDeep,
    required this.primarySoft,
    required this.canvas,
    required this.surface,
    required this.elevated,
    required this.textPrimary,
    required this.textSecondary,
    required this.textMuted,
    required this.border,
    required this.divider,
    required this.success,
    required this.successBg,
    required this.warning,
    required this.warningBg,
    required this.error,
    required this.errorBg,
    required this.info,
    required this.infoBg,
  });

  final Color primary;
  final Color primaryHover;
  final Color primaryDeep;
  final Color primarySoft;
  final Color canvas;
  final Color surface;
  final Color elevated;
  final Color textPrimary;
  final Color textSecondary;
  final Color textMuted;
  final Color border;
  final Color divider;
  final Color success;
  final Color successBg;
  final Color warning;
  final Color warningBg;
  final Color error;
  final Color errorBg;
  final Color info;
  final Color infoBg;

  static const light = AppColors(
    primary: Color(0xFF276B52),
    primaryHover: Color(0xFF173D32),
    primaryDeep: Color(0xFF173D32),
    primarySoft: Color(0xFFDDE9DF),
    canvas: Color(0xFFF8F7F2),
    surface: Color(0xFFFFFFFF),
    elevated: Color(0xFFF3F1EA),
    textPrimary: Color(0xFF242A28),
    textSecondary: Color(0xFF525C58),
    textMuted: Color(0xFF77817B),
    border: Color(0xFFE2E0D8),
    divider: Color(0xFFECEAE3),
    success: Color(0xFF23845B),
    successBg: Color(0xFFE5F3EC),
    warning: Color(0xFFC58B35),
    warningBg: Color(0xFFFBF3E4),
    error: Color(0xFFC84C4C),
    errorBg: Color(0xFFFBEAEA),
    info: Color(0xFF4779A8),
    infoBg: Color(0xFFEAF2F8),
  );

  static const dark = AppColors(
    primary: Color(0xFF3F8065),
    primaryHover: Color(0xFF4E9678),
    primaryDeep: Color(0xFF0F2921),
    primarySoft: Color(0xFF1B382E),
    canvas: Color(0xFF111514),
    surface: Color(0xFF181D1B),
    elevated: Color(0xFF202724),
    textPrimary: Color(0xFFF2F4F3),
    textSecondary: Color(0xFFB4BDB9),
    textMuted: Color(0xFF7E8883),
    border: Color(0xFF2B3330),
    divider: Color(0xFF232A27),
    success: Color(0xFF2EA572),
    successBg: Color(0xFF153326),
    warning: Color(0xFFD99E46),
    warningBg: Color(0xFF362914),
    error: Color(0xFFDF6363),
    errorBg: Color(0xFF381919),
    info: Color(0xFF6394C4),
    infoBg: Color(0xFF17293B),
  );

  @override
  AppColors copyWith({
    Color? primary,
    Color? primaryHover,
    Color? primaryDeep,
    Color? primarySoft,
    Color? canvas,
    Color? surface,
    Color? elevated,
    Color? textPrimary,
    Color? textSecondary,
    Color? textMuted,
    Color? border,
    Color? divider,
    Color? success,
    Color? successBg,
    Color? warning,
    Color? warningBg,
    Color? error,
    Color? errorBg,
    Color? info,
    Color? infoBg,
  }) {
    return AppColors(
      primary: primary ?? this.primary,
      primaryHover: primaryHover ?? this.primaryHover,
      primaryDeep: primaryDeep ?? this.primaryDeep,
      primarySoft: primarySoft ?? this.primarySoft,
      canvas: canvas ?? this.canvas,
      surface: surface ?? this.surface,
      elevated: elevated ?? this.elevated,
      textPrimary: textPrimary ?? this.textPrimary,
      textSecondary: textSecondary ?? this.textSecondary,
      textMuted: textMuted ?? this.textMuted,
      border: border ?? this.border,
      divider: divider ?? this.divider,
      success: success ?? this.success,
      successBg: successBg ?? this.successBg,
      warning: warning ?? this.warning,
      warningBg: warningBg ?? this.warningBg,
      error: error ?? this.error,
      errorBg: errorBg ?? this.errorBg,
      info: info ?? this.info,
      infoBg: infoBg ?? this.infoBg,
    );
  }

  @override
  AppColors lerp(ThemeExtension<AppColors>? other, double t) {
    if (other is! AppColors) return this;
    return AppColors(
      primary: Color.lerp(primary, other.primary, t)!,
      primaryHover: Color.lerp(primaryHover, other.primaryHover, t)!,
      primaryDeep: Color.lerp(primaryDeep, other.primaryDeep, t)!,
      primarySoft: Color.lerp(primarySoft, other.primarySoft, t)!,
      canvas: Color.lerp(canvas, other.canvas, t)!,
      surface: Color.lerp(surface, other.surface, t)!,
      elevated: Color.lerp(elevated, other.elevated, t)!,
      textPrimary: Color.lerp(textPrimary, other.textPrimary, t)!,
      textSecondary: Color.lerp(textSecondary, other.textSecondary, t)!,
      textMuted: Color.lerp(textMuted, other.textMuted, t)!,
      border: Color.lerp(border, other.border, t)!,
      divider: Color.lerp(divider, other.divider, t)!,
      success: Color.lerp(success, other.success, t)!,
      successBg: Color.lerp(successBg, other.successBg, t)!,
      warning: Color.lerp(warning, other.warning, t)!,
      warningBg: Color.lerp(warningBg, other.warningBg, t)!,
      error: Color.lerp(error, other.error, t)!,
      errorBg: Color.lerp(errorBg, other.errorBg, t)!,
      info: Color.lerp(info, other.info, t)!,
      infoBg: Color.lerp(infoBg, other.infoBg, t)!,
    );
  }
}

extension AppColorsContext on BuildContext {
  AppColors get colors => Theme.of(this).extension<AppColors>() ?? AppColors.light;
}
