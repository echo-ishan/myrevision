import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { CardInput } from '@/db/repositories/cards';
import { archiveCard, createCard, listCards, updateCard } from '@/db/repositories/cards';
import type { Deck, Flashcard } from '@/db/types';
import { useAuth } from '@/features/auth/auth-context';
import { getAuthErrorMessage } from '@/features/auth/auth-errors';
import { CardEditorModal } from '@/features/cards/components/card-editor-modal';
import { FlashcardPreview } from '@/features/cards/components/flashcard-preview';
import { SwipeFlashcardDeck } from '@/features/cards/components/swipe-flashcard-deck';
import { useTheme } from '@/hooks/use-theme';

type CardListScreenProps = {
  deck: Deck;
};

export function CardListScreen({ deck }: CardListScreenProps) {
  const { user } = useAuth();
  const theme = useTheme();
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadInitialCards() {
      try {
        const nextCards = await listCards(deck.id);

        if (!isMounted) {
          return;
        }

        setCards(nextCards);
      } catch (error) {
        if (isMounted) {
          setErrorMessage(getAuthErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadInitialCards();

    return () => {
      isMounted = false;
    };
  }, [deck.id]);

  async function handleCreateCard(input: CardInput) {
    if (!user) {
      setErrorMessage('You need to be signed in to create cards.');
      return;
    }

    setIsSaving(true);

    try {
      const card = await createCard(user.id, deck.id, input);
      setCards((current) => [card, ...current]);
      setIsCreateModalVisible(false);
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdateCard(input: CardInput) {
    if (!editingCard) {
      return;
    }

    setIsSaving(true);

    try {
      const card = await updateCard(editingCard.id, input);
      setCards((current) => current.map((item) => (item.id === card.id ? card : item)));
      setEditingCard(null);
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  function confirmArchive(card: Flashcard) {
    Alert.alert('Remove card?', 'This archives the card from this deck.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => void handleArchiveCard(card) },
    ]);
  }

  async function handleArchiveCard(card: Flashcard) {
    setIsSaving(true);

    try {
      await archiveCard(card.id);
      setCards((current) => current.filter((item) => item.id !== card.id));
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.headerRow}>
        <ThemedView style={styles.headerCopy}>
          <ThemedText type="smallBold">Cards</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {cards.length} active {cards.length === 1 ? 'card' : 'cards'}
          </ThemedText>
        </ThemedView>
        <Button onPress={() => setIsCreateModalVisible(true)} style={styles.headerButton}>
          New
        </Button>
      </ThemedView>

      {errorMessage ? (
        <ThemedText type="small" themeColor="danger">
          {errorMessage}
        </ThemedText>
      ) : null}

      {isLoading ? (
        <ThemedView style={styles.loading}>
          <ActivityIndicator color={theme.primary} />
          <ThemedText type="small" themeColor="textSecondary">
            Loading cards
          </ThemedText>
        </ThemedView>
      ) : null}

      {!isLoading && cards.length === 0 ? (
        <EmptyState
          title="No cards yet"
          description="Add the first flashcard to this deck."
          actionLabel="Create card"
          onAction={() => setIsCreateModalVisible(true)}
        />
      ) : null}

      {!isLoading && cards.length > 0 ? (
        <ThemedView style={styles.list}>
          <SwipeFlashcardDeck
            key={cards.map((card) => `${card.id}:${card.updated_at}`).join('|')}
            cards={cards}
          />
          <ThemedView style={styles.managementHeader}>
            <ThemedText type="smallBold">Manage cards</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Edit or remove saved cards below.
            </ThemedText>
          </ThemedView>
          {cards.map((card) => (
            <ThemedView key={card.id} style={styles.cardItem}>
              <FlashcardPreview card={card} />
              <ThemedView style={styles.cardActions}>
                <Button variant="secondary" onPress={() => setEditingCard(card)}>
                  Edit
                </Button>
                <Button variant="ghost" onPress={() => confirmArchive(card)} disabled={isSaving}>
                  Remove
                </Button>
              </ThemedView>
            </ThemedView>
          ))}
        </ThemedView>
      ) : null}

      <CardEditorModal
        isSaving={isSaving}
        onClose={() => setIsCreateModalVisible(false)}
        onSubmit={handleCreateCard}
        visible={isCreateModalVisible}
      />
      <CardEditorModal
        card={editingCard}
        isSaving={isSaving}
        onClose={() => setEditingCard(null)}
        onSubmit={handleUpdateCard}
        visible={Boolean(editingCard)}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.three,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
    justifyContent: 'space-between',
  },
  headerCopy: {
    flex: 1,
    gap: Spacing.one,
  },
  headerButton: {
    minHeight: 40,
    paddingHorizontal: Spacing.three,
  },
  loading: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.four,
  },
  list: {
    gap: Spacing.three,
  },
  managementHeader: {
    gap: Spacing.one,
    marginTop: Spacing.two,
  },
  cardItem: {
    gap: Spacing.two,
  },
  cardActions: {
    gap: Spacing.two,
  },
});
