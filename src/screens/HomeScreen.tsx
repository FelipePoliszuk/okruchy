import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LANGUAGES, type Word } from '../data/words';
import type { PermissionState } from '../lib/notifications';
import { LEARNED_BOX, type ProgressMap } from '../lib/srs';
import type { Settings } from '../lib/storage';
import { Button, Card } from '../ui/components';
import { VoiceNotice } from '../ui/VoiceNotice';
import type { LearnedFilter } from './LearnedScreen';
import { colors, space } from '../ui/theme';

function formatNext(at: number): string {
  const d = new Date(at);
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString()) return `hoy a las ${time}`;
  if (d.toDateString() === tomorrow.toDateString()) return `mañana a las ${time}`;
  return d.toLocaleDateString('es-AR', { weekday: 'long' }) + ` a las ${time}`;
}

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
  const now = Date.now();
  const seen = words.filter((w) => progress[w.id]).length;
  const learned = words.filter((w) => (progress[w.id]?.box ?? 0) >= LEARNED_BOX).length;
  const due = words.filter((w) => progress[w.id] && progress[w.id].dueAt <= now).length;

  let status: string;
  if (permission === 'unsupported') status = 'En la web no hay notificaciones. Probala en el teléfono con Expo Go.';
  else if (permission === 'denied')
    status = 'El teléfono tiene bloqueadas las notificaciones de la app. Activalas desde los ajustes del teléfono.';
  else if (permission !== 'granted') status = 'Las notificaciones están desactivadas.';
  else if (!settings.enabled) status = 'Pausaste las notificaciones en Ajustes.';
  else if (nextAt) status = `La próxima palabra te llega ${formatNext(nextAt)}.`;
  else status = 'Preparando las próximas notificaciones…';

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <View style={styles.hero}>
        <Text style={styles.brand}>Okruchy</Text>
        <Text style={styles.tagline}>Una palabra de {LANGUAGES[settings.lang].name} cuando menos lo esperás.</Text>
      </View>

      <View style={styles.stats}>
        <Stat value={learned} label="aprendidas" onPress={() => onProgress('aprendidas')} />
        <Stat value={seen} label="vistas" onPress={() => onProgress('aprendiendo')} />
        <Stat value={due} label="para repasar" onPress={() => onProgress('repasar')} />
      </View>

      <Card style={{ gap: space.sm }}>
        <Text style={styles.status}>{status}</Text>
        {permission === 'undetermined' || permission === 'denied' ? (
          <Button
            label={permission === 'denied' ? 'Abrir ajustes del teléfono' : 'Activar notificaciones'}
            variant="secondary"
            onPress={onEnableNotifications}
          />
        ) : null}
      </Card>

      <VoiceNotice lang={settings.lang} />

      <Button label="Practicar ahora" onPress={onPractice} />
      <View style={styles.row}>
        <Button label="Palabras" variant="secondary" onPress={onWords} style={{ flex: 1 }} />
        <Button label="Ajustes" variant="secondary" onPress={onSettings} style={{ flex: 1 }} />
      </View>
      <Text style={styles.footnote}>
        Tocá los números de arriba para ver las palabras con su significado.{' '}
        {activeCount === words.length ? `${words.length} palabras en práctica.` : `${activeCount} de ${words.length} palabras en práctica.`} Las que acertás vuelven cada vez más espaciadas; las que fallás, en media hora.
      </Text>
    </ScrollView>
  );
}

function Stat({ value, label, onPress }: { value: number; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${value} ${label}. Ver la lista`}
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
