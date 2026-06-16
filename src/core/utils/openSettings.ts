import { Alert, Linking, Platform } from 'react-native';

export async function openAppSettings(): Promise<void> {
  try {
    await Linking.openSettings();
  } catch {
    Alert.alert(
      'Open Settings',
      Platform.OS === 'ios'
        ? 'Go to Settings → EchoLoc → Location'
        : 'Go to Settings → Apps → EchoLoc → Permissions → Location',
    );
  }
}
