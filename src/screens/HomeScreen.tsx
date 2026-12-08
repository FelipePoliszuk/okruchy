import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Word } from '../data/words';
import { formatWhen, useT } from '../i18n';
import type { PermissionState } from '../lib/notifications';
import { LEARNED_BOX, type ProgressMap } from '../lib/srs';
import type { Settings } from '../lib/storage';
import { Button, Card } from '../ui/components';
import { VoiceNotice } from '../ui/VoiceNotice';
import type { LearnedFilter } from './LearnedScreen';
import { colors, space } from '../ui/theme';

export function HomeScreen({
  words,
  activeCount,
  progress,
  settings,
  permission,
  nextAt,
  onPractice,
  onWords,
  onProgress,
  onSettings,
  onEnableNotifications,
}: {
  words: Word[];
  activeCount: number;
  progress: ProgressMap;
  settings: Settings;
  permission: PermissionState;
  nextAt: number | null;
  onPractice: () => void;
  onWords: () => void;
  onProgress: (filter: LearnedFilter) => void;
  onSettings: () => void;
  onEnableNotifications: () => void;
}) {
  const t = useT();
  const now = Date.now();
  const seen = words.filter((w) => progress[w.id]).length;
  const learned = words.filter((w) => (progress[w.id]?.box ?? 0) >= LEARNED_BOX).length;
  const due = words.filter((w) => progress[w.id] && progress[w.id].dueAt <= now).length;

  let status: string;
  if (permission === 'unsupported') status = t.home.statusWeb;
  else if (permission === 'denied') status = t.home.statusDenied;
  else if (permission !== 'granted') status = t.home.statusOff;
  else if (!settings.enabled) status = t.home.statusPaused;
  else if (nextAt) status = t.home.statusNext(formatWhen(t, nextAt));
  else status = t.home.statusPreparing;

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <View style={styles.hero}>
        <Text style={styles.brand}>Okruchy</Text>
        <Text style={styles.tagline}>{t.home.tagline(settings.lang)}</Text>
      </View>

      <View style={styles.stats}>
        <Stat value={learned} label={t.home.learned} onPress={() => onProgress('aprendidas')} />
        <Stat value={seen} label={t.home.seen} onPress={() => onProgress('aprendiendo')} />
        <Stat value={due} label={t.home.due} onPress={() => onProgress('repasar')} />
      </View>

      <Card style={{ gap: space.sm }}>
        <Text style={styles.status}>{status}</Text>
        {permission === 'undetermined' || permission === 'denied' ? (
          <Button
            label={permission === 'denied' ? t.home.openPhoneSettings : t.home.enableNotifications}
            variant="secondary"
            onPress={onEnableNotifications}
          />
        ) : null}
      </Card>

      <VoiceNotice lang={settings.lang} />

      <Button label={t.home.practice} onPress={onPractice} />
      <View style={styles.row}>
        <Button label={t.home.words} variant="secondary" onPress={onWords} style={{ flex: 1 }} />
        <Button label={t.home.settings} variant="secondary" onPress={onSettings} style={{ flex: 1 }} />
      </View>
      <Text style={styles.footnote}>{t.home.footnote(activeCount, words.length)}</Text>
    </ScrollView>
  );
}

function Stat({ value, label, onPress }: { value: number; label: string; onPress: () => void }) {
  const t = useT();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${value} ${label}. ${t.home.seeList}`}
      onPress={onPress}
      style={({ pressed }) => [styles.stat, pressed && { borderColor: colors.accent }]}
    >
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { padding: space.md, gap: space.md },
  hero: { paddingVertical: space.lg, gap: space.xs },
  brand: { fontSize: 40, fontWeight: '800', color: colors.accent },
  tagline: { fontSize: 17, color: colors.muted },
  stats: { flexDirection: 'row', gap: space.sm },
  stat: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: space.md,
    alignItems: 'center',
  },
  statValue: { fontSize: 28, fontWeight: '700', color: colors.ink },
  statLabel: { fontSize: 13, color: colors.muted },
  status: { fontSize: 15, color: colors.ink, lineHeight: 21 },
  row: { flexDirection: 'row', gap: space.sm },
  footnote: { fontSize: 13, color: colors.muted, lineHeight: 19, textAlign: 'center', marginTop: space.sm },
});
