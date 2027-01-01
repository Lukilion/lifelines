export type AppLanguage = 'en' | 'ur';
export type AppTheme = 'light' | 'dark';

export interface StepUrduContent {
  title: string;
  ingredients: string[];
  prepNote: string;
}

export const URDU_STEPS_BY_ID: Record<number, StepUrduContent> = {
  1: {
    title: 'سونف اور زیرہ کا نیم گرم قہوہ',
    ingredients: ['۱ چمچ سونف', 'آدھا چمچ زیرہ', '۱ گلاس نیم گرم پانی'],
    prepNote: 'ابلتے ہوئے پانی میں ۸ منٹ دم دیں، چھان لیں اور صبح نہار منہ آرام سے گھونٹ گھونٹ پئیں۔',
  },
  2: {
    title: 'بھیگی ہوئی میتھی دانہ اور السی',
    ingredients: ['۱ چمچ میتھی دانہ (رات بھر بھیگا ہوا)', '۱ چمچ پسی ہوئی السی'],
    prepNote: 'بھیگی ہوئی میتھی اچھی طرح چبا کر پانی کے ساتھ لیں۔ ناشتے سے ۲۰ منٹ پہلے کھائیں۔',
  },
  3: {
    title: 'صبح کا ہلکا اور صحت بخش ناشتہ',
    ingredients: ['آدھا کپ جو کا دلیہ', 'چوتھائی چمچ ہلدی', 'چٹکی کالی مرچ', '۵ بھیگے بادام'],
    prepNote: 'بادام چھیل لیں۔ چینی کے بغیر ہلکا دلیہ پکائیں اور آخر میں ہلدی ملا لیں۔',
  },
  4: {
    title: 'ادرک اور پودینہ کا تازہ قہوہ',
    ingredients: ['۱ ٹکڑا تازہ ادرک', '۶ پتے تازہ پودینہ', '۱ کپ گرم پانی'],
    prepNote: 'ادرک ہلکا سا کوٹ کر ۴ منٹ ابالیں۔ چولہا بند کر کے پودینہ ڈالیں اور ۲ منٹ ڈھک دیں۔',
  },
  5: {
    title: 'دوپہر کے کھانے سے پہلے اسپغول',
    ingredients: ['۱ چمچ اسپغول کا چھلکا', '۱ گلاس سادہ پانی'],
    prepNote: 'پانی میں فوراً ملا کر دوپہر کے کھانے سے ۲۰ منٹ پہلے پی لیں اور اوپر سے آدھا گلاس پانی پئیں۔',
  },
  6: {
    title: 'متوازن دوپہر کا کھانا اور اجوائن',
    ingredients: ['ابلی ہوئی موسمی سبزیاں', 'آدھا چمچ اجوائن', 'چٹکی لاہوری نمک'],
    prepNote: 'کھانے میں تیل اور مرچ کم رکھیں۔ کھانے کے بعد آدھا چمچ اجوائن نیم گرم پانی کے ساتھ لیں۔',
  },
  7: {
    title: 'سہ پہر کا ثابت دھنیا ٹھنڈا پانی',
    ingredients: ['۱ چمچ ثابت دھنیا', '۱ گلاس سادہ پانی'],
    prepNote: 'صبح سے بھگویا ہوا دھنیا چھان لیں اور سہ پہر کی تیزابیت کم کرنے کے لیے آرام سے پئیں۔',
  },
  8: {
    title: 'ہلکا رات کا کھانا اور چہل قدمی',
    ingredients: ['مونگ دال کا گرم شوربہ', 'چوتھائی چمچ پسا زیرہ', '۱۵ منٹ ہلکی چہل قدمی'],
    prepNote: 'سونے سے کم از کم ڈھائی گھنٹے پہلے کھانا کھا لیں۔ کھانے کے ساتھ ٹھنڈے مشروبات سے پرہیز کریں۔',
  },
  9: {
    title: 'سونے سے پہلے بابونہ اور سبز الائچی',
    ingredients: ['۱ چمچ خشک بابونہ پھول', '۲ عدد سبز الائچی', '۱ کپ گرم پانی'],
    prepNote: 'الائچی ہلکی سی کھول کر ۵ منٹ ڈھک کر دم دیں، اور سونے سے پہلے آج کے درد کا اندراج کریں۔',
  },
};

