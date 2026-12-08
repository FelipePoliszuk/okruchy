import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { CATEGORIES, LANGUAGES, type Lang } from '../data/words';
import type { PermissionState } from '../lib/notifications';
import type { AnswerMode, Settings } from '../lib/storage';
import { Button, Card, Header, Segmented, Stepper } from '../ui/components';
import { colors, space } from '../ui/theme';

const hour = (h: number) => `${String(h).padStart(2, '0')}:00`;

const MODE_HINTS: Record<AnswerMode, string> = {
  opciones: 'Siempre elegís entre cuatro opciones.',
  mixto: 'Las palabras nuevas son con opciones. Cuando ya las conocés un poco, las escribís.',
  escribir: 'Siempre escribís la respuesta. Se perdonan los acentos y un error de tipeo.',
};

const LEVELS = [
  { level: 1, title: 'Básico', categories: CATEGORIES.filter((c) => c.level === 1) },
  { level: 2, title: 'Avanzado', categories: CATEGORIES.filter((c) => c.level === 2) },
];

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
        <Card style={{ gap: space.sm }}>
          <Text style={styles.label}>Idioma que estás aprendiendo</Text>
          <Segmented
            options={(Object.keys(LANGUAGES) as Lang[]).map((l) => ({ value: l, label: LANGUAGES[l].label }))}
            value={settings.lang}
            onChange={(lang) => onChange({ lang })}
          />
          <Text style={styles.hint}>Cada idioma guarda su propio progreso y sus propias palabras.</Text>
        </Card>

        <Card style={{ gap: space.sm }}>
          <Text style={styles.label}>Cómo contestar</Text>
          <Segmented
            options={[
              { value: 'opciones', label: 'Opciones' },
              { value: 'mixto', label: 'Mixto' },
              { value: 'escribir', label: 'Escribir' },
            ]}
            value={settings.answerMode}
            onChange={(answerMode: AnswerMode) => onChange({ answerMode })}
          />
          <Text style={styles.hint}>{MODE_HINTS[settings.answerMode]}</Text>
        </Card>

        <Card>
          <Text style={styles.label}>Categorías</Text>
          <Text style={styles.hint}>Las que actives entran en las preguntas. Tus palabras entran siempre.</Text>
          {LEVELS.map((level) => (
            <View key={level.level} style={{ paddingTop: space.md }}>
              <View style={styles.levelRow}>
                <Text style={styles.levelTitle}>{level.title}</Text>
                <Pressable
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => {
                    const ids = level.categories.map((c) => c.id);
                    const allOn = ids.every((id) => settings.categories.includes(id));
                    onChange({
                      categories: allOn
                        ? settings.categories.filter((c) => !ids.includes(c))
                        : [...new Set([...settings.categories, ...ids])],
                    });
                  }}
                >
                  <Text style={styles.link}>
                    {level.categories.every((c) => settings.categories.includes(c.id)) ? 'Desactivar todas' : 'Activar todas'}
                  </Text>
                </Pressable>
              </View>
              {level.categories.map((c) => (
                <View key={c.id} style={styles.switchRow}>
                  <Text style={styles.category}>{c.label}</Text>
                  <Switch
                    value={settings.categories.includes(c.id)}
                    onValueChange={(on) =>
                      onChange({
                        categories: on
                          ? [...settings.categories, c.id]
                          : settings.categories.filter((id) => id !== c.id),
                      })
                    }
                    trackColor={{ true: colors.accent, false: colors.line }}
                    thumbColor="#FFFFFF"
                  />
                </View>
              ))}
            </View>
          ))}
        </Card>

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
  levelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: space.xs },
  levelTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  link: { fontSize: 14, color: colors.accent, fontWeight: '600' },
  category: { fontSize: 16, color: colors.ink, flex: 1 },
});
