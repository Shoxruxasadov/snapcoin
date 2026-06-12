import React, { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useQueryClient } from '@tanstack/react-query';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Mask, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme/colors';
import { Txt } from '../theme/Txt';
import { useApp } from '../state/store';
import { identifyCoin, saveIdentifiedCoin } from '../data/api';
import { CloseIcon, GalleryIcon, HistoryIcon } from '../components/icons';

const RING = 264; // viewfinder ring diameter
const DIM = 1400; // oversized dim layer with circular cutout, anchored to the ring

const ANALYZE_STEPS = ['Detecting coin…', 'Matching design database…', 'Estimating value & grade…'];

function Spin({ duration, children, style }: { duration: number; children: React.ReactNode; style?: object }) {
  const deg = useSharedValue(0);
  useEffect(() => {
    deg.value = withRepeat(withTiming(360, { duration, easing: Easing.linear }), -1);
  }, [deg, duration]);
  const anim = useAnimatedStyle(() => ({ transform: [{ rotate: `${deg.value}deg` }] }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

export function Scan() {
  const insets = useSafeAreaInsets();
  const goHome = useApp((s) => s.go);
  const goAuth = useApp((s) => s.goAuth);
  const openCoin = useApp((s) => s.openCoin);
  const session = useApp((s) => s.session);
  const showToast = useApp((s) => s.showToast);
  const queryClient = useQueryClient();

  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [busy, setBusy] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const stepTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  useEffect(() => () => stepTimers.current.forEach(clearTimeout), []);

  const startSteps = () => {
    stepTimers.current.forEach(clearTimeout);
    setStepIndex(0);
    stepTimers.current = [
      setTimeout(() => setStepIndex(1), 1500),
      setTimeout(() => setStepIndex(2), 3200),
    ];
  };

  const requireSession = (): boolean => {
    if (session) return true;
    showToast('Sign in to identify coins');
    goAuth();
    return false;
  };

  const analyze = async (base64: string, uri: string | null) => {
    setBusy(true);
    setPhotoUri(uri);
    startSteps();
    try {
      const result = await identifyCoin(base64);
      if (!result.identified) {
        showToast('No coin detected — center the coin and try again');
        return;
      }
      const saved = await saveIdentifiedCoin(result, session!.user.id, base64);
      queryClient.invalidateQueries({ queryKey: ['coins'] });
      openCoin(saved, 'scan');
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Identification failed — try again');
    } finally {
      stepTimers.current.forEach(clearTimeout);
      setBusy(false);
      setPhotoUri(null);
    }
  };

  const capture = async () => {
    if (busy || !requireSession()) return;
    try {
      const photo = await cameraRef.current?.takePictureAsync({ base64: true, quality: 0.5 });
      if (!photo?.base64) throw new Error('Could not capture a photo');
      await analyze(photo.base64, photo.uri ?? null);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Camera capture failed');
    }
  };

  const pickFromLibrary = async () => {
    if (busy || !requireSession()) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      base64: true,
      quality: 0.5,
    });
    const asset = res.assets?.[0];
    if (res.canceled || !asset?.base64) return;
    await analyze(asset.base64, asset.uri ?? null);
  };

  const cameraReady = Boolean(permission?.granted);
  const permissionBlocked = Boolean(permission && !permission.granted && !permission.canAskAgain);

  return (
    <View style={{ flex: 1, backgroundColor: '#101418' }}>
      {/* live camera behind everything */}
      {cameraReady ? (
        <CameraView ref={cameraRef} facing="back" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      ) : (
        <Svg style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
          <Defs>
            <RadialGradient id="vfbg" cx="50%" cy="42%" rx="62%" ry="48%">
              <Stop offset="0" stopColor="#3A4148" />
              <Stop offset="0.55" stopColor="#23282E" />
              <Stop offset="1" stopColor="#14181C" />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width="100%" height="100%" fill="url(#vfbg)" />
        </Svg>
      )}

      {/* camera top bar */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: insets.top + 10,
          paddingHorizontal: 20,
          paddingBottom: 12,
          zIndex: 3,
        }}
      >
        <Pressable
          onPress={() => goHome('home')}
          style={({ pressed }) => ({
            width: 38,
            height: 38,
            borderRadius: 19,
            backgroundColor: pressed ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.12)',
            alignItems: 'center',
            justifyContent: 'center',
          })}
        >
          <CloseIcon />
        </Pressable>
        <View
          style={{
            backgroundColor: 'rgba(200,147,43,0.18)',
            borderWidth: 1,
            borderColor: 'rgba(200,147,43,0.4)',
            borderRadius: 100,
            paddingVertical: 7,
            paddingHorizontal: 14,
          }}
        >
          <Txt size={13} w={700} color="#EBC983">∞ Unlimited IDs</Txt>
        </View>
        <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
          <HistoryIcon />
        </View>
      </View>

      {/* viewfinder */}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {permissionBlocked ? (
          <View style={{ alignItems: 'center', paddingHorizontal: 40, zIndex: 2 }}>
            <Txt size={18} w={700} color="#FFFFFF" center>Camera access needed</Txt>
            <Txt size={14} w={500} color="rgba(255,255,255,0.6)" lh={1.5} center style={{ marginTop: 8 }}>
              Allow camera access in Settings to identify coins by photo.
            </Txt>
            <Pressable
              onPress={() => Linking.openSettings()}
              style={({ pressed }) => ({
                marginTop: 18,
                height: 46,
                borderRadius: 23,
                paddingHorizontal: 26,
                backgroundColor: pressed ? '#7BD3AE' : C.mint,
                alignItems: 'center',
                justifyContent: 'center',
              })}
            >
              <Txt size={15} w={700} color="#0E2A20">Open Settings</Txt>
            </Pressable>
          </View>
        ) : (
          <>
            <Txt size={16.5} w={600} color="rgba(255,255,255,0.9)" style={{ marginBottom: 26, zIndex: 2 }}>
              Center one coin in the ring
            </Txt>

            <View style={{ width: RING, height: RING, zIndex: 1 }}>
              {/* dim everything outside the ring (CSS: box-shadow 0 0 0 2000px) */}
              <Svg
                width={DIM}
                height={DIM}
                style={{ position: 'absolute', left: RING / 2 - DIM / 2, top: RING / 2 - DIM / 2 }}
                pointerEvents="none"
              >
                <Defs>
                  <Mask id="hole">
                    <Rect x={0} y={0} width={DIM} height={DIM} fill="#FFFFFF" />
                    <Circle cx={DIM / 2} cy={DIM / 2} r={RING / 2} fill="#000000" />
                  </Mask>
                </Defs>
                <Rect x={0} y={0} width={DIM} height={DIM} fill="rgba(8,10,12,0.45)" mask="url(#hole)" />
              </Svg>

              {/* rotating dashed ring */}
              <Spin duration={24000} style={{ position: 'absolute', left: -10, top: -10, width: RING + 20, height: RING + 20 }}>
                <Svg width={RING + 20} height={RING + 20}>
                  <Circle
                    cx={(RING + 20) / 2}
                    cy={(RING + 20) / 2}
                    r={(RING + 20) / 2 - 1.5}
                    stroke="rgba(143,227,192,0.75)"
                    strokeWidth={2.5}
                    strokeDasharray="9 7"
                    fill="none"
                  />
                </Svg>
              </Spin>
            </View>

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 30, zIndex: 2 }}>
              <View
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor: C.mint,
                  backgroundColor: 'rgba(143,227,192,0.12)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Txt size={11} w={700} color={C.mint}>FRONT</Txt>
              </View>
              <View
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 12,
                  borderWidth: 1.5,
                  borderColor: 'rgba(255,255,255,0.25)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Txt size={11} w={700} color="rgba(255,255,255,0.45)">BACK</Txt>
              </View>
            </View>
          </>
        )}
      </View>

      {/* shutter area */}
      <View style={{ paddingTop: 18, paddingHorizontal: 36, paddingBottom: Math.max(insets.bottom, 34) + 18, zIndex: 3 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 36, marginBottom: 20 }}>
          <View style={{ borderBottomWidth: 2, borderBottomColor: C.mint, paddingBottom: 4 }}>
            <Txt size={15} w={700} color={C.mint}>Identify</Txt>
          </View>
          <View style={{ paddingBottom: 4 }}>
            <Txt size={15} w={600} color="rgba(255,255,255,0.45)">Grade</Txt>
          </View>
          <View style={{ paddingBottom: 4 }}>
            <Txt size={15} w={600} color="rgba(255,255,255,0.45)">Auto</Txt>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable
            onPress={pickFromLibrary}
            style={({ pressed }) => ({
              width: 44,
              height: 44,
              borderRadius: 10,
              borderWidth: 1.5,
              borderColor: pressed ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.3)',
              alignItems: 'center',
              justifyContent: 'center',
            })}
          >
            <GalleryIcon />
          </Pressable>
          <Pressable
            onPress={capture}
            disabled={busy || !cameraReady}
            style={({ pressed }) => ({
              width: 78,
              height: 78,
              borderRadius: 39,
              borderWidth: 4,
              borderColor: pressed ? '#FFFFFF' : 'rgba(255,255,255,0.85)',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: cameraReady ? 1 : 0.5,
            })}
          >
            <View style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: C.mint, boxShadow: '0 0 24px rgba(143,227,192,0.45)' }} />
          </Pressable>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={13} w={700} color="#FFFFFF">1×</Txt>
          </View>
        </View>
      </View>

      {/* analyzing overlay */}
      {busy ? (
        <Animated.View
          entering={FadeIn.duration(180)}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 }}
        >
          <BlurView intensity={20} tint="dark" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(10,13,16,0.88)',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 22,
            }}
          >
            <View style={{ width: 96, height: 96 }}>
              <Spin duration={900} style={{ position: 'absolute', left: 0, top: 0, width: 96, height: 96 }}>
                <Svg width={96} height={96}>
                  <Circle cx={48} cy={48} r={46.5} stroke="rgba(143,227,192,0.18)" strokeWidth={3} fill="none" />
                  <Path d="M48 1.5 A46.5 46.5 0 0 1 94.5 48" stroke={C.mint} strokeWidth={3} strokeLinecap="round" fill="none" />
                </Svg>
              </Spin>
              {photoUri ? (
                <Image
                  source={{ uri: photoUri }}
                  style={{ position: 'absolute', left: 18, top: 18, width: 60, height: 60, borderRadius: 30 }}
                  contentFit="cover"
                />
              ) : null}
            </View>
            <View style={{ alignItems: 'center' }}>
              <Txt size={18} w={700} color="#FFFFFF">{ANALYZE_STEPS[stepIndex]}</Txt>
              <Txt size={13.5} w={500} color="rgba(255,255,255,0.5)" style={{ marginTop: 6 }}>
                Comparing against 150,000+ references
              </Txt>
            </View>
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
}
