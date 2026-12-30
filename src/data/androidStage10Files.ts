import { AndroidProjectFile } from '../types/routine';

export const ANDROID_STAGE10_FILES: AndroidProjectFile[] = [
  // =========================================================================
  // STAGE 10: PERMISSIONS, RUNTIME REQUESTS & LIFECYCLE
  // =========================================================================
  {
    path: 'app/src/main/java/com/careplan/app/permissions/PermissionHelper.kt',
    name: 'PermissionHelper.kt',
    stage: 'stage10',
    layer: 'permissions',
    language: 'kotlin',
    summary:
      'ActivityResultContracts.RequestPermission() wrappers for POST_NOTIFICATIONS, READ_CALENDAR, WRITE_CALENDAR, and Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM',
    content: `package com.careplan.app.permissions

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationManager
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.ContextCompat

/**
 * Snapshot of all runtime and special app permissions relevant to CarePlan.
 */
@Immutable
data class PermissionStatusSnapshot(
    val postNotificationsGranted: Boolean = true,
    val readCalendarGranted: Boolean = false,
    val writeCalendarGranted: Boolean = false,
    val exactAlarmGranted: Boolean = true,
    val fullScreenIntentGranted: Boolean = true
) {
    val allCalendarPermissionsGranted: Boolean
        get() = readCalendarGranted && writeCalendarGranted
}

/**
 * Stateless Android permission queries and safe Settings Intent builders.
 * All calls guard API levels and never throw when permissions are denied.
 */
object PermissionHelper {

    fun hasPostNotificationsPermission(context: Context): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return true
        return ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.POST_NOTIFICATIONS
        ) == PackageManager.PERMISSION_GRANTED
    }

    fun hasReadCalendarPermission(context: Context): Boolean {
        return ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.READ_CALENDAR
        ) == PackageManager.PERMISSION_GRANTED
    }

    fun hasWriteCalendarPermission(context: Context): Boolean {
        return ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.WRITE_CALENDAR
        ) == PackageManager.PERMISSION_GRANTED
    }

    fun canScheduleExactAlarms(context: Context): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return true
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager
        return alarmManager?.canScheduleExactAlarms() == true
    }

    fun canUseFullScreenIntent(context: Context): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.UPSIDE_DOWN_CAKE) return true
        val notificationManager =
            context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
        return notificationManager?.canUseFullScreenIntent() == true
    }

    fun captureSnapshot(context: Context): PermissionStatusSnapshot {
        return PermissionStatusSnapshot(
            postNotificationsGranted = hasPostNotificationsPermission(context),
            readCalendarGranted = hasReadCalendarPermission(context),
            writeCalendarGranted = hasWriteCalendarPermission(context),
            exactAlarmGranted = canScheduleExactAlarms(context),
            fullScreenIntentGranted = canUseFullScreenIntent(context)
        )
    }

    fun buildExactAlarmSettingsIntent(context: Context): Intent {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM).apply {
                data = Uri.parse("package:\${context.packageName}")
            }
        } else {
            buildAppDetailsSettingsIntent(context)
        }
    }

    fun buildAppDetailsSettingsIntent(context: Context): Intent {
        return Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
            data = Uri.parse("package:\${context.packageName}")
        }
    }

    /**
     * Safely launches the Exact Alarm settings screen with a fallback to App Details
     * so devices without the specialized settings handler never crash.
     */
    fun openExactAlarmSettingsSafely(context: Context): Boolean {
        val primaryIntent = buildExactAlarmSettingsIntent(context).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        return try {
            context.startActivity(primaryIntent)
            true
        } catch (_: ActivityNotFoundException) {
            try {
                val fallback = buildAppDetailsSettingsIntent(context).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(fallback)
                true
            } catch (_: ActivityNotFoundException) {
                false
            }
        }
    }
}

/**
 * ActivityResultContracts.RequestPermission() wrapper for POST_NOTIFICATIONS (Android 13+).
 * Automatically invokes [onResult] with true on API < 33 without launching a dialog.
 */
@Composable
fun rememberPostNotificationsPermissionRequester(
    onResult: (granted: Boolean) -> Unit
): () -> Unit {
    val context = LocalContext.current
    val launcher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission(),
        onResult = onResult
    )
    return remember(context, launcher, onResult) {
        {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ||
                PermissionHelper.hasPostNotificationsPermission(context)
            ) {
                onResult(true)
            } else {
                launcher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        }
    }
}

/**
 * ActivityResultContracts.RequestPermission() wrapper for READ_CALENDAR.
 */
@Composable
fun rememberReadCalendarPermissionRequester(
    onResult: (granted: Boolean) -> Unit
): () -> Unit {
    val context = LocalContext.current
    val launcher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission(),
        onResult = onResult
    )
    return remember(context, launcher, onResult) {
        {
            if (PermissionHelper.hasReadCalendarPermission(context)) {
                onResult(true)
            } else {
                launcher.launch(Manifest.permission.READ_CALENDAR)
            }
        }
    }
}

/**
 * ActivityResultContracts.RequestPermission() wrapper for WRITE_CALENDAR.
 */
@Composable
fun rememberWriteCalendarPermissionRequester(
    onResult: (granted: Boolean) -> Unit
): () -> Unit {
    val context = LocalContext.current
    val launcher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission(),
        onResult = onResult
    )
    return remember(context, launcher, onResult) {
        {
            if (PermissionHelper.hasWriteCalendarPermission(context)) {
                onResult(true)
            } else {
                launcher.launch(Manifest.permission.WRITE_CALENDAR)
            }
        }
    }
}

/**
 * ActivityResultContracts.StartActivityForResult() wrapper for SCHEDULE_EXACT_ALARM
 * via Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM (Android 12+).
 * Re-checks AlarmManager.canScheduleExactAlarms() when returning from Settings.
 */
@Composable
fun rememberExactAlarmSettingsRequester(
    onResult: (granted: Boolean) -> Unit
): () -> Unit {
    val context = LocalContext.current
    val launcher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult()
    ) {
        onResult(PermissionHelper.canScheduleExactAlarms(context))
    }
    return remember(context, launcher, onResult) {
        {
            if (PermissionHelper.canScheduleExactAlarms(context)) {
                onResult(true)
            } else {
                val intent = PermissionHelper.buildExactAlarmSettingsIntent(context)
                try {
                    launcher.launch(intent)
                } catch (_: ActivityNotFoundException) {
                    PermissionHelper.openExactAlarmSettingsSafely(context)
                    onResult(PermissionHelper.canScheduleExactAlarms(context))
                }
            }
        }
    }
}

/**
 * Unified Compose controller aggregating all CarePlan runtime permission requesters.
 */
class CarePlanPermissionController(
    val requestPostNotifications: () -> Unit,
    val requestReadCalendar: () -> Unit,
    val requestWriteCalendar: () -> Unit,
    val requestExactAlarmSettings: () -> Unit
)

@Composable
fun rememberCarePlanPermissionController(
    onSnapshotUpdated: (PermissionStatusSnapshot) -> Unit
): CarePlanPermissionController {
    val context = LocalContext.current
    val notifyRefresh = remember(context, onSnapshotUpdated) {
        { onSnapshotUpdated(PermissionHelper.captureSnapshot(context)) }
    }

    val requestNotifications = rememberPostNotificationsPermissionRequester { notifyRefresh() }
    val requestReadCalendar = rememberReadCalendarPermissionRequester { notifyRefresh() }
    val requestWriteCalendar = rememberWriteCalendarPermissionRequester { notifyRefresh() }
    val requestExactAlarms = rememberExactAlarmSettingsRequester { notifyRefresh() }

    return remember(
        requestNotifications,
        requestReadCalendar,
        requestWriteCalendar,
        requestExactAlarms
    ) {
        CarePlanPermissionController(
            requestPostNotifications = requestNotifications,
            requestReadCalendar = requestReadCalendar,
            requestWriteCalendar = requestWriteCalendar,
            requestExactAlarmSettings = requestExactAlarms
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/permissions/ExactAlarmPromptStore.kt',
    name: 'ExactAlarmPromptStore.kt',
    stage: 'stage10',
    layer: 'permissions',
    language: 'kotlin',
    summary:
      'Persists boot-reschedule prompt state when RECEIVE_BOOT_COMPLETED detects missing SCHEDULE_EXACT_ALARM permission',
    content: `package com.careplan.app.permissions

import android.content.Context

/**
 * Lightweight SharedPreferences store bridging BootReceiver and MainActivity/Compose UI.
 *
 * Because Android 10+ prohibits starting Activities directly from background BroadcastReceivers,
 * BootReceiver sets this flag (and posts a settings notification) when SCHEDULE_EXACT_ALARM is
 * missing after reboot, allowing the foreground UI to immediately guide the user to Settings.
 */
object ExactAlarmPromptStore {

    private const val PREFS_NAME = "careplan_permission_prompts"
    private const val KEY_BOOT_EXACT_ALARM_PROMPT = "boot_exact_alarm_prompt_needed"

    fun markExactAlarmPromptNeededAfterBoot(context: Context) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putBoolean(KEY_BOOT_EXACT_ALARM_PROMPT, true)
            .apply()
    }

    fun isExactAlarmPromptPending(context: Context): Boolean {
        return context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getBoolean(KEY_BOOT_EXACT_ALARM_PROMPT, false)
    }

    fun clearExactAlarmPrompt(context: Context) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putBoolean(KEY_BOOT_EXACT_ALARM_PROMPT, false)
            .apply()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/permissions/LifecycleObservers.kt',
    name: 'LifecycleObservers.kt',
    stage: 'stage10',
    layer: 'permissions',
    language: 'kotlin',
    summary:
      'Lifecycle-aware Compose observers (LifecycleEventEffect + DisposableEffect) for permission sync, exact-alarm broadcast listening, and boot prompt dialog',
    content: `package com.careplan.app.permissions

import android.app.AlarmManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Build
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LifecycleEventEffect
import androidx.lifecycle.compose.LocalLifecycleOwner

/**
 * Re-captures runtime permission states every time the host Lifecycle resumes
 * (e.g., returning from Android System Settings after toggling SCHEDULE_EXACT_ALARM).
 */
@Composable
fun PermissionLifecycleObserver(
    onPermissionsRefreshed: (PermissionStatusSnapshot) -> Unit
) {
    val context = LocalContext.current
    val latestCallback by rememberUpdatedState(onPermissionsRefreshed)

    LifecycleEventEffect(Lifecycle.Event.ON_RESUME) {
        latestCallback(PermissionHelper.captureSnapshot(context))
    }
}

/**
 * DisposableEffect-managed BroadcastReceiver listening for live changes to
 * AlarmManager.ACTION_SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED (Android 12+).
 * Unregisters cleanly on disposal to avoid Context leaks.
 */
@Composable
fun ExactAlarmPermissionReceiverEffect(
    onExactAlarmPermissionChanged: (granted: Boolean) -> Unit
) {
    val context = LocalContext.current
    val latestCallback by rememberUpdatedState(onExactAlarmPermissionChanged)

    DisposableEffect(context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
            onDispose { }
        } else {
            val receiver = object : BroadcastReceiver() {
                override fun onReceive(ctx: Context, intent: Intent) {
                    if (intent.action == AlarmManager.ACTION_SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED) {
                        val granted = PermissionHelper.canScheduleExactAlarms(ctx)
                        if (granted) {
                            ExactAlarmPromptStore.clearExactAlarmPrompt(ctx)
                        }
                        latestCallback(granted)
                    }
                }
            }
            val filter = IntentFilter(
                AlarmManager.ACTION_SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED
            )
            ContextCompat.registerReceiver(
                context,
                receiver,
                filter,
                ContextCompat.RECEIVER_NOT_EXPORTED
            )
            onDispose {
                runCatching { context.unregisterReceiver(receiver) }
            }
        }
    }
}

/**
 * General-purpose DisposableEffect wrapper around LifecycleEventObserver for screens
 * that need deterministic start/resume/pause/stop callbacks with automatic cleanup.
 */
@Composable
fun ScreenLifecycleEffect(
    onStart: () -> Unit = {},
    onResume: () -> Unit = {},
    onPause: () -> Unit = {},
    onStop: () -> Unit = {}
) {
    val lifecycleOwner = LocalLifecycleOwner.current
    val latestOnStart by rememberUpdatedState(onStart)
    val latestOnResume by rememberUpdatedState(onResume)
    val latestOnPause by rememberUpdatedState(onPause)
    val latestOnStop by rememberUpdatedState(onStop)

    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_START -> latestOnStart()
                Lifecycle.Event.ON_RESUME -> latestOnResume()
                Lifecycle.Event.ON_PAUSE -> latestOnPause()
                Lifecycle.Event.ON_STOP -> latestOnStop()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
        }
    }
}

/**
 * Checks on ON_RESUME whether BootReceiver flagged a missing SCHEDULE_EXACT_ALARM permission
 * after device reboot. If still denied, prompts the user and redirects to Settings on confirm.
 */
@Composable
fun BootExactAlarmPromptEffect(
    forcePrompt: Boolean = false,
    onPermissionGrantedAfterPrompt: () -> Unit = {}
) {
    val context = LocalContext.current
    var showPromptDialog by rememberSaveable { mutableStateOf(false) }

    val exactAlarmRequester = rememberExactAlarmSettingsRequester { granted ->
        if (granted) {
            ExactAlarmPromptStore.clearExactAlarmPrompt(context)
            showPromptDialog = false
            onPermissionGrantedAfterPrompt()
        }
    }

    LifecycleEventEffect(Lifecycle.Event.ON_RESUME) {
        val canSchedule = PermissionHelper.canScheduleExactAlarms(context)
        if (canSchedule) {
            ExactAlarmPromptStore.clearExactAlarmPrompt(context)
            showPromptDialog = false
        } else if (forcePrompt || ExactAlarmPromptStore.isExactAlarmPromptPending(context)) {
            showPromptDialog = true
        }
    }

    if (showPromptDialog) {
        AlertDialog(
            onDismissRequest = {
                ExactAlarmPromptStore.clearExactAlarmPrompt(context)
                showPromptDialog = false
            },
            title = { Text("Allow Exact Step Alarms") },
            text = {
                Text(
                    "Your device restarted, and Life Lines needs Exact Alarm access in Android Settings " +
                        "to deliver your 9 daily routine reminders on time. Without it, reminders fall back to approximate timing."
                )
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        showPromptDialog = false
                        exactAlarmRequester()
                    }
                ) {
                    Text("Open Settings")
                }
            },
            dismissButton = {
                TextButton(
                    onClick = {
                        ExactAlarmPromptStore.clearExactAlarmPrompt(context)
                        showPromptDialog = false
                    }
                ) {
                    Text("Not Now")
                }
            }
        )
    }
}
`,
  },
];
