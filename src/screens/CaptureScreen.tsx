import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LANG_CODES, type Lang } from '../data/words';
import { useT } from '../i18n';
import { cleanCapturedText, guessLang } from '../lib/capture';
import { speak } from '../lib/speech';
import { Button, Card, Header, Segmented } from '../ui/components';
import { colors, space } from '../ui/theme';
import { AddWordForm } from './WordsScreen';

/**
 * Pantalla que se abre al mandar texto desde otra app: muestra la traducción y deja
 * agregarlo a las palabras propias en un toque.
 */
export function CaptureScreen({
  text,
  currentLang,
  native,
  onAdd,
  onDone,
}: {
  text: string;
  currentLang: Lang;
  native: Lang;
  onAdd: (term: string, meaning: string, lang: Lang) => void;
  onDone: () => void;
}) {
  const t = useT();
  const term = cleanCapturedText(text);
  const [lang, setLang] = useState<Lang>(() => guessLang(term, currentLang, native));
  const [added, setAdded] = useState<string | null>(null);

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: space.xl }} keyboardShouldPersistTaps="handled">
      <Header title={t.capture.title} onBack={onDone} />
      <View style={styles.body}>
        {added ? (
          <Card style={styles.card}>
            <Text style={styles.addedTitle}>{t.capture.added}</Text>
            <Text style={styles.hint}>{t.capture.addedText(added, lang, lang === currentLang)}</Text>
            <Button label={t.done} onPress={onDone} />
          </Card>
        ) : (
          <>
            <Card style={styles.card}>
              <Text style={styles.label}>{t.capture.whichLang}</Text>
              <Segmented
                options={LANG_CODES.filter((l) => l !== native).map((l) => ({ value: l, label: t.langLabel[l] }))}
                value={lang}
                onChange={setLang}
              />
              <Pressable accessibilityRole="button" onPress={() => speak({ term, lang })} hitSlop={8}>
                <Text style={styles.link}>{t.listen}</Text>
              </Pressable>
            </Card>
            <AddWordForm
              key={lang}
              lang={lang}
              native={native}
              initialTerm={term}
              title={t.capture.translationTitle}
              hint={t.capture.translationHint}
              onAdd={(newTerm, meaning) => {
                onAdd(newTerm, meaning, lang);
                setAdded(newTerm.trim());
              }}
            />
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { gap: space.md },
  card: { marginHorizontal: space.md, gap: space.sm },
  label: { fontSize: 16, fontWeight: '600', color: colors.ink },
  hint: { fontSize: 15, color: colors.muted, lineHeight: 21 },
  link: { fontSize: 15, color: colors.accent, fontWeight: '600', paddingTop: space.xs },
  addedTitle: { fontSize: 20, fontWeight: '700', color: colors.ink },
});
