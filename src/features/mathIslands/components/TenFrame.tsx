import { StyleSheet, View } from 'react-native';

import { AppText } from '@core/components/ui';
import { radius, spacing } from '@core/theme';

type Props = {
  filled: number;
  added?: number;
  totalSlots?: 10 | 20;
  highlightIndex?: number;
};

export function TenFrame({ filled, added = 0, totalSlots = 10, highlightIndex }: Props) {
  const frames = totalSlots === 20 ? [0, 10] : [0];

  return (
    <View style={styles.wrapper}>
      {frames.map((offset) => (
        <View key={offset} style={styles.frame}>
          {Array.from({ length: 10 }).map((_, idx) => {
            const globalIdx = offset + idx;
            const isBase = globalIdx < filled;
            const isAdded = globalIdx >= filled && globalIdx < filled + added;
            const isHighlighted = highlightIndex === globalIdx;
            return (
              <View
                key={idx}
                style={[
                  styles.slot,
                  isBase && styles.baseSlot,
                  isAdded && styles.addedSlot,
                  isHighlighted && styles.highlightSlot,
                ]}
              >
                {isBase || isAdded ? (
                  <AppText size={12} bold color={isBase ? '#FFFFFF' : '#78350F'}>
                    {globalIdx + 1}
                  </AppText>
                ) : null}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm,
    alignItems: 'center',
  },
  frame: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 248,
    padding: 6,
    gap: 6,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 2,
    borderColor: '#0F766E',
  },
  slot: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  baseSlot: {
    backgroundColor: '#0F766E',
    borderColor: '#115E59',
  },
  addedSlot: {
    backgroundColor: '#FDE047',
    borderColor: '#D97706',
  },
  highlightSlot: {
    borderColor: '#EF4444',
    borderWidth: 3,
  },
});
