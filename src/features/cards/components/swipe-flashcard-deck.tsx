import * as Speech from 'expo-speech';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spacing } from '@/constants/theme';
import type { Flashcard } from '@/db/types';
import { useSpeechPreference } from '@/features/speech/speech-preference-context';
import { useTheme } from '@/hooks/use-theme';
import { triggerHaptic, triggerReviewHaptic } from '@/lib/haptics';

type SwipeDirection = -1 | 1;

type SwipeFlashcardDeckProps = {
  cards: Flashcard[];
  immersive?: boolean;
  onEditCard?: (card: Flashcard) => void;
  topLeft?: ReactNode;
  topRight?: ReactNode;
};

type AnswerButtonProps = {
  interval: string;
  label: string;
  onPress: () => void;
  tone: 'again' | 'hard' | 'good' | 'easy';
};

type ReviewGrade = 'again' | 'hard' | 'good' | 'easy';
type ToolIconName = 'pencil' | 'speaker';

const SWIPE_THRESHOLD = 76;
const SWIPE_EXIT_DISTANCE = 520;

export function SwipeFlashcardDeck({
  cards,
  immersive = false,
  onEditCard,
  topLeft,
  topRight,
}: SwipeFlashcardDeckProps) {
  const theme = useTheme();
  const { speechOptions } = useSpeechPreference();
  const [queue, setQueue] = useState(cards);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [againCount, setAgainCount] = useState(0);
  const [easyCount, setEasyCount] = useState(0);
  const [goodCount, setGoodCount] = useState(0);
  const [hardCount, setHardCount] = useState(0);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const flipProgress = useSharedValue(0);

  const currentCard = queue[0];
  const currentCardIndex = currentCard
    ? cards.findIndex((card) => card.id === currentCard.id)
    : -1;
  const currentPosition = currentCardIndex >= 0 ? currentCardIndex + 1 : cards.length;

  useEffect(() => {
    return () => {
      void Speech.stop();
    };
  }, []);

  function getVisibleSpeechText(card: Flashcard) {
    if (!isFlipped) {
      return card.front;
    }

    return card.hint ? `${card.back}. Hint: ${card.hint}` : card.back;
  }

  async function speakVisibleSide() {
    if (!currentCard) {
      return;
    }

    const text = getVisibleSpeechText(currentCard).trim();

    if (!text) {
      return;
    }

    await Speech.stop();
    setIsSpeaking(true);

    Speech.speak(text.slice(0, Speech.maxSpeechInputLength), {
      ...speechOptions,
      rate: 0.92,
      onDone: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
      onStopped: () => setIsSpeaking(false),
    });
  }

  function resetMotion() {
    void Speech.stop();
    setIsSpeaking(false);
    translateX.value = 0;
    translateY.value = 0;
    flipProgress.value = 0;
    setIsFlipped(false);
  }

  function resetSession() {
    setQueue(cards);
    setAgainCount(0);
    setEasyCount(0);
    setGoodCount(0);
    setHardCount(0);
    resetMotion();
  }

  function completeReview(grade: ReviewGrade) {
    setQueue((currentQueue) => {
      if (currentQueue.length === 0) {
        return currentQueue;
      }

      const [card, ...rest] = currentQueue;

      if (grade === 'again') {
        return [...rest, card];
      }

      return rest;
    });

    if (grade === 'again') {
      setAgainCount((count) => count + 1);
    } else if (grade === 'hard') {
      setHardCount((count) => count + 1);
    } else if (grade === 'good') {
      setGoodCount((count) => count + 1);
    } else {
      setEasyCount((count) => count + 1);
    }

    resetMotion();
  }

  function animateReview(grade: ReviewGrade) {
    triggerReviewHaptic(grade);

    if (grade === 'again') {
      translateY.value = withTiming(180, { duration: 170 }, (finished) => {
        if (finished) {
          runOnJS(completeReview)(grade);
        }
      });

      return;
    }

    if (grade === 'good') {
      translateY.value = withTiming(-180, { duration: 170 }, (finished) => {
        if (finished) {
          runOnJS(completeReview)(grade);
        }
      });

      return;
    }

    const direction: SwipeDirection = grade === 'hard' ? 1 : -1;
    translateX.value = withTiming(direction * SWIPE_EXIT_DISTANCE, { duration: 180 }, (finished) => {
      if (finished) {
        runOnJS(completeReview)(grade);
      }
    });
  }

  function toggleFlip() {
    void Speech.stop();
    setIsSpeaking(false);
    const nextFlipped = !isFlipped;
    setIsFlipped(nextFlipped);
    flipProgress.value = withTiming(nextFlipped ? 1 : 0, { duration: 240 });
  }

  function handleCardPressIn() {
    if (!isFlipped) {
      triggerHaptic('selection');
    }
  }

  function handleCardPress() {
    if (!isFlipped) {
      toggleFlip();
      return;
    }

    animateReview('good');
  }

  const panGesture = Gesture.Pan()
    .enabled(isFlipped)
    .activeOffsetX([-14, 14])
    .failOffsetY([-80, 80])
    .onUpdate((event) => {
      translateX.value = event.translationX;
    })
    .onEnd((event) => {
      const shouldSwipe =
        Math.abs(event.translationX) > SWIPE_THRESHOLD || Math.abs(event.velocityX) > 700;

      if (!shouldSwipe) {
        translateX.value = withSpring(0);
        return;
      }

      const grade: ReviewGrade = event.translationX > 0 ? 'hard' : 'easy';
      const direction: SwipeDirection = grade === 'hard' ? 1 : -1;
      runOnJS(triggerReviewHaptic)(grade);
      translateX.value = withTiming(direction * SWIPE_EXIT_DISTANCE, { duration: 180 }, (finished) => {
        if (finished) {
          runOnJS(completeReview)(grade);
        }
      });
    });

  const shellStyle = useAnimatedStyle(() => {
    const rotate = interpolate(translateX.value, [-220, 0, 220], [-8, 0, 8]);

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotateZ: `${rotate}deg` },
      ],
    };
  });

  const frontStyle = useAnimatedStyle(() => ({
    opacity: flipProgress.value < 0.5 ? 1 : 0,
    transform: [
      { perspective: 1000 },
      { rotateY: `${interpolate(flipProgress.value, [0, 1], [0, 180])}deg` },
    ],
  }));

  const backStyle = useAnimatedStyle(() => ({
    opacity: flipProgress.value >= 0.5 ? 1 : 0,
    transform: [
      { perspective: 1000 },
      { rotateY: `${interpolate(flipProgress.value, [0, 1], [180, 360])}deg` },
    ],
  }));

  const easyBadgeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-120, -40, 0], [1, 0.25, 0]),
  }));

  const hardBadgeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, 40, 120], [0, 0.25, 1]),
  }));

  const answerActionsStyle = useAnimatedStyle(() => ({
    opacity: flipProgress.value,
    transform: [{ translateY: interpolate(flipProgress.value, [0, 1], [12, 0]) }],
  }));

  if (!currentCard) {
    return (
      <ThemedView style={[styles.container, immersive && styles.immersiveContainer]}>
        {immersive ? (
          <TopBar topLeft={topLeft} topRight={topRight}>
            Done
          </TopBar>
        ) : null}
        <Card style={styles.doneCard}>
          <ThemedText type="smallBold">Session complete</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Hard: {hardCount} · Good: {goodCount} · Easy: {easyCount} · Again: {againCount}
          </ThemedText>
          <Button variant="secondary" onPress={resetSession}>
            Study again
          </Button>
        </Card>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={[styles.container, immersive && styles.immersiveContainer]}>
      {immersive ? (
        <TopBar topLeft={topLeft} topRight={topRight}>
          {currentPosition}/{cards.length}
        </TopBar>
      ) : (
        <ThemedView style={styles.header}>
          <ThemedView>
            <ThemedText type="smallBold">Review cards</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Tap to reveal. On answer: tap Good, swipe left Easy, right Hard.
            </ThemedText>
          </ThemedView>
          <ThemedText type="small" themeColor="textSecondary">
            {currentPosition}/{cards.length}
          </ThemedText>
        </ThemedView>
      )}

      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.cardShell, immersive && styles.immersiveCardShell, shellStyle]}>
          <Pressable
            onPress={handleCardPress}
            onPressIn={handleCardPressIn}
            style={styles.cardPressable}>
            <Animated.View style={[styles.swipeBadge, styles.easyBadge, easyBadgeStyle]}>
              <ThemedText type="smallBold" style={styles.badgeText}>
                Easy
              </ThemedText>
            </Animated.View>
            <Animated.View style={[styles.swipeBadge, styles.hardBadge, hardBadgeStyle]}>
              <ThemedText type="smallBold" style={styles.badgeText}>
                Hard
              </ThemedText>
            </Animated.View>

            <Animated.View
              style={[
                styles.face,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                frontStyle,
              ]}>
              <ThemedText type="smallBold" style={{ color: theme.warning }}>
                Question
              </ThemedText>
              <ThemedText
                style={[
                  styles.cardText,
                  { color: theme.text },
                  immersive && styles.immersiveCardText,
                ]}>
                {currentCard.front}
              </ThemedText>
            </Animated.View>

            <Animated.View
              style={[
                styles.face,
                { backgroundColor: theme.primarySoft, borderColor: theme.primaryBorder },
                backStyle,
              ]}>
              <ThemedText type="smallBold" style={{ color: theme.primary }}>
                Answer
              </ThemedText>
              <ThemedText
                style={[
                  styles.cardText,
                  { color: theme.text },
                  immersive && styles.immersiveCardText,
                ]}>
                {currentCard.back}
              </ThemedText>
              {currentCard.hint ? (
                <ThemedText type="small" themeColor="textSecondary" style={styles.hintText}>
                  Hint: {currentCard.hint}
                </ThemedText>
              ) : null}
            </Animated.View>
          </Pressable>

          <View style={styles.cardToolStack}>
            <ToolButton
              active={isSpeaking}
              iconName="speaker"
              label={`Read ${isFlipped ? 'answer' : 'question'} aloud`}
              onPress={speakVisibleSide}
            />
            {onEditCard ? (
              <ToolButton
                iconName="pencil"
                label="Edit current card"
                onPress={() => onEditCard(currentCard)}
              />
            ) : null}
          </View>
        </Animated.View>
      </GestureDetector>

      <Animated.View
        pointerEvents={isFlipped ? 'auto' : 'none'}
        style={[styles.answerActions, answerActionsStyle]}>
        <AnswerButton
          label="Again"
          interval="1M"
          onPress={() => animateReview('again')}
          tone="again"
        />
        <AnswerButton
          label="Hard"
          interval="10M"
          onPress={() => animateReview('hard')}
          tone="hard"
        />
        <AnswerButton
          label="Good"
          interval="1d"
          onPress={() => animateReview('good')}
          tone="good"
        />
        <AnswerButton
          label="Easy"
          interval="4d"
          onPress={() => animateReview('easy')}
          tone="easy"
        />
      </Animated.View>
    </ThemedView>
  );
}

