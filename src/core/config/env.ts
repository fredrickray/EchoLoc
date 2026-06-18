const requireEnv = (key: string, fallback?: string): string => {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

export const env = {
  appEnv: requireEnv('EXPO_PUBLIC_APP_ENV', 'development'),
  apiBaseUrl: requireEnv('EXPO_PUBLIC_API_BASE_URL', 'https://api.example.com'),
  googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '',
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
  googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
  googleAndroidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? '',
  appleClientId: process.env.EXPO_PUBLIC_APPLE_CLIENT_ID ?? '',
  isDev: (process.env.EXPO_PUBLIC_APP_ENV ?? 'development') === 'development',
} as const;

export type AppEnv = (typeof env)['appEnv'];
