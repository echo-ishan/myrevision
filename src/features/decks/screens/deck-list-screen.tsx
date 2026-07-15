import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Header } from '@/components/ui/header';
import { Screen } from '@/components/ui/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { Deck } from '@/db/types';
import type { DeckInput } from '@/db/repositories/decks';
import { createDeck, listDecks } from '@/db/repositories/decks';
import { useAuth } from '@/features/auth/auth-context';
import { getAuthErrorMessage } from '@/features/auth/auth-errors';
import { CreateDeckModal } from '@/features/decks/components/create-deck-modal';
import { DeckCard } from '@/features/decks/components/deck-card';
import { useTheme } from '@/hooks/use-theme';

export function DeckListScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const theme = useTheme();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      async function loadInitialDecks() {
        setIsLoading(true);
        setErrorMessage('');

        try {
          const nextDecks = await listDecks();

          if (!isMounted) {
            return;
          }

          setDecks(nextDecks);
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

      void loadInitialDecks();

      return () => {
        isMounted = false;
      };
    }, []),
  );

  async function handleCreateDeck(input: DeckInput) {
    if (!user) {
      setErrorMessage('You need to be signed in to create decks.');
      return;
    }

    setIsSaving(true);

    try {
      const deck = await createDeck(user.id, input);
      setDecks((current) => [deck, ...current]);
      setIsCreateModalVisible(false);
      router.push({ pathname: '/deck/[deckId]', params: { deckId: deck.id } });
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <Screen>
        <Header
          eyebrow="Library"
          title="Decks"
          subtitle="Choose a deck to review cards or manage its flashcards."
          right={
            <Button onPress={() => setIsCreateModalVisible(true)} style={styles.headerButton}>
              New
            </Button>
          }
        />

        {errorMessage ? (
          <ThemedText type="small" themeColor="danger">
            {errorMessage}
          </ThemedText>
        ) : null}

        {isLoading ? (
          <ThemedView style={styles.loading}>
            <ActivityIndicator color={theme.primary} />
            <ThemedText type="small" themeColor="textSecondary">
              Loading decks
            </ThemedText>
          </ThemedView>
        ) : null}

        {!isLoading && decks.length === 0 ? (
          <EmptyState
            title="No decks yet"
            description="Create your first flashcard deck. You can add cards in the next phase."
            actionLabel="Create deck"
            onAction={() => setIsCreateModalVisible(true)}
          />
        ) : null}

        {!isLoading && decks.length > 0 ? (
          <ThemedView style={styles.list}>
            {decks.map((deck) => (
              <DeckCard
                deck={deck}
                key={deck.id}
                onPress={() =>
                  router.push({ pathname: '/deck/[deckId]', params: { deckId: deck.id } })
                }
              />
            ))}
          </ThemedView>
        ) : null}
      </Screen>

      <CreateDeckModal
        isSaving={isSaving}
        onClose={() => setIsCreateModalVisible(false)}
        onSubmit={handleCreateDeck}
        visible={isCreateModalVisible}
      />
    </>
  );
}

const styles = StyleSheet.create({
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
    gap: Spacing.two,
  },
});
