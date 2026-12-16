import 'package:flutter/material.dart';

/// 4px-based spacing and radius constants for consistent mobile layouts.
abstract final class AppSpacing {
  static const double s1 = 4;
  static const double s2 = 8;
  static const double s3 = 12;
  static const double s4 = 16;
  static const double s5 = 20;
  static const double s6 = 24;
  static const double s8 = 32;
  static const double s10 = 40;
  static const double s12 = 48;

  static const double pagePadding = 16;
  static const double cardPadding = 16;
  static const double minTouchTarget = 44;
}

abstract final class AppRadius {
  static const double sm = 4;
  static const double md = 6;
  static const double lg = 8;
  static const double xl = 12;
  static const double full = 9999;

  static final BorderRadius card = BorderRadius.circular(lg);
  static final BorderRadius input = BorderRadius.circular(md);
  static final BorderRadius modal = BorderRadius.circular(xl);
}
