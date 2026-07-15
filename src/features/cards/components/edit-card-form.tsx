import type { CardInput } from '@/db/repositories/cards';
import type { Flashcard } from '@/db/types';
import { CardEditorScreen } from '@/features/cards/screens/card-editor-screen';

type EditCardFormProps = {
  card: Flashcard;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (input: CardInput) => Promise<void>;
};

export function EditCardForm(props: EditCardFormProps) {
  return <CardEditorScreen {...props} />;
}
