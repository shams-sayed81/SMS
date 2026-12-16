import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sms_mobile/main.dart';

void main() {
  testWidgets('SmsMobileApp renders Arabic RTL login and switches to English LTR', (WidgetTester tester) async {
    await tester.pumpWidget(const SmsMobileApp());
    await tester.pumpAndSettle();

    expect(find.text('نظام إدارة المدارس'), findsOneWidget);
    expect(find.byType(TextFormField), findsNWidgets(2));

    // Toggle language from Arabic (RTL) to English (LTR)
    await tester.tap(find.text('EN'));
    await tester.pumpAndSettle();

    expect(find.text('School Management System'), findsOneWidget);
  });
}
