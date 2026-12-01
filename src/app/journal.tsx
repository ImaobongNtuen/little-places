import {
  AppText,
  BackButton,
  Card,
  EmptyState,
  Screen,
  ScreenHeader,
  StickerLabel,
} from '@/components/ui';
import { spacing } from '@/theme';

export default function JournalScreen() {
  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="Journal" />}>
      <Card tone="blush" shadow="sm">
        <StickerLabel text="Just for you" tilt={-2} />
        <AppText style={{ marginTop: spacing.sm }}>
          Your journal is always private. Nobody else can ever see it.
        </AppText>
      </Card>
      <EmptyState title="A blank page, all yours" body="Daily prompts and notes land here soon." />
    </Screen>
  );
}
