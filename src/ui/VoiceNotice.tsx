import { Pressable, StyleSheet, Text } from 'react-native';
import type { Lang } from '../data/words';
import { useT } from '../i18n';
import { openVoiceSettings, useVoiceStatus } from '../lib/speech';
import { Card } from './components';
import { colors, space } from './theme';

/**
 * Aviso que aparece solo si el teléfono no tiene voz para el idioma:
 * sin ella, Android lee las palabras con la voz en inglés.
 */
export function VoiceNotice({ lang }: { lang: Lang }) {
  const t = useT();
  const status = useVoiceStatus(lang);
  if (status !== 'missing') return null;
  return (
    <Card style={styles.card}>
      <Text style={styles.title}>{t.voice.missingTitle(lang)}</Text>
      <Text style={styles.text}>{t.voice.missingText(lang)}</Text>
      <Pressable accessibilityRole="button" onPress={openVoiceSettings} hitSlop={8}>
        <Text style={styles.link}>{t.voice.openSettings}</Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.xs, borderColor: colors.accent },
  title: { fontSize: 16, fontWeight: '700', color: colors.ink },
  text: { fontSize: 14, color: colors.muted, lineHeight: 20 },
  link: { fontSize: 15, color: colors.accent, fontWeight: '600', paddingTop: space.xs },
});
