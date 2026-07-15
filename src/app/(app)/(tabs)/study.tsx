import { EmptyState } from '@/components/ui/empty-state';
import { Header } from '@/components/ui/header';
import { Screen } from '@/components/ui/screen';

export default function StudyScreen() {
  return (
    <Screen>
      <Header
        eyebrow="Review"
        title="Study"
        subtitle="Open a deck from the Decks tab to start reviewing cards."
      />
      <EmptyState
        title="Choose a deck"
        description="Review sessions now live inside each deck so the app opens straight into your library."
      />
    </Screen>
  );
}
