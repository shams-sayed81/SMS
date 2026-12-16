import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:get_it/get_it.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../api/api_client.dart';
import '../storage/token_storage.dart';
import '../../features/authentication/data/auth_repository.dart';

final sl = GetIt.instance;

Future<void> initServiceLocator({String apiBaseUrl = 'https://api.sms.sa/api/v1'}) async {
  final prefs = await SharedPreferences.getInstance();
  sl.registerSingleton<SharedPreferences>(prefs);

  const secureStorage = FlutterSecureStorage();
  sl.registerSingleton<TokenStorage>(TokenStorage(secureStorage));

  sl.registerSingleton<ApiClient>(
    ApiClient(
      tokenStorage: sl<TokenStorage>(),
      baseUrl: apiBaseUrl,
      localeProvider: () => prefs.getString('sms_locale') ?? 'ar',
    ),
  );

  sl.registerLazySingleton<AuthRepository>(
    () => AuthRepository(sl<ApiClient>(), sl<TokenStorage>()),
  );
}
