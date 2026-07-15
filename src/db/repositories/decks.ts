import type { Deck } from '@/db/types';
import { supabase } from '@/lib/supabase';

type CardDeckRow = {
  deck_id: string;
};

export type DeckInput = {
  color: string;
  description: string;
  title: string;
};

export async function listDecks() {
  const { data, error } = await supabase
    .from('decks')
    .select('*')
    .order('created_at', { ascending: false })
    .returns<Deck[]>();

  if (error) {
    throw error;
  }

  if (data.length === 0) {
    return data;
  }

  const deckIds = data.map((deck) => deck.id);
  const { data: cardRows, error: cardError } = await supabase
    .from('cards')
    .select('deck_id')
    .in('deck_id', deckIds)
    .is('archived_at', null)
    .returns<CardDeckRow[]>();

  if (cardError) {
    throw cardError;
  }

  const countsByDeckId = new Map<string, number>();

  for (const row of cardRows) {
    countsByDeckId.set(row.deck_id, (countsByDeckId.get(row.deck_id) ?? 0) + 1);
  }

  return data.map((deck) => ({
    ...deck,
    card_count: countsByDeckId.get(deck.id) ?? 0,
  }));
}

export async function getDeck(deckId: string) {
  const { data, error } = await supabase.from('decks').select('*').eq('id', deckId).single();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error('Deck was not found.');
  }

  return data as Deck;
}

export async function createDeck(userId: string, input: DeckInput) {
  const { data, error } = await supabase
    .from('decks')
    .insert({
      user_id: userId,
      title: input.title.trim(),
      description: input.description.trim(),
      color: input.color,
    })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error('Deck was not created.');
  }

  return data as Deck;
}

export async function updateDeck(deckId: string, input: DeckInput) {
  const { data, error } = await supabase
    .from('decks')
    .update({
      title: input.title.trim(),
      description: input.description.trim(),
      color: input.color,
    })
    .eq('id', deckId)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error('Deck was not updated.');
  }

  return data as Deck;
}

export async function deleteDeck(deckId: string) {
  const { error } = await supabase.from('decks').delete().eq('id', deckId);

  if (error) {
    throw error;
  }
}
