import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@core/components/ui';
import { MIN_CHILD_TOUCH_TARGET, radius } from '@core/theme';

type Props = {
  label?: string;
  onPress: () => void;
  variant?: 'hint' | 'speak';
};

export function HintButton({ label = 'Show me', onPress, variant = 'hint' }: Props) {
  const isSpeak = variant === 'speak';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isSpeak ? styles.speak : styles.hint,
        pressed && styles.pressed,
      ]}
    >
      <MaterialCommunityIcons
        name={isSpeak ? 'volume-high' : 'lightbulb-on-outline'}
        size={22}
        color={isSpeak ? '#0F766E' : '#9A3412'}
      />
      <AppText size={14} bold color={isSpeak ? '#0F766E' : '#9A3412'}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: MIN_CHILD_TOUCH_TARGET,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  hint: {
    backgroundColor: '#FFEDD5',
    borderColor: '#EA580C',
  },
  speak: {
    backgroundColor: '#CCFBF1',
    borderColor: '#0F766E',
  },
  pressed: {
    opacity: 0.8,
  },
});
