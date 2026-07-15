import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Spacing } from '@/constants/theme';
import type { CardInput } from '@/db/repositories/cards';
import { createCard, listCards, updateCard } from '@/db/repositories/cards';
import { getDeck } from '@/db/repositories/decks';
import type { Deck, Flashcard } from '@/db/types';
import { useAuth } from '@/features/auth/auth-context';
import { getAuthErrorMessage } from '@/features/auth/auth-errors';
import { CardEditorModal } from '@/features/cards/components/card-editor-modal';
import { SwipeFlashcardDeck } from '@/features/cards/components/swipe-flashcard-deck';
import { useTheme } from '@/hooks/use-theme';

type DeckReviewScreenProps = {
  deckId: string;
};

export function DeckReviewScreen({ deckId }: DeckReviewScreenProps) {
  const router = useRouter();
  const { user } = useAuth();
  const theme = useTheme();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadReviewDeck() {
      try {
        const [nextDeck, nextCards] = await Promise.all([getDeck(deckId), listCards(deckId)]);

        if (!isMounted) {
          return;
        }

        setDeck(nextDeck);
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

    void loadReviewDeck();

    return () => {
      isMounted = false;
    };
  }, [deckId]);

  async function handleCreateCard(input: CardInput) {
    if (!user) {
      setErrorMessage('You need to be signed in to create cards.');
      return;
    }

    setIsSaving(true);

    try {
      const card = await createCard(user.id, deckId, input);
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

  const topLeft = (
    <Button haptic="back" variant="ghost" onPress={() => router.back()} style={styles.topButton}>
      Back
    </Button>
  );

  const topRight = (
    <Button
      variant="secondary"
      onPress={() => setIsCreateModalVisible(true)}
      style={styles.topButton}>
      New
    </Button>
  );

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        {isLoading ? (
          <ThemedView style={styles.centerContent}>
            <ActivityIndicator color={theme.primary} />
            <ThemedText type="small" themeColor="textSecondary">
              Loading cards
            </ThemedText>
          </ThemedView>
        ) : null}

        {!isLoading && errorMessage ? (
          <ThemedView style={styles.centerContent}>
            <ThemedText type="smallBold">{deck?.title ?? 'Deck'}</ThemedText>
            <ThemedText type="small" themeColor="danger" style={styles.error}>
              {errorMessage}
            </ThemedText>
            <Button haptic="back" variant="secondary" onPress={() => router.back()}>
              Back to decks
            </Button>
          </ThemedView>
        ) : null}

        {!isLoading && !errorMessage && cards.length === 0 ? (
          <ThemedView style={styles.emptyLayout}>
            <ThemedView style={styles.topBar}>
              <ThemedView style={styles.topSlot}>{topLeft}</ThemedView>
              <ThemedView style={styles.progressPill}>
                <ThemedText type="smallBold">0/0</ThemedText>
              </ThemedView>
              <ThemedView style={[styles.topSlot, styles.topSlotEnd]}>{topRight}</ThemedView>
            </ThemedView>

            <ThemedView style={styles.emptyContent}>
              <EmptyState
                title="No cards yet"
                description={`Add the first flashcard${deck ? ` to ${deck.title}` : ''}.`}
                actionLabel="Create card"
                onAction={() => setIsCreateModalVisible(true)}
              />
            </ThemedView>
          </ThemedView>
        ) : null}

        {!isLoading && !errorMessage && cards.length > 0 ? (
          <SwipeFlashcardDeck
            key={cards.map((card) => `${card.id}:${card.updated_at}`).join('|')}
            cards={cards}
            immersive
            onEditCard={setEditingCard}
            topLeft={topLeft}
            topRight={topRight}
          />
        ) : null}
      </SafeAreaView>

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
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    padding: Spacing.three,
  },
  centerContent: {
    alignItems: 'center',
    flex: 1,
    gap: Spacing.two,
    justifyContent: 'center',
  },
  error: {
    textAlign: 'center',
  },
  emptyLayout: {
    flex: 1,
    gap: Spacing.three,
  },
  emptyContent: {
    flex: 1,
    justifyContent: 'center',
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'space-between',
  },
  topSlot: {
    flex: 1,
  },
  topSlotEnd: {
    alignItems: 'flex-end',
  },
  progressPill: {
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  topButton: {
    minHeight: 36,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
});
