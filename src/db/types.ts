export type Deck = {
  card_count?: number;
  id: string;
  user_id: string;
  title: string;
  description: string;
  color: string;
  created_at: string;
  updated_at: string;
};

export type Flashcard = {
  id: string;
  user_id: string;
  deck_id: string;
  front: string;
  back: string;
  hint: string;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
};
