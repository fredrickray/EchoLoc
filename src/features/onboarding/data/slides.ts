export type OnboardingSlide = {
  id: string;
  title: string;
  body: string;
  illustration: 'phone' | 'groups' | 'timer';
};

export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: 'intentional',
    title: 'Share only when you mean it',
    body: 'EchoLoc never tracks you in the background. Every session is intentional, temporary, and fully under your control.',
    illustration: 'phone',
  },
  {
    id: 'groups',
    title: 'Groups, not permanent friends',
    body: 'Create a group for an event, add people, share live — then the session ends automatically. No persistent tracking ever.',
    illustration: 'groups',
  },
  {
    id: 'privacy',
    title: 'Privacy you can see',
    body: "A live timer shows exactly how long you're sharing. When it ends, sharing stops automatically — or stop it yourself with one tap.",
    illustration: 'timer',
  },
];
