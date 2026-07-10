export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  SignIn: undefined;
  SignUp: undefined;
  SignUpVerification: { email: string };
  ForgotPassword: undefined;
  Permission: undefined;
  BackgroundPermission: undefined;
  PermissionDenied: undefined;
  Map: undefined;
  SharingControls: undefined;
  CreateGroup: undefined;
  JoinGroup: undefined;
  GroupDetail: { groupId: string };
  GroupChat: { groupId: string };
  Profile: undefined;
  DeleteAccount: undefined;
  SessionExpired: undefined;
  IncomingInvite: { inviteId?: string };
  InviteSent: { code: string; groupName: string };
};

declare global {
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}
