import { Alert, StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Header } from '@/components/ui/header';
import { Screen } from '@/components/ui/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { Deck } from '@/db/types';
import { CardListScreen } from '@/features/cards/screens/card-list-screen';

type DeckDetailScreenProps = {
  deck: Deck;
  onBack: () => void;
  onDelete: (deck: Deck) => void;
  onEdit: (deck: Deck) => void;
};

export function DeckDetailScreen({ deck, onBack, onDelete, onEdit }: DeckDetailScreenProps) {
  function confirmDelete() {
    Alert.alert('Delete deck?', `This will delete "${deck.title}".`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(deck) },
    ]);
  }

  return (
    <Screen>
      <Header eyebrow="Deck" title={deck.title} subtitle={deck.description || 'No description'} />

      <ThemedView style={[styles.swatch, { backgroundColor: deck.color }]} />

      <Card>
        <ThemedText type="smallBold">Deck summary</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Add, edit, and remove flashcards inside this deck.
        </ThemedText>
      </Card>

      <CardListScreen deck={deck} />

      <ThemedView style={styles.actions}>
        <Button variant="secondary" onPress={onBack}>
          Back to decks
        </Button>
        <Button onPress={() => onEdit(deck)}>Edit deck</Button>
        <Button variant="ghost" onPress={confirmDelete}>
          Delete deck
        </Button>
      </ThemedView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  swatch: {
    borderRadius: 8,
    height: 8,
  },
  actions: {
    gap: Spacing.two,
  },
});
