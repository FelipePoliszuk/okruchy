import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Word } from '../data/words';
import { speak } from '../lib/speech';
import { LEARNED_BOX, type ProgressMap } from '../lib/srs';
import { BoxDots, Header, Segmented } from '../ui/components';
import { colors, space } from '../ui/theme';

export type LearnedFilter = 'aprendidas' | 'aprendiendo' | 'repasar';

const EMPTY: Record<LearnedFilter, string> = {
  aprendidas: 'Todavía no hay palabras aprendidas. Una palabra cuenta como aprendida cuando la acertaste varias veces seguidas, con días de por medio.',
  aprendiendo: 'Todavía no empezaste ninguna palabra. Tocá Practicar ahora en el inicio o esperá la próxima notificación.',
  repasar: 'No hay nada para repasar ahora. Las palabras vuelven solas cuando les toca.',
};

const HINT: Record<LearnedFilter, string> = {
  aprendidas: 'Las que acertaste varias veces seguidas. Igual vuelven de vez en cuando, cada vez más espaciadas.',
  aprendiendo: 'Las que ya viste pero todavía no se afirmaron.',
  repasar: 'Las que ya tocan repasar.',
};

/** Lista de las palabras vistas con su significado, filtrada por cuánto se saben. */
export function LearnedScreen({
  words,
  progress,
  initialFilter,
  onBack,
}: {
  words: Word[];
  progress: ProgressMap;
  initialFilter: LearnedFilter;
  onBack: () => void;
}) {
  const [filter, setFilter] = useState<LearnedFilter>(initialFilter);

  const lists = useMemo(() => {
    const now = Date.now();
    const seen = words.filter((w) => progress[w.id]);
    const box = (w: Word) => progress[w.id].box;
    return {
      // Las más firmes primero; a igual caja, las vistas más recientemente.
      aprendidas: seen
        .filter((w) => box(w) >= LEARNED_BOX)
        .sort((a, b) => box(b) - box(a) || progress[b.id].lastSeen - progress[a.id].lastSeen),
      aprendiendo: seen
        .filter((w) => box(w) < LEARNED_BOX)
        .sort((a, b) => progress[b.id].lastSeen - progress[a.id].lastSeen),
      repasar: seen.filter((w) => progress[w.id].dueAt <= now).sort((a, b) => progress[a.id].dueAt - progress[b.id].dueAt),
    };
  }, [words, progress]);

  const list = lists[filter];

  return (
    <FlatList
      data={list}
      keyExtractor={(w) => w.id}
      contentContainerStyle={{ paddingBottom: space.xl }}
      ListHeaderComponent={
        <View>
          <Header title="Tu progreso" onBack={onBack} />
          <View style={styles.top}>
            <Segmented
              options={[
                { value: 'aprendidas', label: 'Aprendidas' },
                { value: 'aprendiendo', label: 'Aprendiendo' },
                { value: 'repasar', label: 'Repasar' },
              ]}
              value={filter}
              onChange={setFilter}
            />
            {list.length > 0 ? (
              <Text style={styles.hint}>
                {list.length === 1 ? '1 palabra.' : `${list.length} palabras.`} {HINT[filter]} Tocá una para escucharla.
              </Text>
            ) : null}
          </View>
        </View>
      }
      ListEmptyComponent={<Text style={styles.empty}>{EMPTY[filter]}</Text>}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Escuchar"
          onPress={() => speak(item)}
          style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.card }]}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.term}>{item.term}</Text>
            <Text style={styles.meaning}>{item.es}</Text>
          </View>
          <BoxDots box={progress[item.id].box} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: space.md, gap: space.sm, paddingBottom: space.sm },
  hint: { fontSize: 14, color: colors.muted, lineHeight: 20 },
  empty: { fontSize: 15, color: colors.muted, lineHeight: 21, padding: space.md, textAlign: 'center' },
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
  meaning: { fontSize: 15, color: colors.muted },
});
