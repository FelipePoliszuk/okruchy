import { Pressable, StyleSheet, Text } from 'react-native';
import type { Word } from '../data/words';
import { useT } from '../i18n';
import { speak } from '../lib/speech';
import { colors, radius, space } from './theme';

/** La frase de ejemplo de una palabra con su traducción. Tocarla la lee en voz alta. */
export function ExampleLine({ word }: { word: Word }) {
  const t = useT();
  const example = word.example;
  if (!example) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={t.listen}
      onPress={() => speak({ term: example.text, lang: word.lang })}
      style={({ pressed }) => [styles.box, pressed && { opacity: 0.6 }]}
    >
      <Text style={styles.text}>{example.text}</Text>
      <Text style={styles.meaning}>{example.meaning}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    alignSelf: 'stretch',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: space.md,
    gap: 2,
  },
  text: { fontSize: 17, color: colors.ink, textAlign: 'center' },
  meaning: { fontSize: 15, color: colors.muted, textAlign: 'center' },
});
