import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CommonActions, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import {
  collectQuickActions,
  collectRecentActivity,
  runUniversalSearch,
  SUB_APPS,
} from '../../features/registry';
import { AppText, Card, IconBadge, useBottomInset } from '../components/ui';
import type { RootStackParamList } from '../navigation/types';
import type { PluginRouteTarget, SubAppPlugin } from '../plugins/types';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { PLAYER_PROFILES, setActiveProfile } from '../store/settingsSlice';
import { MIN_CHILD_TOUCH_TARGET, radius, spacing, useTheme } from '../theme';

type HomeScreenProps = {
  /** Optional override used in tests to confirm Home works with an empty registry. */
  plugins?: SubAppPlugin[];
};

export default function HomeScreen({ plugins = SUB_APPS }: HomeScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const { colors, isDark } = useTheme();
  const bottomInset = useBottomInset();

  const settings = useAppSelector((s) => s.settings);
  const mathIslands = useAppSelector((s) => s.mathIslands);
  const discovery = useAppSelector((s) => s.discovery);
  const rootState = useMemo(() => ({ settings, mathIslands, discovery }), [settings, mathIslands, discovery]);
  const activeProfileId = settings.activeProfileId ?? 'younger';
  const profilePhotos = settings.profilePhotoUris ?? { younger: null, elder: null };

  const [query, setQuery] = useState('');

  const quickActions = useMemo(
    () => collectQuickActions(plugins, rootState),
    [plugins, rootState],
  );
  const recentActivity = useMemo(
    () => collectRecentActivity(rootState, 5, plugins),
    [plugins, rootState],
  );
  const searchHits = useMemo(
    () => runUniversalSearch(rootState, query, plugins),
    [plugins, query, rootState],
  );

  const navigateToTarget = (target: PluginRouteTarget) => {
    navigation.dispatch(CommonActions.navigate(target.route, target.params));
  };

  return (
    <ScrollView
      testID="home-ready"
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[styles.content, { paddingBottom: bottomInset }]}
    >
      {/* Equal side-by-side explorer switcher for both kids */}
      <View style={styles.profileRow}>
        {PLAYER_PROFILES.map((profile) => {
          const isActive = activeProfileId === profile.id;
          const photoUri = profilePhotos[profile.id];
          return (
            <Pressable
              key={profile.id}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`Play as ${profile.label}`}
              onPress={() => dispatch(setActiveProfile(profile.id))}
              style={[
                styles.profileCard,
                {
                  backgroundColor: isActive ? profile.bg : colors.card,
                  borderColor: isActive ? profile.accent : colors.border,
                  borderWidth: isActive ? 3 : 1,
                },
              ]}
            >
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={[styles.profileAvatarImg, { borderColor: profile.accent }]} />
              ) : (
                <View style={[styles.profileAvatarBadge, { backgroundColor: profile.accent }]}>
                  <MaterialCommunityIcons
                    name={profile.id === 'younger' ? 'face-man-outline' : 'star-face'}
                    size={26}
                    color="#FFFFFF"
                  />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <AppText size={15} bold color={isActive ? '#0F172A' : colors.text}>
                  {profile.label}
                </AppText>
                <AppText size={12} semibold color={isActive ? profile.accent : colors.muted}>
                  {isActive ? 'Playing now' : 'Tap to play'}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Welcome hero */}
      <Card variant="hero" style={styles.hero}>
        <AppText size={24} bold color={colors.heroText}>
          Welcome, Explorer!
        </AppText>
        <AppText size={15} color={colors.heroMuted} style={{ marginTop: 4 }}>
          Pick a world to play, build, and discover offline.
        </AppText>

        <View style={[styles.searchBox, { backgroundColor: colors.card }]}>
          <MaterialCommunityIcons name="magnify" size={22} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search adventures…"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Search adventures"
            style={[styles.searchInput, { color: colors.text }]}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <MaterialCommunityIcons name="close-circle" size={20} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
      </Card>

      {/* Search results */}
      {query.trim() ? (
        <View style={styles.section}>
          <AppText size={16} bold>
            Search Results
          </AppText>
          {searchHits.length === 0 ? (
            <Card>
              <AppText size={14} color={colors.muted}>
                No matches for “{query.trim()}”.
              </AppText>
            </Card>
          ) : (
            searchHits.map((hit) => (
              <Pressable
                key={hit.id}
                accessibilityRole="button"
                onPress={() => navigateToTarget(hit.target)}
                style={[styles.listRow, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <IconBadge
                  icon={hit.icon}
                  color={hit.tint}
                  bg={isDark ? hit.darkTintBg : hit.tintBg}
                />
                <View style={{ flex: 1 }}>
                  <AppText size={16} bold>
                    {hit.title}
                  </AppText>
                  <AppText size={13} color={colors.muted}>
                    {hit.subtitle}
                  </AppText>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color={colors.muted} />
              </Pressable>
            ))
          )}
        </View>
      ) : (
        <>
          {/* Quick actions */}
          {quickActions.length > 0 ? (
            <View style={styles.section}>
              <AppText size={16} bold>
                Quick Start
              </AppText>
              <View style={styles.quickRow}>
                {quickActions.map((action) => (
                  <Pressable
                    key={action.id}
                    accessibilityRole="button"
                    testID={`quick-action-${action.id}`}
                    onPress={() => navigateToTarget(action.target)}
                    style={({ pressed }) => [
                      styles.quickCard,
                      {
                        backgroundColor: action.primary ? colors.primary : colors.card,
                        borderColor: action.primary ? colors.primary : colors.border,
                        opacity: pressed ? 0.86 : 1,
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={action.icon}
                      size={24}
                      color={action.primary ? '#FFFFFF' : colors.primary}
                    />
                    <AppText
                      size={15}
                      bold
                      color={action.primary ? '#FFFFFF' : colors.text}
                    >
                      {action.label}
                    </AppText>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Registered sub-app tiles */}
          <View style={styles.section}>
            <AppText size={16} bold>
              Worlds
            </AppText>
            {plugins.length === 0 ? (
              <Card>
                <AppText size={15} semibold color={colors.muted}>
                  No activities registered yet.
                </AppText>
              </Card>
            ) : (
              plugins.map((plugin) => {
                const badge = plugin.getSummaryBadge?.(rootState);
                return (
                  <Pressable
                    key={plugin.id}
                    accessibilityRole="button"
                    testID={`plugin-tile-${plugin.id}`}
                    disabled={!plugin.route}
                    onPress={() => {
                      if (plugin.route) {
                        navigation.navigate(plugin.route);
                      }
                    }}
                    style={({ pressed }) => [
                      styles.pluginTile,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                        opacity: pressed ? 0.88 : 1,
                      },
                    ]}
                  >
                    <IconBadge
                      icon={plugin.icon}
                      color={plugin.tint}
                      bg={isDark ? plugin.darkTintBg : plugin.tintBg}
                      size={60}
                    />
                    <View style={{ flex: 1 }}>
                      <AppText size={19} bold>
                        {plugin.title}
                      </AppText>
                      <AppText size={14} color={colors.muted} style={{ marginTop: 2 }}>
                        {plugin.description}
                      </AppText>
                      {badge ? (
                        <View
                          style={[
                            styles.badgePill,
                            { backgroundColor: isDark ? plugin.darkTintBg : plugin.tintBg },
                          ]}
                        >
                          <AppText size={12} bold color={plugin.tint}>
                            {badge}
                          </AppText>
                        </View>
                      ) : null}
                    </View>
                    <MaterialCommunityIcons name="chevron-right" size={28} color={colors.muted} />
                  </Pressable>
                );
              })
            )}
          </View>

          {/* Earned landmarks only — never expose mistakes on Home */}
          {recentActivity.length > 0 ? (
            <View style={styles.section}>
              <AppText size={16} bold>
                Recent Landmarks
              </AppText>
              {recentActivity.map((item) => (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => navigateToTarget(item.target)}
                  style={[styles.listRow, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <IconBadge
                    icon={item.icon}
                    color={item.tint}
                    bg={isDark ? item.darkTintBg : item.tintBg}
                  />
                  <View style={{ flex: 1 }}>
                    <AppText size={15} bold>
                      {item.title}
                    </AppText>
                    <AppText size={13} color={colors.muted}>
                      {item.subtitle}
                    </AppText>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    gap: spacing.md,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  hero: {
    padding: spacing.lg,
  },
  searchBox: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: MIN_CHILD_TOUCH_TARGET - 4,
    paddingHorizontal: 14,
    borderRadius: radius.lg,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 10,
  },
  section: {
    gap: spacing.sm,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  quickCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: MIN_CHILD_TOUCH_TARGET,
    paddingHorizontal: 18,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  pluginTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
  },
  badgePill: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  profileRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  profileCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 70,
    padding: spacing.sm,
    borderRadius: radius.xl,
  },
  profileAvatarImg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
  },
  profileAvatarBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
