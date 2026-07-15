import { useLocalSearchParams } from 'expo-router';

import { DeckReviewScreen } from '@/features/cards/screens/deck-review-screen';

export default function DeckReviewRoute() {
  const { deckId } = useLocalSearchParams<{ deckId: string }>();

  return <DeckReviewScreen deckId={deckId} />;
}
