import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Securely persists authentication tokens and active tenant/campus identifiers.
class TokenStorage {
  TokenStorage(this._storage);

  final FlutterSecureStorage _storage;

  static const _accessTokenKey = 'sms_access_token';
  static const _refreshTokenKey = 'sms_refresh_token';
  static const _campusIdKey = 'sms_active_campus_id';

  Future<void> saveTokens({required String accessToken, String? refreshToken}) async {
    await _storage.write(key: _accessTokenKey, value: accessToken);
    if (refreshToken != null) {
      await _storage.write(key: _refreshTokenKey, value: refreshToken);
    }
  }

  Future<String?> getAccessToken() => _storage.read(key: _accessTokenKey);
  Future<String?> getRefreshToken() => _storage.read(key: _refreshTokenKey);
  Future<String?> getActiveCampusId() => _storage.read(key: _campusIdKey);

  Future<void> setActiveCampusId(String campusId) =>
      _storage.write(key: _campusIdKey, value: campusId);

  Future<void> clearAll() async {
    await _storage.delete(key: _accessTokenKey);
    await _storage.delete(key: _refreshTokenKey);
    await _storage.delete(key: _campusIdKey);
  }
}
