import { AndroidProjectFile } from '../types/routine';

export const ANDROID_STAGE12_FILES: AndroidProjectFile[] = [
  // =========================================================================
  // STAGE 12: BUILD CONFIGURATION, RELEASE, PROGUARD & PLAY STORE + NEOMORPHIC UI
  // =========================================================================
  {
    path: 'app/proguard-rules.pro',
    name: 'proguard-rules.pro',
    stage: 'stage12',
    layer: 'release-build',
    language: 'properties',
    summary:
      'Production R8/ProGuard keep rules protecting Room entities/DAOs, Hilt/Dagger, Compose + Navigation @Serializable routes, WorkManager, and Alarm/Boot receivers',
    content: `# =============================================================================
# CarePlan R8 / ProGuard Release Rules (Target SDK 36)
# =============================================================================

# Preserve stack trace line numbers for Play Console crash symbolication
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod

# -----------------------------------------------------------------------------
# 1. Room Database, Entities, DAOs & TypeConverters
# -----------------------------------------------------------------------------
-keep class * extends androidx.room.RoomDatabase
-keep @androidx.room.Entity class * { *; }
-keep @androidx.room.Dao interface * { *; }
-keep class com.careplan.app.data.local.AppDatabase_Impl { *; }
-keep class com.careplan.app.data.local.dao.** { *; }
-keep class com.careplan.app.data.local.entity.** { *; }
-keep class com.careplan.app.data.local.converter.** { *; }
-dontwarn androidx.room.paging.**

# -----------------------------------------------------------------------------
# 2. Hilt & Dagger Dependency Injection
# -----------------------------------------------------------------------------
-keep class dagger.hilt.** { *; }
-keep class javax.inject.** { *; }
-keep class * extends dagger.hilt.android.internal.managers.ViewComponentManager$FragmentContextWrapper { *; }
-keep @dagger.hilt.android.HiltAndroidApp class * { *; }
-keep @dagger.hilt.android.AndroidEntryPoint class * { *; }
-keep @dagger.hilt.android.lifecycle.HiltViewModel class * { *; }
-keepclassmembers class * {
    @javax.inject.Inject <init>(...);
    @javax.inject.Inject <fields>;
    @javax.inject.Inject <methods>;
}
-keep class com.careplan.app.**_HiltModules* { *; }
-keep class com.careplan.app.**_Factory { *; }
-keep class com.careplan.app.**_MembersInjector { *; }
-keep class com.careplan.app.Hilt_* { *; }

# -----------------------------------------------------------------------------
# 3. Jetpack Compose, Lifecycle ViewModels & SavedStateHandle
# -----------------------------------------------------------------------------
-keep class * extends androidx.lifecycle.ViewModel {
    <init>(...);
}
-keepclassmembers class * implements androidx.lifecycle.LifecycleObserver {
    @androidx.lifecycle.OnLifecycleEvent <methods>;
}
-keepclassmembers class * {
    @androidx.compose.runtime.Composable <methods>;
}

# -----------------------------------------------------------------------------
# 4. kotlinx.serialization (Navigation 2.8 typed routes + stepTimeOverrides JSON)
# -----------------------------------------------------------------------------
-keepattributes RuntimeVisibleAnnotations,AnnotationDefault
-keep,includedescriptorclasses class com.careplan.app.ui.navigation.CarePlanRoute**$$serializer { *; }
-keepclassmembers class com.careplan.app.ui.navigation.CarePlanRoute** {
    *** Companion;
}
-keepclasseswithmembers class com.careplan.app.ui.navigation.CarePlanRoute** {
    kotlinx.serialization.KSerializer serializer(...);
}
-if @kotlinx.serialization.Serializable class **
-keepclassmembers class <1> {
    static <1>$Companion Companion;
}
-if @kotlinx.serialization.Serializable class ** {
    static **$* *;
}
-keepclassmembers class <1>$<2> {
    kotlinx.serialization.KSerializer serializer(...);
}

# -----------------------------------------------------------------------------
# 5. WorkManager CoroutineWorker & Manifest Components
# -----------------------------------------------------------------------------
-keep class * extends androidx.work.Worker {
    public <init>(android.content.Context, androidx.work.WorkerParameters);
}
-keep class * extends androidx.work.CoroutineWorker {
    public <init>(android.content.Context, androidx.work.WorkerParameters);
}
-keep class com.careplan.app.notifications.work.CompletionWorker { *; }
-keep class com.careplan.app.notifications.receivers.AlarmReceiver { *; }
-keep class com.careplan.app.notifications.receivers.BootReceiver { *; }
-keep class com.careplan.app.notifications.service.AlarmForegroundService { *; }

# -----------------------------------------------------------------------------
# 6. Strip verbose/debug logging in production release builds
# -----------------------------------------------------------------------------
-assumenosideeffects class android.util.Log {
    public static int v(...);
    public static int d(...);
    public static int i(...);
}
`,
  },
  {
    path: 'keystore.properties.example',
    name: 'keystore.properties.example',
    stage: 'stage12',
    layer: 'release-build',
    language: 'properties',
    summary:
      'Template for release signing credentials (copy to git-ignored keystore.properties or pass CAREPLAN_* env vars in CI)',
    content: `# Copy this file to "keystore.properties" at the project root (never commit real secrets).
# Generate a Play App Signing upload keystore with:
#   keytool -genkeypair -v -keystore careplan-upload.jks -keyalg RSA -keysize 4096 \\
#     -validity 10000 -alias careplan-upload

storeFile=../careplan-upload.jks
storePassword=REPLACE_WITH_KEYSTORE_PASSWORD
keyAlias=careplan-upload
keyPassword=REPLACE_WITH_KEY_PASSWORD
`,
  },
  {
    path: '.gitignore',
    name: '.gitignore',
    stage: 'stage12',
    layer: 'release-build',
    language: 'properties',
    summary: 'Prevents signing keystores, keystore.properties, local.properties, and Gradle build outputs from being committed',
    content: `*.iml
.gradle
/local.properties
/.idea
.DS_Store
/build
/app/build
/captures
.externalNativeBuild
.cxx

# Release signing secrets (never commit!)
keystore.properties
*.jks
*.keystore
*.p12
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/theme/NeomorphicSurface.kt',
    name: 'NeomorphicSurface.kt',
    stage: 'stage12',
    layer: 'ui-theme',
    language: 'kotlin',
    summary:
      'Jetpack Compose Neomorphic (soft-UI) dual-shadow modifiers & Cyan-Cerulean Clinical palette matching the CarePlan 3-screen UI system',
    content: `package com.careplan.app.ui.theme

import android.graphics.BlurMaskFilter
import androidx.compose.foundation.background
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

@Immutable
data class NeomorphicPalette(
    val backdrop: Color,
    val canvasTop: Color,
    val canvasBottom: Color,
    val lightShadow: Color,
    val darkShadow: Color,
    val accentStart: Color,
    val accentEnd: Color,
    val onSurface: Color,
    val onSurfaceMuted: Color
) {
    val accentBrush: Brush
        get() = Brush.linearGradient(colors = listOf(accentStart, accentEnd))

    val pearlescentCardBrush: Brush
        get() = Brush.verticalGradient(colors = listOf(darkShadow.copy(alpha = 0.45f), canvasTop))
}

val ClinicalNeomorphicPalette = NeomorphicPalette(
    backdrop = Color(0xFFA6C8DC),
    canvasTop = Color(0xFFFAFBFD),
    canvasBottom = Color(0xFFE3E9F2),
    lightShadow = Color(0xFFFFFFFF),
    darkShadow = Color(0xFFC5D2E0),
    accentStart = Color(0xFF00E5F5),
    accentEnd = Color(0xFF0082C8),
    onSurface = Color(0xFF0D3559),
    onSurfaceMuted = Color(0xFF5B7088)
)

/**
 * Extruded pearlescent soft-UI surface casting a top-left white highlight and
 * bottom-right cool silver ambient shadow (matching CarePlan step cards and medallions).
 */
fun Modifier.neomorphicRaised(
    palette: NeomorphicPalette = ClinicalNeomorphicPalette,
    cornerRadius: Dp = 22.dp,
    shadowElevation: Dp = 7.dp,
    blurRadius: Dp = 14.dp
): Modifier = this
    .drawBehind {
        val radiusPx = cornerRadius.toPx()
        val offsetPx = shadowElevation.toPx()
        val blurPx = blurRadius.toPx().coerceAtLeast(1f)

        drawIntoCanvas { canvas ->
            val darkPaint = Paint().apply {
                asFrameworkPaint().apply {
                    isAntiAlias = true
                    color = palette.canvasTop.toArgb()
                    maskFilter = BlurMaskFilter(blurPx, BlurMaskFilter.Blur.NORMAL)
                    setShadowLayer(blurPx, offsetPx, offsetPx, palette.darkShadow.toArgb())
                }
            }
            val lightPaint = Paint().apply {
                asFrameworkPaint().apply {
                    isAntiAlias = true
                    color = palette.canvasTop.toArgb()
                    maskFilter = BlurMaskFilter(blurPx, BlurMaskFilter.Blur.NORMAL)
                    setShadowLayer(blurPx, -offsetPx, -offsetPx, palette.lightShadow.toArgb())
                }
            }

            canvas.drawRoundRect(0f, 0f, size.width, size.height, radiusPx, radiusPx, darkPaint)
            canvas.drawRoundRect(0f, 0f, size.width, size.height, radiusPx, radiusPx, lightPaint)
        }
    }
    .clip(RoundedCornerShape(cornerRadius))
    .background(palette.pearlescentCardBrush)

/**
 * Recessed silver-white pill surface used for search bars, accordion selectors, and completed rows.
 */
@Composable
fun Modifier.neomorphicPressed(
    palette: NeomorphicPalette = ClinicalNeomorphicPalette,
    cornerRadius: Dp = 24.dp
): Modifier = this
    .clip(RoundedCornerShape(cornerRadius))
    .background(
        Brush.verticalGradient(
            colors = listOf(
                palette.darkShadow.copy(alpha = 0.65f),
                palette.canvasBottom,
                palette.canvasTop
            )
        )
    )
`,
  },
  {
    path: 'play-store/listings/en-US/listing.md',
    name: 'listing.md',
    stage: 'stage12',
    layer: 'play-store',
    language: 'markdown',
    summary: 'Google Play Store listing copy, release notes, and store asset checklist placeholders for Life Lines v1.0.0',
    content: `# Google Play Store Metadata — Life Lines (en-US)

## App Title (max 30 chars)
Life Lines: Daily Routine Plan

## Short Description (max 80 chars)
Offline 45 & 50-day 9-step routine tracker with exact alarms and symptom logs.

## Full Description
Life Lines helps you stay consistent across structured 45-day or 50-day daily wellness routines without requiring an account or internet connection.

Key features:
- Structured 9-step daily checklist with English and local ingredient names plus preparation notes.
- Exact step reminders powered by Android AlarmManager with Doze-safe delivery and automatic reboot rescheduling.
- Daily pain-score (1–10) and symptom journal with day-by-day adherence history.
- Optional system calendar sync using CalendarContract so plan milestones appear alongside your schedule.
- Custom per-step reminder times via stepTimeOverrides JSON.
- 100% offline local Room storage — your routine and symptom logs stay on your device.

## Release Notes (v1.0.0 — versionCode 1)
- Initial release of Life Lines for Android (minSdk 24, targetSdk 36).
- 45-day and 50-day plan setup with 9 customizable daily steps.
- Exact alarm reminders, boot rescheduling, and WorkManager daily symptom check-ins.
- Offline symptom logging, adherence history, and system calendar sync.

## Store Listing Placeholders
- Category: Health & Fitness
- Content Rating: Everyone
- Support Email: support@lifelines.example.com
- Privacy Policy URL: https://lifelines.example.com/privacy
- App Icon: 512x512 PNG (32-bit, alpha enabled)
- Feature Graphic: 1024x500 PNG/JPG
- Phone Screenshots: 4–8 captures (Splash, Plan Setup, Daily Steps, Symptom Check-In, History, Settings)
`,
  },
  {
    path: 'play-store/data-safety-and-permissions.md',
    name: 'data-safety-and-permissions.md',
    stage: 'stage12',
    layer: 'play-store',
    language: 'markdown',
    summary: 'Google Play Console Data Safety declaration and policy justifications for SCHEDULE_EXACT_ALARM, FGS specialUse, and Calendar permissions',
    content: `# Google Play Data Safety & Sensitive Permission Declarations

## Data Safety Summary
- Does the app collect or share any user data? **No.**
- All plan configurations, step completions, and symptom logs are stored exclusively on-device in SQLite via AndroidX Room (\`careplan.db\`).
- No analytics SDKs, ad networks, or cloud telemetry are bundled.

## Sensitive Permission Justifications (Play Console App Content)

### 1. SCHEDULE_EXACT_ALARM
- **Core user-facing need**: Life Lines is a time-critical daily routine reminder app delivering 9 user-configured step reminders at exact HH:mm times throughout a 45- or 50-day cycle.
- **Graceful degradation**: Checks \`AlarmManager.canScheduleExactAlarms()\` prior to scheduling, redirects users to \`Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM\` when needed, and falls back to inexact alarms without crashing if denied.

### 2. USE_FULL_SCREEN_INTENT
- **Core user-facing need**: Optional high-priority step alarm alerts when the device is locked, guarded by \`NotificationManager.canUseFullScreenIntent()\` on Android 14+.

### 3. FOREGROUND_SERVICE & FOREGROUND_SERVICE_SPECIAL_USE
- **Subtype**: \`exact_careplan_alarm_delivery\`
- **Lifecycle**: Promoted immediately via \`ServiceCompat.startForeground()\` for Doze-safe alarm delivery, detaches the user-facing notification (\`STOP_FOREGROUND_DETACH\`), and stops itself via \`stopSelf()\` immediately after delivery.

### 4. READ_CALENDAR / WRITE_CALENDAR
- **Core user-facing need**: Optional user-initiated sync of Life Lines milestones and symptom check-ins into the device calendar via \`CalendarContract\`. Never accessed without explicit runtime grant.
`,
  },
];
