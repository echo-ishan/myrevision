import { Modal, StyleSheet } from 'react-native';

import { Card } from '@/components/ui/card';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { Deck } from '@/db/types';
import type { DeckInput } from '@/db/repositories/decks';
import { EditDeckScreen } from '@/features/decks/screens/edit-deck-screen';

type CreateDeckModalProps = {
  deck?: Deck | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (input: DeckInput) => Promise<void>;
  visible: boolean;
};

export function CreateDeckModal({ deck, isSaving, onClose, onSubmit, visible }: CreateDeckModalProps) {
  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <ThemedView style={styles.backdrop}>
        <Card style={styles.content}>
          <EditDeckScreen
            deck={deck}
            isSaving={isSaving}
            onCancel={onClose}
            onSubmit={onSubmit}
          />
        </Card>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: Spacing.three,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  content: {
    maxHeight: '92%',
  },
});
