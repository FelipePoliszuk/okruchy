import { memo, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Word } from '../data/words';
import { useT } from '../i18n';
import { speak } from '../lib/speech';
import { LEARNED_BOX, type ProgressMap } from '../lib/srs';
import { hardWords, summarize, type LogEntry } from '../lib/stats';
import { BoxDots, Button, Card, Header, Segmented } from '../ui/components';
import { colors, space } from '../ui/theme';

export type LearnedFilter = 'aprendidas' | 'aprendiendo' | 'repasar' | 'dificiles';

/** Cuántas palabras entran en una tanda de práctica de las difíciles. */
export const HARD_SESSION = 10;

/** Resumen de los últimos días, las palabras vistas con su significado y las que más cuestan. */
export function LearnedScreen({
  words,
  progress,
  log,
  initialFilter,
  onPracticeHard,
  onBack,
}: {
  words: Word[];
  progress: ProgressMap;
  log: LogEntry[];
  initialFilter: LearnedFilter;
  onPracticeHard: (ids: string[]) => void;
  onBack: () => void;
}) {
  const t = useT();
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
      dificiles: hardWords(words, progress).map((d) => d.word),
    };
  }, [words, progress]);

  const list = lists[filter];
  const isHard = filter === 'dificiles';

  return (
    <FlatList
      data={list}
      keyExtractor={(w) => w.id}
      contentContainerStyle={{ paddingBottom: space.xl }}
      initialNumToRender={14}
      ListHeaderComponent={
        <View>
          <Header title={t.learned.title} onBack={onBack} />
          <View style={styles.top}>
            <WeekCard words={words} log={log} />
            <Segmented
              options={(['aprendidas', 'aprendiendo', 'repasar', 'dificiles'] as LearnedFilter[]).map((f) => ({
                value: f,
                label: t.learned.filters[f],
              }))}
              value={filter}
              onChange={setFilter}
            />
            {list.length > 0 ? (
              <Text style={styles.hint}>
                {t.learned.count(list.length)} {t.learned.hints[filter]} {t.learned.tapToListen}
              </Text>
            ) : null}
            {isHard && list.length > 0 ? (
              <Button
                label={t.learned.practice(Math.min(list.length, HARD_SESSION))}
                onPress={() => onPracticeHard(list.slice(0, HARD_SESSION).map((w) => w.id))}
              />
            ) : null}
          </View>
        </View>
      }
      ListEmptyComponent={<Text style={styles.empty}>{t.learned.empty[filter]}</Text>}
      renderItem={({ item }) => (
        <Row word={item} box={progress[item.id].box} ratio={isHard ? t.learned.ratio(progress[item.id].correct, progress[item.id].seen) : null} />
      )}
    />
  );
}

/** Una fila: se vuelve a dibujar solo si cambia su palabra o su progreso. */
const Row = memo(function Row({ word, box, ratio }: { word: Word; box: number; ratio: string | null }) {
  const t = useT();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={t.listen}
      onPress={() => speak(word)}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.card }]}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.term}>{word.term}</Text>
        <Text style={styles.meaning}>{word.meaning}</Text>
      </View>
      <View style={styles.right}>
        <BoxDots box={box} />
        {ratio ? <Text style={styles.ratio}>{ratio}</Text> : null}
      </View>
    </Pressable>
  );
});

/** Resumen de los últimos 7 días: cuánto se practicó, cómo salió y qué costó más. */
function WeekCard({ words, log }: { words: Word[]; log: LogEntry[] }) {
  const t = useT();
  const { summary, byId } = useMemo(() => {
    const map = new Map(words.map((w) => [w.id, w]));
    return { summary: summarize(log, new Set(map.keys()), Date.now()), byId: map };
  }, [words, log]);

  if (summary.answered === 0) {
    return (
      <Card>
        <Text style={styles.cardTitle}>{t.summary.title}</Text>
        <Text style={styles.hint}>{t.summary.none}</Text>
      </Card>
    );
  }
  const percent = Math.round((summary.correct / summary.answered) * 100);
  const hardest = summary.hardest && byId.get(summary.hardest.id);
  const improved = summary.improved && byId.get(summary.improved.id);
  return (
    <Card style={{ gap: space.sm }}>
      <Text style={styles.cardTitle}>{t.summary.title}</Text>
      <View style={styles.tiles}>
        <Tile value={String(summary.answered)} label={t.summary.answers} />
        <Tile value={`${percent}%`} label={t.summary.right} />
        <Tile value={String(summary.learned)} label={t.summary.learned} />
        <Tile value={`${summary.days}/7`} label={t.summary.days} />
      </View>
      {hardest && summary.hardest ? (
        <Text style={styles.line}>{t.summary.hardest(hardest.term, summary.hardest.wrong)}</Text>
      ) : null}
      {improved ? <Text style={styles.line}>{t.summary.improved(improved.term)}</Text> : null}
    </Card>
  );
}

function Tile({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.tile}>
      <Text style={styles.tileValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.tileLabel} numberOfLines={1} adjustsFontSizeToFit>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: space.md, gap: space.sm, paddingBottom: space.sm },
  hint: { fontSize: 14, color: colors.muted, lineHeight: 20 },
  empty: { fontSize: 15, color: colors.muted, lineHeight: 21, padding: space.md, textAlign: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.ink },
  tiles: { flexDirection: 'row', gap: space.xs },
  tile: { flex: 1, alignItems: 'center', paddingVertical: space.xs },
  tileValue: { fontSize: 22, fontWeight: '700', color: colors.ink },
  tileLabel: { fontSize: 12, color: colors.muted },
  line: { fontSize: 14, color: colors.ink, lineHeight: 20 },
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
  right: { alignItems: 'flex-end', gap: 4 },
  ratio: { fontSize: 12, color: colors.muted },
});
