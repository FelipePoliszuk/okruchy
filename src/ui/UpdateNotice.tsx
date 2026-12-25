import { Linking, StyleSheet, Text, View } from 'react-native';
import { useT } from '../i18n';
import { DOWNLOAD_URL } from '../lib/update';
import { Button, Card } from './components';
import { colors, space } from './theme';

/** Aviso de que hay un APK más nuevo que el instalado. La app no viene de Google Play, así que no se actualiza sola. */
export function UpdateNotice({ version, onDismiss }: { version: string; onDismiss: () => void }) {
  const t = useT();
  return (
    <Card style={styles.card}>
      <Text style={styles.title}>{t.update.title(version)}</Text>
      <Text style={styles.text}>{t.update.text}</Text>
      <View style={styles.actions}>
        <Button label={t.update.later} variant="ghost" onPress={onDismiss} style={{ flex: 1 }} />
        <Button
          label={t.update.download}
          variant="secondary"
          onPress={() => {
            Linking.openURL(DOWNLOAD_URL).catch(() => {});
          }}
          style={{ flex: 1 }}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.xs },
  title: { fontSize: 16, fontWeight: '700', color: colors.ink },
  text: { fontSize: 14, color: colors.muted, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
});