function TopBar({
  children,
  topLeft,
  topRight,
}: {
  children: ReactNode;
  topLeft?: ReactNode;
  topRight?: ReactNode;
}) {
  return (
    <ThemedView style={styles.topBar}>
      <ThemedView style={styles.topSlot}>{topLeft}</ThemedView>
      <ThemedView style={styles.progressPill}>
        <ThemedText type="smallBold">{children}</ThemedText>
      </ThemedView>
      <ThemedView style={[styles.topSlot, styles.topSlotEnd]}>{topRight}</ThemedView>
    </ThemedView>
  );
}

function ToolButton({
  active = false,
  iconName,
  label,
  onPress,
}: {
  active?: boolean;
  iconName: ToolIconName;
  label: string;
  onPress: () => void;
}) {
  const theme = useTheme();

  function handlePress() {
    triggerHaptic('tap');
    onPress();
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={handlePress}
      style={({ pressed }) => [
        styles.toolButton,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        active && { backgroundColor: theme.primarySoft, borderColor: theme.primaryBorder },
        pressed && styles.toolButtonPressed,
      ]}>
      <ToolIcon active={active} name={iconName} />
    </Pressable>
  );
}

function ToolIcon({ active, name }: { active: boolean; name: ToolIconName }) {
  const theme = useTheme();

  return (
    <Text style={[styles.toolIconText, { color: active ? theme.primary : theme.text }]}>
      {name === 'speaker' ? '🔊' : '✏'}
    </Text>
  );
}

