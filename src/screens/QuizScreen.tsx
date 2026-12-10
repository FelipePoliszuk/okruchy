import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Word } from '../data/words';
import { useT } from '../i18n';
import { acceptedAnswers, checkTyped, isCorrect, type Check } from '../lib/answer';
import { speak } from '../lib/speech';
import { answerOf, buildOptions, promptOf, type QuizItem } from '../lib/srs';
import { Button } from '../ui/components';
import { colors, radius, space } from '../ui/theme';

type Result = { correct: boolean; chosen?: string; check?: Check };

export function QuizScreen({
  item,
  word,
  words,
  typed,
  fromNotification,
  session,
  onAnswer,
  onNext,
  onClose,
}: {
  item: QuizItem;
  word: Word;
  words: Word[];
  /** true: se contesta escribiendo; false: con cuatro opciones. */
  typed: boolean;
  fromNotification: boolean;
  /** Si es parte de una tanda (por ejemplo, las difíciles): número de pregunta, desde 0, y total. */
  session?: { index: number; total: number };
  onAnswer: (correct: boolean, elapsedMs: number, typed: boolean) => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const t = useT();
  // Las opciones se arman una sola vez por pregunta (cada pregunta tiene su propia key).
  // Si se recalcularan al cambiar `words`, se mezclarían de nuevo al guardar la respuesta.
  const [options] = useState(() => buildOptions(word, item.direction, words));
  const answer = answerOf(word, item.direction);
  const startedAt = useRef(Date.now());
  const [text, setText] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const done = result !== null;

  const isTermToEs = item.direction === 'term-es';

  const finish = (r: Result) => {
    if (done) return;
    setResult(r);
    onAnswer(r.correct, Date.now() - startedAt.current, typed);
    // Después de contestar se escucha cómo se dice, para fijar también la pronunciación.
    if (r.correct || !isTermToEs) speak(word);
  };

  const choose = (option: string) => finish({ correct: option === answer, chosen: option });

  const submitTyped = () => {
    if (!text.trim()) return;
    const check = checkTyped(text, acceptedAnswers(word, item.direction, words));
    finish({ correct: isCorrect(check.verdict), check });
  };

  const giveUp = () => finish({ correct: false, chosen: '' });

  let verdict = '';
  let note = '';
  if (result) {
    const v = result.check?.verdict;
    if (v === 'accents') {
      verdict = t.quiz.good;
      note = t.quiz.accentsNote(result.check!.expected);
    } else if (v === 'typo') {
      verdict = t.quiz.almost;
      note = t.quiz.typoNote(result.check!.expected);
    } else {
      verdict = result.correct ? t.quiz.good : t.quiz.wrong;
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" onPress={onClose} hitSlop={12}>
          <Text style={styles.close}>{t.quiz.close}</Text>
        </Pressable>
        {session ? (
          <Text style={styles.badge}>{t.quiz.session(session.index + 1, session.total)}</Text>
        ) : fromNotification ? (
          <Text style={styles.badge}>{t.quiz.fromNotification}</Text>
        ) : null}
      </View>

      <View style={styles.prompt}>
        <Text style={styles.question}>{isTermToEs ? t.quiz.whatDoesItMean : t.quiz.howDoYouSay(word.lang)}</Text>
        <Text style={styles.word} adjustsFontSizeToFit numberOfLines={2}>
          {promptOf(word, item.direction)}
        </Text>
        {isTermToEs ? (
          <View style={styles.listenRow}>
            {word.pron ? <Text style={styles.pron}>{t.quiz.pronounced(word.pron)}</Text> : null}
            <ListenButton onPress={() => speak(word)} />
          </View>
        ) : null}
      </View>

      {typed ? (
        <View style={styles.typed}>
          <TextInput
            value={text}
            onChangeText={setText}
            onSubmitEditing={submitTyped}
            editable={!done}
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            placeholder={isTermToEs ? t.quiz.typeMeaning : t.quiz.typeWord(word.lang)}
            placeholderTextColor={colors.muted}
            style={[
              styles.input,
              done && (result?.correct ? styles.optionGood : styles.optionBad),
            ]}
          />
          {!done ? <Button label={t.quiz.check} onPress={submitTyped} disabled={!text.trim()} /> : null}
        </View>
      ) : (
        <View style={styles.options}>
          {options.map((option) => {
            const isAnswer = option === answer;
            const isChosen = option === result?.chosen;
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
      )}

      {done ? (
        <View style={styles.feedback}>
          <Text style={[styles.verdict, { color: result?.correct ? colors.good : colors.bad }]}>{verdict}</Text>
          {note ? <Text style={styles.note}>{note}</Text> : null}
          <View style={styles.listenRow}>
            <Text style={styles.pair}>
              {word.term} = {word.meaning}
            </Text>
            <ListenButton onPress={() => speak(word)} />
          </View>
          {!isTermToEs && word.pron ? <Text style={styles.pron}>{t.quiz.pronounced(word.pron)}</Text> : null}
          <View style={styles.actions}>
            <Button label={t.done} variant="secondary" onPress={onClose} style={{ flex: 1 }} />
            <Button
              label={session && session.index + 1 >= session.total ? t.quiz.finish : t.quiz.next}
              onPress={onNext}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      ) : (
        <Button label={t.quiz.dontKnow} variant="ghost" onPress={giveUp} />
      )}
    </View>
  );
}

function ListenButton({ onPress }: { onPress: () => void }) {
  const t = useT();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.listen}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.listen, pressed && { opacity: 0.6 }]}
    >
      <Text style={styles.listenText}>{t.listen}</Text>
    </Pressable>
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
  listenRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, flexWrap: 'wrap' },
  listen: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  listenText: { fontSize: 13, fontWeight: '600', color: colors.accent },
  typed: { gap: space.sm },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: space.md,
    fontSize: 20,
    color: colors.ink,
    textAlign: 'center',
  },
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
  note: { fontSize: 15, color: colors.ink, textAlign: 'center' },
  pair: { fontSize: 18, color: colors.ink, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.sm, alignSelf: 'stretch' },
});
