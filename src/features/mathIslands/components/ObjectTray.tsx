import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@core/components/ui';
import { MIN_CHILD_TOUCH_TARGET, radius, spacing } from '@core/theme';

type Props = {
  count: number;
  placed: number;
  unitSingular: string;
  showHandHint?: boolean;
  onTapItem: () => void;
};

export function ObjectTray({ count, placed, unitSingular, showHandHint, onTapItem }: Props) {
  const remaining = Math.max(0, count - placed);

  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, i) => {
        const isPlaced = i < placed;
        const isNext = i === placed;
        return (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={
              isPlaced ? `${unitSingular} ${i + 1} placed` : `Tap to place ${unitSingular}`
            }
            disabled={isPlaced}
            onPress={onTapItem}
            style={({ pressed }) => [
              styles.item,
              isPlaced ? styles.placed : styles.loose,
              isNext && showHandHint && styles.hinted,
              pressed && !isPlaced && styles.pressed,
            ]}
          >
            <MaterialCommunityIcons
              name={isPlaced ? 'check-bold' : 'rectangle'}
              size={22}
              color={isPlaced ? '#15803D' : '#92400E'}
            />
            <AppText size={12} bold color={isPlaced ? '#15803D' : '#78350F'}>
              {isPlaced ? 'Done' : 'Tap'}
            </AppText>
            {isNext && showHandHint ? (
              <MaterialCommunityIcons
                name="hand-pointing-up"
                size={24}
                color="#EA580C"
                style={styles.hand}
              />
            ) : null}
          </Pressable>
        );
      })}
      {remaining === 0 && count > 0 ? (
        <AppText size={13} bold color="#15803D" style={styles.readyText}>
          All placed!
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  item: {
    minWidth: MIN_CHILD_TOUCH_TARGET + 8,
    minHeight: MIN_CHILD_TOUCH_TARGET,
    paddingHorizontal: 10,
    borderRadius: radius.lg,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loose: {
    backgroundColor: '#FEF3C7',
    borderColor: '#D97706',
  },
  placed: {
    backgroundColor: '#DCFCE7',
    borderColor: '#16A34A',
    opacity: 0.85,
  },
  hinted: {
    borderColor: '#EA580C',
    borderWidth: 3,
  },
  hand: {
    position: 'absolute',
    right: -8,
    bottom: -10,
  },
  readyText: {
    marginLeft: spacing.sm,
  },
  pressed: {
    transform: [{ scale: 0.94 }],
  },
});
