import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export type HapticFeedback =
  | 'back'
  | 'error'
  | 'selection'
  | 'success'
  | 'tap'
  | 'warning';

export type ReviewHapticGrade = 'again' | 'hard' | 'good' | 'easy';

function fire(effect: () => Promise<void>) {
  void effect().catch(() => {});
}

function impact(style: Haptics.ImpactFeedbackStyle) {
  return Haptics.impactAsync(style);
}

function notify(type: Haptics.NotificationFeedbackType) {
  return Haptics.notificationAsync(type);
}

function selectionImpact() {
  if (Platform.OS === 'android') {
    return impact(Haptics.ImpactFeedbackStyle.Medium);
  }

  return Haptics.selectionAsync();
}

const hapticEffects: Record<HapticFeedback, () => Promise<void>> = {
  back: () => impact(Haptics.ImpactFeedbackStyle.Medium),
  error: () => notify(Haptics.NotificationFeedbackType.Error),
  selection: selectionImpact,
  success: () => notify(Haptics.NotificationFeedbackType.Success),
  tap: () => impact(Platform.OS === 'android' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light),
  warning: () => notify(Haptics.NotificationFeedbackType.Warning),
};

export function triggerHaptic(feedback: HapticFeedback = 'tap') {
  fire(hapticEffects[feedback]);
}

export function triggerReviewHaptic(grade: ReviewHapticGrade) {
  if (grade === 'again') {
    triggerHaptic('warning');
    return;
  }

  if (grade === 'hard') {
    fire(() => impact(Haptics.ImpactFeedbackStyle.Heavy));
    return;
  }

  triggerHaptic('success');
}