export interface UIStrings {
  appName: string;
  appSubtitle: string;
  splashTagline: string;
  continueDay: (day: number) => string;
  startRoutine: string;
  activeCycleLabel: (days: number) => string;
  switchCycle: (days: number) => string;
  dayProgress: (day: number, total: number, done: number, steps: number) => string;
  dayRoutineTitle: (day: number) => string;
  doneCount: (done: number, total: number) => string;
  searchPlaceholder: string;
  filterAll: string;
  filterPending: string;
  filterDone: string;
  noStepsFound: string;
  stepLabel: (id: number) => string;
  doneBadge: string;
  ingredientsHeading: string;
  prepNoteHeading: string;
  markComplete: string;
  markIncomplete: string;
  nextUpLabel: string;
  allStepsDoneTitle: string;
  allStepsDoneSubtitle: string;
  careProfileTitle: string;
  cycleSubtitle: (day: number, total: number, done: number, steps: number) => string;
  offlineReadyLabel: string;
  cycleDurationTitle: (days: number) => string;
  daysOption: (days: number) => string;
  startDateLabel: string;
  painCheckInTitle: (score: number | null) => string;
  painUnlogged: string;
  painMild: string;
  painModerate: string;
  painSevere: string;
  notesPlaceholder: string;
  saveCheckIn: string;
  quickHistory: string;
  quickTimes: string;
  quickSettings: string;
  historyTitle: string;
  historySubtitle: string;
  historyEmpty: string;
  painLabel: (score: number) => string;
  editTimesTitle: string;
  editTimesSubtitle: string;
  backToCare: string;
  settingsTitle: string;
  languageLabel: string;
  languageDesc: string;
  themeLabel: string;
  themeDesc: string;
  lightMode: string;
  darkMode: string;
  remindersLabel: string;
  remindersDesc: (days: number) => string;
  notificationStepBody: (step: number, title: string, day: number) => string;
  toastReminderPermissionDenied: string;
  toastReminderSetupFailed: string;
  profilesTitle: string;
  profilesDescription: string;
  profileNameLabel: string;
  profileNamePlaceholder: string;
  profileSaveName: string;
  profileAvatarLabel: string;
  profileChangeAvatar: string;
  profileNewUserLabel: string;
  profileAddUser: string;
  profileSwitch: string;
  profileActive: string;
  profileDelete: string;
  profileDeleteConfirm: (name: string) => string;
  profileNameRequired: string;
  profileSaved: string;
  profileSaveFailed: string;
  profileCreated: (name: string) => string;
  profileDeleted: string;
  profileAvatarError: string;
  updateTitle: string;
  updateDescription: string;
  updateButton: string;
  updateChecking: string;
  updateDownloading: (percent: number | null) => string;
  updateReady: string;
  updateInstallerOpened: string;
  updateInstallPermission: string;
  updateLatest: (version: string) => string;
  updateNoRelease: string;
  updateNoApk: string;
  updateFailed: string;
  updateUnavailable: string;
  updateAvailableLink: (version: string) => string;
  versionLabel: string;
  calendarExportLabel: string;
  calendarExportDesc: string;
  exportButton: string;
  resetLabel: string;
  resetDesc: string;
  resetButton: string;
  resetConfirmTitle: string;
  resetConfirmBody: string;
  confirmReset: string;
  cancel: string;
  launchScreenLabel: string;
  launchScreenDesc: string;
  openLabel: string;
  toastSavedPain: (day: number, score: number) => string;
  toastSwitchedCycle: (days: number) => string;
  toastUpdatedStart: string;
  toastUpdatedTime: (step: number) => string;
  toastExportedCalendar: string;
  toastResetDone: string;
  toastRemindersOn: string;
  toastRemindersOff: string;
  navSteps: string;
  navCare: string;
  navHistory: string;
  navSettings: string;
  amLabel: string;
  pmLabel: string;
}

