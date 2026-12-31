import { PlanDuration } from '../types/routine';

export type DesktopRoute =
  | 'dashboard'
  | 'today'
  | 'plan'
  | 'logs'
  | 'alarms'
  | 'missed'
  | 'calendar'
  | 'analytics'
  | 'journal'
  | 'backup'
  | 'settings'
  | 'help';

export interface DesktopStrings {
  sidebar: {
    dashboard: string;
    routine: string;
    analytics: string;
    journal: string;
    backup: string;
    settings: string;
    help: string;
    overview: string;
    reflections: string;
    localBackups: string;
    preferences: string;
    quickGuide: string;
    workspace: string;
    navigation: string;
    searchPlaceholder: string;
    searchLabel: string;
    clearSearch: string;
    quickResults: string;
    goToRoutine: string;
    stepResult: (stepId: number, title: string) => string;
    dayLog: (day: number) => string;
    noMatches: string;
    brandCycle: (days: PlanDuration) => string;
    profileName: string;
    profileSubtitle: (day: number, total: PlanDuration) => string;
  };
  pageMeta: Record<DesktopRoute, { title: (days: PlanDuration) => string; description: string }>;
  dashboard: {
    eyebrow: string;
    dayOfCycle: (day: number, total: PlanDuration) => string;
    stepsCompleted: (done: number, total: number) => string;
    percentOfToday: (percent: number) => string;
    nextStep: string;
    openSteps: string;
    cycleProgress: string;
    cyclePercent: (percent: number) => string;
    stepsToday: string;
    dailyPercent: (percent: number) => string;
    daysWithActivity: string;
    basedOnSavedData: string;
    quickAccess: string;
    quickAccessDescription: string;
    offlineReady: string;
    plan: (days: PlanDuration) => string;
    calendarSchedule: string;
    backupLocal: string;
  };
  plan: {
    title: (days: PlanDuration) => string;
    description: string;
    started: string;
    openDay: (day: number, complete: number) => string;
    today: string;
  };
  alarms: { notice: string };
  missed: {
    description: string;
    nothingOverdue: string;
    updatesAsTimePasses: string;
    step: (id: number, time: string) => string;
    markComplete: string;
  };
  calendar: {
    title: string;
    description: string;
    exportIcs: string;
    upcoming: string;
    daySchedule: (day: number, count: number) => string;
  };
  analytics: {
    completionRate: string;
    stepsCompleted: string;
    averagePain: string;
    recentCheckIns: string;
    empty: string;
    daySteps: (day: number, complete: number, total: number) => string;
    pain: (score: number) => string;
    noPainScore: string;
  };
  journal: {
    today: string;
    description: string;
    dayLabel: (day: number) => string;
    painScore: (score: number) => string;
    save: string;
    savedNotes: string;
    empty: string;
  };
  backup: {
    title: string;
    description: string;
    export: string;
    restore: string;
    fileLabel: string;
    exportSuccess: string;
    restoreSuccess: string;
    importConfirmation: string;
    invalidBackup: string;
    unreadable: string;
    importFailed: (reason: string) => string;
    inspector: string;
  };
  help: {
    title: string;
    search: string;
    searchDescription: string;
    offlineData: string;
    offlineDescription: string;
    calendar: string;
    calendarDescription: string;
    version: string;
    versionValue: string;
  };
}

