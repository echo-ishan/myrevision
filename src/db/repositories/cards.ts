import type { Flashcard } from '@/db/types';
import { supabase } from '@/lib/supabase';

export type CardInput = {
  back: string;
  front: string;
  hint: string;
};

export async function listCards(deckId: string) {
  const { data, error } = await supabase
    .from('cards')
    .select('*')
    .eq('deck_id', deckId)
    .is('archived_at', null)
    .order('created_at', { ascending: false })
    .returns<Flashcard[]>();

  if (error) {
    throw error;
  }

  return data;
}

export async function createCard(userId: string, deckId: string, input: CardInput) {
  const { data, error } = await supabase
    .from('cards')
    .insert({
      user_id: userId,
      deck_id: deckId,
      front: input.front.trim(),
      back: input.back.trim(),
      hint: input.hint.trim(),
    })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error('Card was not created.');
  }

  return data as Flashcard;
}

export async function updateCard(cardId: string, input: CardInput) {
  const { data, error } = await supabase
    .from('cards')
    .update({
      front: input.front.trim(),
      back: input.back.trim(),
      hint: input.hint.trim(),
    })
    .eq('id', cardId)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error('Card was not updated.');
  }

  return data as Flashcard;
}

export async function archiveCard(cardId: string) {
  const { error } = await supabase
    .from('cards')
    .update({ archived_at: new Date().toISOString() })
    .eq('id', cardId);

  if (error) {
    throw error;
  }
}
