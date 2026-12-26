import { Ionicons } from '@expo/vector-icons';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type LinkingOptions,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import DiscoveryScreen from '../../features/discovery/DiscoveryScreen';
import MathIslandsNavigator from '../../features/mathIslands/navigation/MathIslandsNavigator';
import HomeScreen from '../screens/HomeScreen';
import ParentAreaScreen from '../screens/ParentAreaScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { useTheme } from '../theme';
import { buildHeaderOptions } from './headerStyle';
import type { RootStackParamList } from './types';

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
        path: 'island-builders', alias: ['math-islands'],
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
        <Stack.Screen name="Science" component={DiscoveryScreen} options={{ headerShown: false, orientation: 'landscape' }} />
        <Stack.Screen name="SocialScience" component={DiscoveryScreen} options={{ headerShown: false, orientation: 'landscape' }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
        <Stack.Screen
          name="ParentArea"
          component={ParentAreaScreen}
          options={{ title: 'Parent Area' }}
        />
        <Stack.Screen
          name="MathIslands"
          component={MathIslandsNavigator}
          options={{ headerShown: false, animation: 'fade', animationDuration: 180 }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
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
