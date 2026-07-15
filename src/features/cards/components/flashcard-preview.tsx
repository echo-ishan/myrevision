import { StyleSheet } from 'react-native';

import { Card } from '@/components/ui/card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { Flashcard } from '@/db/types';

type FlashcardPreviewProps = {
  card: Flashcard;
};

export function FlashcardPreview({ card }: FlashcardPreviewProps) {
  return (
    <Card>
      <ThemedView style={styles.section}>
        <ThemedText type="smallBold">Front</ThemedText>
        <ThemedText>{card.front}</ThemedText>
      </ThemedView>

      <ThemedView type="border" style={styles.divider} />

      <ThemedView style={styles.section}>
        <ThemedText type="smallBold">Back</ThemedText>
        <ThemedText themeColor="textSecondary">{card.back}</ThemedText>
      </ThemedView>

      {card.hint ? (
        <ThemedText type="small" themeColor="textSecondary">
          Hint: {card.hint}
        </ThemedText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.one,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
});
