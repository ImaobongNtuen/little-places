import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Heart, Sparkles } from '@/components/ui/icons';
import {
  AppText,
  BackButton,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  LoadingState,
  Screen,
  ScreenHeader,
  Sparkle,
  StickerLabel,
} from '@/components/ui';
import { spacing } from '@/theme';

/** Dev-only gallery of every Sticker Sky component, for checking on a real phone. */
export default function StickerSheetScreen() {
  const [selected, setSelected] = useState(true);

  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="Stickers" />}>
      <Section title="Type">
        <AppText variant="display">Display</AppText>
        <AppText variant="h1">Heading 1</AppText>
        <AppText variant="h2">Heading 2</AppText>
        <AppText variant="h3">Heading 3</AppText>
        <AppText>Body text in Plus Jakarta Sans. Look at you go!</AppText>
        <AppText variant="small" color="stone">
          Small secondary text
        </AppText>
      </Section>

      <Section title="Buttons">
        <Button label="Let's do it" />
        <Button label="Spin the wheel" variant="dark" icon={Sparkles} />
        <Button label="Nah, spin again" variant="secondary" />
        <Button label="Save" variant="accent" icon={Heart} />
        <Button label="Small one" size="sm" />
        <Button label="Disabled" disabled />
        <Button label="Full width" fullWidth />
      </Section>

      <Section title="Chips">
        <View style={styles.row}>
          <Chip label="Selected" selected={selected} onPress={() => setSelected(!selected)} />
          <Chip label="Not selected" />
          <Chip label="With icon" icon={Sparkles} />
        </View>
      </Section>

      <Section title="Labels & sparkles">
        <View style={styles.row}>
          <StickerLabel text="On a whim" />
          <StickerLabel text="Ta-da!" tone="sky" tilt={4} />
          <StickerLabel text="Idea" tone="white" tilt={-2} />
          <StickerLabel text="Felt: giddy" tone="blush" tilt={2} />
          <Sparkle size={24} />
          <Sparkle size={14} />
        </View>
      </Section>

      <Section title="Cards">
        <Card>
          <AppText>White card</AppText>
        </Card>
        <Card tone="sky" shadow="lg">
          <AppText>Sky hero card</AppText>
        </Card>
        <Card tone="blush" shadow="sm">
          <AppText>Blush card</AppText>
        </Card>
      </Section>

      <Section title="States">
        <Card padded={false}>
          <LoadingState />
        </Card>
        <Card padded={false}>
          <EmptyState title="Nothing here yet" body="Playful empty copy goes here." />
        </Card>
        <Card padded={false}>
          <ErrorState onRetry={() => {}} />
        </Card>
      </Section>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="label" color="stone">
        {title}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
});
