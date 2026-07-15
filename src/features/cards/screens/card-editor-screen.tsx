import { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { AppTextInput } from '@/components/ui/text-input';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { CardInput } from '@/db/repositories/cards';
import type { Flashcard } from '@/db/types';

type CardEditorScreenProps = {
  card?: Flashcard | null;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (input: CardInput) => Promise<void>;
};

export function CardEditorScreen({ card, isSaving, onCancel, onSubmit }: CardEditorScreenProps) {
  const [front, setFront] = useState(card?.front ?? '');
  const [back, setBack] = useState(card?.back ?? '');
  const [hint, setHint] = useState(card?.hint ?? '');
  const [errorMessage, setErrorMessage] = useState('');
  const actionLabel = useMemo(() => (card ? 'Save changes' : 'Create card'), [card]);

  async function handleSubmit() {
    const trimmedFront = front.trim();
    const trimmedBack = back.trim();

    if (!trimmedFront || !trimmedBack) {
      setErrorMessage('Front and back are required.');
      return;
    }

    setErrorMessage('');
    await onSubmit({
      front: trimmedFront,
      back: trimmedBack,
      hint,
    });
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="smallBold">{card ? 'Edit card' : 'New card'}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Add the prompt, answer, and an optional hint.
        </ThemedText>
      </ThemedView>

      <AppTextInput
        label="Front"
        value={front}
        onChangeText={setFront}
        placeholder="What is active recall?"
        multiline
        style={styles.multiline}
      />
      <AppTextInput
        label="Back"
        value={back}
        onChangeText={setBack}
        placeholder="Retrieving information from memory without looking at notes."
        multiline
        style={styles.multiline}
      />
      <AppTextInput
        label="Hint"
        value={hint}
        onChangeText={setHint}
        placeholder="Optional"
        multiline
        style={styles.hintInput}
      />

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
  multiline: {
    minHeight: 96,
    paddingTop: Spacing.two,
    textAlignVertical: 'top',
  },
  hintInput: {
    minHeight: 72,
    paddingTop: Spacing.two,
    textAlignVertical: 'top',
  },
  actions: {
    gap: Spacing.two,
  },
});
