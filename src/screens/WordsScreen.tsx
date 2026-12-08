import { useEffect, useMemo, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { CATEGORIES, type Category, type Lang, type Word } from '../data/words';
import { useT } from '../i18n';
import { speak } from '../lib/speech';
import type { ProgressMap } from '../lib/srs';
import { translationHint, useAutoTranslation } from '../lib/useTranslation';
import { BoxDots, Button, Card, Header } from '../ui/components';
import { VoiceNotice } from '../ui/VoiceNotice';
import { colors, radius, space } from '../ui/theme';

export function WordsScreen({
  lang,
  native,
  words,
  activeCategories,
  progress,
  onAdd,
  onRemove,
  onBack,
}: {
  lang: Lang;
  native: Lang;
  words: Word[];
  activeCategories: Category[];
  progress: ProgressMap;
  onAdd: (term: string, meaning: string) => void;
  onRemove: (id: string) => void;
  onBack: () => void;
}) {
  const t = useT();
  const sections = useMemo(
    () =>
      CATEGORIES.map((c) => ({
        title: t.categories[c.id],
        active: c.id === 'mias' || activeCategories.includes(c.id),
        data: words.filter((w) => w.category === c.id),
      })).filter((s) => s.data.length > 0),
    [words, activeCategories, t],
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
          <Header title={t.words.title} onBack={onBack} />
          <AddWordForm lang={lang} native={native} onAdd={onAdd} />
          <Text style={styles.tip}>{t.words.tapToListen}</Text>
          <View style={styles.notice}>
            <VoiceNotice lang={lang} />
          </View>
        </View>
      }
      renderSectionHeader={({ section }) => (
        <Text style={[styles.section, !section.active && styles.inactive]}>
          {section.title}
          {section.active ? '' : t.words.notInQuiz}
        </Text>
      )}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityHint={t.listen}
          onPress={() => speak(item)}
          style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.card }]}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.term}>{item.term}</Text>
            <Text style={styles.es}>{item.meaning}</Text>
          </View>
          <View style={styles.right}>
            {progress[item.id] ? <BoxDots box={progress[item.id].box} /> : <Text style={styles.fresh}>{t.words.fresh}</Text>}
            {item.category === 'mias' ? (
              <Pressable accessibilityRole="button" onPress={() => onRemove(item.id)} hitSlop={8}>
                <Text style={styles.remove}>{t.words.remove}</Text>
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
  native,
  initialTerm = '',
  onAdd,
  title,
  hint,
}: {
  lang: Lang;
  native: Lang;
  initialTerm?: string;
  onAdd: (term: string, meaning: string) => void;
  title?: string;
  hint?: string;
}) {
  const t = useT();
  const [term, setTerm] = useState(initialTerm);
  const [es, setEs] = useState('');
  /** Cuando se escribe el significado a mano, la traducción automática deja de pisarlo. */
  const [esTouched, setEsTouched] = useState(false);
  const translation = useAutoTranslation(term, lang, native);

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
      <Text style={styles.formTitle}>{title ?? t.words.addTitle}</Text>
      <Text style={styles.formHint}>{hint ?? t.words.addHint}</Text>
      <TextInput
        value={term}
        onChangeText={setTerm}
        placeholder={t.words.termPlaceholder(lang)}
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
        placeholder={t.words.meaningPlaceholder}
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        onSubmitEditing={add}
        style={styles.input}
      />
      {!esTouched && translation.status !== 'idle' ? (
        <Text style={styles.formHint}>{translationHint(translation, t)}</Text>
      ) : null}
      <Button label={t.words.add} onPress={add} disabled={!canAdd} />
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
