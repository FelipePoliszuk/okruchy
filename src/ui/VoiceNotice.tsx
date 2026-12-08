import { Pressable, StyleSheet, Text } from 'react-native';
import { LANGUAGES, type Lang } from '../data/words';
import { openVoiceSettings, useVoiceStatus } from '../lib/speech';
import { Card } from './components';
import { colors, space } from './theme';

/**
 * Aviso que aparece solo si el teléfono no tiene voz para el idioma:
 * sin ella, Android lee las palabras con la voz en inglés.
 */
export function VoiceNotice({ lang }: { lang: Lang }) {
  const status = useVoiceStatus(lang);
  if (status !== 'missing') return null;
  const name = LANGUAGES[lang].name;
  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Falta la voz en {name}</Text>
      <Text style={styles.text}>
        Tu teléfono no tiene instalada la voz en {name}, así que lee las palabras con acento inglés. En Ajustes del
        teléfono, entrá a Salida de texto a voz, tocá el engranaje del motor de Google, Instalar datos de voz, y bajá{' '}
        {name}.
      </Text>
      <Pressable accessibilityRole="button" onPress={openVoiceSettings} hitSlop={8}>
        <Text style={styles.link}>Abrir ajustes de voz</Text>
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
