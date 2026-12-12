import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { CATEGORIES, LANG_CODES, type Lang } from '../data/words';
import { ENDONYM, useT } from '../i18n';
import { summaryHour, type PermissionState } from '../lib/notifications';
import type { AnswerMode, Settings } from '../lib/storage';
import { Button, Card, Header, Segmented, Stepper } from '../ui/components';
import { colors, space } from '../ui/theme';

const hour = (h: number) => `${String(h).padStart(2, '0')}:00`;

const LEVELS = [
  { level: 1, categories: CATEGORIES.filter((c) => c.level === 1) },
  { level: 2, categories: CATEGORIES.filter((c) => c.level === 2) },
];

/** Al cambiar el idioma nativo, si coincide con el que se aprende, se pasa a aprender otro. */
export function nativeChange(native: Lang, target: Lang): { native: Lang; lang: Lang } {
  if (native !== target) return { native, lang: target };
  return { native, lang: native === 'pl' ? 'es' : 'pl' };
}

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
  const t = useT();
  const [confirmReset, setConfirmReset] = useState(false);
  const [testSent, setTestSent] = useState(false);

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: space.xl }}>
      <Header title={t.settings.title} onBack={onBack} />
      <View style={styles.body}>
        <Card style={{ gap: space.sm }}>
          <Text style={styles.label}>{t.settings.targetLabel}</Text>
          <Segmented
            options={LANG_CODES.filter((l) => l !== settings.native).map((l) => ({ value: l, label: t.langLabel[l] }))}
            value={settings.lang}
            onChange={(lang) => onChange({ lang })}
          />
          <Text style={styles.hint}>{t.settings.targetHint}</Text>
        </Card>

        <Card style={{ gap: space.sm }}>
          <Text style={styles.label}>{t.settings.nativeLabel}</Text>
          <Segmented
            options={LANG_CODES.map((l) => ({ value: l, label: ENDONYM[l] }))}
            value={settings.native}
            onChange={(native) => onChange(nativeChange(native, settings.lang))}
          />
          <Text style={styles.hint}>{t.settings.nativeHint}</Text>
        </Card>

        <Card style={{ gap: space.sm }}>
          <Text style={styles.label}>{t.settings.answerLabel}</Text>
          <Segmented
            options={(['opciones', 'mixto', 'escribir'] as AnswerMode[]).map((m) => ({ value: m, label: t.settings.modes[m] }))}
            value={settings.answerMode}
            onChange={(answerMode: AnswerMode) => onChange({ answerMode })}
          />
          <Text style={styles.hint}>{t.settings.modeHints[settings.answerMode]}</Text>
        </Card>

        <Card>
          <Text style={styles.label}>{t.settings.categoriesLabel}</Text>
          <Text style={styles.hint}>{t.settings.categoriesHint}</Text>
          {LEVELS.map((level) => (
            <View key={level.level} style={{ paddingTop: space.md }}>
              <View style={styles.levelRow}>
                <Text style={styles.levelTitle}>{level.level === 1 ? t.settings.basic : t.settings.advanced}</Text>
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
                    {level.categories.every((c) => settings.categories.includes(c.id))
                      ? t.settings.disableAll
                      : t.settings.enableAll}
                  </Text>
                </Pressable>
              </View>
              {level.categories.map((c) => (
                <View key={c.id} style={styles.switchRow}>
                  <Text style={styles.category}>{t.categories[c.id]}</Text>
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
            <Text style={styles.label}>{t.settings.notifications}</Text>
            <Switch
              value={settings.enabled}
              onValueChange={(enabled) => onChange({ enabled })}
              trackColor={{ true: colors.accent, false: colors.line }}
              thumbColor="#FFFFFF"
            />
          </View>
          <Stepper
            label={t.settings.perDay}
            value={settings.perDay}
            min={1}
            max={12}
            onChange={(perDay) => onChange({ perDay })}
          />
          <Stepper
            label={t.settings.from}
            value={settings.startHour}
            min={5}
            max={settings.endHour - 1}
            format={hour}
            onChange={(startHour) => onChange({ startHour })}
          />
          <Stepper
            label={t.settings.to}
            value={settings.endHour}
            min={settings.startHour + 1}
            max={24}
            format={hour}
            onChange={(endHour) => onChange({ endHour })}
          />
          <Text style={styles.hint}>{t.settings.scheduleHint}</Text>
          <View style={[styles.switchRow, { paddingTop: space.md }]}>
            <Text style={styles.category}>{t.settings.weekly}</Text>
            <Switch
              value={settings.weeklySummary}
              onValueChange={(weeklySummary) => onChange({ weeklySummary })}
              trackColor={{ true: colors.accent, false: colors.line }}
              thumbColor="#FFFFFF"
            />
          </View>
          <Text style={styles.hint}>{t.settings.weeklyHint(hour(summaryHour(settings)))}</Text>
        </Card>

        <Card>
          <Stepper
            label={t.settings.newPerDay}
            value={settings.newPerDay}
            min={0}
            max={20}
            onChange={(newPerDay) => onChange({ newPerDay })}
          />
          <Text style={styles.hint}>{t.settings.newPerDayHint}</Text>
          <Stepper
            label={t.settings.maxLearning}
            value={settings.maxLearning}
            min={1}
            max={30}
            onChange={(maxLearning) => onChange({ maxLearning })}
          />
          <Text style={styles.hint}>{t.settings.maxLearningHint}</Text>
        </Card>

        <Card style={{ gap: space.sm }}>
          <Text style={styles.label}>{t.settings.test}</Text>
          {permission === 'unsupported' ? (
            <Text style={styles.hint}>{t.settings.testPhoneOnly}</Text>
          ) : permission !== 'granted' ? (
            <Button
              label={permission === 'denied' ? t.home.openPhoneSettings : t.home.enableNotifications}
              variant="secondary"
              onPress={onEnableNotifications}
            />
          ) : (
            <Button
              label={testSent ? t.settings.testSent : t.settings.testSend}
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
          <Text style={styles.label}>{t.settings.reset}</Text>
          <Text style={styles.hint}>{t.settings.resetHint}</Text>
          <Button
            label={confirmReset ? t.settings.resetConfirm : t.settings.resetButton}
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
