import { useEffect, useMemo, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { CATEGORIES, LANGUAGES, type Category, type Lang, type Word } from '../data/words';
import { speak } from '../lib/speech';
import type { ProgressMap } from '../lib/srs';
import { translationHint, useAutoTranslation } from '../lib/useTranslation';
import { BoxDots, Button, Card, Header } from '../ui/components';
import { VoiceNotice } from '../ui/VoiceNotice';
import { colors, radius, space } from '../ui/theme';

export function WordsScreen({
  lang,
  words,
  activeCategories,
  progress,
  onAdd,
  onRemove,
  onBack,
}: {
  lang: Lang;
  words: Word[];
  activeCategories: Category[];
  progress: ProgressMap;
  onAdd: (term: string, es: string) => void;
  onRemove: (id: string) => void;
  onBack: () => void;
}) {
  const sections = useMemo(
    () =>
      CATEGORIES.map((c) => ({
        title: c.label,
        active: c.id === 'mias' || activeCategories.includes(c.id),
        data: words.filter((w) => w.category === c.id),
      })).filter((s) => s.data.length > 0),
    [words, activeCategories],
  );

  return (
    <SectionList
      sections={sections}
      keyExtractor={(w) => w.id}
      stickySectionHeadersEnabled={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: space.xl }}
      ListHeaderComponent={
        <View>
          <Header title="Palabras" onBack={onBack} />
          <AddWordForm lang={lang} onAdd={onAdd} />
          <Text style={styles.tip}>Tocá una palabra para escucharla.</Text>
          <View style={styles.notice}>
            <VoiceNotice lang={lang} />
          </View>
        </View>
      }
      renderSectionHeader={({ section }) => (
        <Text style={[styles.section, !section.active && styles.inactive]}>
          {section.title}
          {section.active ? '' : ' · no entra en las preguntas'}
        </Text>
      )}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Escuchar"
          onPress={() => speak(item)}
          style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.card }]}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.term}>{item.term}</Text>
            <Text style={styles.es}>{item.es}</Text>
          </View>
          <View style={styles.right}>
            {progress[item.id] ? <BoxDots box={progress[item.id].box} /> : <Text style={styles.fresh}>Nueva</Text>}
            {item.category === 'mias' ? (
              <Pressable accessibilityRole="button" onPress={() => onRemove(item.id)} hitSlop={8}>
                <Text style={styles.remove}>Quitar</Text>
              </Pressable>
            ) : null}
          </View>
        </Pressable>
      )}
    />
  );
}

/** Formulario para agregar una palabra propia, con traducción automática. */
export function AddWordForm({
  lang,
  initialTerm = '',
  onAdd,
  title = 'Agregar una palabra tuya',
  hint = 'Va primero en la fila: es la próxima nueva que te va a llegar.',
}: {
  lang: Lang;
  initialTerm?: string;
  onAdd: (term: string, es: string) => void;
  title?: string;
  hint?: string;
}) {
  const [term, setTerm] = useState(initialTerm);
  const [es, setEs] = useState('');
  /** Cuando se escribe el significado a mano, la traducción automática deja de pisarlo. */
  const [esTouched, setEsTouched] = useState(false);
  const translation = useAutoTranslation(term, lang);

  useEffect(() => {
    if (!esTouched) setEs(translation.status === 'done' ? translation.text : '');
  }, [translation, esTouched]);

  const canAdd = term.trim().length > 0 && es.trim().length > 0;
  const add = () => {
    if (!canAdd) return;
    onAdd(term, es);
    setTerm('');
    setEs('');
    setEsTouched(false);
  };

  return (
    <Card style={styles.form}>
      <Text style={styles.formTitle}>{title}</Text>
      <Text style={styles.formHint}>{hint}</Text>
      <TextInput
        value={term}
        onChangeText={setTerm}
        placeholder={`En ${LANGUAGES[lang].name} (por ejemplo: ${lang === 'pl' ? 'kot' : 'cat'})`}
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        style={styles.input}
      />
      <TextInput
        value={es}
        onChangeText={(v) => {
          setEs(v);
          setEsTouched(v.length > 0);
        }}
        placeholder="Qué significa (por ejemplo: gato)"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        onSubmitEditing={add}
        style={styles.input}
      />
      {!esTouched && translation.status !== 'idle' ? (
        <Text style={styles.formHint}>{translationHint(translation)}</Text>
      ) : null}
      <Button label="Agregar" onPress={add} disabled={!canAdd} />
    </Card>
  );
}

const styles = StyleSheet.create({
  form: { marginHorizontal: space.md, gap: space.sm },
  formTitle: { fontSize: 17, fontWeight: '700', color: colors.ink },
  formHint: { fontSize: 14, color: colors.muted },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.bg,
  },
  notice: { paddingHorizontal: space.md, paddingTop: space.sm },
  tip: { fontSize: 13, color: colors.muted, paddingHorizontal: space.md, paddingTop: space.md },
  section: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: space.md,
    paddingTop: space.lg,
    paddingBottom: space.sm,
  },
  inactive: { opacity: 0.6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    gap: space.sm,
  },
  term: { fontSize: 17, fontWeight: '600', color: colors.ink },
  es: { fontSize: 15, color: colors.muted },
  right: { alignItems: 'flex-end', gap: 6 },
  fresh: { fontSize: 12, color: colors.muted },
  remove: { fontSize: 13, color: colors.bad, fontWeight: '600' },
});