export const DESKTOP_STRINGS: Record<'en' | 'ur', DesktopStrings> = {
  en: {
    sidebar: {
      dashboard: 'Dashboard',
      routine: 'Routine',
      analytics: 'Analytics',
      journal: 'Journal & Notes',
      backup: 'Backup & Data',
      settings: 'Settings',
      help: 'Help',
      overview: 'Overview',
      reflections: 'Reflections',
      localBackups: 'Local backups',
      preferences: 'Preferences',
      quickGuide: 'Quick guide',
      workspace: 'Workspace',
      navigation: 'Desktop navigation',
      searchPlaceholder: 'Search steps, days, logs...',
      searchLabel: 'Search routine steps, days, logs, and views',
      clearSearch: 'Clear search',
      quickResults: 'Quick results',
      goToRoutine: 'Go to routine',
      stepResult: (stepId, title) => `Step ${stepId}: ${title}`,
      dayLog: (day) => `Day ${day} log`,
      noMatches: 'No matches found.',
      brandCycle: (days) => `${days}-Day Routine`,
      profileName: 'Life Lines User',
      profileSubtitle: (day, total) => `Day ${day} of ${total} · Offline Mode`,
    },
    pageMeta: {
      dashboard: { title: () => 'Dashboard', description: "A clear view of today's routine and your cycle." },
      today: { title: () => "Today's 9 Steps", description: 'Your time-blocked routine for the selected day.' },
      plan: { title: (days) => `${days}-Day Plan`, description: 'Browse the full cycle roadmap.' },
      logs: { title: () => 'Daily Logs', description: 'Review completion history and check-ins.' },
      alarms: { title: () => 'Alarms & Reminders', description: 'Review and adjust each routine step time.' },
      missed: { title: () => 'Missed & Overdue', description: 'See incomplete steps whose scheduled time passed.' },
      calendar: { title: () => 'Calendar Sync', description: 'Review upcoming blocks or export an .ics calendar.' },
      analytics: { title: () => 'Analytics', description: 'Progress totals from your locally saved routine.' },
      journal: { title: () => 'Journal & Notes', description: 'Write and revisit daily reflections.' },
      backup: { title: () => 'Backup & Data', description: 'Export local data or inspect stored records.' },
      settings: { title: () => 'Settings', description: 'Preferences for language, theme, reminders, and data.' },
      help: { title: () => 'Help', description: 'Shortcuts and information about this offline app.' },
    },
    dashboard: {
      eyebrow: 'Your routine today',
      dayOfCycle: (day, total) => `Day ${day} of ${total}`,
      stepsCompleted: (done, total) => `${done} of ${total} steps completed`,
      percentOfToday: (percent) => `${percent}% of today's routine`,
      nextStep: 'Next step',
      openSteps: "Open today's steps",
      cycleProgress: 'Cycle progress',
      cyclePercent: (percent) => `${percent}% through this cycle`,
      stepsToday: 'Steps today',
      dailyPercent: (percent) => `${percent}% complete`,
      daysWithActivity: 'Days with activity',
      basedOnSavedData: 'Based on saved logs and steps',
      quickAccess: 'Quick access',
      quickAccessDescription: 'Pick up where you left off.',
      offlineReady: 'Offline ready',
      plan: (days) => `${days}-Day Plan`,
      calendarSchedule: 'Calendar schedule',
      backupLocal: 'Back up local data',
    },
    plan: {
      title: (days) => `${days}-Day Routine Plan`,
      description: 'Select a day to open its routine. Logged completion counts are shown below.',
      started: 'Started',
      openDay: (day, complete) => `Open day ${day}, ${complete} steps complete`,
      today: 'Today',
    },
    alarms: {
      notice: 'Step times are stored locally. This Windows build does not schedule operating-system background notifications; the reminder preference remains available in Settings.',
    },
    missed: {
      description: 'Incomplete steps whose planned time has passed today.',
      nothingOverdue: 'Nothing overdue',
      updatesAsTimePasses: "This list updates as today's scheduled step times pass.",
      step: (id, time) => `Step ${id} · ${time}`,
      markComplete: 'Mark complete',
    },
    calendar: {
      title: 'Routine calendar',
      description: 'Your schedule stays on this device. Export an .ics file to add the routine blocks to a calendar app; Google account sync is not connected in this build.',
      exportIcs: 'Export .ics',
      upcoming: 'Upcoming routine blocks',
      daySchedule: (day, count) => `Day ${day} · ${count} scheduled steps`,
    },
    analytics: {
      completionRate: 'Step completion rate',
      stepsCompleted: 'Steps completed',
      averagePain: 'Average pain check-in',
      recentCheckIns: 'Recent check-ins',
      empty: 'Analytics will appear as you record routine steps and daily check-ins.',
      daySteps: (day, complete, total) => `Day ${day} · ${complete}/${total} steps`,
      pain: (score) => `Pain ${score}/10`,
      noPainScore: 'No pain score',
    },
    journal: {
      today: "Today's reflection",
      description: 'Notes are saved with the daily pain check-in and stay on this device.',
      dayLabel: (day) => `Day ${day}`,
      painScore: (score) => `Pain score: ${score}/10`,
      save: 'Save reflection',
      savedNotes: 'Saved notes',
      empty: 'No reflections saved yet.',
    },
    backup: {
      title: 'Local backup',
      description: 'Export or restore your routine, step completions, and check-ins as a JSON file. Data stays local unless you move the backup yourself.',
      export: 'Export backup',
      restore: 'Restore backup',
      fileLabel: 'Select Life Lines JSON backup',
      exportSuccess: 'Backup downloaded.',
      restoreSuccess: 'Backup restored to this device.',
      importConfirmation: 'Importing this backup replaces the data currently stored on this device. Continue?',
      invalidBackup: 'The selected file is not a valid Life Lines data backup.',
      unreadable: 'The backup could not be read.',
      importFailed: (reason) => `Import failed: ${reason}`,
      inspector: 'Local database inspector',
    },
    help: {
      title: 'Quick guide',
      search: 'Search',
      searchDescription: 'Press / to focus search. Search step names, saved notes, days, or page names.',
      offlineData: 'Offline data',
      offlineDescription: 'Routine progress is stored locally on this device. Use Backup & Data to export a copy.',
      calendar: 'Calendar',
      calendarDescription: 'Export an .ics schedule from Calendar Sync to import it into a calendar app.',
      version: 'App version',
      versionValue: 'Life Lines 1.0.0 · Desktop',
    },
  },
  ur: {
    sidebar: {
      dashboard: 'ڈیش بورڈ',
      routine: 'روزانہ کا معمول',
      analytics: 'کارکردگی',
      journal: 'ڈائری اور نوٹس',
      backup: 'بیک اپ اور ڈیٹا',
      settings: 'ترتیبات',
      help: 'مدد',
      overview: 'جائزہ',
      reflections: 'روزانہ کے تاثرات',
      localBackups: 'مقامی بیک اپ',
      preferences: 'ترجیحات',
      quickGuide: 'فوری رہنمائی',
      workspace: 'دیگر صفحات',
      navigation: 'کمپیوٹر نیویگیشن',
      searchPlaceholder: 'مراحل، دن، ریکارڈ تلاش کریں...',
      searchLabel: 'مراحل، دن، ریکارڈ اور صفحات تلاش کریں',
      clearSearch: 'تلاش صاف کریں',
      quickResults: 'فوری نتائج',
      goToRoutine: 'معمول کھولیں',
      stepResult: (stepId, title) => `مرحلہ ${stepId}: ${title}`,
      dayLog: (day) => `دن ${day} کا ریکارڈ`,
      noMatches: 'کوئی نتیجہ نہیں ملا۔',
      brandCycle: (days) => `${days} روزہ معمول`,
      profileName: 'لائف لائنز صارف',
      profileSubtitle: (day, total) => `دن ${day} از ${total} · آف لائن`,
    },
    pageMeta: {
      dashboard: { title: () => 'ڈیش بورڈ', description: 'آج کے معمول اور آپ کے دورانیے کا خلاصہ۔' },
      today: { title: () => 'آج کے ۹ مراحل', description: 'منتخب دن کے لیے وقت کے مطابق روزانہ کا معمول۔' },
      plan: { title: (days) => `${days} روزہ منصوبہ`, description: 'پورے دورانیے کا منصوبہ دیکھیں۔' },
      logs: { title: () => 'روزانہ ریکارڈ', description: 'مکمل مراحل اور روزانہ کے اندراجات دیکھیں۔' },
      alarms: { title: () => 'اوقات اور یاددہانیاں', description: 'روزانہ کے مراحل کے اوقات دیکھیں یا تبدیل کریں۔' },
      missed: { title: () => 'چھوٹے ہوئے مراحل', description: 'وہ نامکمل مراحل دیکھیں جن کا مقررہ وقت گزر چکا ہے۔' },
      calendar: { title: () => 'کیلنڈر', description: 'آنے والے اوقات دیکھیں یا کیلنڈر فائل برآمد کریں۔' },
      analytics: { title: () => 'کارکردگی', description: 'محفوظ شدہ معمول کی پیش رفت کا خلاصہ۔' },
      journal: { title: () => 'ڈائری اور نوٹس', description: 'روزانہ کے تاثرات لکھیں اور دوبارہ دیکھیں۔' },
      backup: { title: () => 'بیک اپ اور ڈیٹا', description: 'مقامی ڈیٹا برآمد کریں یا محفوظ ریکارڈ دیکھیں۔' },
      settings: { title: () => 'ترتیبات', description: 'زبان، تھیم، یاددہانی اور ڈیٹا کی ترجیحات۔' },
      help: { title: () => 'مدد', description: 'اس آف لائن ایپ کی رہنمائی اور کی بورڈ شارٹ کٹ۔' },
    },
    dashboard: {
      eyebrow: 'آج کا معمول',
      dayOfCycle: (day, total) => `دن ${day} از ${total}`,
      stepsCompleted: (done, total) => `${total} میں سے ${done} مراحل مکمل`,
      percentOfToday: (percent) => `آج کا معمول ${percent}% مکمل`,
      nextStep: 'اگلا مرحلہ',
      openSteps: 'آج کے مراحل کھولیں',
      cycleProgress: 'منصوبے کی پیش رفت',
      cyclePercent: (percent) => `منصوبہ ${percent}% مکمل`,
      stepsToday: 'آج کے مراحل',
      dailyPercent: (percent) => `${percent}% مکمل`,
      daysWithActivity: 'سرگرمی والے دن',
      basedOnSavedData: 'محفوظ شدہ ریکارڈ اور مراحل کے مطابق',
      quickAccess: 'فوری رسائی',
      quickAccessDescription: 'وہیں سے جاری رکھیں جہاں چھوڑا تھا۔',
      offlineReady: 'آف لائن دستیاب',
      plan: (days) => `${days} روزہ منصوبہ`,
      calendarSchedule: 'کیلنڈر کا شیڈول',
      backupLocal: 'مقامی ڈیٹا کا بیک اپ',
    },
    plan: {
      title: (days) => `${days} روزہ معمول کا منصوبہ`,
      description: 'معمول کھولنے کے لیے کوئی دن منتخب کریں۔ مکمل مراحل کی تعداد بھی دکھائی گئی ہے۔',
      started: 'آغاز',
      openDay: (day, complete) => `دن ${day} کھولیں، ${complete} مراحل مکمل`,
      today: 'آج',
    },
    alarms: {
      notice: 'مراحل کے اوقات اسی آلے پر محفوظ ہوتے ہیں۔ اس Windows ورژن میں پس منظر کی یاددہانیاں مقرر نہیں ہوتیں؛ یاددہانی کی ترجیح ترتیبات میں دستیاب ہے۔',
    },
    missed: {
      description: 'وہ نامکمل مراحل جن کا مقررہ وقت آج گزر چکا ہے۔',
      nothingOverdue: 'ابھی کوئی مرحلہ باقی نہیں',
      updatesAsTimePasses: 'مقررہ وقت گزرنے کے ساتھ یہ فہرست خود تازہ ہوتی ہے۔',
      step: (id, time) => `مرحلہ ${id} · ${time}`,
      markComplete: 'مکمل نشان لگائیں',
    },
    calendar: {
      title: 'معمول کا کیلنڈر',
      description: 'آپ کا شیڈول اسی آلے پر رہتا ہے۔ مراحل کو کیلنڈر میں شامل کرنے کے لیے .ics فائل برآمد کریں؛ اس ورژن میں Google اکاؤنٹ سے ہم آہنگی دستیاب نہیں۔',
      exportIcs: '.ics برآمد کریں',
      upcoming: 'آنے والے معمول کے اوقات',
      daySchedule: (day, count) => `دن ${day} · ${count} مقررہ مراحل`,
    },
    analytics: {
      completionRate: 'مراحل کی تکمیل',
      stepsCompleted: 'مکمل کیے گئے مراحل',
      averagePain: 'درد کے اندراج کی اوسط',
      recentCheckIns: 'حالیہ اندراجات',
      empty: 'مراحل مکمل کرنے یا روزانہ کا اندراج محفوظ کرنے پر یہاں کارکردگی دکھائی دے گی۔',
      daySteps: (day, complete, total) => `دن ${day} · ${complete}/${total} مراحل`,
      pain: (score) => `درد ${score}/10`,
      noPainScore: 'درد کا اندراج نہیں',
    },
    journal: {
      today: 'آج کے تاثرات',
      description: 'نوٹس روزانہ کے درد کے اندراج کے ساتھ اسی آلے پر محفوظ ہوتے ہیں۔',
      dayLabel: (day) => `دن ${day}`,
      painScore: (score) => `درد کا درجہ: ${score}/10`,
      save: 'تاثرات محفوظ کریں',
      savedNotes: 'محفوظ شدہ نوٹس',
      empty: 'ابھی کوئی تاثرات محفوظ نہیں۔',
    },
    backup: {
      title: 'مقامی بیک اپ',
      description: 'معمول، مکمل مراحل اور روزانہ کے اندراجات JSON فائل میں برآمد یا بحال کریں۔ جب تک آپ خود بیک اپ منتقل نہ کریں، ڈیٹا اسی آلے پر رہتا ہے۔',
      export: 'بیک اپ برآمد کریں',
      restore: 'بیک اپ بحال کریں',
      fileLabel: 'Life Lines JSON بیک اپ منتخب کریں',
      exportSuccess: 'بیک اپ ڈاؤن لوڈ ہو گیا۔',
      restoreSuccess: 'بیک اپ اس آلے پر بحال ہو گیا۔',
      importConfirmation: 'یہ بیک اپ اس آلے کا موجودہ ڈیٹا بدل دے گا۔ کیا آپ جاری رکھنا چاہتے ہیں؟',
      invalidBackup: 'منتخب فائل درست Life Lines بیک اپ نہیں ہے۔',
      unreadable: 'بیک اپ فائل پڑھی نہیں جا سکی۔',
      importFailed: (reason) => `درآمد ناکام: ${reason}`,
      inspector: 'مقامی ڈیٹا بیس کا معائنہ',
    },
    help: {
      title: 'فوری رہنمائی',
      search: 'تلاش',
      searchDescription: 'تلاش کھولنے کے لیے / دبائیں۔ مرحلے، محفوظ نوٹس، دن یا صفحات تلاش کریں۔',
      offlineData: 'آف لائن ڈیٹا',
      offlineDescription: 'معمول کی پیش رفت اسی آلے پر محفوظ ہے۔ نقل برآمد کرنے کے لیے بیک اپ اور ڈیٹا کھولیں۔',
      calendar: 'کیلنڈر',
      calendarDescription: 'کیلنڈر ایپ میں شامل کرنے کے لیے کیلنڈر صفحے سے .ics شیڈول برآمد کریں۔',
      version: 'ایپ کا ورژن',
      versionValue: 'Life Lines 1.0.0 · ڈیسک ٹاپ',
    },
  },
};
