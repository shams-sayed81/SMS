import 'package:flutter/material.dart';
import '../../../../core/theme/app_spacing.dart';

class ParentAbsenceRequestPage extends StatefulWidget {
  const ParentAbsenceRequestPage({super.key});

  @override
  State<ParentAbsenceRequestPage> createState() => _ParentAbsenceRequestPageState();
}

class _ParentAbsenceRequestPageState extends State<ParentAbsenceRequestPage> {
  final _formKey = GlobalKey<FormState>();
  final _reasonController = TextEditingController();
  DateTimeRange? _dateRange;

  @override
  void dispose() {
    _reasonController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('طلب استئذان / عذر غياب')),
      body: Padding(
        padding: const EdgeInsets.all(AppSpacing.s4),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              OutlinedButton.icon(
                onPressed: () async {
                  final picked = await showDateRangePicker(
                    context: context,
                    firstDate: DateTime.now().subtract(const Duration(days: 7)),
                    lastDate: DateTime.now().add(const Duration(days: 90)),
                  );
                  if (picked != null) setState(() => _dateRange = picked);
                },
                icon: const Icon(Icons.date_range_outlined),
                label: Text(
                  _dateRange == null
                      ? 'تحديد تاريخ الغياب / Select Dates'
                      : '${_dateRange!.start.toString().split(' ').first} → ${_dateRange!.end.toString().split(' ').first}',
                ),
              ),
              const SizedBox(height: AppSpacing.s4),
              TextFormField(
                controller: _reasonController,
                maxLines: 4,
                decoration: const InputDecoration(labelText: 'سبب الغياب / Reason'),
                validator: (v) => (v == null || v.trim().isEmpty) ? 'يرجى كتابة السبب' : null,
              ),
              const Spacer(),
              ElevatedButton(
                onPressed: () {
                  if (_formKey.currentState!.validate()) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('تم إرسال طلب الغياب للمراجعة')),
                    );
                  }
                },
                child: const Text('إرسال الطلب / Submit Request'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