function AnswerButton({ interval, label, onPress, tone }: AnswerButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.answerButton, styles[tone], pressed && styles.answerPressed]}>
      <ThemedText type="smallBold" style={styles.answerInterval}>
        {interval}
      </ThemedText>
      <ThemedText type="smallBold" style={styles.answerLabel}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.three,
  },
  immersiveContainer: {
    flex: 1,
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'space-between',
  },
  topSlot: {
    flex: 1,
  },
  topSlotEnd: {
    alignItems: 'flex-end',
  },
  progressPill: {
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: Spacing.three,
    justifyContent: 'space-between',
  },
  cardShell: {
    height: 280,
  },
  immersiveCardShell: {
    flex: 1,
    minHeight: 420,
  },
  cardPressable: {
    flex: 1,
  },
  cardToolStack: {
    gap: Spacing.two,
    position: 'absolute',
    right: Spacing.three,
    top: Spacing.three,
    zIndex: 4,
  },
  toolButton: {
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  toolButtonPressed: {
    opacity: 0.75,
  },
  toolIconText: {
    fontSize: 22,
    lineHeight: 24,
    textAlign: 'center',
  },
  face: {
    alignItems: 'center',
    backfaceVisibility: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    bottom: 0,
    gap: Spacing.three,
    justifyContent: 'center',
    left: 0,
    padding: Spacing.four,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  cardText: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
    textAlign: 'center',
  },
  immersiveCardText: {
    fontSize: 28,
    lineHeight: 38,
  },
  hintText: {
    textAlign: 'center',
  },
  swipeBadge: {
    borderRadius: 8,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    position: 'absolute',
    top: Spacing.three,
    zIndex: 2,
  },
  easyBadge: {
    backgroundColor: '#15803D',
    left: Spacing.three,
  },
  hardBadge: {
    backgroundColor: '#B45309',
    right: Spacing.three,
  },
  badgeText: {
    color: '#ffffff',
  },
  answerActions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  answerButton: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    justifyContent: 'center',
    minHeight: 58,
    paddingVertical: Spacing.two,
  },
  answerPressed: {
    opacity: 0.75,
  },
  again: {
    backgroundColor: '#F04438',
  },
  hard: {
    backgroundColor: '#B45309',
  },
  good: {
    backgroundColor: '#15803D',
  },
  easy: {
    backgroundColor: '#047857',
  },
  answerInterval: {
    color: '#ffffff',
    fontSize: 13,
    lineHeight: 18,
  },
  answerLabel: {
    color: '#ffffff',
  },
  doneCard: {
    alignItems: 'stretch',
  },
});
