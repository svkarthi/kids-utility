import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, MIN_CHILD_TOUCH_TARGET, radius, spacing } from '../theme';
import { useTheme } from '../theme/ThemeProvider';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export function useBottomInset(extra = spacing.lg) {
  const { bottom } = useSafeAreaInsets();
  return Math.max(bottom, spacing.md) + extra;
}

type AppTextProps = TextProps & {
  size?: number;
  bold?: boolean;
  semibold?: boolean;
  medium?: boolean;
  color?: string;
  children: ReactNode;
};

export function AppText({
  size = 15,
  bold,
  semibold,
  medium,
  color,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { colors } = useTheme();
  const fontFamily = bold
    ? fonts.bold
    : semibold
      ? fonts.semibold
      : medium
        ? fonts.medium
        : fonts.regular;
  const weight: TextStyle['fontWeight'] = bold
    ? '700'
    : semibold
      ? '600'
      : medium
        ? '500'
        : '400';

  return (
    <Text
      style={[
        { fontSize: size, fontFamily, fontWeight: weight, color: color ?? colors.text },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}

type CardProps = {
  variant?: 'default' | 'hero';
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

export function Card({ variant = 'default', style, children }: CardProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: variant === 'hero' ? colors.heroBg : colors.card,
          borderColor: variant === 'hero' ? colors.heroBg : colors.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

type IconBadgeProps = {
  icon: IconName;
  color: string;
  bg: string;
  size?: number;
};

export function IconBadge({ icon, color, bg, size = 48 }: IconBadgeProps) {
  return (
    <View
      style={[
        styles.iconBadge,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.3),
          backgroundColor: bg,
        },
      ]}
    >
      <MaterialCommunityIcons name={icon} size={Math.round(size * 0.54)} color={color} />
    </View>
  );
}

type ChipProps = {
  label: string;
  icon?: IconName;
  active?: boolean;
  onPress?: () => void;
  color?: string;
  bg?: string;
};

export function Chip({ label, icon, active, onPress, color, bg }: ChipProps) {
  const { colors } = useTheme();
  const fg = color ?? (active ? colors.heroText : colors.text);
  const fill = bg ?? (active ? colors.primary : colors.surface);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(active) }}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: fill, borderColor: active ? fill : colors.border },
        pressed && onPress && styles.pressed,
      ]}
    >
      {icon ? <MaterialCommunityIcons name={icon} size={18} color={fg} /> : null}
      <AppText size={13} semibold color={fg}>
        {label}
      </AppText>
    </Pressable>
  );
}

type ButtonProps = PressableProps & {
  label: string;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'danger';
  style?: StyleProp<ViewStyle>;
};

export function BigButton({
  label,
  icon,
  variant = 'primary',
  style,
  disabled,
  ...rest
}: ButtonProps) {
  const { colors } = useTheme();
  const bg =
    variant === 'danger'
      ? colors.danger
      : variant === 'secondary'
        ? colors.surface
        : colors.primary;
  const fg = variant === 'secondary' ? colors.text : '#FFFFFF';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      style={({ pressed }) => [
        styles.bigButton,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        style,
      ]}
      {...rest}
    >
      {icon ? <MaterialCommunityIcons name={icon} size={22} color={fg} /> : null}
      <AppText size={16} bold color={fg}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.md,
  },
  iconBadge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  bigButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: MIN_CHILD_TOUCH_TARGET,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
  },
  pressed: {
    opacity: 0.78,
  },
});
