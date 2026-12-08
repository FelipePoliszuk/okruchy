import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LANG_CODES, type Lang } from '../data/words';
import { ENDONYM, I18nContext, STRINGS } from '../i18n';
import { Button } from '../ui/components';
import { colors, radius, space } from '../ui/theme';
import { nativeChange } from './SettingsScreen';

/**
 * Primera pantalla: se elige el idioma nativo y el que se quiere aprender.
 * Los textos cambian de idioma en cuanto se toca el idioma nativo.
 */
export function OnboardingScreen({
  initialNative,
  onDone,
}: {
  initialNative: Lang;
  onDone: (native: Lang, target: Lang) => void;
}) {
  const [native, setNative] = useState<Lang>(initialNative);
  const [target, setTarget] = useState<Lang>(() => nativeChange(initialNative, initialNative).lang);
  const t = STRINGS[native];

  return (
    <I18nContext.Provider value={t}>
      <ScrollView contentContainerStyle={styles.screen}>
        <View style={styles.hero}>
          <Text style={styles.brand}>Okruchy</Text>
          <Text style={styles.title}>{t.onboarding.title}</Text>
          <Text style={styles.intro}>{t.onboarding.intro}</Text>
        </View>

        <Text style={styles.question}>{t.onboarding.nativeQuestion}</Text>
        <View style={styles.choices}>
          {LANG_CODES.map((l) => (
            <Choice
              key={l}
              label={ENDONYM[l]}
              selected={l === native}
              onPress={() => {
                setNative(l);
                setTarget(nativeChange(l, target).lang);
              }}
            />
          ))}
        </View>

        <Text style={styles.question}>{t.onboarding.targetQuestion}</Text>
        <View style={styles.choices}>
          {LANG_CODES.filter((l) => l !== native).map((l) => (
            <Choice key={l} label={t.langLabel[l]} selected={l === target} onPress={() => setTarget(l)} />
          ))}
        </View>

        <Button label={t.onboarding.start} onPress={() => onDone(native, target)} style={{ marginTop: space.md }} />
        <Text style={styles.later}>{t.onboarding.changeLater}</Text>
      </ScrollView>
    </I18nContext.Provider>
  );
}

function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.choice, selected && styles.choiceOn, pressed && !selected && { borderColor: colors.ink }]}
    >
      <Text style={[styles.choiceText, selected && styles.choiceTextOn]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { padding: space.md, gap: space.sm },
  hero: { paddingVertical: space.lg, gap: space.xs },
  brand: { fontSize: 40, fontWeight: '800', color: colors.accent },
  title: { fontSize: 22, fontWeight: '700', color: colors.ink, marginTop: space.sm },
  intro: { fontSize: 16, color: colors.muted, lineHeight: 22 },
  question: { fontSize: 17, fontWeight: '600', color: colors.ink, marginTop: space.md },
  choices: { gap: space.sm },
  choice: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: space.md,
  },
  choiceOn: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  choiceText: { fontSize: 17, color: colors.ink },
  choiceTextOn: { color: colors.accent, fontWeight: '700' },
  later: { fontSize: 13, color: colors.muted, textAlign: 'center' },
});
