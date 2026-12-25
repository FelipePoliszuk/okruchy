import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Word } from '../data/words';
import { useT } from '../i18n';
import { speak } from '../lib/speech';
import { Button } from '../ui/components';
import { ExampleLine } from '../ui/ExampleLine';
import { ListenButton } from '../ui/ListenButton';
import { colors, space } from '../ui/theme';

/** Presenta una palabra que nunca se vio, con su significado, antes de empezar a preguntarla. */
export function IntroScreen({
  word,
  onDone,
  onClose,
}: {
  word: Word;
  /** `known`: la persona dice que ya la sabía. */
  onDone: (known: boolean) => void;
  onClose: () => void;
}) {
  const t = useT();
  useEffect(() => {
    speak(word);
    // Se lee una sola vez, al mostrarla.
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12} style={styles.closeBox}>
        <Text style={styles.close}>{t.quiz.close}</Text>
      </Pressable>

      <View style={styles.main}>
        <Text style={styles.label}>{t.intro.title}</Text>
        <Text style={styles.word} adjustsFontSizeToFit numberOfLines={2}>
          {word.term}
        </Text>
        <Text style={styles.meaning}>{word.meaning}</Text>
        <View style={styles.listenRow}>
          {word.pron ? <Text style={styles.pron}>{t.quiz.pronounced(word.pron)}</Text> : null}
          <ListenButton onPress={() => speak(word)} />
        </View>
      </View>

      <ExampleLine word={word} />

      <View style={styles.actions}>
        <Button label={t.intro.gotIt} onPress={() => onDone(false)} />
        <Button label={t.intro.known} variant="secondary" onPress={() => onDone(true)} />
      </View>
      <Text style={styles.hint}>{t.intro.hint}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, padding: space.md, gap: space.lg },
  closeBox: { alignSelf: 'flex-start' },
  close: { color: colors.accent, fontSize: 16, fontWeight: '600' },
  main: { alignItems: 'center', gap: space.sm, paddingVertical: space.lg },
  label: { fontSize: 16, color: colors.muted },
  word: { fontSize: 44, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  meaning: { fontSize: 24, color: colors.ink, textAlign: 'center' },
  pron: { fontSize: 15, color: colors.muted, textAlign: 'center' },
  listenRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, flexWrap: 'wrap' },
  actions: { gap: space.sm },
  hint: { fontSize: 14, color: colors.muted, lineHeight: 20, textAlign: 'center' },
});
