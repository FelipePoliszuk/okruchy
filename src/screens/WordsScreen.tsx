import { useMemo, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { CATEGORIES, type Word } from '../data/words';
import type { ProgressMap } from '../lib/srs';
import { BoxDots, Button, Card, Header } from '../ui/components';
import { colors, radius, space } from '../ui/theme';

export function WordsScreen({
  words,
  progress,
  onAdd,
  onRemove,
  onBack,
}: {
  words: Word[];
  progress: ProgressMap;
  onAdd: (pl: string, es: string) => void;
  onRemove: (id: string) => void;
  onBack: () => void;
}) {
  const [pl, setPl] = useState('');
  const [es, setEs] = useState('');
  const canAdd = pl.trim().length > 0 && es.trim().length > 0;

  const sections = useMemo(
    () =>
      CATEGORIES.map((c) => ({ title: c.label, data: words.filter((w) => w.category === c.id) })).filter(
        (s) => s.data.length > 0,
      ),
    [words],
  );

  const add = () => {
    if (!canAdd) return;
    onAdd(pl, es);
    setPl('');
    setEs('');
  };

  return (
    <SectionList
      sections={sections}
      keyExtractor={(w) => w.id}
      stickySectionHeadersEnabled={false}
      contentContainerStyle={{ paddingBottom: space.xl }}
      ListHeaderComponent={
        <View>
          <Header title="Palabras" onBack={onBack} />
          <Card style={styles.form}>
            <Text style={styles.formTitle}>Agregar una palabra tuya</Text>
            <Text style={styles.formHint}>Va primero en la fila: es la próxima nueva que te va a llegar.</Text>
            <TextInput
              value={pl}
              onChangeText={setPl}
              placeholder="En polaco (por ejemplo: kot)"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              style={styles.input}
            />
            <TextInput
              value={es}
              onChangeText={setEs}
              placeholder="Qué significa (por ejemplo: gato)"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              onSubmitEditing={add}
              style={styles.input}
            />
            <Button label="Agregar" onPress={add} disabled={!canAdd} />
          </Card>
        </View>
      }
      renderSectionHeader={({ section }) => <Text style={styles.section}>{section.title}</Text>}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pl}>{item.pl}</Text>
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
        </View>
      )}
    />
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    gap: space.sm,
  },
  pl: { fontSize: 17, fontWeight: '600', color: colors.ink },
  es: { fontSize: 15, color: colors.muted },
  right: { alignItems: 'flex-end', gap: 6 },
  fresh: { fontSize: 12, color: colors.muted },
  remove: { fontSize: 13, color: colors.bad, fontWeight: '600' },
});
