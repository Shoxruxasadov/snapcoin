import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, COIN_GRADIENTS } from '../theme/colors';
import { FONT, Txt } from '../theme/Txt';
import { useApp } from '../state/store';
import { supabase } from '../lib/supabase';
import { CoinFace } from '../components/CoinFace';
import { BackIcon, CheckIcon } from '../components/icons';

const ERROR_INK = '#B3403F';

type Mode = 'signup' | 'signin';

function Field(props: TextInputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      {...props}
      placeholderTextColor={C.faint}
      selectionColor={C.emerald}
      cursorColor={C.emerald}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        height: 52,
        borderRadius: 16,
        backgroundColor: '#FFFFFF',
        borderWidth: 1.5,
        borderColor: focused ? C.emerald : C.border,
        paddingHorizontal: 16,
        fontFamily: FONT[500],
        fontSize: 15,
        color: C.ink,
      }}
    />
  );
}

export function Auth() {
  const insets = useSafeAreaInsets();
  const goBack = useApp((s) => s.goBack);
  const authSuccess = useApp((s) => s.authSuccess);

  const [mode, setMode] = useState<Mode>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [appleAvailable, setAppleAvailable] = useState(false);

  useEffect(() => {
    AppleAuthentication.isAvailableAsync()
      .then(setAppleAvailable)
      .catch(() => setAppleAvailable(false));
  }, []);

  const switchMode = () => {
    setMode((m) => (m === 'signup' ? 'signin' : 'signup'));
    setError(null);
    setNotice(null);
  };

  const submit = async () => {
    if (loading) return;
    const trimmedEmail = email.trim().toLowerCase();
    setError(null);
    setNotice(null);
    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'signup') {
        const { data, error: err } = await supabase.auth.signUp({ email: trimmedEmail, password });
        if (err) throw err;
        if (data.session) {
          authSuccess();
          return;
        }
        // Email confirmation is enabled on the project: no session until the link is clicked.
        setMode('signin');
        setNotice('Almost there — open the link we emailed you, then sign in.');
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email: trimmedEmail, password });
        if (err) throw err;
        authSuccess();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong — try again.');
    } finally {
      setLoading(false);
    }
  };

  const signInWithApple = async () => {
    setError(null);
    setNotice(null);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      if (!credential.identityToken) throw new Error('Apple did not return an identity token.');
      const { error: err } = await supabase.auth.signInWithIdToken({
        provider: 'apple',
        token: credential.identityToken,
      });
      if (err) throw err;
      authSuccess();
    } catch (e) {
      if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return;
      setError(e instanceof Error ? e.message : 'Apple sign-in failed — try again.');
    }
  };

  return (
    <LinearGradient colors={[C.bgWarm, C.bg]} locations={[0, 0.6]} style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: insets.top + 12,
            paddingHorizontal: 28,
            paddingBottom: Math.max(insets.bottom, 20) + 12,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ alignItems: 'flex-start' }}>
            <Pressable
              onPress={goBack}
              style={({ pressed }) => ({
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: '#FFFFFF',
                borderWidth: 1,
                borderColor: pressed ? C.borderHover : C.border,
                alignItems: 'center',
                justifyContent: 'center',
              })}
            >
              <BackIcon />
            </Pressable>
          </View>

          <View style={{ alignItems: 'center', marginTop: 26 }}>
            <CoinFace size={64} colors={COIN_GRADIENTS.gold.colors} ring={4} shadow="0 12px 26px rgba(151,117,31,0.3)">
              <Txt size={26} w={800} color="#5C4715">C</Txt>
            </CoinFace>
            <Txt size={27} w={800} ls={-0.5} center style={{ marginTop: 20 }}>
              {mode === 'signup' ? 'Create your account' : 'Welcome back'}
            </Txt>
            <Txt size={15} color={C.muted} lh={1.5} center style={{ marginTop: 8, maxWidth: 300 }}>
              Sync your collection and its value across your devices.
            </Txt>
          </View>

          <View style={{ gap: 10, marginTop: 28 }}>
            <Field
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="emailAddress"
              autoComplete="email"
            />
            <Field
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              secureTextEntry
              textContentType={mode === 'signup' ? 'newPassword' : 'password'}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            />
          </View>

          {error ? (
            <Txt size={13} w={600} color={ERROR_INK} lh={1.4} center style={{ marginTop: 12 }}>
              {error}
            </Txt>
          ) : null}
          {notice ? (
            <View
              style={{
                marginTop: 12,
                borderRadius: 16,
                backgroundColor: C.goldBg,
                borderWidth: 1,
                borderColor: C.goldBorder,
                paddingVertical: 13,
                paddingHorizontal: 16,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 11,
              }}
            >
              <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
                <CheckIcon color={C.goldDeep} />
              </View>
              <Txt size={13.5} w={600} color={C.goldInk} lh={1.4} style={{ flex: 1 }}>
                {notice}
              </Txt>
            </View>
          ) : null}

          <Pressable
            onPress={submit}
            disabled={loading}
            style={({ pressed }) => ({
              marginTop: 16,
              height: 56,
              borderRadius: 28,
              backgroundColor: pressed ? C.emeraldPressed : C.emerald,
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 20px rgba(14,91,67,0.3)',
              opacity: loading ? 0.85 : 1,
            })}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Txt size={17} w={700} color="#FFFFFF">
                {mode === 'signup' ? 'Create account' : 'Sign in'}
              </Txt>
            )}
          </Pressable>

          <Txt size={14.5} w={600} color={C.faint} center style={{ marginTop: 18 }}>
            {mode === 'signup' ? 'Already have an account? ' : 'New to CoinSnap? '}
            <Txt size={14.5} w={700} color={C.emerald} onPress={switchMode}>
              {mode === 'signup' ? 'Sign in' : 'Create account'}
            </Txt>
          </Txt>

          {appleAvailable ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 24 }}>
                <View style={{ flex: 1, height: 1, backgroundColor: C.border }} />
                <Txt size={12} w={600} color={C.faint}>or</Txt>
                <View style={{ flex: 1, height: 1, backgroundColor: C.border }} />
              </View>
              <AppleAuthentication.AppleAuthenticationButton
                buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
                buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                cornerRadius={28}
                style={{ height: 56, marginTop: 24 }}
                onPress={signInWithApple}
              />
            </>
          ) : null}

          <View style={{ flex: 1 }} />
          <Txt size={12} w={500} color={C.faint} lh={1.5} center style={{ marginTop: 28 }}>
            By continuing you agree to the CoinSnap Terms of Service and Privacy Policy.
          </Txt>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}
