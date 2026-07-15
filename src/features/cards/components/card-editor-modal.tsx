import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet } from 'react-native';

import { Card } from '@/components/ui/card';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { CardInput } from '@/db/repositories/cards';
import type { Flashcard } from '@/db/types';
import { CreateCardForm } from '@/features/cards/components/create-card-form';
import { EditCardForm } from '@/features/cards/components/edit-card-form';

type CardEditorModalProps = {
  card?: Flashcard | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (input: CardInput) => Promise<void>;
  visible: boolean;
};

export function CardEditorModal({
  card,
  isSaving,
  onClose,
  onSubmit,
  visible,
}: CardEditorModalProps) {
  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <ThemedView style={styles.backdrop}>
          <ScrollView
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}>
            <Card style={styles.content}>
              {card ? (
                <EditCardForm
                  card={card}
                  isSaving={isSaving}
                  onCancel={onClose}
                  onSubmit={onSubmit}
                />
              ) : (
                <CreateCardForm isSaving={isSaving} onCancel={onClose} onSubmit={onSubmit} />
              )}
            </Card>
          </ScrollView>
        </ThemedView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    padding: Spacing.three,
  },
  content: {
    alignSelf: 'stretch',
  },
});
