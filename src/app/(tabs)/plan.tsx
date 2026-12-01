import { EmptyState, Fab, ProfileButton, Screen, ScreenHeader } from '@/components/ui';

export default function PlanScreen() {
  return (
    <Screen
      header={<ScreenHeader title="Plan" right={<ProfileButton />} />}
      overlay={<Fab label="New plan" accessibilityHint="Coming soon" />}
    >
      <EmptyState
        title="Free as a bird"
        body="No plans yet. When something looks fun, pop it in here and we'll keep it handy."
      />
    </Screen>
  );
}
