import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { getEffectiveStepTime } from './routineStore';
import { AppLanguage, UI_STRINGS, URDU_STEPS_BY_ID } from './i18n';
import { PlanConfig, StepCompletion, StepItem } from '../types/routine';

const REMINDER_CHANNEL_ID = 'routine-reminders';
const REMINDER_NOTIFICATION_ID_BASE = 910_000;

export type ReminderSyncResult = 'unsupported' | 'permission-denied' | 'scheduled';

interface SyncRoutineRemindersOptions {
  enabled: boolean;
  plan: PlanConfig;
  steps: StepItem[];
  completions: StepCompletion[];
  language: AppLanguage;
}

function isReminderNotificationId(id: number): boolean {
  return id >= REMINDER_NOTIFICATION_ID_BASE + 10 &&
    id <= REMINDER_NOTIFICATION_ID_BASE + 509;
}

function getNotificationId(dayNumber: number, stepId: number): number {
  return REMINDER_NOTIFICATION_ID_BASE + dayNumber * 10 + stepId;
}

export async function syncRoutineReminders({
  enabled,
  plan,
  steps,
  completions,
  language,
}: SyncRoutineRemindersOptions): Promise<ReminderSyncResult> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    return 'unsupported';
  }

  if (enabled) {
    let permission = await LocalNotifications.checkPermissions();
    if (permission.display !== 'granted') {
      permission = await LocalNotifications.requestPermissions();
    }
    if (permission.display !== 'granted') return 'permission-denied';
  }

  const pending = await LocalNotifications.getPending();
  const ownedNotifications = pending.notifications
    .filter((notification) => isReminderNotificationId(notification.id))
    .map(({ id }) => ({ id }));
  if (ownedNotifications.length > 0) {
    await LocalNotifications.cancel({ notifications: ownedNotifications });
  }
  if (!enabled) return 'scheduled';

  await LocalNotifications.createChannel({
    id: REMINDER_CHANNEL_ID,
    name: 'Routine reminders',
    description: 'Scheduled Life Lines routine step reminders',
    importance: 4,
    vibration: true,
  });

  const t = UI_STRINGS[language];
  const completedSteps = new Set(
    completions
      .filter((completion) => completion.completed)
      .map((completion) => `${completion.dayNumber}:${completion.stepId}`)
  );
  const now = new Date();
  const [year, month, day] = plan.startDate.split('-').map(Number);
  const notifications = [];

  for (let dayNumber = 1; dayNumber <= plan.durationDays; dayNumber += 1) {
    for (const step of steps) {
      if (!step.isActive || completedSteps.has(`${dayNumber}:${step.stepId}`)) continue;

      const [hours, minutes] = getEffectiveStepTime(step, plan).split(':').map(Number);
      if (
        !Number.isInteger(year) ||
        !Number.isInteger(month) ||
        !Number.isInteger(day) ||
        !Number.isInteger(hours) ||
        !Number.isInteger(minutes) ||
        hours < 0 ||
        hours > 23 ||
        minutes < 0 ||
        minutes > 59
      ) {
        continue;
      }

      const at = new Date(year, month - 1, day + dayNumber - 1, hours, minutes);
      if (at.getTime() <= now.getTime()) continue;

      const localizedTitle =
        language === 'ur'
          ? URDU_STEPS_BY_ID[step.stepId]?.title ?? step.title
          : step.title;
      notifications.push({
        id: getNotificationId(dayNumber, step.stepId),
        title: t.appName,
        body: t.notificationStepBody(step.stepId, localizedTitle, dayNumber),
        schedule: { at, isExactNotification: false },
        channelId: REMINDER_CHANNEL_ID,
        smallIcon: 'ic_stat_lifelines',
        iconColor: '#C34AFD',
        autoCancel: true,
      });
    }
  }

  if (notifications.length > 0) {
    await LocalNotifications.schedule({ notifications });
  }
  return 'scheduled';
}
