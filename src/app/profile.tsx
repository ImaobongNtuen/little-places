import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { User } from '@/components/ui/icons';
import { AppText, BackButton, Button, Card, Screen, ScreenHeader } from '@/components/ui';
import { borders, colors, spacing } from '@/theme';

export default function ProfileScreen() {
  return (
    <Screen withTabBar={false} header={<ScreenHeader left={<BackButton />} title="You" />}>
      <Card style={styles.card}>
        <View style={styles.avatar}>
          <User size={36} color={colors.ink} strokeWidth={2} />
        </View>
        <AppText variant="h2">Guest</AppText>
        <AppText color="stone" align="center">
          Sign-up, your handle and settings arrive in a later build.
        </AppText>
      </Card>

      {__DEV__ && (
        <Button
          label="Open the sticker sheet (dev)"
          variant="secondary"
          onPress={() => router.push('/sticker-sheet')}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: spacing.xs },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.sky,
    borderWidth: borders.width,
    borderColor: borders.color,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
});
