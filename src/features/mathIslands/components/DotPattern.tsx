import { StyleSheet, View } from 'react-native';

type Props = {
  count: number;
  color?: string;
  size?: number;
};

/**
 * Renders small grouped dot cues alongside numerals so children can count
 * visually without relying on reading or colour alone.
 */
export function DotPattern({ count, color = '#0F766E', size = 8 }: Props) {
  const clamped = Math.max(0, Math.min(20, count));
  if (clamped === 0) {
    return <View style={styles.empty} />;
  }

  return (
    <View style={styles.grid}>
      {Array.from({ length: clamped }).map((_, i) => (
        <View
          key={i}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 4,
    maxWidth: 64,
    minHeight: 16,
  },
  empty: {
    height: 16,
  },
});