export const UI_STRINGS: Record<AppLanguage, UIStrings> = {
  en: {
    appName: 'LIFE LINES',
    appSubtitle: 'APP',
    splashTagline: 'Simple offline daily wellness routine with 9 guided steps and symptom tracking.',
    continueDay: (day) => `CONTINUE DAY ${day}`,
    startRoutine: 'START TODAY',
    activeCycleLabel: (days) => `Active routine plan: ${days} days`,
    switchCycle: (days) => `Switch to ${days}-Day Plan`,
    dayProgress: (day, total, done, steps) => `Day ${day} of ${total} · ${done}/${steps} complete`,
    dayRoutineTitle: (day) => `Day ${day} Routine`,
    doneCount: (done, total) => `${done} of ${total} done`,
    searchPlaceholder: 'Search steps or ingredients...',
    filterAll: 'All',
    filterPending: 'To Do',
    filterDone: 'Done',
    noStepsFound: 'No steps match your search.',
    stepLabel: (id) => `Step ${id}`,
    doneBadge: 'Done',
    ingredientsHeading: 'Ingredients',
    prepNoteHeading: 'How to prepare',
    markComplete: 'Mark as Done',
    markIncomplete: 'Completed · Tap to Undo',
    nextUpLabel: 'Next up',
    allStepsDoneTitle: 'All 9 steps complete!',
    allStepsDoneSubtitle: 'Great job staying consistent today.',
    careProfileTitle: 'Life Lines Care',
    cycleSubtitle: (day, total, done, steps) => `Day ${day} of ${total} · ${done}/${steps} steps`,
    offlineReadyLabel: 'Saved privately on this device',
    cycleDurationTitle: (days) => `Plan Duration (${days} Days)`,
    daysOption: (days) => `${days} Days`,
    startDateLabel: 'Plan Start Date',
    painCheckInTitle: (score) =>
      score !== null ? `Daily Pain Check-In (${score}/10)` : 'Daily Pain Check-In',
    painUnlogged: 'Not logged',
    painMild: 'Mild (1–3)',
    painModerate: 'Moderate (4–6)',
    painSevere: 'Severe (7–10)',
    notesPlaceholder: 'How are you feeling today? Add any notes...',
    saveCheckIn: 'Save Check-In',
    quickHistory: 'History',
    quickTimes: 'Step Times',
    quickSettings: 'Settings',
    historyTitle: 'Day History',
    historySubtitle: 'Tap any day to view or update its checklist.',
    historyEmpty: 'Complete a step or log a check-in to start building your history.',
    painLabel: (score) => `Pain ${score}/10`,
    editTimesTitle: 'Customize Step Times',
    editTimesSubtitle: 'Adjust any of the 9 daily reminder times.',
    backToCare: 'Back to Care',
    settingsTitle: 'Settings',
    languageLabel: 'Language / زبان',
    languageDesc: 'Switch between English and Urdu (Noori Nastaleeq)',
    themeLabel: 'Appearance',
    themeDesc: 'Choose Light or Dark theme',
    lightMode: 'Light',
    darkMode: 'Dark',
    remindersLabel: 'Daily Reminders',
    remindersDesc: (days) => `9 daily step alerts across your ${days}-day plan`,
    notificationStepBody: (step, title, day) => `Step ${step} · Day ${day}: ${title}`,
    toastReminderPermissionDenied: 'Allow notifications in Android settings to receive reminders',
    toastReminderSetupFailed: 'Could not set up Android reminders. Please try again.',
    profilesTitle: 'Local Profiles',
    profilesDescription: 'Each profile keeps its own routine and history on this device.',
    profileNameLabel: 'Display name',
    profileNamePlaceholder: 'Your name',
    profileSaveName: 'Save name',
    profileAvatarLabel: 'Profile picture',
    profileChangeAvatar: 'Upload picture',
    profileNewUserLabel: 'Add another user',
    profileAddUser: 'Add user',
    profileSwitch: 'Switch',
    profileActive: 'Active',
    profileDelete: 'Delete',
    profileDeleteConfirm: (name) =>
      `Delete ${name} and its routine history from this device? Export its data first if you need a backup.`,
    profileNameRequired: 'Enter a name for the profile.',
    profileSaved: 'Profile saved',
    profileSaveFailed: 'Could not save this profile. Check available device storage.',
    profileCreated: (name) => `Profile added: ${name}`,
    profileDeleted: 'Profile and its local history deleted',
    profileAvatarError: 'Choose a valid image under 5 MB and try again.',
    updateTitle: 'App Updates',
    updateDescription: 'Check GitHub Releases for an update. Installing updates preserves this device’s saved data.',
    updateButton: 'Check & Update',
    updateChecking: 'Checking GitHub Releases…',
    updateDownloading: (percent) =>
      percent === null ? 'Downloading update…' : `Downloading update (${percent}%)…`,
    updateReady: 'Update downloaded. The app is restarting to install it.',
    updateInstallerOpened: 'APK downloaded. Confirm the Android installer to update the app.',
    updateInstallPermission: 'Allow installs from Life Lines in Android Settings, then check again.',
    updateLatest: (version) => `You already have the latest version (${version}).`,
    updateNoRelease: 'No published GitHub Release is available yet.',
    updateNoApk: 'This release has no signed Android APK asset.',
    updateFailed: 'Could not check or install the update. Check your connection and try again.',
    updateUnavailable: 'Updates are available in the installed desktop or Android app.',
    updateAvailableLink: (version) => `Version ${version} is available. Opening its GitHub Release…`,
    versionLabel: 'Installed version',
    calendarExportLabel: 'Export to Calendar',
    calendarExportDesc: 'Download .ics schedule for your phone or PC',
    exportButton: 'Export',
    resetLabel: 'Start Fresh',
    resetDesc: 'Clear all completed checkmarks and notes',
    resetButton: 'Reset',
    resetConfirmTitle: 'Reset all progress?',
    resetConfirmBody: 'This will clear all saved checkmarks and symptom notes and restart from Day 1.',
    confirmReset: 'Yes, Reset',
    cancel: 'Cancel',
    launchScreenLabel: 'Welcome Screen',
    launchScreenDesc: 'Return to Life Lines launch view',
    openLabel: 'Open',
    toastSavedPain: (day, score) => `Saved Day ${day} check-in (${score}/10)`,
    toastSwitchedCycle: (days) => `Switched to ${days}-day plan`,
    toastUpdatedStart: 'Start date updated',
    toastUpdatedTime: (step) => `Updated Step ${step} time`,
    toastExportedCalendar: 'Calendar schedule downloaded (.ics)',
    toastResetDone: 'Routine reset to Day 1',
    toastRemindersOn: 'Daily reminders enabled',
    toastRemindersOff: 'Daily reminders muted',
    navSteps: 'Steps',
    navCare: 'Care',
    navHistory: 'History',
    navSettings: 'Settings',
    amLabel: 'AM',
    pmLabel: 'PM',
  },
  ur: {
    appName: 'لائف لائنز',
    appSubtitle: 'روزمرہ صحت کا ساتھی',
    splashTagline: '۹ آسان روزانہ مراحل اور صحت کے اندراج کے ساتھ مکمل آف لائن معمول۔',
    continueDay: (day) => `دن ${day} جاری رکھیں`,
    startRoutine: 'آج کا معمول شروع کریں',
    activeCycleLabel: (days) => `موجودہ پلان: ${days} دن`,
    switchCycle: (days) => `${days} دن کے پلان پر منتقل کریں`,
    dayProgress: (day, total, done, steps) => `دن ${day} از ${total} · ${done}/${steps} مکمل`,
    dayRoutineTitle: (day) => `دن ${day} کا معمول`,
    doneCount: (done, total) => `${total} میں سے ${done} مکمل`,
    searchPlaceholder: 'مرحلہ یا اجزاء تلاش کریں...',
    filterAll: 'سب',
    filterPending: 'باقی',
    filterDone: 'مکمل',
    noStepsFound: 'کوئی مرحلہ نہیں ملا۔',
    stepLabel: (id) => `مرحلہ ${id}`,
    doneBadge: 'مکمل',
    ingredientsHeading: 'اجزاء',
    prepNoteHeading: 'تیاری کا طریقہ',
    markComplete: 'مکمل نشان لگائیں',
    markIncomplete: 'مکمل ہو چکا · واپس کریں',
    nextUpLabel: 'اگلا مرحلہ',
    allStepsDoneTitle: 'آج کے تمام ۹ مراحل مکمل!',
    allStepsDoneSubtitle: 'شاباش! آپ نے آج کا پورا معمول مکمل کر لیا۔',
    careProfileTitle: 'لائف لائنز کیئر',
    cycleSubtitle: (day, total, done, steps) => `دن ${day} از ${total} · ${done}/${steps} مراحل`,
    offlineReadyLabel: 'آپ کا تمام ڈیٹا محفوظ اور آف لائن ہے',
    cycleDurationTitle: (days) => `پلان کی مدت (${days} دن)`,
    daysOption: (days) => `${days} دن`,
    startDateLabel: 'آغاز کی تاریخ',
    painCheckInTitle: (score) =>
      score !== null ? `آج کے درد کا اندراج (${score}/10)` : 'آج کے درد کا اندراج',
    painUnlogged: 'درج نہیں',
    painMild: 'ہلکا (1–3)',
    painModerate: 'درمیانہ (4–6)',
    painSevere: 'شدید (7–10)',
    notesPlaceholder: 'آج کیسا محسوس کر رہے ہیں؟ یہاں نوٹ لکھیں...',
    saveCheckIn: 'اندراج محفوظ کریں',
    quickHistory: 'ریکارڈ',
    quickTimes: 'اوقات',
    quickSettings: 'سیٹنگز',
    historyTitle: 'روزانہ ریکارڈ',
    historySubtitle: 'کسی بھی دن کو دیکھنے یا تبدیل کرنے کے لیے ٹیپ کریں۔',
    historyEmpty: 'ریکارڈ شروع کرنے کے لیے کوئی مرحلہ مکمل کریں یا درد درج کریں۔',
    painLabel: (score) => `درد ${score}/10`,
    editTimesTitle: 'مراحل کے اوقات تبدیل کریں',
    editTimesSubtitle: 'اپنی سہولت کے مطابق روزانہ کے اوقات مقرر کریں۔',
    backToCare: 'واپس جائیں',
    settingsTitle: 'سیٹنگز',
    languageLabel: 'زبان / Language',
    languageDesc: 'انگریزی اور اردو (نوری نستعلیق) میں تبدیل کریں',
    themeLabel: 'رنگ اور تھیم',
    themeDesc: 'روشن یا تاریک موڈ منتخب کریں',
    lightMode: 'روشن',
    darkMode: 'تاریک',
    remindersLabel: 'روزانہ یاددہانی',
    remindersDesc: (days) => `${days} دن کے پلان کے ۹ روزانہ اوقات`,
    notificationStepBody: (step, title, day) => `مرحلہ ${step}، دن ${day}: ${title}`,
    toastReminderPermissionDenied: 'یاددہانی کے لیے Android سیٹنگز میں نوٹیفکیشن کی اجازت دیں',
    toastReminderSetupFailed: 'Android یاددہانی سیٹ نہیں ہو سکی۔ دوبارہ کوشش کریں۔',
    profilesTitle: 'مقامی پروفائلز',
    profilesDescription: 'ہر پروفائل کا معمول اور ریکارڈ اسی ڈیوائس میں الگ محفوظ ہوگا۔',
    profileNameLabel: 'دکھانے کا نام',
    profileNamePlaceholder: 'اپنا نام لکھیں',
    profileSaveName: 'نام محفوظ کریں',
    profileAvatarLabel: 'پروفائل تصویر',
    profileChangeAvatar: 'تصویر اپ لوڈ کریں',
    profileNewUserLabel: 'نیا صارف شامل کریں',
    profileAddUser: 'صارف شامل کریں',
    profileSwitch: 'تبدیل کریں',
    profileActive: 'فعال',
    profileDelete: 'حذف کریں',
    profileDeleteConfirm: (name) =>
      `${name} اور اس کا ریکارڈ اس ڈیوائس سے حذف کریں؟ پہلے بیک اپ برآمد کر لیں۔`,
    profileNameRequired: 'پروفائل کا نام درج کریں۔',
    profileSaved: 'پروفائل محفوظ ہو گیا',
    profileSaveFailed: 'پروفائل محفوظ نہیں ہو سکا۔ ڈیوائس کی دستیاب جگہ چیک کریں۔',
    profileCreated: (name) => `پروفائل شامل ہو گیا: ${name}`,
    profileDeleted: 'پروفائل اور اس کا مقامی ریکارڈ حذف ہو گیا',
    profileAvatarError: '۵ MB سے چھوٹی درست تصویر منتخب کریں اور دوبارہ کوشش کریں۔',
    updateTitle: 'ایپ اپ ڈیٹس',
    updateDescription: 'GitHub Releases میں اپ ڈیٹ دیکھیں۔ اپ ڈیٹ کے بعد اسی ڈیوائس کا محفوظ ڈیٹا برقرار رہے گا۔',
    updateButton: 'اپ ڈیٹ دیکھیں',
    updateChecking: 'GitHub Releases چیک ہو رہی ہیں…',
    updateDownloading: (percent) =>
      percent === null ? 'اپ ڈیٹ ڈاؤن لوڈ ہو رہی ہے…' : `اپ ڈیٹ ڈاؤن لوڈ ہو رہی ہے (${percent}%)…`,
    updateReady: 'اپ ڈیٹ ڈاؤن لوڈ ہو گئی۔ انسٹال کرنے کے لیے ایپ دوبارہ شروع ہو رہی ہے۔',
    updateInstallerOpened: 'APK ڈاؤن لوڈ ہو گئی۔ ایپ اپ ڈیٹ کرنے کے لیے Android انسٹالر کی تصدیق کریں۔',
    updateInstallPermission: 'Android سیٹنگز میں Life Lines سے انسٹال کی اجازت دیں، پھر دوبارہ چیک کریں۔',
    updateLatest: (version) => `آپ کے پاس تازہ ترین ورژن (${version}) ہے۔`,
    updateNoRelease: 'ابھی کوئی شائع شدہ GitHub Release دستیاب نہیں۔',
    updateNoApk: 'اس ریلیز میں دستخط شدہ Android APK موجود نہیں۔',
    updateFailed: 'اپ ڈیٹ چیک یا انسٹال نہیں ہو سکی۔ انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔',
    updateUnavailable: 'اپ ڈیٹ نصب شدہ ڈیسک ٹاپ یا Android ایپ میں دستیاب ہے۔',
    updateAvailableLink: (version) => `ورژن ${version} دستیاب ہے۔ GitHub Release کھولی جا رہی ہے…`,
    versionLabel: 'نصب شدہ ورژن',
    calendarExportLabel: 'کیلنڈر میں شامل کریں',
    calendarExportDesc: 'فون یا کمپیوٹر کیلنڈر کے لیے فائل ڈاؤن لوڈ کریں',
    exportButton: 'ڈاؤن لوڈ',
    resetLabel: 'نئے سرے سے شروع کریں',
    resetDesc: 'تمام پرانے نشانات اور نوٹس صاف کریں',
    resetButton: 'ری سیٹ',
    resetConfirmTitle: 'کیا تمام ریکارڈ صاف کر دیں؟',
    resetConfirmBody: 'اس سے تمام مکمل مراحل اور درد کے نوٹس مٹ جائیں گے اور دن ۱ سے نیا آغاز ہوگا۔',
    confirmReset: 'جی ہاں، ری سیٹ کریں',
    cancel: 'منسوخ کریں',
    launchScreenLabel: 'ابتدائی اسکرین',
    launchScreenDesc: 'لائف لائنز کی ابتدائی اسکرین دیکھیں',
    openLabel: 'کھولیں',
    toastSavedPain: (day, score) => `دن ${day} کا اندراج محفوظ ہو گیا (${score}/10)`,
    toastSwitchedCycle: (days) => `${days} دن کا پلان فعال ہو گیا`,
    toastUpdatedStart: 'آغاز کی تاریخ تبدیل ہو گئی',
    toastUpdatedTime: (step) => `مرحلہ ${step} کا وقت تبدیل ہو گیا`,
    toastExportedCalendar: 'کیلنڈر فائل ڈاؤن لوڈ ہو گئی',
    toastResetDone: 'معمول دن ۱ سے دوبارہ شروع ہو گیا',
    toastRemindersOn: 'یاددہانی آن ہو گئی',
    toastRemindersOff: 'یاددہانی بند ہو گئی',
    navSteps: 'مراحل',
    navCare: 'کیئر',
    navHistory: 'ریکارڈ',
    navSettings: 'سیٹنگز',
    amLabel: 'صبح',
    pmLabel: 'شام',
  },
};
