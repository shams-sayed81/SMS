import 'package:dio/dio.dart';
import '../storage/token_storage.dart';

/// Centralized Dio HTTP client for the Laravel /api/v1 backend.
class ApiClient {
  ApiClient({
    required TokenStorage tokenStorage,
    required String baseUrl,
    String Function()? localeProvider,
  })  : _tokenStorage = tokenStorage,
        _localeProvider = localeProvider ?? (() => 'ar'),
        _dio = Dio(
          BaseOptions(
            baseUrl: baseUrl,
            connectTimeout: const Duration(seconds: 15),
            receiveTimeout: const Duration(seconds: 30),
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            },
          ),
        ) {
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = await _tokenStorage.getAccessToken();
          if (token != null && token.isNotEmpty) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          final campusId = await _tokenStorage.getActiveCampusId();
          if (campusId != null && campusId.isNotEmpty) {
            options.headers['X-Campus-ID'] = campusId;
          }
          options.headers['Accept-Language'] = _localeProvider();
          handler.next(options);
        },
        onError: (error, handler) async {
          if (error.response?.statusCode == 401) {
            await _tokenStorage.clearAll();
          }
          handler.next(error);
        },
      ),
    );
  }

  final Dio _dio;
  final TokenStorage _tokenStorage;
  final String Function() _localeProvider;

  Dio get client => _dio;
}
