import React, { useEffect } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  AlbertSans_400Regular,
  AlbertSans_500Medium,
  AlbertSans_600SemiBold,
  AlbertSans_700Bold,
  AlbertSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/albert-sans';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TamaguiProvider } from 'tamagui';
import tamaguiConfig from './tamagui.config';
import { supabase } from './src/lib/supabase';
import { C } from './src/theme/colors';
import { useApp } from './src/state/store';
import { Onboarding } from './src/screens/Onboarding';
import { Auth } from './src/screens/Auth';
import { Profile } from './src/screens/Profile';
import { Home } from './src/screens/Home';
import { Scan } from './src/screens/Scan';
import { Result } from './src/screens/Result';
import { Collection } from './src/screens/Collection';
import { Search } from './src/screens/Search';
import { TabBar } from './src/components/TabBar';
import { GradingSheet } from './src/components/GradingSheet';
import { Paywall } from './src/components/Paywall';
import { Toast } from './src/components/Toast';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
});

function Root() {
  const screen = useApp((s) => s.screen);
  const paywallOpen = useApp((s) => s.paywallOpen);
  const gradingOpen = useApp((s) => s.gradingOpen);

  const showTabBar = (screen === 'home' || screen === 'collection' || screen === 'search') && !paywallOpen;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style={screen === 'scan' ? 'light' : 'dark'} />
      {screen === 'onboarding' ? <Onboarding /> : null}
      {screen === 'auth' ? <Auth /> : null}
      {screen === 'profile' ? <Profile /> : null}
      {screen === 'home' ? <Home /> : null}
      {screen === 'scan' ? <Scan /> : null}
      {screen === 'result' ? <Result /> : null}
      {screen === 'collection' ? <Collection /> : null}
      {screen === 'search' ? <Search /> : null}
      {showTabBar ? <TabBar /> : null}
      {gradingOpen ? <GradingSheet /> : null}
      {paywallOpen ? <Paywall /> : null}
      <Toast />
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    AlbertSans_400Regular,
    AlbertSans_500Medium,
    AlbertSans_600SemiBold,
    AlbertSans_700Bold,
    AlbertSans_800ExtraBold,
  });
  const sessionLoaded = useApp((s) => s.sessionLoaded);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => useApp.getState().restoreSession(data.session))
      .catch(() => useApp.getState().restoreSession(null));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      useApp.getState().setSession(session);
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        queryClient.invalidateQueries();
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (fontsLoaded && sessionLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded, sessionLoaded]);

  if (!fontsLoaded || !sessionLoaded) return null;

  return (
    <TamaguiProvider config={tamaguiConfig} defaultTheme="light">
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider>
          <Root />
        </SafeAreaProvider>
      </QueryClientProvider>
    </TamaguiProvider>
  );
}
