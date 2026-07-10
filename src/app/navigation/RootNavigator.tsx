import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { colors } from '@/core/theme';
import { SignInScreen } from '@/features/auth/screens/SignInScreen';
import { SignUpScreen } from '@/features/auth/screens/SignUpScreen';
import { SignUpVerificationScreen } from '@/features/auth/screens/SignUpVerificationScreen';
import { ForgotPasswordScreen } from '@/features/auth/screens/ForgotPasswordScreen';
import { GroupChatScreen } from '@/features/chat/screens/GroupChatScreen';
import { CreateGroupScreen } from '@/features/groups/screens/CreateGroupScreen';
import { GroupDetailScreen } from '@/features/groups/screens/GroupDetailScreen';
import { JoinGroupScreen } from '@/features/groups/screens/JoinGroupScreen';
import { InviteSentScreen } from '@/features/invites/screens/InviteSentScreen';
import { IncomingInviteScreen } from '@/features/invites/screens/IncomingInviteScreen';
import { MapScreen } from '@/features/map/screens/MapScreen';
import { OnboardingScreen } from '@/features/onboarding/screens/OnboardingScreen';
import { PermissionScreen } from '@/features/permissions/screens/PermissionScreen';
import { BackgroundPermissionScreen } from '@/features/permissions/screens/BackgroundPermissionScreen';
import { PermissionDeniedScreen } from '@/features/permissions/screens/PermissionDeniedScreen';
import { DeleteAccountScreen } from '@/features/profile/screens/DeleteAccountScreen';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';
import { SharingControlsScreen } from '@/features/sharing/screens/SharingControlsScreen';
import { SessionExpiredScreen } from '@/features/sharing/screens/SessionExpiredScreen';
import { SplashScreen } from '@/features/splash/screens/SplashScreen';
import type { RootStackParamList } from '@/navigation/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    primary: colors.teal,
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="SignIn" component={SignInScreen} />
        <Stack.Screen name="SignUp" component={SignUpScreen} />
        <Stack.Screen name="SignUpVerification" component={SignUpVerificationScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="Permission" component={PermissionScreen} />
        <Stack.Screen name="BackgroundPermission" component={BackgroundPermissionScreen} />
        <Stack.Screen name="PermissionDenied" component={PermissionDeniedScreen} />
        <Stack.Screen name="Map" component={MapScreen} />
        <Stack.Screen
          name="SharingControls"
          component={SharingControlsScreen}
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen
          name="SessionExpired"
          component={SessionExpiredScreen}
          options={{ animation: 'fade' }}
        />
        <Stack.Screen
          name="CreateGroup"
          component={CreateGroupScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen name="JoinGroup" component={JoinGroupScreen} />
        <Stack.Screen name="GroupDetail" component={GroupDetailScreen} />
        <Stack.Screen
          name="GroupChat"
          component={GroupChatScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen name="InviteSent" component={InviteSentScreen} />
        <Stack.Screen name="IncomingInvite" component={IncomingInviteScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
