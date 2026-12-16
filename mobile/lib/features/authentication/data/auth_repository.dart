import 'package:dio/dio.dart';
import '../../../../core/api/api_client.dart';
import '../../../../core/storage/token_storage.dart';

class AuthUser {
  const AuthUser({
    required this.uuid,
    required this.nameAr,
    required this.nameEn,
    required this.primaryRoleCode,
  });

  final String uuid;
  final String nameAr;
  final String nameEn;
  final String primaryRoleCode;

  factory AuthUser.fromJson(Map<String, dynamic> json) {
    final roles = (json['roles'] as List?) ?? [];
    final firstRole = roles.isNotEmpty ? (roles.first as Map<String, dynamic>)['code'] as String? : null;
    return AuthUser(
      uuid: json['uuid'] as String? ?? '',
      nameAr: json['name_ar'] as String? ?? '',
      nameEn: json['name_en'] as String? ?? '',
      primaryRoleCode: firstRole ?? 'R15_PARENT',
    );
  }

  String get homeRoute => switch (primaryRoleCode) {
        'R09_TEACHER' => '/teacher/today',
        'R16_STUDENT' => '/student/schedule',
        'R21_BUS_DRIVER' || 'R22_BUS_ATTENDANT' => '/driver/route',
        'R20_TRANSPORT_MANAGER' => '/transport/fleet',
        'R03_SCHOOL_ADMIN' || 'R04_PRINCIPAL' || 'R05_VICE_PRINCIPAL' => '/admin/overview',
        _ => '/parent/home',
      };
}

class AuthRepository {
  AuthRepository(this._apiClient, this._tokenStorage);

  final ApiClient _apiClient;
  final TokenStorage _tokenStorage;

  Future<AuthUser> login({required String identifier, required String password}) async {
    try {
      final response = await _apiClient.client.post<Map<String, dynamic>>(
        '/auth/login',
        data: {'identifier': identifier, 'password': password, 'device_name': 'flutter_mobile'},
      );
      final data = response.data?['data'] as Map<String, dynamic>?;
      final token = data?['token'] as String?;
      final userJson = data?['user'] as Map<String, dynamic>?;
      if (token == null || userJson == null) {
        throw Exception('Invalid login response');
      }
      await _tokenStorage.saveTokens(accessToken: token);
      return AuthUser.fromJson(userJson);
    } on DioException catch (e) {
      final msg = (e.response?.data as Map<String, dynamic>?)?['message'] as String?;
      throw Exception(msg ?? 'Authentication failed');
    }
  }

  Future<void> logout() async {
    try {
      await _apiClient.client.post('/auth/logout');
    } finally {
      await _tokenStorage.clearAll();
    }
  }
}
