import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, TextField, useToast } from '@/components/ui';
import { LocateFixed } from '@/components/ui/icons';
import { spacing } from '@/theme';

import { placeFromPosition, type Place } from './place';

type Props = {
  /** What's typed in the box. */
  text: string;
  onChangeText: (text: string) => void;
  /** Called when "Use my location" finds a place. */
  onLocated: (place: Place) => void;
};

/**
 * Type any area or city, or tap once to use where you are now. Works anywhere, not one city.
 * Location is asked for only on the tap, read once, never tracked.
 */
export function AreaPicker({ text, onChangeText, onLocated }: Props) {
  const toast = useToast();
  const [locating, setLocating] = useState(false);

  const locate = async () => {
    setLocating(true);
    try {
      const place = await placeFromPosition();
      if (place === 'denied') {
        toast('No problem, just type your area instead');
        return;
      }
      onChangeText(place.area);
      onLocated(place);
    } catch {
      toast('Couldn’t find you just now. Type your area instead?');
    } finally {
      setLocating(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <TextField
        label="Your area or city"
        placeholder="e.g. Yaba, Brooklyn, Accra"
        value={text}
        onChangeText={onChangeText}
        autoCapitalize="words"
        autoCorrect={false}
        returnKeyType="done"
      />
      <AppText variant="small" color="textSecondary" align="center">
        or
      </AppText>
      <Button
        label={locating ? 'Finding you…' : 'Use my location (just once)'}
        icon={LocateFixed}
        variant="secondary"
        fullWidth
        disabled={locating}
        onPress={locate}
      />
      <AppText variant="small" color="textSecondary">
        You can change this any time, like when you travel. We never track your location.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
});
