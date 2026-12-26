import { Ionicons } from '@expo/vector-icons';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type LinkingOptions,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import { lazy, Suspense, useMemo, type ComponentType } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ErrorBoundary } from '../monitoring/ErrorBoundary';
import HomeScreen from '../screens/HomeScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { useTheme } from '../theme';
import { buildHeaderOptions } from './headerStyle';
import type { RootStackParamList } from './types';

// Lazy-load 3D game & native picker screens so Home launches fast and never crashes
// if a 3D / GL / audio / picker native module has an issue on startup.
const LazyMathIslandsNavigator = lazy(
  () => import('../../features/mathIslands/navigation/MathIslandsNavigator'),
);
const LazyDiscoveryScreen = lazy(
  () => import('../../features/discovery/DiscoveryScreen'),
);
const LazyParentAreaScreen = lazy(
  () => import('../screens/ParentAreaScreen'),
);

function ScreenLoading() {
  const { colors } = useTheme();
  return (
    <View style={[styles.loading, { backgroundColor: colors.bg }]}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}

function withSafeLazy<P extends object>(LazyComp: ComponentType<P>, title: string) {
  return function SafeLazyScreen(props: P) {
    return (
      <ErrorBoundary fallbackTitle={`Could not open ${title}`}>
        <Suspense fallback={<ScreenLoading />}>
          <LazyComp {...props} />
        </Suspense>
      </ErrorBoundary>
    );
  };
}

const SafeMathIslandsNavigator = withSafeLazy(LazyMathIslandsNavigator, 'Island Builders');
const SafeDiscoveryScreen = withSafeLazy(LazyDiscoveryScreen, 'Adventure');
const SafeParentAreaScreen = withSafeLazy(LazyParentAreaScreen, 'Parent Area');

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [Linking.createURL('/'), 'kidsutility://'],
  config: {
    screens: {
      Home: '',
      Science: 'wild-wonders',
      SocialScience: 'town-trails',
      Settings: 'settings',
      ParentArea: 'parent',
      MathIslands: {
        path: 'island-builders',
        alias: ['math-islands'],
        screens: {
          Village: '',
          Mission: 'mission/:missionId',
          Build: 'build',
        },
      },
    },
  },
};

export default function RootNavigator() {
  const { colors, isDark } = useTheme();

  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors.bg,
        primary: colors.primary,
        card: colors.card,
        text: colors.text,
        border: colors.border,
      },
    };
  }, [colors, isDark]);

  const screenOptions = useMemo(() => buildHeaderOptions(colors), [colors]);

  return (
    <NavigationContainer theme={navTheme} linking={linking}>
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={({ navigation }) => ({
            title: 'Kids Utility',
            headerTitleAlign: 'left',
            headerBackVisible: false,
            headerLeft: () => (
              <View style={styles.brandMark} pointerEvents="none" accessible={false}>
                <Ionicons name="shapes-outline" size={18} color={colors.heroText} />
              </View>
            ),
            headerRight: () => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open settings"
                onPress={() => navigation.navigate('Settings')}
                hitSlop={10}
                style={({ pressed }) => [
                  styles.headerAction,
                  pressed && styles.headerActionPressed,
                ]}
              >
                <Ionicons name="settings-outline" size={20} color={colors.heroText} />
              </Pressable>
            ),
          })}
        />
        <Stack.Screen
          name="Science"
          component={SafeDiscoveryScreen}
          options={{ headerShown: false, animation: 'fade', animationDuration: 180 }}
        />
        <Stack.Screen
          name="SocialScience"
          component={SafeDiscoveryScreen}
          options={{ headerShown: false, animation: 'fade', animationDuration: 180 }}
        />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
        <Stack.Screen
          name="ParentArea"
          component={SafeParentAreaScreen}
          options={{ title: 'Parent Area' }}
        />
        <Stack.Screen
          name="MathIslands"
          component={SafeMathIslandsNavigator}
          options={{ headerShown: false, animation: 'fade', animationDuration: 180 }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMark: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginRight: 10,
  },
  headerAction: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginLeft: 4,
  },
  headerActionPressed: {
    opacity: 0.65,
  },
});
