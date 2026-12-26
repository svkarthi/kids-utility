import { Ionicons } from '@expo/vector-icons';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  useNavigation,
  useNavigationContainerRef,
  type LinkingOptions,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import {
  lazy,
  Suspense,
  useCallback,
  useMemo,
  useState,
  type ComponentType,
} from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ParentGateModal } from '../components/ParentGateModal';
import { ErrorBoundary } from '../monitoring/ErrorBoundary';
import HomeScreen from '../screens/HomeScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { useTheme } from '../theme';
import { buildHeaderOptions } from './headerStyle';
import { returnToHome } from './navigationHelpers';
import type { RootStackParamList } from './types';

const MAX_LAZY_RETRIES = 2;

function ScreenLoading() {
  const { colors } = useTheme();
  return (
    <View style={[styles.loading, { backgroundColor: colors.bg }]}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}

/**
 * Wraps a dynamically imported screen in a retryable ErrorBoundary.
 * On retry, creates a FRESH `React.lazy(...)` promise so a rejected import is never
 * permanently cached (fixes STABILIZATION.md A02 lazy-retry requirement).
 */
function createSafeLazyScreen<P extends object>(
  loader: () => Promise<{ default: ComponentType<P> }>,
  title: string,
) {
  return function SafeLazyScreen(props: P & { onFallbackHome?: () => void }) {
    const { onFallbackHome, ...rest } = props;
    const nav = useNavigation();
    const [attempt, setAttempt] = useState(0);
    const LazyComponent = useMemo(() => {
      void attempt;
      return lazy(loader);
    }, [attempt]);

    const goHome = useCallback(() => {
      if (onFallbackHome) {
        onFallbackHome();
        return;
      }
      returnToHome(nav);
    }, [nav, onFallbackHome]);

    const handleRetry = useCallback(() => {
      if (attempt < MAX_LAZY_RETRIES) {
        setAttempt((a) => a + 1);
      } else {
        goHome();
      }
    }, [attempt, goHome]);

    return (
      <ErrorBoundary
        fallbackTitle={`Could not open ${title}`}
        onReset={handleRetry}
        onGoHome={goHome}
      >
        <Suspense fallback={<ScreenLoading />}>
          <LazyComponent {...(rest as P)} />
        </Suspense>
      </ErrorBoundary>
    );
  };
}

const LazyMathIslandsNavigator = createSafeLazyScreen(
  () => import('../../features/mathIslands/navigation/MathIslandsNavigator'),
  'Island Builders',
);
const LazyDiscoveryScreen = createSafeLazyScreen(
  () => import('../../features/discovery/DiscoveryScreen'),
  'Adventure',
);
const LazyParentAreaScreen = createSafeLazyScreen(
  () => import('../screens/ParentAreaScreen'),
  'Parent Area',
);
const LazyDreamHouseScreen = createSafeLazyScreen(
  () => import('../screens/DreamHouseScreen'),
  'Dream House',
);
const LazyGarageScreen = createSafeLazyScreen(
  () => import('../screens/GarageScreen'),
  'Garage',
);
const LazyAdventureHubScreen = createSafeLazyScreen(
  () => import('../../features/adventures/screens/AdventureHubScreen'),
  'Adventure',
);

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
      DreamHouse: 'dream-house',
      Garage: 'garage',
      MegaBuilders: 'mega-builders',
      PirateTreasure: 'pirate-treasure',
      CholaKingdom: 'chola-kingdom',
      RobotFactory: 'robot-factory',
      SecretAgents: 'secret-agents',
      GalaxyExplorers: 'galaxy-explorers',
      HappyFarm: 'happy-farm',
      MiniTycoon: 'mini-tycoon',
      MagicStudio: 'magic-studio',
      TurboRacers: 'turbo-racers',
      ExpansionMissions: 'expansion/:adventureId',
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
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  const [parentGatePassed, setParentGatePassed] = useState(false);

  const handleGoHome = useCallback(() => {
    setParentGatePassed(false);
    if (navigationRef.isReady()) {
      returnToHome(navigationRef);
    }
  }, [navigationRef]);

  // Enforce the parent gate even when opened via direct `kidsutility://parent` deep link.
  const GatedParentAreaScreen = useCallback(
    () => {
      if (!parentGatePassed) {
        return (
          <View style={[styles.loading, { backgroundColor: colors.bg }]}>
            <ParentGateModal
              visible
              onCancel={handleGoHome}
              onPass={() => setParentGatePassed(true)}
            />
          </View>
        );
      }
      return <LazyParentAreaScreen onFallbackHome={handleGoHome} />;
    },
    [colors.bg, handleGoHome, parentGatePassed],
  );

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
    <NavigationContainer ref={navigationRef} theme={navTheme} linking={linking}>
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
          component={LazyDiscoveryScreen}
          options={{ headerShown: false, animation: 'fade', animationDuration: 180 }}
        />
        <Stack.Screen
          name="SocialScience"
          component={LazyDiscoveryScreen}
          options={{ headerShown: false, animation: 'fade', animationDuration: 180 }}
        />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
        <Stack.Screen
          name="ParentArea"
          component={GatedParentAreaScreen}
          options={{ title: 'Parent Area' }}
          listeners={{
            blur: () => setParentGatePassed(false),
          }}
        />
        <Stack.Screen
          name="MathIslands"
          component={LazyMathIslandsNavigator}
          options={{ headerShown: false, animation: 'fade', animationDuration: 180 }}
        />
        <Stack.Screen
          name="DreamHouse"
          component={LazyDreamHouseScreen}
          options={{ title: 'Dream House' }}
        />
        <Stack.Screen
          name="Garage"
          component={LazyGarageScreen}
          options={{ title: 'Garage' }}
        />
        {(
          [
            'MegaBuilders',
            'PirateTreasure',
            'CholaKingdom',
            'RobotFactory',
            'SecretAgents',
            'GalaxyExplorers',
            'HappyFarm',
            'MiniTycoon',
            'MagicStudio',
            'TurboRacers',
            'ExpansionMissions',
          ] as const
        ).map((routeName) => (
          <Stack.Screen
            key={routeName}
            name={routeName}
            component={LazyAdventureHubScreen}
            options={{ headerShown: false, animation: 'fade', animationDuration: 180 }}
          />
        ))}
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
