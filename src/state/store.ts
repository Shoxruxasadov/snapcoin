import { create } from 'zustand';
import type { Session } from '@supabase/supabase-js';
import { Coin } from '../data/types';

export type Screen =
  | 'onboarding'
  | 'auth'
  | 'home'
  | 'scan'
  | 'result'
  | 'collection'
  | 'search'
  | 'profile';
export type CollectionTab = 'summary' | 'all' | 'sets';
export type Plan = 'trial' | 'monthly';

interface AppState {
  screen: Screen;
  prevScreen: Screen;
  collectionTab: CollectionTab;
  paywallOpen: boolean;
  gradingOpen: boolean;
  plan: Plan;
  currentCoin: Coin | null;
  toast: string;
  session: Session | null;
  sessionLoaded: boolean;

  goAuth: () => void;
  authSuccess: () => void;
  setSession: (session: Session | null) => void;
  restoreSession: (session: Session | null) => void;
  signedOut: () => void;
  go: (screen: Screen) => void;
  goBack: () => void;
  goScan: () => void;
  skipToHome: () => void;
  openCoin: (coin: Coin, from?: Screen) => void;
  setCurrentCoin: (coin: Coin) => void;
  setCollectionTab: (tab: CollectionTab) => void;
  openGrading: () => void;
  openGradingForCoin: (coin: Coin) => void;
  closeGrading: () => void;
  openPaywall: () => void;
  openPaywallFromGrading: () => void;
  closePaywall: () => void;
  pickPlan: (plan: Plan) => void;
  showToast: (msg: string) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useApp = create<AppState>()((set, get) => ({
  screen: 'onboarding',
  prevScreen: 'home',
  collectionTab: 'summary',
  paywallOpen: false,
  gradingOpen: false,
  plan: 'trial',
  currentCoin: null,
  toast: '',
  session: null,
  sessionLoaded: false,

  goAuth: () => set((s) => ({ prevScreen: s.screen, screen: 'auth' })),

  // Get started → authenticated: land on home with the paywall presented on top,
  // preserving the prototype's onboarding → paywall sequence.
  authSuccess: () => set({ screen: 'home', prevScreen: 'home', paywallOpen: true }),

  setSession: (session) => set({ session }),

  restoreSession: (session) =>
    set((s) => ({
      session,
      sessionLoaded: true,
      ...(session && s.screen === 'onboarding'
        ? { screen: 'home' as Screen, prevScreen: 'home' as Screen }
        : null),
    })),

  signedOut: () =>
    set({
      session: null,
      screen: 'onboarding',
      prevScreen: 'home',
      currentCoin: null,
      paywallOpen: false,
      gradingOpen: false,
    }),

  go: (screen) => set((s) => ({ prevScreen: s.screen, screen })),

  goBack: () =>
    set((s) => ({
      screen: s.prevScreen === 'scan' ? 'home' : s.prevScreen,
      prevScreen: 'home',
    })),

  goScan: () => set((s) => ({ prevScreen: s.screen, screen: 'scan', gradingOpen: false })),

  skipToHome: () => get().go('home'),

  openCoin: (coin, from) =>
    set((s) => ({ currentCoin: coin, prevScreen: from ?? s.screen, screen: 'result' })),

  setCurrentCoin: (coin) => set({ currentCoin: coin }),

  setCollectionTab: (collectionTab) => set({ collectionTab }),

  openGrading: () => set({ gradingOpen: true }),

  openGradingForCoin: (coin) =>
    set({ currentCoin: coin, prevScreen: 'home', screen: 'result', gradingOpen: true }),

  closeGrading: () => set({ gradingOpen: false }),

  openPaywall: () => set({ paywallOpen: true }),

  openPaywallFromGrading: () => set({ gradingOpen: false, paywallOpen: true }),

  closePaywall: () =>
    set((s) => ({
      paywallOpen: false,
      screen: s.screen === 'onboarding' ? 'home' : s.screen,
    })),

  pickPlan: (plan) => set({ plan }),

  showToast: (msg) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: msg });
    toastTimer = setTimeout(() => set({ toast: '' }), 2200);
  },
}));
