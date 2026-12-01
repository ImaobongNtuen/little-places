import { Camera } from '@/components/ui/icons';
import {
  EmptyState,
  Fab,
  JournalButton,
  Screen,
  ScreenHeader,
  StickerLabel,
} from '@/components/ui';

export default function MemoriesScreen() {
  return (
    <Screen
      header={<ScreenHeader title="Memories" right={<JournalButton />} />}
      overlay={<Fab label="Log a memory" icon={Camera} accessibilityHint="Coming soon" />}
    >
      <StickerLabel text="0 little adventures so far" tone="blush" tilt={2} />
      <EmptyState
        title="Your first little adventure is out there"
        body="When you do something fun, log it here. It stays just for you unless you choose to share."
      />
    </Screen>
  );
}
