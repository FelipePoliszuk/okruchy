import { Pressable, StyleSheet, Text } from 'react-native';
import { useT } from '../i18n';
import { colors, radius } from './theme';

export function ListenButton({ onPress }: { onPress: () => void }) {
  const t = useT();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.listen}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.listen, pressed && { opacity: 0.6 }]}
    >
      <Text style={styles.listenText}>{t.listen}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  listen: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  listenText: { fontSize: 13, fontWeight: '600', color: colors.accent },
});
