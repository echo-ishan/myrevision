import { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { AppTextInput } from '@/components/ui/text-input';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { Deck } from '@/db/types';
import type { DeckInput } from '@/db/repositories/decks';
import { useTheme } from '@/hooks/use-theme';

const DECK_COLORS = ['#3E6B55', '#9A5B21', '#7A4E9E', '#B42318', '#667085', '#087443'];

type EditDeckScreenProps = {
  deck?: Deck | null;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (input: DeckInput) => Promise<void>;
};

export function EditDeckScreen({ deck, isSaving, onCancel, onSubmit }: EditDeckScreenProps) {
  const theme = useTheme();
  const [title, setTitle] = useState(deck?.title ?? '');
  const [description, setDescription] = useState(deck?.description ?? '');
  const [color, setColor] = useState(deck?.color ?? DECK_COLORS[0]);
  const [errorMessage, setErrorMessage] = useState('');

  const actionLabel = useMemo(() => (deck ? 'Save changes' : 'Create deck'), [deck]);

  async function handleSubmit() {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setErrorMessage('Deck title is required.');
      return;
    }

    setErrorMessage('');
    await onSubmit({
      title: trimmedTitle,
      description,
      color,
    });
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="smallBold">{deck ? 'Edit deck' : 'New deck'}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Keep it simple. Cards come in the next phase.
        </ThemedText>
      </ThemedView>

      <AppTextInput label="Title" value={title} onChangeText={setTitle} placeholder="Biology 101" />
      <AppTextInput
        label="Description"
        value={description}
        onChangeText={setDescription}
        placeholder="Key terms and definitions"
        multiline
        style={styles.descriptionInput}
      />

      <ThemedView style={styles.colorSection}>
        <ThemedText type="smallBold">Color</ThemedText>
        <ThemedView style={styles.colorRow}>
          {DECK_COLORS.map((deckColor) => (
            <Button
              accessibilityLabel={`Use deck color ${deckColor}`}
              key={deckColor}
              onPress={() => setColor(deckColor)}
              style={[
                styles.colorButton,
                { backgroundColor: deckColor },
                color === deckColor && [
                  styles.selectedColorButton,
                  { borderColor: theme.text },
                ],
              ]}
              variant="ghost">
              {color === deckColor ? ' ' : ''}
            </Button>
          ))}
        </ThemedView>
      </ThemedView>

      {errorMessage ? (
        <ThemedText type="small" themeColor="danger">
          {errorMessage}
        </ThemedText>
      ) : null}

      <ThemedView style={styles.actions}>
        <Button variant="secondary" onPress={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button onPress={handleSubmit} isLoading={isSaving}>
          {actionLabel}
        </Button>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.three,
  },
  header: {
    gap: Spacing.one,
  },
  descriptionInput: {
    minHeight: 88,
    paddingTop: Spacing.two,
    textAlignVertical: 'top',
  },
  colorSection: {
    gap: Spacing.two,
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  colorButton: {
    borderRadius: 8,
    minHeight: 36,
    paddingHorizontal: 0,
    paddingVertical: 0,
    width: 36,
  },
  selectedColorButton: {
    borderWidth: 2,
  },
  actions: {
    gap: Spacing.two,
  },
});
