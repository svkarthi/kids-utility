import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { useAppDispatch } from '@core/store/hooks';

import { stopSpeech } from '../audio/narration';
import { releaseSfx } from '../audio/sfx';
import BuildScreen from '../screens/BuildScreen';
import MissionScreen from '../screens/MissionScreen';
import VillageScreen from '../screens/VillageScreen';
import { beginVisit, endVisit } from '../store/mathIslandsSlice';
import type { MathIslandsStackParamList } from './types';

const Stack = createNativeStackNavigator<MathIslandsStackParamList>();

export default function MathIslandsNavigator() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(beginVisit({ visitId: `visit-${Date.now()}` }));

    if (Platform.OS !== 'web') {
      void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {
        // Ignore on devices that disallow programmatic lock
      });
    }

    return () => {
      stopSpeech();
      releaseSfx();
      dispatch(endVisit());
      if (Platform.OS !== 'web') {
        void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.DEFAULT).catch(() => {
          // Restore host orientation policy
        });
      }
    };
  }, [dispatch]);

  return (
    <Stack.Navigator
      initialRouteName="Village"
      screenOptions={{ headerShown: false, animation: 'fade', animationDuration: 180 }}
    >
      <Stack.Screen name="Village" component={VillageScreen} />
      <Stack.Screen name="Mission" component={MissionScreen} />
      <Stack.Screen name="Build" component={BuildScreen} />
    </Stack.Navigator>
  );
}
