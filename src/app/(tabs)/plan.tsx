import { EmptyState, Fab, ProfileButton, Screen, ScreenHeader } from '@/components/ui';

export default function PlanScreen() {
  return (
    <Screen
      header={<ScreenHeader title="Plan" right={<ProfileButton />} />}
      overlay={<Fab label="New plan" accessibilityHint="Coming soon" />}
    >
      <EmptyState
        title="Nothing planned yet"
        body="When something looks fun, pop it in a plan and we’ll keep it handy."
      />
    </Screen>
  );
}
