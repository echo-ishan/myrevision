import { Pressable, StyleSheet } from 'react-native';

import { Card } from '@/components/ui/card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { Deck } from '@/db/types';
import { triggerHaptic } from '@/lib/haptics';

type DeckCardProps = {
  deck: Deck;
  onPress: (deck: Deck) => void;
};

export function DeckCard({ deck, onPress }: DeckCardProps) {
  const cardCount = deck.card_count ?? 0;

  function handlePress() {
    onPress(deck);
  }

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={() => triggerHaptic('selection')}
      style={({ pressed }) => pressed && styles.pressed}>
      <Card style={styles.card}>
        <ThemedView style={[styles.colorSwatch, { backgroundColor: deck.color }]} />
        <ThemedView style={styles.copy}>
          <ThemedText type="smallBold">{deck.title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
            {deck.description || 'No description'}
          </ThemedText>
        </ThemedView>
        <ThemedText type="small" themeColor="textSecondary">
          {cardCount} {cardCount === 1 ? 'card' : 'cards'}
        </ThemedText>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.75,
  },
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
  },
  colorSwatch: {
    borderRadius: 8,
    height: 44,
    width: 10,
  },
  copy: {
    flex: 1,
    gap: Spacing.one,
  },
});
