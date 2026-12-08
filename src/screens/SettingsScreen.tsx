import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import type { PermissionState } from '../lib/notifications';
import type { Settings } from '../lib/storage';
import { Button, Card, Header, Stepper } from '../ui/components';
import { colors, space } from '../ui/theme';

const hour = (h: number) => `${String(h).padStart(2, '0')}:00`;

export function SettingsScreen({
  settings,
  permission,
  onChange,
  onTest,
  onEnableNotifications,
  onReset,
  onBack,
}: {
  settings: Settings;
  permission: PermissionState;
  onChange: (patch: Partial<Settings>) => void;
  onTest: () => void;
  onEnableNotifications: () => void;
  onReset: () => void;
  onBack: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [testSent, setTestSent] = useState(false);

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: space.xl }}>
      <Header title="Ajustes" onBack={onBack} />
      <View style={styles.body}>
        <Card>
          <View style={styles.switchRow}>
            <Text style={styles.label}>Notificaciones</Text>
            <Switch
              value={settings.enabled}
              onValueChange={(enabled) => onChange({ enabled })}
              trackColor={{ true: colors.accent, false: colors.line }}
              thumbColor="#FFFFFF"
            />
          </View>
          <Stepper
            label="Por día"
            value={settings.perDay}
            min={1}
            max={12}
            onChange={(perDay) => onChange({ perDay })}
          />
          <Stepper
            label="Desde"
            value={settings.startHour}
            min={5}
            max={settings.endHour - 1}
            format={hour}
            onChange={(startHour) => onChange({ startHour })}
          />
          <Stepper
            label="Hasta"
            value={settings.endHour}
            min={settings.startHour + 1}
            max={24}
            format={hour}
            onChange={(endHour) => onChange({ endHour })}
          />
          <Text style={styles.hint}>
            Llegan en momentos al azar dentro de ese horario, repartidas a lo largo del día.
          </Text>
        </Card>

        <Card>
          <Stepper
            label="Nuevas por día"
            value={settings.newPerDay}
            min={1}
            max={20}
            onChange={(newPerDay) => onChange({ newPerDay })}
          />
          <Text style={styles.hint}>El resto de las preguntas son repasos de palabras que ya viste.</Text>
        </Card>

        <Card style={{ gap: space.sm }}>
          <Text style={styles.label}>Probar</Text>
          {permission === 'unsupported' ? (
            <Text style={styles.hint}>Las notificaciones solo funcionan en el teléfono.</Text>
          ) : permission !== 'granted' ? (
            <Button
              label={permission === 'denied' ? 'Abrir ajustes del teléfono' : 'Activar notificaciones'}
              variant="secondary"
              onPress={onEnableNotifications}
            />
          ) : (
            <Button
              label={testSent ? 'Llega en 5 segundos' : 'Mandarme una ahora'}
              variant="secondary"
              onPress={() => {
                onTest();
                setTestSent(true);
                setTimeout(() => setTestSent(false), 6000);
              }}
            />
          )}
        </Card>

        <Card style={{ gap: space.sm }}>
          <Text style={styles.label}>Empezar de cero</Text>
          <Text style={styles.hint}>Borra el progreso de todas las palabras. Tus palabras agregadas se mantienen.</Text>
          <Button
            label={confirmReset ? 'Tocá de nuevo para confirmar' : 'Borrar progreso'}
            variant="secondary"
            onPress={() => {
              if (confirmReset) {
                onReset();
                setConfirmReset(false);
              } else {
                setConfirmReset(true);
              }
            }}
          />
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.md, gap: space.md },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: space.sm },
  label: { fontSize: 16, fontWeight: '600', color: colors.ink },
  hint: { fontSize: 14, color: colors.muted, lineHeight: 20, paddingTop: space.xs },
});
