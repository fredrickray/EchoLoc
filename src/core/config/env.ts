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
  isDev: (process.env.EXPO_PUBLIC_APP_ENV ?? 'development') === 'development',
} as const;

export type AppEnv = (typeof env)['appEnv'];
