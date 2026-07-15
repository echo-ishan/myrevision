import type { CardInput } from '@/db/repositories/cards';
import { CardEditorScreen } from '@/features/cards/screens/card-editor-screen';

type CreateCardFormProps = {
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (input: CardInput) => Promise<void>;
};

export function CreateCardForm(props: CreateCardFormProps) {
  return <CardEditorScreen {...props} />;
}
