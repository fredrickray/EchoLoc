import * as AppleAuthentication from 'expo-apple-authentication';
import * as Google from 'expo-auth-session/providers/google';
import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useState } from 'react';
import { Alert, Platform } from 'react-native';

import { getErrorMessage } from '@/core/api/getErrorMessage';
import { authApi } from '@/core/api/endpoints/auth.api';
import { env } from '@/core/config/env';
import { useSessionStore } from '@/core/session/sessionStore';
import { useProfileStore } from '@/features/profile/store/profileStore';

WebBrowser.maybeCompleteAuthSession();

type OAuthProvider = 'google' | 'apple';

function formatAppleName(
  name: AppleAuthentication.AppleAuthenticationFullName | null,
): string | undefined {
  if (!name) return undefined;

  const parts = [name.givenName, name.familyName].filter(Boolean);
  return parts.length > 0 ? parts.join(' ') : undefined;
}

function hasGoogleClientConfig(): boolean {
  return Boolean(
    env.googleWebClientId ||
      env.googleIosClientId ||
      env.googleAndroidClientId,
  );
}

export function useOAuthSignIn(onSuccess: () => void) {
  const [loading, setLoading] = useState<OAuthProvider | null>(null);
  const setAuth = useSessionStore((s) => s.setAuth);
  const loadFromUser = useProfileStore((s) => s.loadFromUser);

  const [, , promptGoogle] = Google.useIdTokenAuthRequest({
    webClientId: env.googleWebClientId || undefined,
    iosClientId: env.googleIosClientId || undefined,
    androidClientId: env.googleAndroidClientId || undefined,
  });

  const signInWithGoogleToken = useCallback(
    async (idToken: string) => {
      const response = await authApi.google({ idToken });
      await setAuth(response.accessToken, response.refreshToken, response.user);
      loadFromUser(response.user);
      onSuccess();
    },
    [loadFromUser, onSuccess, setAuth],
  );

  const signInWithGoogle = useCallback(async () => {
    if (!hasGoogleClientConfig()) {
      Alert.alert(
        'Google sign-in not configured',
        'Add EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID (and platform client IDs) to .env. The web client ID must match GOOGLE_CLIENT_ID on the API.',
      );
      return;
    }

    setLoading('google');
    try {
      if (__DEV__) {
        // eslint-disable-next-line no-console
        console.log(
          '[OAuth] Google redirect URI:',
          makeRedirectUri({ native: 'com.echoloc.app:/oauthredirect', scheme: 'echoloc' }),
        );
      }

      const result = await promptGoogle();
      if (result.type === 'success') {
        const idToken = result.params.id_token;
        if (!idToken) {
          Alert.alert('Sign in failed', 'Google did not return an ID token.');
          return;
        }
        await signInWithGoogleToken(idToken);
        return;
      }

      if (result.type === 'error') {
        Alert.alert(
          'Sign in failed',
          result.error?.message ?? 'Google sign-in was cancelled.',
        );
      }
    } catch (error) {
      Alert.alert('Sign in failed', getErrorMessage(error));
    } finally {
      setLoading(null);
    }
  }, [promptGoogle, signInWithGoogleToken]);

  const signInWithApple = useCallback(async () => {
    if (Platform.OS !== 'ios') {
      Alert.alert('Unavailable', 'Apple sign-in is only available on iOS.');
      return;
    }

    const available = await AppleAuthentication.isAvailableAsync();
    if (!available) {
      Alert.alert('Unavailable', 'Apple sign-in is not available on this device.');
      return;
    }

    setLoading('apple');
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      if (!credential.identityToken) {
        throw new Error('Apple did not return an identity token.');
      }

      const response = await authApi.apple({
        identityToken: credential.identityToken,
        name: formatAppleName(credential.fullName),
      });

      await setAuth(response.accessToken, response.refreshToken, response.user);
      loadFromUser(response.user);
      onSuccess();
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'ERR_REQUEST_CANCELED'
      ) {
        return;
      }
      Alert.alert('Sign in failed', getErrorMessage(error));
    } finally {
      setLoading(null);
    }
  }, [loadFromUser, onSuccess, setAuth]);

  return {
    signInWithGoogle,
    signInWithApple,
    loading,
  };
}
