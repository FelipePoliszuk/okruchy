import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LANGUAGES, type Lang } from '../data/words';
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
  onAdd,
  onDone,
}: {
  text: string;
  currentLang: Lang;
  onAdd: (term: string, es: string, lang: Lang) => void;
  onDone: () => void;
}) {
  const term = cleanCapturedText(text);
  const [lang, setLang] = useState<Lang>(() => guessLang(term, currentLang));
  const [added, setAdded] = useState<string | null>(null);

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: space.xl }} keyboardShouldPersistTaps="handled">
      <Header title="Palabra nueva" onBack={onDone} />
      <View style={styles.body}>
        {added ? (
          <Card style={styles.card}>
            <Text style={styles.addedTitle}>Agregada</Text>
            <Text style={styles.hint}>
              «{added}» ya está en tus palabras de {LANGUAGES[lang].name}.
              {lang === currentLang
                ? ' Es la próxima nueva que te va a llegar.'
                : ` Te va a llegar cuando cambies a ${LANGUAGES[lang].name} en Ajustes.`}
            </Text>
            <Button label="Listo" onPress={onDone} />
          </Card>
        ) : (
          <>
            <Card style={styles.card}>
              <Text style={styles.label}>¿En qué idioma está?</Text>
              <Segmented
                options={(Object.keys(LANGUAGES) as Lang[]).map((l) => ({ value: l, label: LANGUAGES[l].label }))}
                value={lang}
                onChange={setLang}
              />
              <Pressable accessibilityRole="button" onPress={() => speak({ term, lang })} hitSlop={8}>
                <Text style={styles.link}>Escuchar</Text>
              </Pressable>
            </Card>
            <AddWordForm
              key={lang}
              lang={lang}
              initialTerm={term}
              title="Traducción"
              hint="Revisá la traducción y agregala a tus palabras para que te llegue en las notificaciones."
              onAdd={(t, es) => {
                onAdd(t, es, lang);
                setAdded(t.trim());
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
