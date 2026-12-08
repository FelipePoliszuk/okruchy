import { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Word } from '../data/words';
import { answerOf, buildOptions, promptOf, type QuizItem } from '../lib/srs';
import { Button } from '../ui/components';
import { colors, radius, space } from '../ui/theme';

export function QuizScreen({
  item,
  word,
  words,
  fromNotification,
  onAnswer,
  onNext,
  onClose,
}: {
  item: QuizItem;
  word: Word;
  words: Word[];
  fromNotification: boolean;
  onAnswer: (correct: boolean, elapsedMs: number) => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const options = useMemo(() => buildOptions(word, item.direction, words), [word, item.direction, words]);
  const answer = answerOf(word, item.direction);
  const startedAt = useRef(Date.now());
  const [chosen, setChosen] = useState<string | null>(null);
  const done = chosen !== null;

  const choose = (option: string) => {
    if (done) return;
    setChosen(option);
    onAnswer(option === answer, Date.now() - startedAt.current);
  };

  const isPlToEs = item.direction === 'pl-es';

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12}>
          <Text style={styles.close}>Cerrar</Text>
        </Pressable>
        {fromNotification ? <Text style={styles.badge}>Desde la notificación</Text> : null}
      </View>

      <View style={styles.prompt}>
        <Text style={styles.question}>{isPlToEs ? '¿Qué significa?' : '¿Cómo se dice en polaco?'}</Text>
        <Text style={styles.word} adjustsFontSizeToFit numberOfLines={2}>
          {promptOf(word, item.direction)}
        </Text>
        {isPlToEs && word.pron ? <Text style={styles.pron}>Se pronuncia «{word.pron}»</Text> : null}
      </View>

      <View style={styles.options}>
        {options.map((option) => {
          const isAnswer = option === answer;
          const isChosen = option === chosen;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              onPress={() => choose(option)}
              disabled={done}
              style={({ pressed }) => [
                styles.option,
                pressed && !done && { borderColor: colors.ink },
                done && isAnswer && styles.optionGood,
                done && isChosen && !isAnswer && styles.optionBad,
              ]}
            >
              <Text style={styles.optionText}>{option}</Text>
            </Pressable>
          );
        })}
      </View>

      {done ? (
        <View style={styles.feedback}>
          <Text style={[styles.verdict, { color: chosen === answer ? colors.good : colors.bad }]}>
            {chosen === answer ? 'Bien' : 'Era otra'}
          </Text>
          <Text style={styles.pair}>
            {word.pl} = {word.es}
          </Text>
          {!isPlToEs && word.pron ? <Text style={styles.pron}>Se pronuncia «{word.pron}»</Text> : null}
          <View style={styles.actions}>
            <Button label="Listo" variant="secondary" onPress={onClose} style={{ flex: 1 }} />
            <Button label="Otra palabra" onPress={onNext} style={{ flex: 1 }} />
          </View>
        </View>
      ) : (
        <Button label="No sé" variant="ghost" onPress={() => choose('')} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.md, gap: space.lg },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  close: { color: colors.accent, fontSize: 16, fontWeight: '600' },
  badge: {
    fontSize: 12,
    color: colors.accent,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  prompt: { alignItems: 'center', gap: space.sm, paddingVertical: space.lg },
  question: { fontSize: 16, color: colors.muted },
  word: { fontSize: 44, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  pron: { fontSize: 15, color: colors.muted, textAlign: 'center' },
  options: { gap: space.sm },
  option: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingVertical: 16,
    paddingHorizontal: space.md,
  },
  optionGood: { borderColor: colors.good, backgroundColor: colors.goodSoft },
  optionBad: { borderColor: colors.bad, backgroundColor: colors.badSoft },
  optionText: { fontSize: 18, color: colors.ink, textAlign: 'center' },
  feedback: { gap: space.sm, alignItems: 'center' },
  verdict: { fontSize: 20, fontWeight: '700' },
  pair: { fontSize: 18, color: colors.ink, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.sm, alignSelf: 'stretch' },
});
