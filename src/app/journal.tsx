import { AppText, BackButton, Card, EmptyState, Screen, ScreenHeader } from '@/components/ui';

export default function JournalScreen() {
  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="Journal" />}>
      <Card tone="lilac" style={{ gap: 4 }}>
        <AppText variant="cardTitle" color="garnetDeep">
          Just for you
        </AppText>
        <AppText color="textSecondary">
          Your journal is always private. Nobody else can ever see it.
        </AppText>
      </Card>
      <EmptyState title="A blank page, all yours" body="Daily prompts and notes land here soon." />
    </Screen>
  );
}
