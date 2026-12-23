/** Vibration API where available (Android browsers); a no-op elsewhere (iOS Safari). */
const buzz = (p: number | number[]) => {
  try {
    navigator.vibrate?.(p);
  } catch {}
  return Promise.resolve();
};

export enum ImpactFeedbackStyle {
  Light = 'light',
  Medium = 'medium',
  Heavy = 'heavy',
  Soft = 'soft',
  Rigid = 'rigid',
}

export enum NotificationFeedbackType {
  Success = 'success',
  Warning = 'warning',
  Error = 'error',
}

export const selectionAsync = () => buzz(6);
export const impactAsync = (s?: ImpactFeedbackStyle) => buzz(s === ImpactFeedbackStyle.Heavy ? 24 : 12);
export const notificationAsync = (t?: NotificationFeedbackType) => buzz(t === NotificationFeedbackType.Error ? [20, 60, 20] : [12, 50, 18]);
