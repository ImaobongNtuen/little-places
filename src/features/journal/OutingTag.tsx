import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AppText, Tappable } from '@/components/ui';
import { MapPin } from '@/components/ui/icons';
import { useMemories } from '@/features/memories/MemoriesContext';
import { colors, radii } from '@/theme';

/** The outing a private journal note is about. Tapping it opens that memory. */
export function OutingTag({ memoryId }: { memoryId: string | null }) {
  const { getMemory } = useMemories();
  const memory = memoryId ? getMemory(memoryId) : undefined;
  if (!memory) return null;
  return (
    <Tappable
      onPress={() => router.push(`/memories/${memory.id}`)}
      accessibilityLabel={`About ${memory.title}. Open memory`}
      hitSlop={8}
      style={styles.tag}
    >
      <MapPin size={12} color={colors.primaryInk} strokeWidth={2} />
      <AppText variant="label" color="primaryInk" numberOfLines={1} style={styles.text}>
        {memory.title}
      </AppText>
    </Tappable>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    maxWidth: '100%',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
  },
  text: { flexShrink: 1 },
});
