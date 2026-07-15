import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type SpeechVoicePreference = 'default' | 'female' | 'male';

type SpeechPreferenceContextValue = {
  preference: SpeechVoicePreference;
  selectedVoiceName: string | null;
  setPreference: (preference: SpeechVoicePreference) => void;
  speechOptions: Pick<Speech.SpeechOptions, 'pitch' | 'voice'>;
};

const STORAGE_KEY = 'demo-revise-speech-voice-preference';
const SpeechPreferenceContext = createContext<SpeechPreferenceContextValue | null>(null);

const FEMALE_VOICE_TERMS = [
  'female',
  'woman',
  'samantha',
  'karen',
  'moira',
  'tessa',
  'victoria',
  'allison',
  'ava',
  'susan',
  'zira',
  'aria',
  'jenny',
  'natasha',
  'sonia',
  'libby',
];

const MALE_VOICE_TERMS = [
  'male',
  'man',
  'alex',
  'daniel',
  'fred',
  'tom',
  'oliver',
  'aaron',
  'arthur',
  'george',
  'david',
  'mark',
  'richard',
  'guy',
  'ryan',
];

function isSpeechVoicePreference(value: string | null): value is SpeechVoicePreference {
  return value === 'default' || value === 'female' || value === 'male';
}

function hasVoiceTerm(label: string, term: string) {
  return new RegExp(`(^|[^a-z])${term}([^a-z]|$)`, 'i').test(label);
}

function getVoiceScore(voice: Speech.Voice, preference: Exclude<SpeechVoicePreference, 'default'>) {
  const label = `${voice.identifier} ${voice.name}`.toLowerCase();
  const preferredTerms = preference === 'female' ? FEMALE_VOICE_TERMS : MALE_VOICE_TERMS;
  const oppositeTerms = preference === 'female' ? MALE_VOICE_TERMS : FEMALE_VOICE_TERMS;

  if (oppositeTerms.some((term) => hasVoiceTerm(label, term))) {
    return 0;
  }

  const matchedTermIndex = preferredTerms.findIndex((term) => hasVoiceTerm(label, term));

  if (matchedTermIndex < 0) {
    return 0;
  }

  let score = 100 - matchedTermIndex;

  if (voice.language.toLowerCase().startsWith('en')) {
    score += 8;
  }

  if (voice.quality === Speech.VoiceQuality.Enhanced) {
    score += 4;
  }

  return score;
}

function getPreferredVoice(
  voices: Speech.Voice[],
  preference: SpeechVoicePreference,
) {
  if (preference === 'default') {
    return null;
  }

  const matchedVoice = [...voices]
    .map((voice) => ({ score: getVoiceScore(voice, preference), voice }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)[0]?.voice;

  if (matchedVoice) {
    return matchedVoice;
  }

  const englishVoices = voices.filter((voice) => voice.language.toLowerCase().startsWith('en'));
  const candidates = englishVoices.length > 0 ? englishVoices : voices;

  if (candidates.length === 0) {
    return null;
  }

  const sortedCandidates = [...candidates].sort((a, b) =>
    `${a.language} ${a.name} ${a.identifier}`.localeCompare(`${b.language} ${b.name} ${b.identifier}`),
  );

  return preference === 'female' ? sortedCandidates[0] : sortedCandidates.at(-1) ?? null;
}

function getVoiceStylePitch(preference: SpeechVoicePreference) {
  if (preference === 'female') {
    return 1.18;
  }

  if (preference === 'male') {
    return 0.72;
  }

  return undefined;
}

function getVoiceStyleLabel(
  preference: SpeechVoicePreference,
  voice: Speech.Voice | null,
) {
  if (preference === 'default') {
    return null;
  }

  const styleName = preference === 'female' ? 'Female' : 'Male';

  if (!voice) {
    return `${styleName} style`;
  }

  return `${styleName} style · ${voice.name}`;
}

export function SpeechPreferenceProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<SpeechVoicePreference>('default');
  const [voices, setVoices] = useState<Speech.Voice[]>([]);

  useEffect(() => {
    let isMounted = true;

    async function loadPreference() {
      try {
        const storedPreference = await AsyncStorage.getItem(STORAGE_KEY);

        if (isMounted && isSpeechVoicePreference(storedPreference)) {
          setPreferenceState(storedPreference);
        }
      } catch {
        // Keep the default system voice if local storage is unavailable.
      }
    }

    async function loadVoices() {
      try {
        const nextVoices = await Speech.getAvailableVoicesAsync();

        if (isMounted) {
          setVoices(nextVoices);
        }
      } catch {
        if (isMounted) {
          setVoices([]);
        }
      }
    }

    void loadPreference();
    void loadVoices();

    return () => {
      isMounted = false;
    };
  }, []);

  const selectedVoice = useMemo(() => getPreferredVoice(voices, preference), [preference, voices]);

  const speechOptions = useMemo<Pick<Speech.SpeechOptions, 'pitch' | 'voice'>>(() => {
    if (preference === 'default') {
      return {};
    }

    if (selectedVoice) {
      return { pitch: getVoiceStylePitch(preference), voice: selectedVoice.identifier };
    }

    return { pitch: getVoiceStylePitch(preference) };
  }, [preference, selectedVoice]);

  function setPreference(nextPreference: SpeechVoicePreference) {
    setPreferenceState(nextPreference);
    void AsyncStorage.setItem(STORAGE_KEY, nextPreference).catch(() => {});
  }

  const value = useMemo(
    () => ({
      preference,
      selectedVoiceName: getVoiceStyleLabel(preference, selectedVoice),
      setPreference,
      speechOptions,
    }),
    [preference, selectedVoice, speechOptions],
  );

  return (
    <SpeechPreferenceContext.Provider value={value}>
      {children}
    </SpeechPreferenceContext.Provider>
  );
}

export function useSpeechPreference() {
  const context = useContext(SpeechPreferenceContext);

  if (!context) {
    throw new Error('useSpeechPreference must be used inside SpeechPreferenceProvider.');
  }

  return context;
}
