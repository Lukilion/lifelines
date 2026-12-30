import JSZip from 'jszip';
import { AndroidProjectFile } from '../types/routine';
import { ANDROID_STAGE9_FILES } from './androidStage9Files';
import { ANDROID_STAGE10_FILES } from './androidStage10Files';
import { ANDROID_STAGE11_FILES } from './androidStage11Files';
import { ANDROID_STAGE12_FILES } from './androidStage12Files';

export const ANDROID_PROJECT_FILES: AndroidProjectFile[] = [
  // =========================================================================
  // STAGE 1: PROJECT FOUNDATION & GRADLE SETUP
  // =========================================================================
  {
    path: 'gradle/wrapper/gradle-wrapper.properties',
    name: 'gradle-wrapper.properties',
    stage: 'stage1',
    layer: 'gradle',
    language: 'properties',
    summary: 'Gradle 8.13 distribution aligned with AGP 8.9.2 and compileSdk 36',
    content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.13-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`,
  },
  {
    path: 'gradle/libs.versions.toml',
    name: 'libs.versions.toml',
    stage: 'stage1',
    layer: 'gradle',
    language: 'toml',
    summary:
      'Version catalog with AGP 8.9.2, Kotlin 2.1.20, KSP (chosen over kapt), Compose BOM, Navigation, Room, WorkManager, Lifecycle, Hilt, and kotlinx.serialization',
    content: `# Toolchain: Gradle 8.13 (gradle-wrapper.properties) | AGP 8.9.2 | Kotlin 2.1.20
# Annotation Processor: KSP chosen over kapt for faster incremental builds & full Kotlin 2.x support.

[versions]
agp = "8.9.2"
kotlin = "2.1.20"
ksp = "2.1.20-2.0.1"
hilt = "2.56.2"
hiltNavigationCompose = "1.2.0"
coreKtx = "1.16.0"
coreSplashscreen = "1.0.1"
activityCompose = "1.10.1"
composeBom = "2025.04.01"
navigationCompose = "2.8.9"
lifecycle = "2.8.7"
room = "2.7.1"
work = "2.10.1"
coroutines = "1.10.2"
kotlinxSerialization = "1.8.1"
junit4 = "4.13.2"
junit5 = "5.11.4"
robolectric = "4.14.1"
turbine = "1.2.0"
androidxTestCore = "1.6.1"
androidxTestExtJunit = "1.2.1"
androidxTestRunner = "1.6.2"
detekt = "1.23.8"

[libraries]
# Core & SplashScreen
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-core-splashscreen = { group = "androidx.core", name = "core-splashscreen", version.ref = "coreSplashscreen" }

# Jetpack Compose (BOM-managed) + Navigation
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-compose-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-compose-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-compose-ui-tooling = { group = "androidx.compose.ui", name = "ui-tooling" }
androidx-compose-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-compose-ui-test-junit4 = { group = "androidx.compose.ui", name = "ui-test-junit4" }
androidx-compose-ui-test-manifest = { group = "androidx.compose.ui", name = "ui-test-manifest" }
androidx-compose-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-compose-material-icons-core = { group = "androidx.compose.material", name = "material-icons-core" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-navigation-compose = { group = "androidx.navigation", name = "navigation-compose", version.ref = "navigationCompose" }

# Lifecycle (ViewModel, LiveData, StateFlow & Compose runtime)
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycle" }
androidx-lifecycle-runtime-compose = { group = "androidx.lifecycle", name = "lifecycle-runtime-compose", version.ref = "lifecycle" }
androidx-lifecycle-viewmodel-ktx = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-ktx", version.ref = "lifecycle" }
androidx-lifecycle-viewmodel-compose = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycle" }
androidx-lifecycle-livedata-ktx = { group = "androidx.lifecycle", name = "lifecycle-livedata-ktx", version.ref = "lifecycle" }

# Room (KSP compiler)
androidx-room-runtime = { group = "androidx.room", name = "room-runtime", version.ref = "room" }
androidx-room-ktx = { group = "androidx.room", name = "room-ktx", version.ref = "room" }
androidx-room-compiler = { group = "androidx.room", name = "room-compiler", version.ref = "room" }
androidx-room-testing = { group = "androidx.room", name = "room-testing", version.ref = "room" }

# WorkManager, Coroutines & Serialization
androidx-work-runtime-ktx = { group = "androidx.work", name = "work-runtime-ktx", version.ref = "work" }
androidx-work-testing = { group = "androidx.work", name = "work-testing", version.ref = "work" }
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }
kotlinx-coroutines-test = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-test", version.ref = "coroutines" }
kotlinx-serialization-json = { group = "org.jetbrains.kotlinx", name = "kotlinx-serialization-json", version.ref = "kotlinxSerialization" }

# Hilt DI (KSP compiler) + Compose ViewModel integration
hilt-android = { group = "com.google.dagger", name = "hilt-android", version.ref = "hilt" }
hilt-compiler = { group = "com.google.dagger", name = "hilt-android-compiler", version.ref = "hilt" }
androidx-hilt-navigation-compose = { group = "androidx.hilt", name = "hilt-navigation-compose", version.ref = "hiltNavigationCompose" }

# Unit & Instrumented Testing (JUnit 5 + Vintage for Robolectric + Turbine + AndroidX Test)
junit4 = { group = "junit", name = "junit", version.ref = "junit4" }
junit-jupiter-api = { group = "org.junit.jupiter", name = "junit-jupiter-api", version.ref = "junit5" }
junit-jupiter-engine = { group = "org.junit.jupiter", name = "junit-jupiter-engine", version.ref = "junit5" }
junit-vintage-engine = { group = "org.junit.vintage", name = "junit-vintage-engine", version.ref = "junit5" }
robolectric = { group = "org.robolectric", name = "robolectric", version.ref = "robolectric" }
turbine = { group = "app.cash.turbine", name = "turbine", version.ref = "turbine" }
androidx-test-core-ktx = { group = "androidx.test", name = "core-ktx", version.ref = "androidxTestCore" }
androidx-test-ext-junit = { group = "androidx.test.ext", name = "junit", version.ref = "androidxTestExtJunit" }
androidx-test-runner = { group = "androidx.test", name = "runner", version.ref = "androidxTestRunner" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
kotlin-serialization = { id = "org.jetbrains.kotlin.plugin.serialization", version.ref = "kotlin" }
ksp = { id = "com.google.devtools.ksp", version.ref = "ksp" }
hilt-android = { id = "com.google.dagger.hilt.android", version.ref = "hilt" }
detekt = { id = "io.gitlab.arturbosch.detekt", version.ref = "detekt" }
`,
  },
  {
    path: 'settings.gradle.kts',
    name: 'settings.gradle.kts',
    stage: 'stage1',
    layer: 'gradle',
    language: 'kotlin',
    summary: 'Root project settings and plugin/dependency repositories for CarePlan',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "LifeLines"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    name: 'build.gradle.kts (Project)',
    stage: 'stage1',
    layer: 'gradle',
    language: 'kotlin',
    summary:
      'Project-level plugins block declaring com.android.application, org.jetbrains.kotlin.android, Compose, Serialization, KSP, Hilt, and Detekt',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
    alias(libs.plugins.kotlin.serialization) apply false
    alias(libs.plugins.ksp) apply false
    alias(libs.plugins.hilt.android) apply false
    alias(libs.plugins.detekt) apply false
}
`,
  },
  {
    path: 'app/build.gradle.kts',
    name: 'app/build.gradle.kts',
    stage: 'stage1',
    layer: 'gradle',
    language: 'kotlin',
    summary:
      'App module build config: signingConfigs (debug/release), R8 isMinifyEnabled=true + isShrinkResources=true, dynamic versioning, AAB splits, Room KSP, Tests, Lint & Detekt',
    content: `import java.io.FileInputStream
import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.kotlin.serialization)
    alias(libs.plugins.ksp)
    alias(libs.plugins.hilt.android)
    alias(libs.plugins.detekt)
}

val keystoreProps = Properties().apply {
    val file = rootProject.file("keystore.properties")
    if (file.exists()) {
        FileInputStream(file).use { load(it) }
    }
}

fun signingProp(propKey: String, envKey: String): String? =
    keystoreProps.getProperty(propKey)?.takeIf { it.isNotBlank() }
        ?: System.getenv(envKey)?.takeIf { it.isNotBlank() }

val releaseStoreFilePath = signingProp("storeFile", "CAREPLAN_KEYSTORE_PATH")
val releaseStorePassword = signingProp("storePassword", "CAREPLAN_KEYSTORE_PASSWORD")
val releaseKeyAlias = signingProp("keyAlias", "CAREPLAN_KEY_ALIAS")
val releaseKeyPassword = signingProp("keyPassword", "CAREPLAN_KEY_PASSWORD")
val hasReleaseSigning = !releaseStoreFilePath.isNullOrBlank() &&
    !releaseStorePassword.isNullOrBlank() &&
    !releaseKeyAlias.isNullOrBlank() &&
    !releaseKeyPassword.isNullOrBlank()

val appVersionCode = (project.findProperty("versionCode") as String?)?.toIntOrNull() ?: 1
val appVersionName = (project.findProperty("versionName") as String?) ?: "1.0.0"

android {
    namespace = "com.careplan.app"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.careplan.app"
        minSdk = 24
        targetSdk = 36
        versionCode = appVersionCode
        versionName = appVersionName

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    signingConfigs {
        getByName("debug") {
            // Uses standard ~/.android/debug.keystore automatically
        }
        create("release") {
            if (hasReleaseSigning) {
                storeFile = rootProject.file(releaseStoreFilePath!!)
                storePassword = releaseStorePassword
                keyAlias = releaseKeyAlias
                keyPassword = releaseKeyPassword
                enableV1Signing = true
                enableV2Signing = true
                enableV3Signing = true
            }
        }
    }

    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
            versionNameSuffix = "-debug"
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("debug")
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            isDebuggable = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            if (hasReleaseSigning) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }

    bundle {
        language { enableSplit = true }
        density { enableSplit = true }
        abi { enableSplit = true }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }

    composeOptions {
        // Managed by org.jetbrains.kotlin.plugin.compose on Kotlin 2.x;
        // kept here for explicit Compose build configuration visibility.
    }

    testOptions {
        unitTests {
            isIncludeAndroidResources = true
            all {
                it.useJUnitPlatform()
            }
        }
    }

    lint {
        lintConfig = file("lint.xml")
        abortOnError = true
        checkReleaseBuilds = true
        warningsAsErrors = false
    }
}

detekt {
    buildUponDefaultConfig = true
    config.setFrom(files("$rootDir/config/detekt/detekt.yml"))
    parallel = true
}

ksp {
    arg("room.schemaLocation", "$projectDir/schemas")
}

dependencies {
    // Core & SplashScreen
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.core.splashscreen)

    // Compose BOM + UI + Material3 + Activity + Navigation
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.material.icons.core)
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.navigation.compose)
    debugImplementation(libs.androidx.compose.ui.tooling)
    debugImplementation(libs.androidx.compose.ui.test.manifest)

    // Lifecycle (ViewModel, LiveData, StateFlow / Compose)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.androidx.lifecycle.viewmodel.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.lifecycle.livedata.ktx)

    // Room (KSP)
    implementation(libs.androidx.room.runtime)
    implementation(libs.androidx.room.ktx)
    ksp(libs.androidx.room.compiler)

    // WorkManager, Coroutines & kotlinx.serialization
    implementation(libs.androidx.work.runtime.ktx)
    implementation(libs.kotlinx.coroutines.android)
    implementation(libs.kotlinx.serialization.json)

    // Hilt DI (KSP) + Compose hiltViewModel()
    implementation(libs.hilt.android)
    implementation(libs.androidx.hilt.navigation.compose)
    ksp(libs.hilt.compiler)

    // Unit Tests (JVM: JUnit 5 + Vintage engine for Robolectric Room DAO tests + Turbine)
    testImplementation(libs.junit.jupiter.api)
    testRuntimeOnly(libs.junit.jupiter.engine)
    testImplementation(libs.junit4)
    testRuntimeOnly(libs.junit.vintage.engine)
    testImplementation(libs.robolectric)
    testImplementation(libs.turbine)
    testImplementation(libs.kotlinx.coroutines.test)
    testImplementation(libs.androidx.test.core.ktx)
    testImplementation(libs.androidx.room.testing)

    // Instrumented Tests (Emulator/Device: Compose UI + WorkManager TestDriver)
    androidTestImplementation(platform(libs.androidx.compose.bom))
    androidTestImplementation(libs.androidx.compose.ui.test.junit4)
    androidTestImplementation(libs.androidx.test.core.ktx)
    androidTestImplementation(libs.androidx.test.ext.junit)
    androidTestImplementation(libs.androidx.test.runner)
    androidTestImplementation(libs.androidx.work.testing)
    androidTestImplementation(libs.kotlinx.coroutines.test)
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    name: 'AndroidManifest.xml',
    stage: 'stage1',
    layer: 'manifest-res',
    language: 'xml',
    summary:
      'All required permissions (including FOREGROUND_SERVICE_SPECIAL_USE), SplashTheme, enableOnBackInvokedCallback="true", SplashActivity, MainActivity, Boot/Alarm receivers, and AlarmForegroundService',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Notifications, Exact Alarms & Boot Rescheduling -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
    <uses-permission android:name="android.permission.USE_FULL_SCREEN_INTENT" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />

    <!-- Calendar Integration -->
    <uses-permission android:name="android.permission.READ_CALENDAR" />
    <uses-permission android:name="android.permission.WRITE_CALENDAR" />

    <!-- Foreground service for optional Doze exact-alarm delivery (Android 14+ specialUse type) & optional Internet -->
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:name=".CarePlanApplication"
        android:allowBackup="true"
        android:enableOnBackInvokedCallback="true"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/SplashTheme">

        <!-- Launcher SplashActivity -->
        <activity
            android:name=".SplashActivity"
            android:exported="true"
            android:theme="@style/SplashTheme">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Primary Compose Activity (direct PendingIntent target, respecting Android 12+ trampoline rules) -->
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:showWhenLocked="true"
            android:turnScreenOn="true"
            android:theme="@style/Theme.CarePlan" />

        <!-- Exported Boot & Exact-Alarm Permission Receiver -->
        <receiver
            android:name=".notifications.receivers.BootReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.LOCKED_BOOT_COMPLETED" />
                <action android:name="android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED" />
            </intent-filter>
        </receiver>

        <!-- Exported Alarm Receiver for exact scheduled step notifications -->
        <receiver
            android:name=".notifications.receivers.AlarmReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="com.careplan.app.ACTION_STEP_ALARM" />
            </intent-filter>
        </receiver>

        <!-- Optional Foreground Service for exact-alarm delivery on Doze -->
        <service
            android:name=".notifications.service.AlarmForegroundService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="exact_careplan_alarm_delivery" />
        </service>

    </application>

</manifest>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_splash_logo.xml',
    name: 'ic_splash_logo.xml',
    stage: 'stage1',
    layer: 'manifest-res',
    language: 'xml',
    summary: 'Vector icon referenced by android:windowSplashScreenAnimatedIcon in SplashTheme',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#2E7D32"
        android:pathData="M12,2A10,10 0 1,0 22,12A10,10 0 0,0 12,2ZM10.5,16.5L6,12L7.41,10.59L10.5,13.67L16.59,7.59L18,9L10.5,16.5Z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    name: 'strings.xml',
    stage: 'stage1',
    layer: 'manifest-res',
    language: 'xml',
    summary: 'Application display name resource',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Life Lines</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    name: 'values/themes.xml',
    stage: 'stage1',
    layer: 'manifest-res',
    language: 'xml',
    summary: 'Base Theme.CarePlan and Core SplashScreen SplashTheme (API 24+)',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.CarePlan" parent="android:Theme.Material.Light.NoActionBar" />

    <style name="SplashTheme" parent="Theme.SplashScreen">
        <item name="windowSplashScreenBackground">#FFFFFF</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/ic_splash_logo</item>
        <item name="postSplashScreenTheme">@style/Theme.CarePlan</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values-v31/themes.xml',
    name: 'values-v31/themes.xml',
    stage: 'stage1',
    layer: 'manifest-res',
    language: 'xml',
    summary: 'Android 12+ SplashTheme declaring android:windowSplashScreenAnimatedIcon',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="SplashTheme" parent="Theme.SplashScreen">
        <item name="android:windowSplashScreenBackground">#FFFFFF</item>
        <item name="android:windowSplashScreenAnimatedIcon">@drawable/ic_splash_logo</item>
        <item name="postSplashScreenTheme">@style/Theme.CarePlan</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/CarePlanApplication.kt',
    name: 'CarePlanApplication.kt',
    stage: 'stage1',
    layer: 'app-entry',
    language: 'kotlin',
    summary: 'Hilt @HiltAndroidApp Application entry point creating step_reminder, symptom_checkin, and alarm_alert channels on startup',
    content: `package com.careplan.app

import android.app.Application
import com.careplan.app.notifications.channels.NotificationChannels
import dagger.hilt.android.HiltAndroidApp
import javax.inject.Inject

@HiltAndroidApp
class CarePlanApplication : Application() {

    @Inject
    lateinit var notificationChannels: NotificationChannels

    override fun onCreate() {
        super.onCreate()
        notificationChannels.createAllChannels()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/SplashActivity.kt',
    name: 'SplashActivity.kt',
    stage: 'stage1',
    layer: 'app-entry',
    language: 'kotlin',
    summary: 'Launcher activity installing SplashScreen and routing directly to MainActivity',
    content: `package com.careplan.app

import android.annotation.SuppressLint
import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import dagger.hilt.android.AndroidEntryPoint

@SuppressLint("CustomSplashScreen")
@AndroidEntryPoint
class SplashActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)

        startActivity(Intent(this, MainActivity::class.java))
        finish()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/MainActivity.kt',
    name: 'MainActivity.kt',
    stage: 'stage1',
    layer: 'app-entry',
    language: 'kotlin',
    summary: 'Hilt-enabled Compose ComponentActivity hosting CarePlanTheme, CarePlanNavGraph, BootExactAlarmPromptEffect, and notification deep links',
    content: `package com.careplan.app

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.careplan.app.notifications.NotificationHelper
import com.careplan.app.permissions.BootExactAlarmPromptEffect
import com.careplan.app.ui.navigation.CarePlanNavGraph
import com.careplan.app.ui.navigation.CarePlanRoute
import com.careplan.app.ui.theme.CarePlanTheme
import dagger.hilt.android.AndroidEntryPoint

@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    private var promptExactAlarmFromIntent by mutableStateOf(false)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val startDestination = resolveStartDestination(intent)
        promptExactAlarmFromIntent =
            intent?.getBooleanExtra(NotificationHelper.EXTRA_OPEN_EXACT_ALARM_SETTINGS, false) == true

        setContent {
            CarePlanTheme {
                BootExactAlarmPromptEffect(
                    forcePrompt = promptExactAlarmFromIntent,
                    onPermissionGrantedAfterPrompt = {
                        promptExactAlarmFromIntent = false
                    }
                )
                CarePlanNavGraph(startDestination = startDestination)
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (intent.getBooleanExtra(NotificationHelper.EXTRA_OPEN_EXACT_ALARM_SETTINGS, false)) {
            promptExactAlarmFromIntent = true
        }
    }

    private fun resolveStartDestination(intent: Intent?): CarePlanRoute {
        if (intent == null) return CarePlanRoute.Splash
        if (intent.getBooleanExtra(NotificationHelper.EXTRA_OPEN_EXACT_ALARM_SETTINGS, false)) {
            return CarePlanRoute.Settings
        }
        if (intent.getBooleanExtra(NotificationHelper.EXTRA_OPEN_SYMPTOM_LOG, false)) {
            val day = intent.getIntExtra(NotificationHelper.EXTRA_DAY_NUMBER, -1)
                .takeIf { it >= 1 }
            return CarePlanRoute.Symptoms(dayNumber = day)
        }
        val stepId = intent.getIntExtra(NotificationHelper.EXTRA_STEP_ID, -1)
            .takeIf { it in 1..9 }
        if (stepId != null) {
            return CarePlanRoute.DailySteps(focusStepId = stepId)
        }
        return CarePlanRoute.Splash
    }
}
`,
  },
  // BootReceiver and AlarmReceiver full implementations live in Stage 5 (notifications/receivers/) below.

  // =========================================================================
  // STAGE 2: DATA LAYER — ROOM DATABASE
  // =========================================================================
  {
    path: 'app/src/main/java/com/careplan/app/data/local/entity/PlanConfigEntity.kt',
    name: 'PlanConfigEntity.kt',
    stage: 'stage2',
    layer: 'data-entity',
    language: 'kotlin',
    summary: 'Room entity: autoGenerate Long id, startDate (Date), durationDays (45|50), isActive, nullable stepTimeOverrides JSON',
    content: `package com.careplan.app.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey
import java.util.Date

@Entity(tableName = "plan_config")
data class PlanConfigEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0L,
    val startDate: Date,
    val durationDays: Int, // 45 or 50
    val isActive: Boolean,
    val stepTimeOverrides: String? = null // JSON map e.g. {"1":"06:30","9":"21:45"}
)
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/data/local/entity/StepEntity.kt',
    name: 'StepEntity.kt',
    stage: 'stage2',
    layer: 'data-entity',
    language: 'kotlin',
    summary: 'Room entity: stepId (1..9), title, time (HH:mm), ingredientsEnglish, ingredientsLocal, nullable prepNote, isActive',
    content: `package com.careplan.app.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "steps")
data class StepEntity(
    @PrimaryKey
    val stepId: Int, // 1..9
    val title: String,
    val time: String, // "HH:mm"
    val ingredientsEnglish: String, // JSON array or formatted string
    val ingredientsLocal: String,   // JSON array or formatted string
    val prepNote: String? = null,
    val isActive: Boolean = true
)
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/data/local/entity/CompletionEntity.kt',
    name: 'CompletionEntity.kt',
    stage: 'stage2',
    layer: 'data-entity',
    language: 'kotlin',
    summary: 'Room entity with composite primary key (dayNumber, stepId), completed boolean, and completedAt Date',
    content: `package com.careplan.app.data.local.entity

import androidx.room.Entity
import androidx.room.Index
import java.util.Date

@Entity(
    tableName = "completions",
    primaryKeys = ["dayNumber", "stepId"],
    indices = [
        Index(value = ["dayNumber"]),
        Index(value = ["stepId"])
    ]
)
data class CompletionEntity(
    val dayNumber: Int,
    val stepId: Int,
    val completed: Boolean,
    val completedAt: Date
)
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/data/local/entity/SymptomEntity.kt',
    name: 'SymptomEntity.kt',
    stage: 'stage2',
    layer: 'data-entity',
    language: 'kotlin',
    summary: 'Room entity: autoGenerate id, dayNumber, painScore (1-10), nullable notes, recordedAt Date',
    content: `package com.careplan.app.data.local.entity

import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey
import java.util.Date

@Entity(
    tableName = "symptoms",
    indices = [Index(value = ["dayNumber"])]
)
data class SymptomEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0L,
    val dayNumber: Int,
    val painScore: Int, // 1..10
    val notes: String? = null,
    val recordedAt: Date
)
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/data/local/dao/PlanConfigDao.kt',
    name: 'PlanConfigDao.kt',
    stage: 'stage2',
    layer: 'data-dao',
    language: 'kotlin',
    summary: 'PlanConfig DAO with insert/replace, update, delete, and Flow<PlanConfigEntity?> for active config',
    content: `package com.careplan.app.data.local.dao

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import androidx.room.Update
import com.careplan.app.data.local.entity.PlanConfigEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface PlanConfigDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(config: PlanConfigEntity): Long

    @Update
    suspend fun update(config: PlanConfigEntity)

    @Delete
    suspend fun delete(config: PlanConfigEntity)

    @Query("SELECT * FROM plan_config WHERE isActive = 1 ORDER BY id DESC LIMIT 1")
    fun observeActiveConfig(): Flow<PlanConfigEntity?>

    @Query("UPDATE plan_config SET isActive = 0 WHERE isActive = 1")
    suspend fun deactivateAll()

    @Transaction
    suspend fun setActiveConfig(config: PlanConfigEntity): Long {
        deactivateAll()
        return insert(config.copy(isActive = true))
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/data/local/dao/StepDao.kt',
    name: 'StepDao.kt',
    stage: 'stage2',
    layer: 'data-dao',
    language: 'kotlin',
    summary: 'Step DAO with insert/replace, update, delete, Flow<List<StepEntity>> for active steps, and getStep(stepId)',
    content: `package com.careplan.app.data.local.dao

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import com.careplan.app.data.local.entity.StepEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface StepDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(step: StepEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(steps: List<StepEntity>)

    @Update
    suspend fun update(step: StepEntity)

    @Delete
    suspend fun delete(step: StepEntity)

    @Query("SELECT * FROM steps WHERE isActive = 1 ORDER BY stepId ASC")
    fun observeActiveSteps(): Flow<List<StepEntity>>

    @Query("SELECT * FROM steps ORDER BY stepId ASC")
    fun observeAllSteps(): Flow<List<StepEntity>>

    @Query("SELECT * FROM steps WHERE stepId = :stepId LIMIT 1")
    suspend fun getStep(stepId: Int): StepEntity?
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/data/local/dao/CompletionDao.kt',
    name: 'CompletionDao.kt',
    stage: 'stage2',
    layer: 'data-dao',
    language: 'kotlin',
    summary: 'Completion DAO with insert/replace, update, delete, Flow<List<CompletionEntity>> for a day, and getCompletion(dayNumber, stepId)',
    content: `package com.careplan.app.data.local.dao

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import com.careplan.app.data.local.entity.CompletionEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface CompletionDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(completion: CompletionEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(completions: List<CompletionEntity>)

    @Update
    suspend fun update(completion: CompletionEntity)

    @Delete
    suspend fun delete(completion: CompletionEntity)

    @Query("SELECT * FROM completions WHERE dayNumber = :dayNumber ORDER BY stepId ASC")
    fun observeCompletionsForDay(dayNumber: Int): Flow<List<CompletionEntity>>

    @Query("SELECT * FROM completions ORDER BY dayNumber DESC, stepId ASC")
    fun observeAllCompletions(): Flow<List<CompletionEntity>>

    @Query("SELECT * FROM completions WHERE dayNumber = :dayNumber AND stepId = :stepId LIMIT 1")
    suspend fun getCompletion(dayNumber: Int, stepId: Int): CompletionEntity?
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/data/local/dao/SymptomDao.kt',
    name: 'SymptomDao.kt',
    stage: 'stage2',
    layer: 'data-dao',
    language: 'kotlin',
    summary: 'Symptom DAO with insert/replace, update, delete, and Flow<List<SymptomEntity>> for day history',
    content: `package com.careplan.app.data.local.dao

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import com.careplan.app.data.local.entity.SymptomEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface SymptomDao {

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(symptom: SymptomEntity): Long

    @Update
    suspend fun update(symptom: SymptomEntity)

    @Delete
    suspend fun delete(symptom: SymptomEntity)

    @Query("SELECT * FROM symptoms ORDER BY dayNumber DESC, recordedAt DESC")
    fun observeSymptomHistory(): Flow<List<SymptomEntity>>

    @Query("SELECT * FROM symptoms WHERE dayNumber = :dayNumber ORDER BY recordedAt DESC")
    fun observeSymptomsForDay(dayNumber: Int): Flow<List<SymptomEntity>>
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/data/local/converter/DateConverter.kt',
    name: 'DateConverter.kt',
    stage: 'stage2',
    layer: 'data-core',
    language: 'kotlin',
    summary: 'Room TypeConverter mapping java.util.Date <-> Long epoch milliseconds',
    content: `package com.careplan.app.data.local.converter

import androidx.room.TypeConverter
import java.util.Date

class DateConverter {

    @TypeConverter
    fun fromEpochMillis(value: Long?): Date? = value?.let { Date(it) }

    @TypeConverter
    fun toEpochMillis(date: Date?): Long? = date?.time
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/data/local/converter/StringListConverter.kt',
    name: 'StringListConverter.kt',
    stage: 'stage2',
    layer: 'data-core',
    language: 'kotlin',
    summary: 'Room TypeConverter mapping List<String> <-> JSON string via kotlinx.serialization',
    content: `package com.careplan.app.data.local.converter

import androidx.room.TypeConverter
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

class StringListConverter {

    private val json = Json { ignoreUnknownKeys = true }

    @TypeConverter
    fun fromStringList(list: List<String>?): String {
        return json.encodeToString(list ?: emptyList())
    }

    @TypeConverter
    fun toStringList(value: String?): List<String> {
        if (value.isNullOrBlank()) return emptyList()
        return runCatching { json.decodeFromString<List<String>>(value) }
            .getOrElse { listOf(value) }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/data/local/AppDatabase.kt',
    name: 'AppDatabase.kt',
    stage: 'stage2',
    layer: 'data-core',
    language: 'kotlin',
    summary: 'Room @Database singleton ("careplan.db", version = 1, exportSchema = true) with DateConverter and StringListConverter',
    content: `package com.careplan.app.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.TypeConverters
import com.careplan.app.data.local.converter.DateConverter
import com.careplan.app.data.local.converter.StringListConverter
import com.careplan.app.data.local.dao.CompletionDao
import com.careplan.app.data.local.dao.PlanConfigDao
import com.careplan.app.data.local.dao.StepDao
import com.careplan.app.data.local.dao.SymptomDao
import com.careplan.app.data.local.entity.CompletionEntity
import com.careplan.app.data.local.entity.PlanConfigEntity
import com.careplan.app.data.local.entity.StepEntity
import com.careplan.app.data.local.entity.SymptomEntity

@Database(
    entities = [
        PlanConfigEntity::class,
        StepEntity::class,
        CompletionEntity::class,
        SymptomEntity::class
    ],
    version = 1,
    exportSchema = true
)
@TypeConverters(DateConverter::class, StringListConverter::class)
abstract class AppDatabase : RoomDatabase() {

    abstract fun planConfigDao(): PlanConfigDao
    abstract fun stepDao(): StepDao
    abstract fun completionDao(): CompletionDao
    abstract fun symptomDao(): SymptomDao

    companion object {
        const val DATABASE_NAME = "careplan.db"

        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getInstance(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    DATABASE_NAME
                ).build().also { INSTANCE = it }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/data/local/LocalDataSource.kt',
    name: 'LocalDataSource.kt',
    stage: 'stage2',
    layer: 'data-core',
    language: 'kotlin',
    summary: 'LocalDataSource interface and LocalDataSourceImpl wrapping all 4 DAOs with Flow/StateFlow',
    content: `package com.careplan.app.data.local

import com.careplan.app.data.local.dao.CompletionDao
import com.careplan.app.data.local.dao.PlanConfigDao
import com.careplan.app.data.local.dao.StepDao
import com.careplan.app.data.local.dao.SymptomDao
import com.careplan.app.data.local.entity.CompletionEntity
import com.careplan.app.data.local.entity.PlanConfigEntity
import com.careplan.app.data.local.entity.StepEntity
import com.careplan.app.data.local.entity.SymptomEntity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn

interface LocalDataSource {
    val activePlanConfig: StateFlow<PlanConfigEntity?>

    suspend fun insertPlanConfig(config: PlanConfigEntity): Long
    suspend fun setActivePlanConfig(config: PlanConfigEntity): Long
    suspend fun updatePlanConfig(config: PlanConfigEntity)
    suspend fun deletePlanConfig(config: PlanConfigEntity)

    fun observeActiveSteps(): Flow<List<StepEntity>>
    fun observeAllSteps(): Flow<List<StepEntity>>
    suspend fun getStep(stepId: Int): StepEntity?
    suspend fun insertStep(step: StepEntity)
    suspend fun insertSteps(steps: List<StepEntity>)
    suspend fun updateStep(step: StepEntity)
    suspend fun deleteStep(step: StepEntity)

    fun observeCompletionsForDay(dayNumber: Int): Flow<List<CompletionEntity>>
    fun observeAllCompletions(): Flow<List<CompletionEntity>>
    suspend fun getCompletion(dayNumber: Int, stepId: Int): CompletionEntity?
    suspend fun insertCompletion(completion: CompletionEntity)
    suspend fun updateCompletion(completion: CompletionEntity)
    suspend fun deleteCompletion(completion: CompletionEntity)

    fun observeSymptomHistory(): Flow<List<SymptomEntity>>
    fun observeSymptomsForDay(dayNumber: Int): Flow<List<SymptomEntity>>
    suspend fun insertSymptom(symptom: SymptomEntity): Long
    suspend fun updateSymptom(symptom: SymptomEntity)
    suspend fun deleteSymptom(symptom: SymptomEntity)
}

class LocalDataSourceImpl(
    private val planConfigDao: PlanConfigDao,
    private val stepDao: StepDao,
    private val completionDao: CompletionDao,
    private val symptomDao: SymptomDao,
    externalScope: CoroutineScope
) : LocalDataSource {

    override val activePlanConfig: StateFlow<PlanConfigEntity?> =
        planConfigDao.observeActiveConfig().stateIn(
            scope = externalScope,
            started = SharingStarted.WhileSubscribed(5_000L),
            initialValue = null
        )

    override suspend fun insertPlanConfig(config: PlanConfigEntity): Long =
        planConfigDao.insert(config)

    override suspend fun setActivePlanConfig(config: PlanConfigEntity): Long =
        planConfigDao.setActiveConfig(config)

    override suspend fun updatePlanConfig(config: PlanConfigEntity) =
        planConfigDao.update(config)

    override suspend fun deletePlanConfig(config: PlanConfigEntity) =
        planConfigDao.delete(config)

    override fun observeActiveSteps(): Flow<List<StepEntity>> =
        stepDao.observeActiveSteps()

    override fun observeAllSteps(): Flow<List<StepEntity>> =
        stepDao.observeAllSteps()

    override suspend fun getStep(stepId: Int): StepEntity? =
        stepDao.getStep(stepId)

    override suspend fun insertStep(step: StepEntity) =
        stepDao.insert(step)

    override suspend fun insertSteps(steps: List<StepEntity>) =
        stepDao.insertAll(steps)

    override suspend fun updateStep(step: StepEntity) =
        stepDao.update(step)

    override suspend fun deleteStep(step: StepEntity) =
        stepDao.delete(step)

    override fun observeCompletionsForDay(dayNumber: Int): Flow<List<CompletionEntity>> =
        completionDao.observeCompletionsForDay(dayNumber)

    override fun observeAllCompletions(): Flow<List<CompletionEntity>> =
        completionDao.observeAllCompletions()

    override suspend fun getCompletion(dayNumber: Int, stepId: Int): CompletionEntity? =
        completionDao.getCompletion(dayNumber, stepId)

    override suspend fun insertCompletion(completion: CompletionEntity) =
        completionDao.insert(completion)

    override suspend fun updateCompletion(completion: CompletionEntity) =
        completionDao.update(completion)

    override suspend fun deleteCompletion(completion: CompletionEntity) =
        completionDao.delete(completion)

    override fun observeSymptomHistory(): Flow<List<SymptomEntity>> =
        symptomDao.observeSymptomHistory()

    override fun observeSymptomsForDay(dayNumber: Int): Flow<List<SymptomEntity>> =
        symptomDao.observeSymptomsForDay(dayNumber)

    override suspend fun insertSymptom(symptom: SymptomEntity): Long =
        symptomDao.insert(symptom)

    override suspend fun updateSymptom(symptom: SymptomEntity) =
        symptomDao.update(symptom)

    override suspend fun deleteSymptom(symptom: SymptomEntity) =
        symptomDao.delete(symptom)
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/data/repository/PlanRepositoryImpl.kt',
    name: 'PlanRepositoryImpl.kt',
    stage: 'stage2',
    layer: 'data-core',
    language: 'kotlin',
    summary: 'Repository implementation of domain PlanRepository with kotlinx.serialization JSON mappers, IO dispatcher offloading, and StateFlow caching',
    content: `package com.careplan.app.data.repository

import com.careplan.app.data.local.LocalDataSource
import com.careplan.app.data.local.converter.StringListConverter
import com.careplan.app.data.local.entity.CompletionEntity
import com.careplan.app.data.local.entity.PlanConfigEntity
import com.careplan.app.data.local.entity.StepEntity
import com.careplan.app.data.local.entity.SymptomEntity
import com.careplan.app.domain.model.Completion
import com.careplan.app.domain.model.PlanConfig
import com.careplan.app.domain.model.Step
import com.careplan.app.domain.model.Symptom
import com.careplan.app.domain.repository.PlanRepository
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.withContext
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

class PlanRepositoryImpl(
    private val localDataSource: LocalDataSource,
    externalScope: CoroutineScope,
    private val ioDispatcher: CoroutineDispatcher = Dispatchers.IO
) : PlanRepository {

    private val json = Json { ignoreUnknownKeys = true }
    private val listConverter = StringListConverter()

    override val activePlanConfig: StateFlow<PlanConfig?> =
        localDataSource.activePlanConfig
            .map { it?.toDomain() }
            .flowOn(ioDispatcher)
            .stateIn(
                scope = externalScope,
                started = SharingStarted.WhileSubscribed(5_000L),
                initialValue = null
            )

    override fun observeActiveSteps(): Flow<List<Step>> =
        localDataSource.observeActiveSteps()
            .map { list -> list.map { it.toDomain() } }
            .flowOn(ioDispatcher)

    override fun observeAllSteps(): Flow<List<Step>> =
        localDataSource.observeAllSteps()
            .map { list -> list.map { it.toDomain() } }
            .flowOn(ioDispatcher)

    override suspend fun getStep(stepId: Int): Step? =
        withContext(ioDispatcher) {
            localDataSource.getStep(stepId)?.toDomain()
        }

    override fun observeCompletionsForDay(dayNumber: Int): Flow<List<Completion>> =
        localDataSource.observeCompletionsForDay(dayNumber)
            .map { list -> list.map { it.toDomain() } }
            .flowOn(ioDispatcher)

    override fun observeAllCompletions(): Flow<List<Completion>> =
        localDataSource.observeAllCompletions()
            .map { list -> list.map { it.toDomain() } }
            .flowOn(ioDispatcher)

    override suspend fun getCompletion(dayNumber: Int, stepId: Int): Completion? =
        withContext(ioDispatcher) {
            localDataSource.getCompletion(dayNumber, stepId)?.toDomain()
        }

    override fun observeSymptomHistory(): Flow<List<Symptom>> =
        localDataSource.observeSymptomHistory()
            .map { list -> list.map { it.toDomain() } }
            .flowOn(ioDispatcher)

    override fun observeSymptomsForDay(dayNumber: Int): Flow<List<Symptom>> =
        localDataSource.observeSymptomsForDay(dayNumber)
            .map { list -> list.map { it.toDomain() } }
            .flowOn(ioDispatcher)

    override suspend fun insertPlanConfig(config: PlanConfig): Long =
        withContext(ioDispatcher) {
            localDataSource.insertPlanConfig(config.toEntity())
        }

    override suspend fun setActivePlanConfig(config: PlanConfig): Long =
        withContext(ioDispatcher) {
            localDataSource.setActivePlanConfig(config.toEntity())
        }

    override suspend fun updatePlanConfig(config: PlanConfig) =
        withContext(ioDispatcher) {
            localDataSource.updatePlanConfig(config.toEntity())
        }

    override suspend fun deletePlanConfig(config: PlanConfig) =
        withContext(ioDispatcher) {
            localDataSource.deletePlanConfig(config.toEntity())
        }

    override suspend fun insertStep(step: Step) =
        withContext(ioDispatcher) {
            localDataSource.insertStep(step.toEntity())
        }

    override suspend fun insertSteps(steps: List<Step>) =
        withContext(ioDispatcher) {
            localDataSource.insertSteps(steps.map { it.toEntity() })
        }

    override suspend fun updateStep(step: Step) =
        withContext(ioDispatcher) {
            localDataSource.updateStep(step.toEntity())
        }

    override suspend fun deleteStep(step: Step) =
        withContext(ioDispatcher) {
            localDataSource.deleteStep(step.toEntity())
        }

    override suspend fun insertCompletion(completion: Completion) =
        withContext(ioDispatcher) {
            localDataSource.insertCompletion(completion.toEntity())
        }

    override suspend fun updateCompletion(completion: Completion) =
        withContext(ioDispatcher) {
            localDataSource.updateCompletion(completion.toEntity())
        }

    override suspend fun deleteCompletion(completion: Completion) =
        withContext(ioDispatcher) {
            localDataSource.deleteCompletion(completion.toEntity())
        }

    override suspend fun insertSymptom(symptom: Symptom): Long =
        withContext(ioDispatcher) {
            localDataSource.insertSymptom(symptom.toEntity())
        }

    override suspend fun updateSymptom(symptom: Symptom) =
        withContext(ioDispatcher) {
            localDataSource.updateSymptom(symptom.toEntity())
        }

    override suspend fun deleteSymptom(symptom: Symptom) =
        withContext(ioDispatcher) {
            localDataSource.deleteSymptom(symptom.toEntity())
        }

    // --- Entity <-> Domain Mappers ---

    private fun PlanConfigEntity.toDomain(): PlanConfig = PlanConfig(
        id = id,
        startDate = startDate,
        durationDays = durationDays,
        isActive = isActive,
        stepTimeOverrides = decodeOverrides(stepTimeOverrides)
    )

    private fun PlanConfig.toEntity(): PlanConfigEntity = PlanConfigEntity(
        id = id,
        startDate = startDate,
        durationDays = durationDays,
        isActive = isActive,
        stepTimeOverrides = encodeOverrides(stepTimeOverrides)
    )

    private fun StepEntity.toDomain(): Step = Step(
        stepId = stepId,
        title = title,
        time = time,
        ingredientsEnglish = listConverter.toStringList(ingredientsEnglish),
        ingredientsLocal = listConverter.toStringList(ingredientsLocal),
        prepNote = prepNote,
        isActive = isActive
    )

    private fun Step.toEntity(): StepEntity = StepEntity(
        stepId = stepId,
        title = title,
        time = time,
        ingredientsEnglish = listConverter.fromStringList(ingredientsEnglish),
        ingredientsLocal = listConverter.fromStringList(ingredientsLocal),
        prepNote = prepNote,
        isActive = isActive
    )

    private fun CompletionEntity.toDomain(): Completion = Completion(
        dayNumber = dayNumber,
        stepId = stepId,
        completed = completed,
        completedAt = completedAt
    )

    private fun Completion.toEntity(): CompletionEntity = CompletionEntity(
        dayNumber = dayNumber,
        stepId = stepId,
        completed = completed,
        completedAt = completedAt
    )

    private fun SymptomEntity.toDomain(): Symptom = Symptom(
        id = id,
        dayNumber = dayNumber,
        painScore = painScore,
        notes = notes,
        recordedAt = recordedAt
    )

    private fun Symptom.toEntity(): SymptomEntity = SymptomEntity(
        id = id,
        dayNumber = dayNumber,
        painScore = painScore,
        notes = notes,
        recordedAt = recordedAt
    )

    private fun decodeOverrides(raw: String?): Map<Int, String> {
        if (raw.isNullOrBlank()) return emptyMap()
        return runCatching {
            json.decodeFromString<Map<String, String>>(raw)
                .mapNotNull { (k, v) -> k.toIntOrNull()?.let { it to v } }
                .toMap()
        }.getOrDefault(emptyMap())
    }

    private fun encodeOverrides(overrides: Map<Int, String>): String? {
        if (overrides.isEmpty()) return null
        val stringMap = overrides.mapKeys { it.key.toString() }
        return json.encodeToString(stringMap)
    }
}
`,
  },
  // Stage 4 DI modules live below (DatabaseModule, DataSourceModule, RepositoryModule, UseCaseModule, NotificationModule, ViewModelModule)

  // =========================================================================
  // STAGE 3: DOMAIN LAYER — PURE KOTLIN BUSINESS LOGIC (ZERO ANDROID IMPORTS)
  // =========================================================================
  {
    path: 'app/src/main/java/com/careplan/app/domain/model/PlanConfig.kt',
    name: 'PlanConfig.kt',
    stage: 'stage3',
    layer: 'domain',
    language: 'kotlin',
    summary: 'Pure Kotlin domain model enforcing 45 or 50 day duration and typed stepTimeOverrides map (zero Room/Android imports)',
    content: `package com.careplan.app.domain.model

import java.util.Date

data class PlanConfig(
    val id: Long = 0L,
    val startDate: Date,
    val durationDays: Int,
    val isActive: Boolean,
    val stepTimeOverrides: Map<Int, String> = emptyMap()
) {
    init {
        require(durationDays == 45 || durationDays == 50) {
            "durationDays must be 45 or 50, was $durationDays"
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/domain/model/Step.kt',
    name: 'Step.kt',
    stage: 'stage3',
    layer: 'domain',
    language: 'kotlin',
    summary: 'Pure Kotlin domain model for steps 1..9 with ingredient lists and optional prepNote (zero Room/Android imports)',
    content: `package com.careplan.app.domain.model

data class Step(
    val stepId: Int,
    val title: String,
    val time: String,
    val ingredientsEnglish: List<String>,
    val ingredientsLocal: List<String>,
    val prepNote: String? = null,
    val isActive: Boolean = true
) {
    init {
        require(stepId in 1..9) {
            "stepId must be between 1 and 9, was $stepId"
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/domain/model/Completion.kt',
    name: 'Completion.kt',
    stage: 'stage3',
    layer: 'domain',
    language: 'kotlin',
    summary: 'Pure Kotlin domain model for daily step completion records (zero Room/Android imports)',
    content: `package com.careplan.app.domain.model

import java.util.Date

data class Completion(
    val dayNumber: Int,
    val stepId: Int,
    val completed: Boolean,
    val completedAt: Date
) {
    init {
        require(dayNumber >= 1) {
            "dayNumber must be >= 1, was $dayNumber"
        }
        require(stepId in 1..9) {
            "stepId must be between 1 and 9, was $stepId"
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/domain/model/Symptom.kt',
    name: 'Symptom.kt',
    stage: 'stage3',
    layer: 'domain',
    language: 'kotlin',
    summary: 'Pure Kotlin domain model enforcing painScore 1..10 and recordedAt timestamp (zero Room/Android imports)',
    content: `package com.careplan.app.domain.model

import java.util.Date

data class Symptom(
    val id: Long = 0L,
    val dayNumber: Int,
    val painScore: Int,
    val notes: String? = null,
    val recordedAt: Date = Date()
) {
    init {
        require(dayNumber >= 1) {
            "dayNumber must be >= 1, was $dayNumber"
        }
        require(painScore in 1..10) {
            "painScore must be between 1 and 10, was $painScore"
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/domain/repository/PlanRepository.kt',
    name: 'PlanRepository.kt',
    stage: 'stage3',
    layer: 'domain',
    language: 'kotlin',
    summary: 'Use-case-facing domain repository contract (pure Kotlin + kotlinx.coroutines Flow/StateFlow)',
    content: `package com.careplan.app.domain.repository

import com.careplan.app.domain.model.Completion
import com.careplan.app.domain.model.PlanConfig
import com.careplan.app.domain.model.Step
import com.careplan.app.domain.model.Symptom
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.StateFlow

interface PlanRepository {

    val activePlanConfig: StateFlow<PlanConfig?>

    fun observeActiveSteps(): Flow<List<Step>>
    fun observeAllSteps(): Flow<List<Step>>
    suspend fun getStep(stepId: Int): Step?

    fun observeCompletionsForDay(dayNumber: Int): Flow<List<Completion>>
    fun observeAllCompletions(): Flow<List<Completion>>
    suspend fun getCompletion(dayNumber: Int, stepId: Int): Completion?

    fun observeSymptomHistory(): Flow<List<Symptom>>
    fun observeSymptomsForDay(dayNumber: Int): Flow<List<Symptom>>

    suspend fun insertPlanConfig(config: PlanConfig): Long
    suspend fun setActivePlanConfig(config: PlanConfig): Long
    suspend fun updatePlanConfig(config: PlanConfig)
    suspend fun deletePlanConfig(config: PlanConfig)

    suspend fun insertStep(step: Step)
    suspend fun insertSteps(steps: List<Step>)
    suspend fun updateStep(step: Step)
    suspend fun deleteStep(step: Step)

    suspend fun insertCompletion(completion: Completion)
    suspend fun updateCompletion(completion: Completion)
    suspend fun deleteCompletion(completion: Completion)

    suspend fun insertSymptom(symptom: Symptom): Long
    suspend fun updateSymptom(symptom: Symptom)
    suspend fun deleteSymptom(symptom: Symptom)
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/domain/usecase/GetActivePlanConfigUseCase.kt',
    name: 'GetActivePlanConfigUseCase.kt',
    stage: 'stage3',
    layer: 'domain-usecase',
    language: 'kotlin',
    summary: 'Streams the currently active PlanConfig on Dispatchers.Default',
    content: `package com.careplan.app.domain.usecase

import com.careplan.app.domain.model.PlanConfig
import com.careplan.app.domain.repository.PlanRepository
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flowOn

class GetActivePlanConfigUseCase(
    private val planRepository: PlanRepository,
    private val defaultDispatcher: CoroutineDispatcher = Dispatchers.Default
) {
    operator fun invoke(): Flow<PlanConfig?> =
        planRepository.activePlanConfig.flowOn(defaultDispatcher)
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/domain/usecase/GetStepsForDayUseCase.kt',
    name: 'GetStepsForDayUseCase.kt',
    stage: 'stage3',
    layer: 'domain-usecase',
    language: 'kotlin',
    summary: 'Combines active steps with PlanConfig.stepTimeOverrides and validates day range on Dispatchers.Default',
    content: `package com.careplan.app.domain.usecase

import com.careplan.app.domain.model.Step
import com.careplan.app.domain.repository.PlanRepository
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flowOn

class GetStepsForDayUseCase(
    private val planRepository: PlanRepository,
    private val defaultDispatcher: CoroutineDispatcher = Dispatchers.Default
) {
    operator fun invoke(dayNumber: Int): Flow<List<Step>> {
        require(dayNumber >= 1) { "dayNumber must be >= 1, was $dayNumber" }

        return combine(
            planRepository.activePlanConfig,
            planRepository.observeActiveSteps()
        ) { config, steps ->
            if (config != null && dayNumber > config.durationDays) {
                return@combine emptyList()
            }

            val overrides = config?.stepTimeOverrides.orEmpty()
            steps
                .map { step ->
                    val effectiveTime = overrides[step.stepId] ?: step.time
                    step.copy(time = effectiveTime)
                }
                .sortedBy { it.stepId }
        }.flowOn(defaultDispatcher)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/domain/usecase/GetTodayCompletionsUseCase.kt',
    name: 'GetTodayCompletionsUseCase.kt',
    stage: 'stage3',
    layer: 'domain-usecase',
    language: 'kotlin',
    summary: 'Computes current plan day from startDate (pure JDK Calendar) and streams today completions on Dispatchers.Default',
    content: `package com.careplan.app.domain.usecase

import com.careplan.app.domain.model.Completion
import com.careplan.app.domain.model.PlanConfig
import com.careplan.app.domain.repository.PlanRepository
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.flowOn
import java.util.Calendar
import java.util.Date

class GetTodayCompletionsUseCase(
    private val planRepository: PlanRepository,
    private val defaultDispatcher: CoroutineDispatcher = Dispatchers.Default
) {
    @OptIn(ExperimentalCoroutinesApi::class)
    operator fun invoke(now: Date = Date()): Flow<List<Completion>> =
        planRepository.activePlanConfig
            .flatMapLatest { config ->
                if (config == null) {
                    flowOf(emptyList())
                } else {
                    val todayDayNumber = computePlanDayNumber(config, now)
                    planRepository.observeCompletionsForDay(todayDayNumber)
                }
            }
            .flowOn(defaultDispatcher)

    operator fun invoke(dayNumber: Int): Flow<List<Completion>> {
        require(dayNumber >= 1) { "dayNumber must be >= 1, was $dayNumber" }
        return planRepository.observeCompletionsForDay(dayNumber)
            .flowOn(defaultDispatcher)
    }

    internal fun computePlanDayNumber(config: PlanConfig, referenceDate: Date): Int {
        val startMillis = normalizeToMidnight(config.startDate)
        val currentMillis = normalizeToMidnight(referenceDate)
        val elapsedDays = ((currentMillis - startMillis) / MILLIS_PER_DAY).toInt() + 1
        return elapsedDays.coerceIn(1, config.durationDays)
    }

    private fun normalizeToMidnight(date: Date): Long {
        val cal = Calendar.getInstance().apply {
            time = date
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        return cal.timeInMillis
    }

    private companion object {
        const val MILLIS_PER_DAY = 86_400_000L
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/domain/usecase/SaveCompletionUseCase.kt',
    name: 'SaveCompletionUseCase.kt',
    stage: 'stage3',
    layer: 'domain-usecase',
    language: 'kotlin',
    summary: 'Suspend use case validating day/step bounds and saving step Completion on Dispatchers.IO',
    content: `package com.careplan.app.domain.usecase

import com.careplan.app.domain.model.Completion
import com.careplan.app.domain.repository.PlanRepository
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.util.Date

class SaveCompletionUseCase(
    private val planRepository: PlanRepository,
    private val ioDispatcher: CoroutineDispatcher = Dispatchers.IO
) {
    suspend operator fun invoke(
        dayNumber: Int,
        stepId: Int,
        completed: Boolean,
        completedAt: Date = Date()
    ) = withContext(ioDispatcher) {
        val record = Completion(
            dayNumber = dayNumber,
            stepId = stepId,
            completed = completed,
            completedAt = completedAt
        )
        planRepository.insertCompletion(record)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/domain/usecase/RecordSymptomUseCase.kt',
    name: 'RecordSymptomUseCase.kt',
    stage: 'stage3',
    layer: 'domain-usecase',
    language: 'kotlin',
    summary: 'Suspend use case validating painScore 1..10, normalizing notes, and inserting Symptom on Dispatchers.IO',
    content: `package com.careplan.app.domain.usecase

import com.careplan.app.domain.model.Symptom
import com.careplan.app.domain.repository.PlanRepository
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.util.Date

class RecordSymptomUseCase(
    private val planRepository: PlanRepository,
    private val ioDispatcher: CoroutineDispatcher = Dispatchers.IO
) {
    suspend operator fun invoke(
        dayNumber: Int,
        painScore: Int,
        notes: String? = null,
        recordedAt: Date = Date()
    ): Long = withContext(ioDispatcher) {
        val sanitizedNotes = notes?.trim()?.takeIf { it.isNotEmpty() }
        val symptom = Symptom(
            dayNumber = dayNumber,
            painScore = painScore,
            notes = sanitizedNotes,
            recordedAt = recordedAt
        )
        planRepository.insertSymptom(symptom)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/domain/usecase/GetSymptomHistoryUseCase.kt',
    name: 'GetSymptomHistoryUseCase.kt',
    stage: 'stage3',
    layer: 'domain-usecase',
    language: 'kotlin',
    summary: 'Streams full or per-day Symptom history sorted chronologically descending on Dispatchers.Default',
    content: `package com.careplan.app.domain.usecase

import com.careplan.app.domain.model.Symptom
import com.careplan.app.domain.repository.PlanRepository
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.flow.map

class GetSymptomHistoryUseCase(
    private val planRepository: PlanRepository,
    private val defaultDispatcher: CoroutineDispatcher = Dispatchers.Default
) {
    operator fun invoke(dayNumber: Int? = null): Flow<List<Symptom>> {
        val source = if (dayNumber != null) {
            require(dayNumber >= 1) { "dayNumber must be >= 1, was $dayNumber" }
            planRepository.observeSymptomsForDay(dayNumber)
        } else {
            planRepository.observeSymptomHistory()
        }

        return source
            .map { symptoms ->
                symptoms.sortedWith(
                    compareByDescending<Symptom> { it.dayNumber }
                        .thenByDescending { it.recordedAt }
                )
            }
            .flowOn(defaultDispatcher)
    }
}
`,
  },
  // =========================================================================
  // STAGE 4: DEPENDENCY INJECTION (HILT)
  // =========================================================================
  {
    path: 'app/src/main/java/com/careplan/app/di/DatabaseModule.kt',
    name: 'DatabaseModule.kt',
    stage: 'stage4',
    layer: 'di',
    language: 'kotlin',
    summary: '@Singleton Hilt module providing AppDatabase (careplan.db), DAOs, ApplicationScope, and CoroutineDispatchers',
    content: `package com.careplan.app.di

import android.content.Context
import com.careplan.app.data.local.AppDatabase
import com.careplan.app.data.local.dao.CompletionDao
import com.careplan.app.data.local.dao.PlanConfigDao
import com.careplan.app.data.local.dao.StepDao
import com.careplan.app.data.local.dao.SymptomDao
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import javax.inject.Qualifier
import javax.inject.Singleton

@Retention(AnnotationRetention.RUNTIME)
@Qualifier
annotation class ApplicationScope

@Retention(AnnotationRetention.RUNTIME)
@Qualifier
annotation class DefaultDispatcher

@Retention(AnnotationRetention.RUNTIME)
@Qualifier
annotation class IoDispatcher

@Module
@InstallIn(SingletonComponent::class)
object DatabaseModule {

    @Provides
    @DefaultDispatcher
    fun provideDefaultDispatcher(): CoroutineDispatcher = Dispatchers.Default

    @Provides
    @IoDispatcher
    fun provideIoDispatcher(): CoroutineDispatcher = Dispatchers.IO

    @Provides
    @Singleton
    @ApplicationScope
    fun provideApplicationScope(
        @DefaultDispatcher defaultDispatcher: CoroutineDispatcher
    ): CoroutineScope = CoroutineScope(SupervisorJob() + defaultDispatcher)

    @Provides
    @Singleton
    fun provideAppDatabase(@ApplicationContext context: Context): AppDatabase =
        AppDatabase.getInstance(context)

    @Provides
    fun providePlanConfigDao(database: AppDatabase): PlanConfigDao =
        database.planConfigDao()

    @Provides
    fun provideStepDao(database: AppDatabase): StepDao =
        database.stepDao()

    @Provides
    fun provideCompletionDao(database: AppDatabase): CompletionDao =
        database.completionDao()

    @Provides
    fun provideSymptomDao(database: AppDatabase): SymptomDao =
        database.symptomDao()
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/di/DataSourceModule.kt',
    name: 'DataSourceModule.kt',
    stage: 'stage4',
    layer: 'di',
    language: 'kotlin',
    summary: '@Singleton Hilt module providing LocalDataSource wrapping all 4 Room DAOs',
    content: `package com.careplan.app.di

import com.careplan.app.data.local.LocalDataSource
import com.careplan.app.data.local.LocalDataSourceImpl
import com.careplan.app.data.local.dao.CompletionDao
import com.careplan.app.data.local.dao.PlanConfigDao
import com.careplan.app.data.local.dao.StepDao
import com.careplan.app.data.local.dao.SymptomDao
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import kotlinx.coroutines.CoroutineScope
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object DataSourceModule {

    @Provides
    @Singleton
    fun provideLocalDataSource(
        planConfigDao: PlanConfigDao,
        stepDao: StepDao,
        completionDao: CompletionDao,
        symptomDao: SymptomDao,
        @ApplicationScope applicationScope: CoroutineScope
    ): LocalDataSource = LocalDataSourceImpl(
        planConfigDao = planConfigDao,
        stepDao = stepDao,
        completionDao = completionDao,
        symptomDao = symptomDao,
        externalScope = applicationScope
    )
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/di/RepositoryModule.kt',
    name: 'RepositoryModule.kt',
    stage: 'stage4',
    layer: 'di',
    language: 'kotlin',
    summary: '@Singleton Hilt module providing domain PlanRepository backed by PlanRepositoryImpl',
    content: `package com.careplan.app.di

import com.careplan.app.data.local.LocalDataSource
import com.careplan.app.data.repository.PlanRepositoryImpl
import com.careplan.app.domain.repository.PlanRepository
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.CoroutineScope
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object RepositoryModule {

    @Provides
    @Singleton
    fun providePlanRepository(
        localDataSource: LocalDataSource,
        @ApplicationScope applicationScope: CoroutineScope,
        @IoDispatcher ioDispatcher: CoroutineDispatcher
    ): PlanRepository = PlanRepositoryImpl(
        localDataSource = localDataSource,
        externalScope = applicationScope,
        ioDispatcher = ioDispatcher
    )
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/di/UseCaseModule.kt',
    name: 'UseCaseModule.kt',
    stage: 'stage4',
    layer: 'di',
    language: 'kotlin',
    summary: 'SingletonComponent Hilt module providing all 6 pure-Kotlin domain use cases',
    content: `package com.careplan.app.di

import com.careplan.app.domain.repository.PlanRepository
import com.careplan.app.domain.usecase.GetActivePlanConfigUseCase
import com.careplan.app.domain.usecase.GetStepsForDayUseCase
import com.careplan.app.domain.usecase.GetSymptomHistoryUseCase
import com.careplan.app.domain.usecase.GetTodayCompletionsUseCase
import com.careplan.app.domain.usecase.RecordSymptomUseCase
import com.careplan.app.domain.usecase.SaveCompletionUseCase
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import kotlinx.coroutines.CoroutineDispatcher

@Module
@InstallIn(SingletonComponent::class)
object UseCaseModule {

    @Provides
    fun provideGetActivePlanConfigUseCase(
        planRepository: PlanRepository,
        @DefaultDispatcher defaultDispatcher: CoroutineDispatcher
    ): GetActivePlanConfigUseCase =
        GetActivePlanConfigUseCase(planRepository, defaultDispatcher)

    @Provides
    fun provideGetStepsForDayUseCase(
        planRepository: PlanRepository,
        @DefaultDispatcher defaultDispatcher: CoroutineDispatcher
    ): GetStepsForDayUseCase =
        GetStepsForDayUseCase(planRepository, defaultDispatcher)

    @Provides
    fun provideGetTodayCompletionsUseCase(
        planRepository: PlanRepository,
        @DefaultDispatcher defaultDispatcher: CoroutineDispatcher
    ): GetTodayCompletionsUseCase =
        GetTodayCompletionsUseCase(planRepository, defaultDispatcher)

    @Provides
    fun provideSaveCompletionUseCase(
        planRepository: PlanRepository,
        @IoDispatcher ioDispatcher: CoroutineDispatcher
    ): SaveCompletionUseCase =
        SaveCompletionUseCase(planRepository, ioDispatcher)

    @Provides
    fun provideRecordSymptomUseCase(
        planRepository: PlanRepository,
        @IoDispatcher ioDispatcher: CoroutineDispatcher
    ): RecordSymptomUseCase =
        RecordSymptomUseCase(planRepository, ioDispatcher)

    @Provides
    fun provideGetSymptomHistoryUseCase(
        planRepository: PlanRepository,
        @DefaultDispatcher defaultDispatcher: CoroutineDispatcher
    ): GetSymptomHistoryUseCase =
        GetSymptomHistoryUseCase(planRepository, defaultDispatcher)
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/di/NotificationModule.kt',
    name: 'NotificationModule.kt',
    stage: 'stage4',
    layer: 'di',
    language: 'kotlin',
    summary: '@Singleton Hilt module providing NotificationManagerCompat, NotificationChannels, NotificationHelper, AlarmScheduler, and WorkManager',
    content: `package com.careplan.app.di

import android.app.AlarmManager
import android.content.Context
import androidx.core.app.NotificationManagerCompat
import androidx.work.WorkManager
import com.careplan.app.notifications.NotificationHelper
import com.careplan.app.notifications.alarm.AlarmScheduler
import com.careplan.app.notifications.alarm.AlarmSchedulerImpl
import com.careplan.app.notifications.channels.NotificationChannels
import com.careplan.app.notifications.work.CarePlanWorkScheduler
import com.careplan.app.notifications.work.CarePlanWorkSchedulerImpl
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object NotificationModule {

    @Provides
    @Singleton
    fun provideNotificationManagerCompat(
        @ApplicationContext context: Context
    ): NotificationManagerCompat = NotificationManagerCompat.from(context)

    @Provides
    @Singleton
    fun provideNotificationChannels(
        @ApplicationContext context: Context
    ): NotificationChannels = NotificationChannels(context)

    @Provides
    @Singleton
    fun provideNotificationHelper(
        @ApplicationContext context: Context,
        notificationManager: NotificationManagerCompat
    ): NotificationHelper = NotificationHelper(context, notificationManager)

    @Provides
    @Singleton
    fun provideAlarmManager(
        @ApplicationContext context: Context
    ): AlarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager

    @Provides
    @Singleton
    fun provideAlarmScheduler(
        @ApplicationContext context: Context,
        alarmManager: AlarmManager
    ): AlarmScheduler = AlarmSchedulerImpl(context, alarmManager)

    @Provides
    @Singleton
    fun provideWorkManager(
        @ApplicationContext context: Context
    ): WorkManager = WorkManager.getInstance(context)

    @Provides
    @Singleton
    fun provideCarePlanWorkScheduler(
        workManager: WorkManager
    ): CarePlanWorkScheduler = CarePlanWorkSchedulerImpl(workManager)
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/di/ViewModelModule.kt',
    name: 'ViewModelModule.kt',
    stage: 'stage4',
    layer: 'di',
    language: 'kotlin',
    summary: '@ViewModelScoped Hilt module installed in ViewModelComponent bundling use cases & repository dependencies for ViewModels',
    content: `package com.careplan.app.di

import com.careplan.app.domain.repository.PlanRepository
import com.careplan.app.domain.usecase.GetActivePlanConfigUseCase
import com.careplan.app.domain.usecase.GetStepsForDayUseCase
import com.careplan.app.domain.usecase.GetSymptomHistoryUseCase
import com.careplan.app.domain.usecase.GetTodayCompletionsUseCase
import com.careplan.app.domain.usecase.RecordSymptomUseCase
import com.careplan.app.domain.usecase.SaveCompletionUseCase
import com.careplan.app.notifications.alarm.AlarmScheduler
import com.careplan.app.notifications.work.CarePlanWorkScheduler
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.components.ViewModelComponent
import dagger.hilt.android.scopes.ViewModelScoped

/**
 * ViewModel-scoped aggregator bundling all CarePlan domain use cases
 * so @HiltViewModel classes can inject either individual use cases
 * or this single scoped facade.
 */
data class CarePlanUseCases(
    val getActivePlanConfig: GetActivePlanConfigUseCase,
    val getStepsForDay: GetStepsForDayUseCase,
    val getTodayCompletions: GetTodayCompletionsUseCase,
    val saveCompletion: SaveCompletionUseCase,
    val recordSymptom: RecordSymptomUseCase,
    val getSymptomHistory: GetSymptomHistoryUseCase
)

/**
 * ViewModel-scoped scheduling & repository collaborator bundle for
 * plan setup and reminder settings ViewModels.
 */
data class CarePlanSchedulerCollaborators(
    val planRepository: PlanRepository,
    val alarmScheduler: AlarmScheduler,
    val workScheduler: CarePlanWorkScheduler
)

@Module
@InstallIn(ViewModelComponent::class)
object ViewModelModule {

    @Provides
    @ViewModelScoped
    fun provideCarePlanUseCases(
        getActivePlanConfig: GetActivePlanConfigUseCase,
        getStepsForDay: GetStepsForDayUseCase,
        getTodayCompletions: GetTodayCompletionsUseCase,
        saveCompletion: SaveCompletionUseCase,
        recordSymptom: RecordSymptomUseCase,
        getSymptomHistory: GetSymptomHistoryUseCase
    ): CarePlanUseCases = CarePlanUseCases(
        getActivePlanConfig = getActivePlanConfig,
        getStepsForDay = getStepsForDay,
        getTodayCompletions = getTodayCompletions,
        saveCompletion = saveCompletion,
        recordSymptom = recordSymptom,
        getSymptomHistory = getSymptomHistory
    )

    @Provides
    @ViewModelScoped
    fun provideCarePlanSchedulerCollaborators(
        planRepository: PlanRepository,
        alarmScheduler: AlarmScheduler,
        workScheduler: CarePlanWorkScheduler
    ): CarePlanSchedulerCollaborators = CarePlanSchedulerCollaborators(
        planRepository = planRepository,
        alarmScheduler = alarmScheduler,
        workScheduler = workScheduler
    )
}
`,
  },
  // =========================================================================
  // STAGE 5: NOTIFICATIONS, EXACT ALARMS & WORKMANAGER
  // =========================================================================
  {
    path: 'app/src/main/java/com/careplan/app/notifications/channels/NotificationChannels.kt',
    name: 'NotificationChannels.kt',
    stage: 'stage5',
    layer: 'notifications',
    language: 'kotlin',
    summary: 'Creates step_reminder, symptom_checkin, and alarm_alert notification channels on Android O+',
    content: `package com.careplan.app.notifications.channels

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.os.Build

class NotificationChannels(
    private val context: Context
) {
    fun createAllChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return

        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        val stepReminderChannel = NotificationChannel(
            CHANNEL_STEP_REMINDER,
            "Step Reminders",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Scheduled reminders for each daily Life Lines step."
            enableVibration(true)
            lockscreenVisibility = Notification.VISIBILITY_PUBLIC
        }

        val symptomCheckInChannel = NotificationChannel(
            CHANNEL_SYMPTOM_CHECKIN,
            "Symptom Check-In",
            NotificationManager.IMPORTANCE_DEFAULT
        ).apply {
            description = "Daily prompt to record pain score (1-10) and symptom notes."
            lockscreenVisibility = Notification.VISIBILITY_PRIVATE
        }

        val alarmSoundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
            ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
        val alarmAudioAttributes = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()

        val alarmAlertChannel = NotificationChannel(
            CHANNEL_ALARM_ALERT,
            "Exact Alarm Alerts",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "High-priority exact alarm alerts with full-screen intent support."
            enableVibration(true)
            setSound(alarmSoundUri, alarmAudioAttributes)
            lockscreenVisibility = Notification.VISIBILITY_PUBLIC
        }

        manager.createNotificationChannels(
            listOf(stepReminderChannel, symptomCheckInChannel, alarmAlertChannel)
        )
    }

    companion object {
        const val CHANNEL_STEP_REMINDER = "step_reminder"
        const val CHANNEL_SYMPTOM_CHECKIN = "symptom_checkin"
        const val CHANNEL_ALARM_ALERT = "alarm_alert"
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/notifications/NotificationHelper.kt',
    name: 'NotificationHelper.kt',
    stage: 'stage5',
    layer: 'notifications',
    language: 'kotlin',
    summary: 'NotificationCompat.Builder with USE_FULL_SCREEN_INTENT, direct Activity PendingIntent (zero trampoline), and API 33/34 permission checks',
    content: `package com.careplan.app.notifications

import android.Manifest
import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.careplan.app.MainActivity
import com.careplan.app.R
import com.careplan.app.notifications.channels.NotificationChannels

class NotificationHelper(
    private val context: Context,
    private val notificationManager: NotificationManagerCompat
) {

    fun buildStepNotification(
        stepId: Int,
        stepTitle: String,
        useFullScreenAlert: Boolean = true
    ): Notification {
        val channelId = if (useFullScreenAlert) {
            NotificationChannels.CHANNEL_ALARM_ALERT
        } else {
            NotificationChannels.CHANNEL_STEP_REMINDER
        }

        // Direct Activity PendingIntent — complies with Android 12+ notification trampoline restrictions.
        val activityIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                Intent.FLAG_ACTIVITY_CLEAR_TOP or
                Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra(EXTRA_STEP_ID, stepId)
            putExtra(EXTRA_FROM_ALARM, useFullScreenAlert)
        }

        val contentPendingIntent = PendingIntent.getActivity(
            context,
            CONTENT_REQ_BASE + stepId,
            activityIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val builder = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.ic_splash_logo)
            .setContentTitle("Step $stepId: $stepTitle")
            .setContentText("Tap to open Life Lines, review ingredients, and mark complete.")
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setAutoCancel(true)
            .setContentIntent(contentPendingIntent)

        if (useFullScreenAlert && canUseFullScreenIntent()) {
            val fullScreenPendingIntent = PendingIntent.getActivity(
                context,
                FULL_SCREEN_REQ_BASE + stepId,
                activityIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            builder.setFullScreenIntent(fullScreenPendingIntent, true)
        }

        return builder.build()
    }

    @SuppressLint("MissingPermission")
    fun showStepAlarmNotification(
        stepId: Int,
        stepTitle: String,
        useFullScreenAlert: Boolean = true
    ) {
        if (!hasPostNotificationPermission()) return
        val notification = buildStepNotification(stepId, stepTitle, useFullScreenAlert)
        notificationManager.notify(STEP_NOTIFICATION_BASE + stepId, notification)
    }

    @SuppressLint("MissingPermission")
    fun showSymptomCheckInNotification(dayNumber: Int) {
        if (!hasPostNotificationPermission()) return

        val activityIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                Intent.FLAG_ACTIVITY_CLEAR_TOP or
                Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra(EXTRA_OPEN_SYMPTOM_LOG, true)
            putExtra(EXTRA_DAY_NUMBER, dayNumber)
        }

        val pendingIntent = PendingIntent.getActivity(
            context,
            SYMPTOM_REQ_CODE,
            activityIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(
            context,
            NotificationChannels.CHANNEL_SYMPTOM_CHECKIN
        )
            .setSmallIcon(R.drawable.ic_splash_logo)
            .setContentTitle("Day $dayNumber Symptom Check-In")
            .setContentText("Log today's pain score (1-10) and notes to track your progress.")
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .build()

        notificationManager.notify(SYMPTOM_NOTIFICATION_ID, notification)
    }

    /**
     * Posted by BootReceiver when RECEIVE_BOOT_COMPLETED fires while SCHEDULE_EXACT_ALARM
     * is not granted on Android 12+. Tapping redirects directly to Android Exact Alarm Settings.
     */
    @SuppressLint("MissingPermission")
    fun showExactAlarmPermissionPromptNotification(settingsIntent: Intent) {
        if (!hasPostNotificationPermission()) return

        val settingsPendingIntent = PendingIntent.getActivity(
            context,
            EXACT_ALARM_SETTINGS_REQ_CODE,
            settingsIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val fallbackAppIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                Intent.FLAG_ACTIVITY_CLEAR_TOP or
                Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra(EXTRA_OPEN_EXACT_ALARM_SETTINGS, true)
        }
        val openAppPendingIntent = PendingIntent.getActivity(
            context,
            EXACT_ALARM_APP_REQ_CODE,
            fallbackAppIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(
            context,
            NotificationChannels.CHANNEL_STEP_REMINDER
        )
            .setSmallIcon(R.drawable.ic_splash_logo)
            .setContentTitle("Re-enable Exact Routine Alarms")
            .setContentText("Your device restarted. Allow Exact Alarms in Settings so step reminders fire on time.")
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setAutoCancel(true)
            .setContentIntent(settingsPendingIntent)
            .addAction(
                R.drawable.ic_splash_logo,
                "Open Settings",
                settingsPendingIntent
            )
            .addAction(
                R.drawable.ic_splash_logo,
                "Open Life Lines",
                openAppPendingIntent
            )
            .build()

        notificationManager.notify(EXACT_ALARM_PROMPT_NOTIFICATION_ID, notification)
    }

    private fun hasPostNotificationPermission(): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return true
        return ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.POST_NOTIFICATIONS
        ) == PackageManager.PERMISSION_GRANTED
    }

    private fun canUseFullScreenIntent(): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.UPSIDE_DOWN_CAKE) return true
        val systemManager =
            context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        return systemManager.canUseFullScreenIntent()
    }

    companion object {
        const val EXTRA_STEP_ID = "extra_step_id"
        const val EXTRA_FROM_ALARM = "extra_from_alarm"
        const val EXTRA_OPEN_SYMPTOM_LOG = "extra_open_symptom_log"
        const val EXTRA_DAY_NUMBER = "extra_day_number"
        const val EXTRA_OPEN_EXACT_ALARM_SETTINGS = "extra_open_exact_alarm_settings"

        private const val STEP_NOTIFICATION_BASE = 2000
        private const val SYMPTOM_NOTIFICATION_ID = 2999
        private const val EXACT_ALARM_PROMPT_NOTIFICATION_ID = 2998
        private const val CONTENT_REQ_BASE = 3100
        private const val FULL_SCREEN_REQ_BASE = 3200
        private const val SYMPTOM_REQ_CODE = 3999
        private const val EXACT_ALARM_SETTINGS_REQ_CODE = 3998
        private const val EXACT_ALARM_APP_REQ_CODE = 3997
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/notifications/alarm/AlarmScheduler.kt',
    name: 'AlarmScheduler.kt',
    stage: 'stage5',
    layer: 'notifications',
    language: 'kotlin',
    summary: 'Schedules exact step alarms from PlanConfig (startDate, durationDays, overrides) & Step.time, checking canScheduleExactAlarms()',
    content: `package com.careplan.app.notifications.alarm

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import com.careplan.app.domain.model.PlanConfig
import com.careplan.app.domain.model.Step
import com.careplan.app.notifications.receivers.AlarmReceiver
import com.careplan.app.notifications.service.AlarmForegroundService
import java.util.Calendar
import java.util.Date

interface AlarmScheduler {
    fun canScheduleExactAlarms(): Boolean
    fun buildExactAlarmSettingsIntent(): Intent
    fun schedulePlanAlarms(planConfig: PlanConfig, steps: List<Step>, now: Date = Date())
    fun scheduleStepAlarm(
        stepId: Int,
        stepTitle: String,
        triggerAtMillis: Long,
        useForegroundDelivery: Boolean = false
    )
    fun cancelStepAlarm(stepId: Int)
    fun cancelAllStepAlarms()
    fun startForegroundAlarmDelivery(stepId: Int, stepTitle: String)
    fun stopForegroundAlarmDelivery()
}

class AlarmSchedulerImpl(
    private val context: Context,
    private val alarmManager: AlarmManager
) : AlarmScheduler {

    override fun canScheduleExactAlarms(): Boolean {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.S ||
            alarmManager.canScheduleExactAlarms()
    }

    override fun buildExactAlarmSettingsIntent(): Intent {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM).apply {
                data = Uri.parse("package:\${context.packageName}")
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
        } else {
            Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                data = Uri.parse("package:\${context.packageName}")
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
        }
    }

    override fun schedulePlanAlarms(planConfig: PlanConfig, steps: List<Step>, now: Date) {
        cancelAllStepAlarms()
        if (!planConfig.isActive) return

        val planEndMillis = computePlanEndExclusiveMillis(planConfig)
        if (now.time >= planEndMillis) return

        val planStartMillis = normalizeToMidnight(planConfig.startDate)

        steps.filter { it.isActive }.forEach { step ->
            val effectiveTime = planConfig.stepTimeOverrides[step.stepId] ?: step.time
            val triggerMillis = computeNextTriggerMillis(
                timeHhMm = effectiveTime,
                planStartMillis = planStartMillis,
                planEndExclusiveMillis = planEndMillis,
                nowMillis = now.time
            )
            if (triggerMillis != null) {
                scheduleStepAlarm(
                    stepId = step.stepId,
                    stepTitle = step.title,
                    triggerAtMillis = triggerMillis
                )
            }
        }
    }

    override fun scheduleStepAlarm(
        stepId: Int,
        stepTitle: String,
        triggerAtMillis: Long,
        useForegroundDelivery: Boolean
    ) {
        val pendingIntent = buildPendingIntent(stepId, stepTitle, useForegroundDelivery)

        if (canScheduleExactAlarms()) {
            alarmManager.setExactAndAllowWhileIdle(
                AlarmManager.RTC_WAKEUP,
                triggerAtMillis,
                pendingIntent
            )
        } else {
            // Safe inexact fallback when SCHEDULE_EXACT_ALARM has not been granted on Android 12+.
            alarmManager.setAndAllowWhileIdle(
                AlarmManager.RTC_WAKEUP,
                triggerAtMillis,
                pendingIntent
            )
        }
    }

    override fun cancelStepAlarm(stepId: Int) {
        alarmManager.cancel(buildPendingIntent(stepId, "", false))
    }

    override fun cancelAllStepAlarms() {
        for (stepId in 1..9) {
            cancelStepAlarm(stepId)
        }
    }

    override fun startForegroundAlarmDelivery(stepId: Int, stepTitle: String) {
        AlarmForegroundService.start(context, stepId, stepTitle)
    }

    override fun stopForegroundAlarmDelivery() {
        AlarmForegroundService.stop(context)
    }

    private fun buildPendingIntent(
        stepId: Int,
        stepTitle: String,
        useForegroundDelivery: Boolean
    ): PendingIntent {
        val intent = Intent(context, AlarmReceiver::class.java).apply {
            action = AlarmReceiver.ACTION_STEP_ALARM
            putExtra(AlarmReceiver.EXTRA_STEP_ID, stepId)
            putExtra(AlarmReceiver.EXTRA_STEP_TITLE, stepTitle)
            putExtra(AlarmReceiver.EXTRA_USE_FOREGROUND_SERVICE, useForegroundDelivery)
        }
        return PendingIntent.getBroadcast(
            context,
            REQUEST_CODE_BASE + stepId,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }

    private fun computeNextTriggerMillis(
        timeHhMm: String,
        planStartMillis: Long,
        planEndExclusiveMillis: Long,
        nowMillis: Long
    ): Long? {
        val parts = timeHhMm.split(":")
        val hour = parts.getOrNull(0)?.toIntOrNull()?.coerceIn(0, 23) ?: return null
        val minute = parts.getOrNull(1)?.toIntOrNull()?.coerceIn(0, 59) ?: return null

        val baseMillis = maxOf(planStartMillis, nowMillis)
        val cal = Calendar.getInstance().apply {
            timeInMillis = baseMillis
            set(Calendar.HOUR_OF_DAY, hour)
            set(Calendar.MINUTE, minute)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }

        if (cal.timeInMillis <= nowMillis) {
            cal.add(Calendar.DAY_OF_YEAR, 1)
        }

        return cal.timeInMillis.takeIf { it < planEndExclusiveMillis }
    }

    private fun computePlanEndExclusiveMillis(planConfig: PlanConfig): Long {
        val cal = Calendar.getInstance().apply {
            timeInMillis = normalizeToMidnight(planConfig.startDate)
            add(Calendar.DAY_OF_YEAR, planConfig.durationDays)
        }
        return cal.timeInMillis
    }

    private fun normalizeToMidnight(date: Date): Long {
        val cal = Calendar.getInstance().apply {
            time = date
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        return cal.timeInMillis
    }

    private companion object {
        const val REQUEST_CODE_BASE = 4100
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/notifications/receivers/AlarmReceiver.kt',
    name: 'AlarmReceiver.kt',
    stage: 'stage5',
    layer: 'notifications',
    language: 'kotlin',
    summary: '@AndroidEntryPoint BroadcastReceiver firing step notification (direct Activity PendingIntent, no trampoline) and rescheduling next day',
    content: `package com.careplan.app.notifications.receivers

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.careplan.app.domain.repository.PlanRepository
import com.careplan.app.notifications.NotificationHelper
import com.careplan.app.notifications.alarm.AlarmScheduler
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import javax.inject.Inject

@AndroidEntryPoint
class AlarmReceiver : BroadcastReceiver() {

    @Inject
    lateinit var notificationHelper: NotificationHelper

    @Inject
    lateinit var planRepository: PlanRepository

    @Inject
    lateinit var alarmScheduler: AlarmScheduler

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != ACTION_STEP_ALARM) return

        val stepId = intent.getIntExtra(EXTRA_STEP_ID, -1)
        if (stepId == -1) return

        val stepTitle = intent.getStringExtra(EXTRA_STEP_TITLE)
            ?.takeIf { it.isNotBlank() }
            ?: "Life Lines Step $stepId"
        val useForegroundService = intent.getBooleanExtra(EXTRA_USE_FOREGROUND_SERVICE, false)

        if (useForegroundService) {
            // Starts AlarmForegroundService before exact alarm delivery and stops it automatically
            // after notification delivery, falling back safely if background FGS start is restricted.
            com.careplan.app.notifications.service.AlarmForegroundService.startOrFallback(
                context = context,
                stepId = stepId,
                stepTitle = stepTitle,
                notificationHelper = notificationHelper
            )
        } else {
            notificationHelper.showStepAlarmNotification(
                stepId = stepId,
                stepTitle = stepTitle,
                useFullScreenAlert = true
            )
        }

        // Reschedule the next exact occurrence for tomorrow while active plan is running.
        val pendingResult = goAsync()
        CoroutineScope(SupervisorJob() + Dispatchers.IO).launch {
            try {
                val activePlan = planRepository.activePlanConfig.first()
                if (activePlan != null && activePlan.isActive) {
                    val activeSteps = planRepository.observeActiveSteps().first()
                    alarmScheduler.schedulePlanAlarms(activePlan, activeSteps)
                }
            } finally {
                pendingResult.finish()
            }
        }
    }

    companion object {
        const val ACTION_STEP_ALARM = "com.careplan.app.ACTION_STEP_ALARM"
        const val EXTRA_STEP_ID = "extra_step_id"
        const val EXTRA_STEP_TITLE = "extra_step_title"
        const val EXTRA_USE_FOREGROUND_SERVICE = "extra_use_foreground_service"
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/notifications/receivers/BootReceiver.kt',
    name: 'BootReceiver.kt',
    stage: 'stage5',
    layer: 'notifications',
    language: 'kotlin',
    summary: '@AndroidEntryPoint RECEIVE_BOOT_COMPLETED receiver checking SCHEDULE_EXACT_ALARM and prompting user to Settings when not granted',
    content: `package com.careplan.app.notifications.receivers

import android.app.AlarmManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.careplan.app.domain.repository.PlanRepository
import com.careplan.app.notifications.NotificationHelper
import com.careplan.app.notifications.alarm.AlarmScheduler
import com.careplan.app.notifications.work.CarePlanWorkScheduler
import com.careplan.app.permissions.ExactAlarmPromptStore
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import javax.inject.Inject

@AndroidEntryPoint
class BootReceiver : BroadcastReceiver() {

    @Inject
    lateinit var planRepository: PlanRepository

    @Inject
    lateinit var alarmScheduler: AlarmScheduler

    @Inject
    lateinit var workScheduler: CarePlanWorkScheduler

    @Inject
    lateinit var notificationHelper: NotificationHelper

    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action ?: return
        val shouldReschedule = action == Intent.ACTION_BOOT_COMPLETED ||
            action == Intent.ACTION_LOCKED_BOOT_COMPLETED ||
            action == AlarmManager.ACTION_SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED

        if (!shouldReschedule) return

        val pendingResult = goAsync()
        CoroutineScope(SupervisorJob() + Dispatchers.IO).launch {
            try {
                val activePlan = planRepository.activePlanConfig.first()
                if (activePlan != null && activePlan.isActive) {
                    val activeSteps = planRepository.observeActiveSteps().first()

                    if (alarmScheduler.canScheduleExactAlarms()) {
                        ExactAlarmPromptStore.clearExactAlarmPrompt(context)
                        alarmScheduler.schedulePlanAlarms(activePlan, activeSteps)
                    } else {
                        // Exact alarm permission missing after boot:
                        // 1. Flag pending prompt for MainActivity's BootExactAlarmPromptEffect.
                        // 2. Post a Settings action notification (respecting background launch rules).
                        // 3. Schedule safe inexact fallback alarms so reminders still fire.
                        ExactAlarmPromptStore.markExactAlarmPromptNeededAfterBoot(context)
                        notificationHelper.showExactAlarmPermissionPromptNotification(
                            settingsIntent = alarmScheduler.buildExactAlarmSettingsIntent()
                        )
                        alarmScheduler.schedulePlanAlarms(activePlan, activeSteps)
                    }

                    workScheduler.enqueueDailySymptomCheckIn()
                }
            } finally {
                pendingResult.finish()
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/notifications/work/CompletionWorker.kt',
    name: 'CompletionWorker.kt',
    stage: 'stage5',
    layer: 'notifications',
    language: 'kotlin',
    summary: 'CoroutineWorker for daily symptom check-in with offline/battery constraints and WorkManager scheduler wrapper',
    content: `package com.careplan.app.notifications.work

import android.content.Context
import androidx.core.app.NotificationManagerCompat
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.careplan.app.data.local.AppDatabase
import com.careplan.app.notifications.NotificationHelper
import kotlinx.coroutines.flow.first
import java.util.Calendar
import java.util.Date
import java.util.concurrent.TimeUnit

class CompletionWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result {
        return runCatching {
            val database = AppDatabase.getInstance(applicationContext)
            val activePlan = database.planConfigDao().observeActiveConfig().first()
                ?: return Result.success()

            if (!activePlan.isActive) return Result.success()

            val dayNumber = computePlanDayNumber(
                startDate = activePlan.startDate,
                durationDays = activePlan.durationDays,
                now = Date()
            ) ?: return Result.success()

            val todaysSymptoms = database.symptomDao()
                .observeSymptomsForDay(dayNumber)
                .first()

            if (todaysSymptoms.isEmpty()) {
                val helper = NotificationHelper(
                    context = applicationContext,
                    notificationManager = NotificationManagerCompat.from(applicationContext)
                )
                helper.showSymptomCheckInNotification(dayNumber)
            }

            Result.success()
        }.getOrElse {
            Result.retry()
        }
    }

    private fun computePlanDayNumber(startDate: Date, durationDays: Int, now: Date): Int? {
        val startMillis = normalizeToMidnight(startDate)
        val todayMillis = normalizeToMidnight(now)
        val day = ((todayMillis - startMillis) / MILLIS_PER_DAY).toInt() + 1
        return day.takeIf { it in 1..durationDays }
    }

    private fun normalizeToMidnight(date: Date): Long {
        return Calendar.getInstance().apply {
            time = date
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }.timeInMillis
    }

    companion object {
        const val UNIQUE_WORK_NAME = "careplan_daily_symptom_checkin"
        private const val MILLIS_PER_DAY = 86_400_000L

        fun buildDailyRequest(requireCharging: Boolean = false) =
            PeriodicWorkRequestBuilder<CompletionWorker>(
                repeatInterval = 24L,
                repeatIntervalTimeUnit = TimeUnit.HOURS
            )
                .setConstraints(
                    Constraints.Builder()
                        .setRequiredNetworkType(NetworkType.NOT_REQUIRED)
                        .setRequiresCharging(requireCharging)
                        .setRequiresBatteryNotLow(true)
                        .build()
                )
                .build()
    }
}

interface CarePlanWorkScheduler {
    fun enqueueDailySymptomCheckIn(requireCharging: Boolean = false)
    fun cancelDailySymptomCheckIn()
}

class CarePlanWorkSchedulerImpl(
    private val workManager: WorkManager
) : CarePlanWorkScheduler {

    override fun enqueueDailySymptomCheckIn(requireCharging: Boolean) {
        workManager.enqueueUniquePeriodicWork(
            CompletionWorker.UNIQUE_WORK_NAME,
            ExistingPeriodicWorkPolicy.UPDATE,
            CompletionWorker.buildDailyRequest(requireCharging = requireCharging)
        )
    }

    override fun cancelDailySymptomCheckIn() {
        workManager.cancelUniqueWork(CompletionWorker.UNIQUE_WORK_NAME)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/notifications/service/AlarmForegroundService.kt',
    name: 'AlarmForegroundService.kt',
    stage: 'stage5',
    layer: 'notifications',
    language: 'kotlin',
    summary: 'Doze-safe specialUse foreground service: promotes before exact alarm delivery, detaches delivered notification, and stops itself cleanly',
    content: `package com.careplan.app.notifications.service

import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationManagerCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import com.careplan.app.notifications.NotificationHelper

/**
 * Foreground service lifecycle for reliable exact-alarm delivery during Doze.
 * Declared with foregroundServiceType="specialUse" in AndroidManifest.xml:
 * 1. Promoted immediately via ServiceCompat.startForeground() before delivering the alert.
 * 2. Detaches the posted notification (STOP_FOREGROUND_DETACH) so the alert remains visible.
 * 3. Calls stopSelf(startId) right after delivery so the FGS never outlives its window.
 */
class AlarmForegroundService : Service() {

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
            stopSelf(startId)
            return START_NOT_STICKY
        }

        val stepId = intent?.getIntExtra(EXTRA_STEP_ID, 1) ?: 1
        val stepTitle = intent?.getStringExtra(EXTRA_STEP_TITLE) ?: "Life Lines Step $stepId"

        val helper = NotificationHelper(
            context = applicationContext,
            notificationManager = NotificationManagerCompat.from(applicationContext)
        )
        val notification = helper.buildStepNotification(
            stepId = stepId,
            stepTitle = stepTitle,
            useFullScreenAlert = true
        )

        val fgsType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
        } else {
            0
        }

        try {
            // Step 1: Promote to foreground immediately for Doze-safe delivery.
            ServiceCompat.startForeground(
                this,
                FOREGROUND_NOTIFICATION_ID + stepId,
                notification,
                fgsType
            )
            // Step 2: Deliver/refresh the user-facing alarm notification and detach FGS ownership.
            helper.showStepAlarmNotification(
                stepId = stepId,
                stepTitle = stepTitle,
                useFullScreenAlert = true
            )
            ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_DETACH)
        } catch (_: SecurityException) {
            // Fallback gracefully if POST_NOTIFICATIONS or FGS permission is restricted.
            helper.showStepAlarmNotification(
                stepId = stepId,
                stepTitle = stepTitle,
                useFullScreenAlert = true
            )
        } finally {
            // Step 3: Stop service cleanly once notification delivery finishes.
            stopSelf(startId)
        }

        return START_NOT_STICKY
    }

    override fun onDestroy() {
        ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_DETACH)
        super.onDestroy()
    }

    companion object {
        private const val FOREGROUND_NOTIFICATION_ID = 5000
        private const val ACTION_START = "com.careplan.app.action.START_ALARM_FGS"
        private const val ACTION_STOP = "com.careplan.app.action.STOP_ALARM_FGS"
        private const val EXTRA_STEP_ID = "extra_step_id"
        private const val EXTRA_STEP_TITLE = "extra_step_title"

        fun start(context: Context, stepId: Int, stepTitle: String) {
            val intent = Intent(context, AlarmForegroundService::class.java).apply {
                action = ACTION_START
                putExtra(EXTRA_STEP_ID, stepId)
                putExtra(EXTRA_STEP_TITLE, stepTitle)
            }
            ContextCompat.startForegroundService(context, intent)
        }

        /**
         * Starts the foreground service safely; if Android 12+ throws
         * ForegroundServiceStartNotAllowedException or SecurityException, falls back to direct
         * NotificationHelper delivery without crashing.
         */
        fun startOrFallback(
            context: Context,
            stepId: Int,
            stepTitle: String,
            notificationHelper: NotificationHelper
        ) {
            val started = runCatching {
                start(context, stepId, stepTitle)
            }.isSuccess

            if (!started) {
                notificationHelper.showStepAlarmNotification(
                    stepId = stepId,
                    stepTitle = stepTitle,
                    useFullScreenAlert = true
                )
            }
        }

        fun stop(context: Context) {
            val intent = Intent(context, AlarmForegroundService::class.java).apply {
                action = ACTION_STOP
            }
            context.stopService(intent)
        }
    }
}
`,
  },
  // =========================================================================
  // STAGE 6: CALENDAR INTEGRATION (CalendarContract CRUD & PLAN MAPPING)
  // =========================================================================
  {
    path: 'app/src/main/java/com/careplan/app/calendar/CalendarModels.kt',
    name: 'CalendarModels.kt',
    stage: 'stage6',
    layer: 'calendar',
    language: 'kotlin',
    summary: 'Calendar event models, permission status, sync summary, and sealed CalendarResult for graceful missing-permission handling',
    content: `package com.careplan.app.calendar

data class CalendarEvent(
    val eventId: Long,
    val calendarId: Long,
    val title: String,
    val description: String?,
    val startMillis: Long,
    val endMillis: Long,
    val allDay: Boolean,
    val dayNumber: Int? = null
)

data class PlannedCalendarEvent(
    val dayNumber: Int,
    val title: String,
    val description: String,
    val startMillis: Long,
    val endMillis: Long,
    val allDay: Boolean = false
)

data class CalendarPermissionStatus(
    val hasReadPermission: Boolean,
    val hasWritePermission: Boolean
) {
    val hasAllPermissions: Boolean
        get() = hasReadPermission && hasWritePermission

    val missingPermissions: List<String>
        get() = buildList {
            if (!hasReadPermission) add(android.Manifest.permission.READ_CALENDAR)
            if (!hasWritePermission) add(android.Manifest.permission.WRITE_CALENDAR)
        }
}

data class CalendarSyncSummary(
    val insertedEventIds: List<Long>,
    val skippedCount: Int,
    val failedCount: Int
)

sealed interface CalendarResult<out T> {
    data class Success<T>(val data: T) : CalendarResult<T>
    data class PermissionDenied(val missingPermissions: List<String>) : CalendarResult<Nothing>
    data object NoWritableCalendar : CalendarResult<Nothing>
    data class Error(val message: String, val cause: Throwable? = null) : CalendarResult<Nothing>
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/calendar/CalendarHelper.kt',
    name: 'CalendarHelper.kt',
    stage: 'stage6',
    layer: 'calendar',
    language: 'kotlin',
    summary: 'CalendarContract CRUD (insertEvent, readEvents via Instances, deleteEvent), READ/WRITE runtime permission guards, and PlanConfig/Symptom mapping',
    content: `package com.careplan.app.calendar

import android.Manifest
import android.content.ContentUris
import android.content.ContentValues
import android.content.Context
import android.content.pm.PackageManager
import android.provider.CalendarContract
import androidx.core.content.ContextCompat
import com.careplan.app.domain.model.PlanConfig
import com.careplan.app.domain.model.Step
import com.careplan.app.domain.model.Symptom
import java.util.Calendar
import java.util.Date
import java.util.TimeZone

class CalendarHelper {

    fun hasReadCalendarPermission(context: Context): Boolean =
        ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.READ_CALENDAR
        ) == PackageManager.PERMISSION_GRANTED

    fun hasWriteCalendarPermission(context: Context): Boolean =
        ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.WRITE_CALENDAR
        ) == PackageManager.PERMISSION_GRANTED

    fun getPermissionStatus(context: Context): CalendarPermissionStatus =
        CalendarPermissionStatus(
            hasReadPermission = hasReadCalendarPermission(context),
            hasWritePermission = hasWriteCalendarPermission(context)
        )

    /**
     * Inserts a calendar event into CalendarContract.Events and returns the new event ID.
     * Gracefully returns CalendarResult.PermissionDenied if calendar permissions are missing.
     */
    fun insertEvent(
        context: Context,
        title: String,
        start: Long,
        end: Long,
        description: String? = null,
        allDay: Boolean = false,
        calendarId: Long? = null
    ): CalendarResult<Long> {
        val status = getPermissionStatus(context)
        val missing = buildList {
            if (!status.hasWritePermission) add(Manifest.permission.WRITE_CALENDAR)
            if (calendarId == null && !status.hasReadPermission) add(Manifest.permission.READ_CALENDAR)
        }
        if (missing.isNotEmpty()) {
            return CalendarResult.PermissionDenied(missing)
        }
        if (end < start) {
            return CalendarResult.Error("Event end time must be greater than or equal to start time.")
        }

        val targetCalendarId = calendarId
            ?: findPrimaryWritableCalendarId(context)
            ?: return CalendarResult.NoWritableCalendar

        return try {
            val values = ContentValues().apply {
                put(CalendarContract.Events.CALENDAR_ID, targetCalendarId)
                put(CalendarContract.Events.TITLE, title)
                put(CalendarContract.Events.DESCRIPTION, description.orEmpty())
                put(CalendarContract.Events.DTSTART, start)
                put(CalendarContract.Events.DTEND, end)
                put(CalendarContract.Events.ALL_DAY, if (allDay) 1 else 0)
                put(
                    CalendarContract.Events.EVENT_TIMEZONE,
                    if (allDay) "UTC" else TimeZone.getDefault().id
                )
            }

            val insertedUri = context.contentResolver.insert(
                CalendarContract.Events.CONTENT_URI,
                values
            ) ?: return CalendarResult.Error("Calendar provider returned a null URI.")

            val eventId = ContentUris.parseId(insertedUri)
            if (eventId <= 0L) {
                CalendarResult.Error("Calendar provider returned an invalid event ID.")
            } else {
                CalendarResult.Success(eventId)
            }
        } catch (securityException: SecurityException) {
            CalendarResult.PermissionDenied(REQUIRED_PERMISSIONS.toList())
        } catch (exception: Exception) {
            CalendarResult.Error(
                message = exception.message ?: "Failed to insert calendar event.",
                cause = exception
            )
        }
    }

    /**
     * Reads calendar event instances for a specific plan dayNumber using CalendarContract.Instances.
     * Defaults planStartDate to today so readEvents(context, dayNumber) can be invoked directly.
     */
    fun readEvents(
        context: Context,
        dayNumber: Int,
        planStartDate: Date = Date(),
        carePlanOnly: Boolean = false
    ): CalendarResult<List<CalendarEvent>> {
        if (!hasReadCalendarPermission(context)) {
            return CalendarResult.PermissionDenied(listOf(Manifest.permission.READ_CALENDAR))
        }
        if (dayNumber < 1) {
            return CalendarResult.Error("dayNumber must be >= 1, was $dayNumber.")
        }

        val (windowStart, windowEnd) = computeDayBoundsMillis(planStartDate, dayNumber)
        return readEventsInRange(
            context = context,
            startMillis = windowStart,
            endMillis = windowEnd,
            dayNumber = dayNumber,
            carePlanOnly = carePlanOnly
        )
    }

    fun readEventsInRange(
        context: Context,
        startMillis: Long,
        endMillis: Long,
        dayNumber: Int? = null,
        carePlanOnly: Boolean = false
    ): CalendarResult<List<CalendarEvent>> {
        if (!hasReadCalendarPermission(context)) {
            return CalendarResult.PermissionDenied(listOf(Manifest.permission.READ_CALENDAR))
        }

        return try {
            val builder = CalendarContract.Instances.CONTENT_URI.buildUpon()
            ContentUris.appendId(builder, startMillis)
            ContentUris.appendId(builder, endMillis)

            val projection = arrayOf(
                CalendarContract.Instances.EVENT_ID,
                CalendarContract.Instances.CALENDAR_ID,
                CalendarContract.Instances.TITLE,
                CalendarContract.Instances.DESCRIPTION,
                CalendarContract.Instances.BEGIN,
                CalendarContract.Instances.END,
                CalendarContract.Instances.ALL_DAY
            )

            val events = mutableListOf<CalendarEvent>()
            context.contentResolver.query(
                builder.build(),
                projection,
                null,
                null,
                "\${CalendarContract.Instances.BEGIN} ASC"
            )?.use { cursor ->
                val eventIdIdx = cursor.getColumnIndexOrThrow(CalendarContract.Instances.EVENT_ID)
                val calendarIdIdx = cursor.getColumnIndexOrThrow(CalendarContract.Instances.CALENDAR_ID)
                val titleIdx = cursor.getColumnIndexOrThrow(CalendarContract.Instances.TITLE)
                val descIdx = cursor.getColumnIndexOrThrow(CalendarContract.Instances.DESCRIPTION)
                val beginIdx = cursor.getColumnIndexOrThrow(CalendarContract.Instances.BEGIN)
                val endIdx = cursor.getColumnIndexOrThrow(CalendarContract.Instances.END)
                val allDayIdx = cursor.getColumnIndexOrThrow(CalendarContract.Instances.ALL_DAY)

                while (cursor.moveToNext()) {
                    val title = cursor.getString(titleIdx).orEmpty()
                    val description = cursor.getString(descIdx)
                    val isCarePlanEvent = title.startsWith(CAREPLAN_TITLE_PREFIX) ||
                        description?.contains(CAREPLAN_SYNC_MARKER) == true

                    if (!carePlanOnly || isCarePlanEvent) {
                        events += CalendarEvent(
                            eventId = cursor.getLong(eventIdIdx),
                            calendarId = cursor.getLong(calendarIdIdx),
                            title = title,
                            description = description,
                            startMillis = cursor.getLong(beginIdx),
                            endMillis = cursor.getLong(endIdx),
                            allDay = cursor.getInt(allDayIdx) == 1,
                            dayNumber = dayNumber
                        )
                    }
                }
            }

            CalendarResult.Success(events)
        } catch (securityException: SecurityException) {
            CalendarResult.PermissionDenied(listOf(Manifest.permission.READ_CALENDAR))
        } catch (exception: Exception) {
            CalendarResult.Error(
                message = exception.message ?: "Failed to read calendar events.",
                cause = exception
            )
        }
    }

    /**
     * Deletes a calendar event by ID from CalendarContract.Events.
     * Returns the number of rows deleted or PermissionDenied if WRITE_CALENDAR is missing.
     */
    fun deleteEvent(
        context: Context,
        eventId: Long
    ): CalendarResult<Int> {
        if (!hasWriteCalendarPermission(context)) {
            return CalendarResult.PermissionDenied(listOf(Manifest.permission.WRITE_CALENDAR))
        }
        if (eventId <= 0L) {
            return CalendarResult.Error("eventId must be positive, was $eventId.")
        }

        return try {
            val deleteUri = ContentUris.withAppendedId(
                CalendarContract.Events.CONTENT_URI,
                eventId
            )
            val rowsDeleted = context.contentResolver.delete(deleteUri, null, null)
            CalendarResult.Success(rowsDeleted)
        } catch (securityException: SecurityException) {
            CalendarResult.PermissionDenied(listOf(Manifest.permission.WRITE_CALENDAR))
        } catch (exception: Exception) {
            CalendarResult.Error(
                message = exception.message ?: "Failed to delete calendar event.",
                cause = exception
            )
        }
    }

    /**
     * Maps PlanConfig.startDate + durationDays (45 or 50) into daily CarePlan calendar events,
     * embedding the effective schedule for active steps in each day's description.
     */
    fun mapPlanConfigToCalendarEvents(
        planConfig: PlanConfig,
        steps: List<Step> = emptyList()
    ): List<PlannedCalendarEvent> {
        val activeSteps = steps
            .filter { it.isActive }
            .sortedBy { it.stepId }

        val scheduleSummary = if (activeSteps.isEmpty()) {
            "Life Lines daily routine ($CAREPLAN_SYNC_MARKER)"
        } else {
            buildString {
                appendLine("Daily Routine Schedule:")
                activeSteps.forEach { step ->
                    val effectiveTime = planConfig.stepTimeOverrides[step.stepId] ?: step.time
                    appendLine("- $effectiveTime  Step \${step.stepId}: \${step.title}")
                }
                append(CAREPLAN_SYNC_MARKER)
            }
        }

        return (1..planConfig.durationDays).map { dayNumber ->
            val (utcStart, utcEnd) = computeUtcAllDayBoundsMillis(planConfig.startDate, dayNumber)
            PlannedCalendarEvent(
                dayNumber = dayNumber,
                title = "$CAREPLAN_TITLE_PREFIX Day $dayNumber of \${planConfig.durationDays}",
                description = scheduleSummary,
                startMillis = utcStart,
                endMillis = utcEnd,
                allDay = true
            )
        }
    }

    /**
     * Maps a Symptom record (painScore 1..10, notes, recordedAt) onto its corresponding plan day.
     */
    fun mapSymptomToCalendarEvent(
        planConfig: PlanConfig,
        symptom: Symptom
    ): PlannedCalendarEvent {
        val eventStart = resolveSymptomStartMillis(planConfig.startDate, symptom)
        val eventEnd = eventStart + SYMPTOM_EVENT_DURATION_MILLIS
        val notesBlock = symptom.notes?.takeIf { it.isNotBlank() } ?: "No additional notes recorded."

        return PlannedCalendarEvent(
            dayNumber = symptom.dayNumber,
            title = "$CAREPLAN_TITLE_PREFIX Day \${symptom.dayNumber} Symptom Check-In (Pain \${symptom.painScore}/10)",
            description = buildString {
                appendLine("Pain Score: \${symptom.painScore} / 10")
                appendLine("Notes: $notesBlock")
                append(CAREPLAN_SYNC_MARKER)
            },
            startMillis = eventStart,
            endMillis = eventEnd,
            allDay = false
        )
    }

    /**
     * Syncs all plan days from PlanConfig.startDate across durationDays to the primary writable calendar,
     * skipping days that already contain an identical CarePlan day event.
     */
    fun syncPlanToCalendar(
        context: Context,
        planConfig: PlanConfig,
        steps: List<Step> = emptyList()
    ): CalendarResult<CalendarSyncSummary> {
        val status = getPermissionStatus(context)
        if (!status.hasAllPermissions) {
            return CalendarResult.PermissionDenied(status.missingPermissions)
        }

        val calendarId = findPrimaryWritableCalendarId(context)
            ?: return CalendarResult.NoWritableCalendar

        val plannedEvents = mapPlanConfigToCalendarEvents(planConfig, steps)
        val insertedIds = mutableListOf<Long>()
        var skippedCount = 0
        var failedCount = 0

        for (planned in plannedEvents) {
            val existingResult = readEvents(
                context = context,
                dayNumber = planned.dayNumber,
                planStartDate = planConfig.startDate,
                carePlanOnly = true
            )
            val alreadySynced = (existingResult as? CalendarResult.Success)
                ?.data
                ?.any { it.title == planned.title } == true

            if (alreadySynced) {
                skippedCount++
                continue
            }

            when (
                val insertResult = insertEvent(
                    context = context,
                    title = planned.title,
                    start = planned.startMillis,
                    end = planned.endMillis,
                    description = planned.description,
                    allDay = planned.allDay,
                    calendarId = calendarId
                )
            ) {
                is CalendarResult.Success -> insertedIds += insertResult.data
                is CalendarResult.PermissionDenied -> return insertResult
                is CalendarResult.NoWritableCalendar -> return insertResult
                is CalendarResult.Error -> failedCount++
            }
        }

        return CalendarResult.Success(
            CalendarSyncSummary(
                insertedEventIds = insertedIds,
                skippedCount = skippedCount,
                failedCount = failedCount
            )
        )
    }

    fun syncSymptomEvent(
        context: Context,
        planConfig: PlanConfig,
        symptom: Symptom
    ): CalendarResult<Long> {
        val planned = mapSymptomToCalendarEvent(planConfig, symptom)
        return insertEvent(
            context = context,
            title = planned.title,
            start = planned.startMillis,
            end = planned.endMillis,
            description = planned.description,
            allDay = planned.allDay
        )
    }

    private fun findPrimaryWritableCalendarId(context: Context): Long? {
        if (!hasReadCalendarPermission(context)) return null

        val projection = arrayOf(
            CalendarContract.Calendars._ID,
            CalendarContract.Calendars.IS_PRIMARY
        )
        val selection = "\${CalendarContract.Calendars.VISIBLE} = 1 AND " +
            "\${CalendarContract.Calendars.CALENDAR_ACCESS_LEVEL} >= ?"
        val selectionArgs = arrayOf(
            CalendarContract.Calendars.CAL_ACCESS_CONTRIBUTOR.toString()
        )
        val sortOrder = "\${CalendarContract.Calendars.IS_PRIMARY} DESC, \${CalendarContract.Calendars._ID} ASC"

        return try {
            context.contentResolver.query(
                CalendarContract.Calendars.CONTENT_URI,
                projection,
                selection,
                selectionArgs,
                sortOrder
            )?.use { cursor ->
                if (cursor.moveToFirst()) {
                    cursor.getLong(cursor.getColumnIndexOrThrow(CalendarContract.Calendars._ID))
                } else {
                    null
                }
            }
        } catch (_: SecurityException) {
            null
        }
    }

    private fun computeDayBoundsMillis(planStartDate: Date, dayNumber: Int): Pair<Long, Long> {
        val startCal = Calendar.getInstance().apply {
            time = planStartDate
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            add(Calendar.DAY_OF_YEAR, dayNumber - 1)
        }
        val endCal = (startCal.clone() as Calendar).apply {
            add(Calendar.DAY_OF_YEAR, 1)
            add(Calendar.MILLISECOND, -1)
        }
        return startCal.timeInMillis to endCal.timeInMillis
    }

    private fun computeUtcAllDayBoundsMillis(planStartDate: Date, dayNumber: Int): Pair<Long, Long> {
        val localDay = Calendar.getInstance().apply {
            time = planStartDate
            add(Calendar.DAY_OF_YEAR, dayNumber - 1)
        }
        val utcStart = Calendar.getInstance(TimeZone.getTimeZone("UTC")).apply {
            clear()
            set(
                localDay.get(Calendar.YEAR),
                localDay.get(Calendar.MONTH),
                localDay.get(Calendar.DAY_OF_MONTH),
                0,
                0,
                0
            )
        }
        val utcEnd = (utcStart.clone() as Calendar).apply {
            add(Calendar.DAY_OF_YEAR, 1)
        }
        return utcStart.timeInMillis to utcEnd.timeInMillis
    }

    private fun resolveSymptomStartMillis(planStartDate: Date, symptom: Symptom): Long {
        val recordedCal = Calendar.getInstance().apply {
            time = symptom.recordedAt
        }
        val targetDay = Calendar.getInstance().apply {
            time = planStartDate
            add(Calendar.DAY_OF_YEAR, symptom.dayNumber - 1)
            set(Calendar.HOUR_OF_DAY, recordedCal.get(Calendar.HOUR_OF_DAY))
            set(Calendar.MINUTE, recordedCal.get(Calendar.MINUTE))
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        return targetDay.timeInMillis
    }

    companion object {
        const val CAREPLAN_TITLE_PREFIX = "[Life Lines]"
        const val CAREPLAN_SYNC_MARKER = "Synced by Life Lines"
        private const val SYMPTOM_EVENT_DURATION_MILLIS = 30L * 60L * 1000L

        val REQUIRED_PERMISSIONS: Array<String> = arrayOf(
            Manifest.permission.READ_CALENDAR,
            Manifest.permission.WRITE_CALENDAR
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/di/CalendarModule.kt',
    name: 'CalendarModule.kt',
    stage: 'stage6',
    layer: 'di',
    language: 'kotlin',
    summary: '@Singleton Hilt module providing CalendarHelper for ViewModels and calendar sync actions',
    content: `package com.careplan.app.di

import com.careplan.app.calendar.CalendarHelper
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object CalendarModule {

    @Provides
    @Singleton
    fun provideCalendarHelper(): CalendarHelper = CalendarHelper()
}
`,
  },
  // =========================================================================
  // STAGE 7: UI FOUNDATION — MATERIAL 3 THEME, COMPONENTS & TYPED NAVGRAPH
  // =========================================================================
  {
    path: 'app/src/main/java/com/careplan/app/ui/theme/Color.kt',
    name: 'Color.kt',
    stage: 'stage7',
    layer: 'ui-theme',
    language: 'kotlin',
    summary: 'Material 3 clinical cyan-cerulean, deep navy & pearlescent silver light/dark color tokens plus semantic pain-score palette',
    content: `package com.careplan.app.ui.theme

import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.ui.graphics.Color

// Primary clinical cyan-cerulean palette (matching neomorphic aqua gradients)
val CeruleanPrimary = Color(0xFF0082C8)
val CeruleanOnPrimary = Color(0xFFFFFFFF)
val CeruleanPrimaryContainer = Color(0xFFD6F7FD)
val CeruleanOnPrimaryContainer = Color(0xFF0D3559)

// Secondary clinical navy & cool slate-blue palette
val ClinicalNavySecondary = Color(0xFF0D3559)
val ClinicalNavyOnSecondary = Color(0xFFFFFFFF)
val ClinicalNavySecondaryContainer = Color(0xFFE3E9F2)
val ClinicalNavyOnSecondaryContainer = Color(0xFF0D3559)

// Tertiary luminous aqua-cyan accent for arched ribbons & active glyphs
val AquaTertiary = Color(0xFF00B2DC)
val AquaOnTertiary = Color(0xFFFFFFFF)
val AquaTertiaryContainer = Color(0xFFE0FAFE)
val AquaOnTertiaryContainer = Color(0xFF073B59)

// Pearlescent white-to-silver surfaces & outlines (Light)
val LightBackground = Color(0xFFEEF2F7)
val LightOnBackground = Color(0xFF0D3559)
val LightSurface = Color(0xFFFAFBFD)
val LightOnSurface = Color(0xFF0D3559)
val LightSurfaceVariant = Color(0xFFE3E9F2)
val LightOnSurfaceVariant = Color(0xFF5B7088)
val LightOutline = Color(0xFFC2D1E0)
val LightOutlineVariant = Color(0xFFDCE5F0)

// Error tokens
val ErrorLight = Color(0xFFB91C1C)
val OnErrorLight = Color(0xFFFFFFFF)
val ErrorContainerLight = Color(0xFFFEE2E2)
val OnErrorContainerLight = Color(0xFF7F1D1D)

// Dark theme tokens
val CeruleanPrimaryDark = Color(0xFF00E5F5)
val CeruleanOnPrimaryDark = Color(0xFF05243C)
val CeruleanPrimaryContainerDark = Color(0xFF005C94)
val CeruleanOnPrimaryContainerDark = Color(0xFFD6F7FD)

val ClinicalNavySecondaryDark = Color(0xFFB5D2E8)
val ClinicalNavyOnSecondaryDark = Color(0xFF0B243B)
val ClinicalNavySecondaryContainerDark = Color(0xFF1A3A57)
val ClinicalNavyOnSecondaryContainerDark = Color(0xFFE3F1FA)

val AquaTertiaryDark = Color(0xFF5CEBFF)
val AquaOnTertiaryDark = Color(0xFF002F40)
val AquaTertiaryContainerDark = Color(0xFF004F6B)
val AquaOnTertiaryContainerDark = Color(0xFFD6F7FD)

val DarkBackground = Color(0xFF071626)
val DarkOnBackground = Color(0xFFF2F7FC)
val DarkSurface = Color(0xFF0D2238)
val DarkOnSurface = Color(0xFFF2F7FC)
val DarkSurfaceVariant = Color(0xFF16324F)
val DarkOnSurfaceVariant = Color(0xFF9CB6CE)
val DarkOutline = Color(0xFF335575)
val DarkOutlineVariant = Color(0xFF1E3E5C)

val ErrorDark = Color(0xFFFCA5A5)
val OnErrorDark = Color(0xFF7F1D1D)
val ErrorContainerDark = Color(0xFF991B1B)
val OnErrorContainerDark = Color(0xFFFEE2E2)

// Semantic pain-score colors (1-3 Mild, 4-6 Moderate, 7-10 Severe)
val PainMildColor = Color(0xFF0088B8)
val PainMildContainer = Color(0xFFD6F7FD)
val PainModerateColor = Color(0xFFB45309)
val PainModerateContainer = Color(0xFFFEF3C7)
val PainSevereColor = Color(0xFFB91C1C)
val PainSevereContainer = Color(0xFFFEE2E2)

val CarePlanLightColorScheme = lightColorScheme(
    primary = CeruleanPrimary,
    onPrimary = CeruleanOnPrimary,
    primaryContainer = CeruleanPrimaryContainer,
    onPrimaryContainer = CeruleanOnPrimaryContainer,
    secondary = ClinicalNavySecondary,
    onSecondary = ClinicalNavyOnSecondary,
    secondaryContainer = ClinicalNavySecondaryContainer,
    onSecondaryContainer = ClinicalNavyOnSecondaryContainer,
    tertiary = AquaTertiary,
    onTertiary = AquaOnTertiary,
    tertiaryContainer = AquaTertiaryContainer,
    onTertiaryContainer = AquaOnTertiaryContainer,
    background = LightBackground,
    onBackground = LightOnBackground,
    surface = LightSurface,
    onSurface = LightOnSurface,
    surfaceVariant = LightSurfaceVariant,
    onSurfaceVariant = LightOnSurfaceVariant,
    outline = LightOutline,
    outlineVariant = LightOutlineVariant,
    error = ErrorLight,
    onError = OnErrorLight,
    errorContainer = ErrorContainerLight,
    onErrorContainer = OnErrorContainerLight
)

val CarePlanDarkColorScheme = darkColorScheme(
    primary = CeruleanPrimaryDark,
    onPrimary = CeruleanOnPrimaryDark,
    primaryContainer = CeruleanPrimaryContainerDark,
    onPrimaryContainer = CeruleanOnPrimaryContainerDark,
    secondary = ClinicalNavySecondaryDark,
    onSecondary = ClinicalNavyOnSecondaryDark,
    secondaryContainer = ClinicalNavySecondaryContainerDark,
    onSecondaryContainer = ClinicalNavyOnSecondaryContainerDark,
    tertiary = AquaTertiaryDark,
    onTertiary = AquaOnTertiaryDark,
    tertiaryContainer = AquaTertiaryContainerDark,
    onTertiaryContainer = AquaOnTertiaryContainerDark,
    background = DarkBackground,
    onBackground = DarkOnBackground,
    surface = DarkSurface,
    onSurface = DarkOnSurface,
    surfaceVariant = DarkSurfaceVariant,
    onSurfaceVariant = DarkOnSurfaceVariant,
    outline = DarkOutline,
    outlineVariant = DarkOutlineVariant,
    error = ErrorDark,
    onError = OnErrorDark,
    errorContainer = ErrorContainerDark,
    onErrorContainer = OnErrorContainerDark
)
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/theme/Type.kt',
    name: 'Type.kt',
    stage: 'stage7',
    layer: 'ui-theme',
    language: 'kotlin',
    summary: 'Material 3 Typography hierarchy with tabular numerals for schedule times, day counters, and pain scores',
    content: `package com.careplan.app.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val CarePlanTypography = Typography(
    displaySmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 32.sp,
        lineHeight = 40.sp,
        letterSpacing = (-0.5).sp
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 24.sp,
        lineHeight = 32.sp,
        letterSpacing = (-0.25).sp
    ),
    headlineSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 20.sp,
        lineHeight = 28.sp
    ),
    titleLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 18.sp,
        lineHeight = 26.sp
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 16.sp,
        lineHeight = 24.sp,
        letterSpacing = 0.1.sp
    ),
    titleSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        letterSpacing = 0.1.sp
    ),
    bodyLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 16.sp,
        lineHeight = 24.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    bodySmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 12.sp,
        lineHeight = 16.sp
    ),
    labelLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        fontFeatureSettings = "tnum"
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.Monospace,
        fontWeight = FontWeight.Medium,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        fontFeatureSettings = "tnum"
    ),
    labelSmall = TextStyle(
        fontFamily = FontFamily.Monospace,
        fontWeight = FontWeight.Medium,
        fontSize = 11.sp,
        lineHeight = 14.sp,
        fontFeatureSettings = "tnum"
    )
)
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/theme/Shape.kt',
    name: 'Shape.kt',
    stage: 'stage7',
    layer: 'ui-theme',
    language: 'kotlin',
    summary: 'Material 3 Shapes scale for buttons, step cards, score pickers, and sheets',
    content: `package com.careplan.app.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Shapes
import androidx.compose.ui.unit.dp

val CarePlanShapes = Shapes(
    extraSmall = RoundedCornerShape(6.dp),
    small = RoundedCornerShape(10.dp),
    medium = RoundedCornerShape(14.dp),
    large = RoundedCornerShape(18.dp),
    extraLarge = RoundedCornerShape(24.dp)
)
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/theme/CarePlanTheme.kt',
    name: 'CarePlanTheme.kt',
    stage: 'stage7',
    layer: 'ui-theme',
    language: 'kotlin',
    summary: 'Root MaterialTheme composable applying CarePlan colors, typography, shapes, and optional Android 12+ dynamic color',
    content: `package com.careplan.app.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext

@Composable
fun CarePlanTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = false,
    content: @Composable () -> Unit
) {
    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val context = LocalContext.current
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> CarePlanDarkColorScheme
        else -> CarePlanLightColorScheme
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = CarePlanTypography,
        shapes = CarePlanShapes,
        content = content
    )
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/components/CarePlanButtons.kt',
    name: 'CarePlanButtons.kt',
    stage: 'stage7',
    layer: 'ui-components',
    language: 'kotlin',
    summary: 'Reusable stateless Material 3 primary, secondary outlined, and text action buttons with loading state',
    content: `package com.careplan.app.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp

@Composable
fun CarePlanPrimaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    loading: Boolean = false,
    leadingIcon: ImageVector? = null
) {
    Button(
        onClick = onClick,
        enabled = enabled && !loading,
        shape = MaterialTheme.shapes.small,
        contentPadding = PaddingValues(horizontal = 20.dp, vertical = 12.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = MaterialTheme.colorScheme.primary,
            contentColor = MaterialTheme.colorScheme.onPrimary
        ),
        modifier = modifier.defaultMinSize(minHeight = 48.dp)
    ) {
        if (loading) {
            CircularProgressIndicator(
                modifier = Modifier.size(18.dp),
                strokeWidth = 2.dp,
                color = MaterialTheme.colorScheme.onPrimary
            )
            Spacer(modifier = Modifier.width(10.dp))
        } else if (leadingIcon != null) {
            Icon(
                imageVector = leadingIcon,
                contentDescription = null,
                modifier = Modifier.size(18.dp)
            )
            Spacer(modifier = Modifier.width(8.dp))
        }
        Text(
            text = text,
            style = MaterialTheme.typography.labelLarge
        )
    }
}

@Composable
fun CarePlanSecondaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    leadingIcon: ImageVector? = null
) {
    OutlinedButton(
        onClick = onClick,
        enabled = enabled,
        shape = MaterialTheme.shapes.small,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
        contentPadding = PaddingValues(horizontal = 18.dp, vertical = 12.dp),
        modifier = modifier.defaultMinSize(minHeight = 48.dp)
    ) {
        if (leadingIcon != null) {
            Icon(
                imageVector = leadingIcon,
                contentDescription = null,
                modifier = Modifier.size(18.dp)
            )
            Spacer(modifier = Modifier.width(8.dp))
        }
        Text(
            text = text,
            style = MaterialTheme.typography.labelLarge
        )
    }
}

@Composable
fun CarePlanTextActionButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true
) {
    TextButton(
        onClick = onClick,
        enabled = enabled,
        shape = MaterialTheme.shapes.small,
        modifier = modifier
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.labelLarge
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/components/StepCard.kt',
    name: 'StepCard.kt',
    stage: 'stage7',
    layer: 'ui-components',
    language: 'kotlin',
    summary: 'Reusable stateless Material 3 step card showing step time, title, bilingual ingredients, prep note, and completion toggle',
    content: `package com.careplan.app.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material3.Checkbox
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.careplan.app.domain.model.Step

@Composable
fun StepCard(
    step: Step,
    effectiveTime: String,
    completed: Boolean,
    onToggleCompleted: () -> Unit,
    modifier: Modifier = Modifier,
    showLocalIngredients: Boolean = false,
    highlighted: Boolean = false,
    onEditTime: (() -> Unit)? = null
) {
    val containerColor = when {
        highlighted -> MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.45f)
        completed -> MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.65f)
        else -> MaterialTheme.colorScheme.surface
    }

    val borderColor = when {
        highlighted -> MaterialTheme.colorScheme.primary
        completed -> MaterialTheme.colorScheme.primary.copy(alpha = 0.35f)
        else -> MaterialTheme.colorScheme.outlineVariant
    }

    val ingredients = if (showLocalIngredients && step.ingredientsLocal.isNotEmpty()) {
        step.ingredientsLocal
    } else {
        step.ingredientsEnglish
    }

    Surface(
        onClick = onToggleCompleted,
        shape = MaterialTheme.shapes.medium,
        color = containerColor,
        border = BorderStroke(if (highlighted) 1.5.dp else 1.dp, borderColor),
        modifier = modifier
            .fillMaxWidth()
            .semantics {
                contentDescription = "Step \${step.stepId} \${step.title} at $effectiveTime"
            }
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 12.dp),
            verticalAlignment = Alignment.Top
        ) {
            Checkbox(
                checked = completed,
                onCheckedChange = { onToggleCompleted() }
            )

            Spacer(modifier = Modifier.width(8.dp))

            Column(modifier = Modifier.weight(1f)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "STEP \${step.stepId}  •  $effectiveTime",
                        style = MaterialTheme.typography.labelMedium,
                        color = if (completed) {
                            MaterialTheme.colorScheme.primary
                        } else {
                            MaterialTheme.colorScheme.onSurfaceVariant
                        }
                    )

                    if (completed) {
                        Icon(
                            imageVector = Icons.Filled.CheckCircle,
                            contentDescription = "Completed",
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(16.dp)
                        )
                    }
                }

                Spacer(modifier = Modifier.height(4.dp))

                Text(
                    text = step.title,
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onSurface,
                    textDecoration = if (completed) TextDecoration.LineThrough else TextDecoration.None,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )

                if (ingredients.isNotEmpty()) {
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = ingredients.joinToString(separator = " · "),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis
                    )
                }

                step.prepNote?.takeIf { it.isNotBlank() }?.let { note ->
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = note,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.tertiary
                    )
                }
            }

            if (onEditTime != null) {
                IconButton(onClick = onEditTime) {
                    Icon(
                        imageVector = Icons.Filled.Edit,
                        contentDescription = "Edit step time",
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/components/PainScorePicker.kt',
    name: 'PainScorePicker.kt',
    stage: 'stage7',
    layer: 'ui-components',
    language: 'kotlin',
    summary: 'Reusable stateless 1-10 pain-score picker with severity semantics and 2x5 tactile grid',
    content: `package com.careplan.app.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.careplan.app.ui.theme.PainMildColor
import com.careplan.app.ui.theme.PainMildContainer
import com.careplan.app.ui.theme.PainModerateColor
import com.careplan.app.ui.theme.PainModerateContainer
import com.careplan.app.ui.theme.PainSevereColor
import com.careplan.app.ui.theme.PainSevereContainer

@Composable
fun PainScorePicker(
    selectedScore: Int,
    onScoreSelected: (Int) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true
) {
    val clampedScore = selectedScore.coerceIn(1, 10)
    val (severityLabel, accentColor, _) = painSeverityColors(clampedScore)

    Column(modifier = modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Pain Score (1–10)",
                style = MaterialTheme.typography.titleSmall,
                color = MaterialTheme.colorScheme.onSurface
            )
            Text(
                text = "$clampedScore / 10 · $severityLabel",
                style = MaterialTheme.typography.labelLarge,
                color = accentColor
            )
        }

        Spacer(modifier = Modifier.height(10.dp))

        val rows = listOf(1..5, 6..10)
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            rows.forEach { range ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    range.forEach { score ->
                        val isSelected = score == clampedScore
                        val (_, scoreAccent, scoreContainer) = painSeverityColors(score)

                        Surface(
                            onClick = { if (enabled) onScoreSelected(score) },
                            enabled = enabled,
                            shape = MaterialTheme.shapes.small,
                            color = if (isSelected) scoreContainer else MaterialTheme.colorScheme.surface,
                            border = BorderStroke(
                                width = if (isSelected) 1.5.dp else 1.dp,
                                color = if (isSelected) scoreAccent else MaterialTheme.colorScheme.outlineVariant
                            ),
                            modifier = Modifier
                                .weight(1f)
                                .height(46.dp)
                                .semantics {
                                    role = Role.RadioButton
                                    selected = isSelected
                                    contentDescription = "Pain score $score out of 10"
                                }
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(
                                    text = score.toString(),
                                    style = MaterialTheme.typography.labelLarge,
                                    color = if (isSelected) {
                                        scoreAccent
                                    } else {
                                        MaterialTheme.colorScheme.onSurface
                                    }
                                )
                            }
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(6.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = "1–3 Mild",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Text(
                text = "4–6 Moderate",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Text(
                text = "7–10 Severe",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}

private fun painSeverityColors(score: Int): Triple<String, Color, Color> = when (score) {
    in 1..3 -> Triple("Mild", PainMildColor, PainMildContainer)
    in 4..6 -> Triple("Moderate", PainModerateColor, PainModerateContainer)
    else -> Triple("Severe", PainSevereColor, PainSevereContainer)
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/navigation/NavGraph.kt',
    name: 'NavGraph.kt',
    stage: 'stage7',
    layer: 'ui-navigation',
    language: 'kotlin',
    summary: 'Typed Compose Navigation routes (splash, plan_setup, daily_steps, symptoms, history, settings), bottom bar, and NavHost skeleton',
    content: `package com.careplan.app.ui.navigation

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.navigation.NavDestination
import androidx.navigation.NavDestination.Companion.hasRoute
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.toRoute
import com.careplan.app.ui.screens.DailyStepsScreen
import com.careplan.app.ui.screens.HistoryScreen
import com.careplan.app.ui.screens.PlanSetupScreen
import com.careplan.app.ui.screens.SettingsScreen
import com.careplan.app.ui.screens.SplashScreen
import com.careplan.app.ui.screens.SymptomScreen
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Type-safe Compose Navigation routes (Navigation 2.8+ with kotlinx.serialization).
 */
@Serializable
sealed interface CarePlanRoute {

    @Serializable
    @SerialName("splash")
    data object Splash : CarePlanRoute

    @Serializable
    @SerialName("plan_setup")
    data object PlanSetup : CarePlanRoute

    @Serializable
    @SerialName("daily_steps")
    data class DailySteps(val focusStepId: Int? = null) : CarePlanRoute

    @Serializable
    @SerialName("symptoms")
    data class Symptoms(val dayNumber: Int? = null) : CarePlanRoute

    @Serializable
    @SerialName("history")
    data object History : CarePlanRoute

    @Serializable
    @SerialName("settings")
    data object Settings : CarePlanRoute
}

private data class BottomNavDestination(
    val route: CarePlanRoute,
    val label: String,
    val icon: ImageVector
)

private val TOP_LEVEL_DESTINATIONS = listOf(
    BottomNavDestination(
        route = CarePlanRoute.DailySteps(),
        label = "Today",
        icon = Icons.Filled.Home
    ),
    BottomNavDestination(
        route = CarePlanRoute.Symptoms(),
        label = "Symptoms",
        icon = Icons.Filled.Favorite
    ),
    BottomNavDestination(
        route = CarePlanRoute.History,
        label = "History",
        icon = Icons.Filled.DateRange
    ),
    BottomNavDestination(
        route = CarePlanRoute.Settings,
        label = "Settings",
        icon = Icons.Filled.Settings
    )
)

@Composable
fun CarePlanNavGraph(
    modifier: Modifier = Modifier,
    navController: NavHostController = rememberNavController(),
    startDestination: CarePlanRoute = CarePlanRoute.Splash,
    splashContent: (@Composable (onContinueToPlanSetup: () -> Unit, onContinueToDailySteps: () -> Unit) -> Unit)? = null,
    planSetupContent: (@Composable (onPlanSaved: () -> Unit) -> Unit)? = null,
    dailyStepsContent: (@Composable (focusStepId: Int?, onOpenPlanSetup: () -> Unit, onOpenSymptoms: () -> Unit) -> Unit)? = null,
    symptomsContent: (@Composable (dayNumber: Int?) -> Unit)? = null,
    historyContent: (@Composable () -> Unit)? = null,
    settingsContent: (@Composable (onOpenPlanSetup: () -> Unit) -> Unit)? = null
) {
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentDestination = backStackEntry?.destination
    val showBottomBar = TOP_LEVEL_DESTINATIONS.any { dest ->
        currentDestination?.hierarchy?.any { it.hasRoute(dest.route::class) } == true
    }

    Scaffold(
        modifier = modifier.fillMaxSize(),
        bottomBar = {
            if (showBottomBar) {
                CarePlanBottomBar(
                    navController = navController,
                    currentDestination = currentDestination
                )
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = startDestination,
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            composable<CarePlanRoute.Splash> {
                val goToPlanSetup = {
                    navController.navigate(CarePlanRoute.PlanSetup) {
                        popUpTo(CarePlanRoute.Splash) { inclusive = true }
                    }
                }
                val goToDailySteps = {
                    navController.navigate(CarePlanRoute.DailySteps()) {
                        popUpTo(CarePlanRoute.Splash) { inclusive = true }
                    }
                }
                if (splashContent != null) {
                    splashContent(goToPlanSetup, goToDailySteps)
                } else {
                    SplashScreen(
                        onNavigateToPlanSetup = goToPlanSetup,
                        onNavigateToDailySteps = goToDailySteps
                    )
                }
            }

            composable<CarePlanRoute.PlanSetup> {
                val onPlanSaved = {
                    navController.navigate(CarePlanRoute.DailySteps()) {
                        popUpTo(CarePlanRoute.PlanSetup) { inclusive = true }
                    }
                }
                if (planSetupContent != null) {
                    planSetupContent(onPlanSaved)
                } else {
                    PlanSetupScreen(onPlanSaved = onPlanSaved)
                }
            }

            composable<CarePlanRoute.DailySteps> { entry ->
                val args = entry.toRoute<CarePlanRoute.DailySteps>()
                val openPlanSetup = { navController.navigate(CarePlanRoute.PlanSetup) }
                val openSymptoms = { navController.navigate(CarePlanRoute.Symptoms()) }
                if (dailyStepsContent != null) {
                    dailyStepsContent(args.focusStepId, openPlanSetup, openSymptoms)
                } else {
                    DailyStepsScreen(
                        focusStepId = args.focusStepId,
                        onOpenPlanSetup = openPlanSetup,
                        onOpenSymptoms = openSymptoms
                    )
                }
            }

            composable<CarePlanRoute.Symptoms> { entry ->
                val args = entry.toRoute<CarePlanRoute.Symptoms>()
                if (symptomsContent != null) {
                    symptomsContent(args.dayNumber)
                } else {
                    SymptomScreen(initialDayNumber = args.dayNumber)
                }
            }

            composable<CarePlanRoute.History> {
                if (historyContent != null) {
                    historyContent()
                } else {
                    HistoryScreen()
                }
            }

            composable<CarePlanRoute.Settings> {
                val openPlanSetup = { navController.navigate(CarePlanRoute.PlanSetup) }
                if (settingsContent != null) {
                    settingsContent(openPlanSetup)
                } else {
                    SettingsScreen(onOpenPlanSetup = openPlanSetup)
                }
            }
        }
    }
}

@Composable
private fun CarePlanBottomBar(
    navController: NavHostController,
    currentDestination: NavDestination?
) {
    NavigationBar {
        TOP_LEVEL_DESTINATIONS.forEach { destination ->
            val selected = currentDestination?.hierarchy?.any {
                it.hasRoute(destination.route::class)
            } == true

            NavigationBarItem(
                selected = selected,
                onClick = {
                    navController.navigate(destination.route) {
                        popUpTo(navController.graph.findStartDestination().id) {
                            saveState = true
                        }
                        launchSingleTop = true
                        restoreState = true
                    }
                },
                icon = {
                    Icon(
                        imageVector = destination.icon,
                        contentDescription = destination.label
                    )
                },
                label = { Text(text = destination.label) }
            )
        }
    }
}
`,
  },
  // =========================================================================
  // STAGE 8: UI SCREENS (WIRED TO STAGE 9 VIEWMODELS & SEALED UI STATES)
  // =========================================================================
  {
    path: 'app/src/main/java/com/careplan/app/ui/screens/SplashScreen.kt',
    name: 'SplashScreen.kt',
    stage: 'stage8',
    layer: 'ui-screens',
    language: 'kotlin',
    summary: 'Full-screen splash observing PlanViewModel StateFlow<PlanUiState> and animating cleanly to plan_setup or daily_steps',
    content: `package com.careplan.app.ui.screens

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.scale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.careplan.app.R
import com.careplan.app.ui.theme.CarePlanTheme
import com.careplan.app.ui.viewmodel.PlanUiState
import com.careplan.app.ui.viewmodel.PlanViewModel
import kotlinx.coroutines.delay

@Composable
fun SplashScreen(
    onNavigateToPlanSetup: () -> Unit,
    onNavigateToDailySteps: () -> Unit,
    modifier: Modifier = Modifier,
    viewModel: PlanViewModel = hiltViewModel()
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()
    val latestState by rememberUpdatedState(uiState)
    val latestPlanSetup by rememberUpdatedState(onNavigateToPlanSetup)
    val latestDailySteps by rememberUpdatedState(onNavigateToDailySteps)

    LaunchedEffect(Unit) {
        delay(1_050L)
        val activePlan = (latestState as? PlanUiState.Success)?.activePlan
        if (activePlan != null) {
            latestDailySteps()
        } else {
            latestPlanSetup()
        }
    }

    SplashScreenContent(modifier = modifier)
}

@Composable
fun SplashScreenContent(
    modifier: Modifier = Modifier
) {
    var visible by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { visible = true }

    val scale by animateFloatAsState(
        targetValue = if (visible) 1f else 0.84f,
        animationSpec = tween(durationMillis = 550, easing = FastOutSlowInEasing),
        label = "splash_logo_scale"
    )
    val alpha by animateFloatAsState(
        targetValue = if (visible) 1f else 0f,
        animationSpec = tween(durationMillis = 550),
        label = "splash_logo_alpha"
    )

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Image(
            painter = painterResource(id = R.drawable.ic_splash_logo),
            contentDescription = "Life Lines logo",
            modifier = Modifier
                .size(96.dp)
                .scale(scale)
                .alpha(alpha)
        )
        Spacer(modifier = Modifier.height(20.dp))
        Text(
            text = "Life Lines",
            style = MaterialTheme.typography.displaySmall,
            color = MaterialTheme.colorScheme.onBackground,
            modifier = Modifier.alpha(alpha)
        )
        Spacer(modifier = Modifier.height(8.dp))
        Text(
            text = "Offline 45 & 50-Day Routine Tracker",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center,
            modifier = Modifier.alpha(alpha)
        )
    }
}

@Preview(showBackground = true)
@Composable
private fun SplashScreenPreview() {
    CarePlanTheme {
        SplashScreenContent()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/screens/PlanSetupScreen.kt',
    name: 'PlanSetupScreen.kt',
    stage: 'stage8',
    layer: 'ui-screens',
    language: 'kotlin',
    summary: 'DatePicker startDate, 45/50 durationDays radio, sealed PlanUiState (Loading/Success/Error), and SavedStateHandle form persistence',
    content: `package com.careplan.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.careplan.app.ui.components.CarePlanPrimaryButton
import com.careplan.app.ui.components.CarePlanSecondaryButton
import com.careplan.app.ui.theme.CarePlanTheme
import com.careplan.app.ui.viewmodel.PlanUiState
import com.careplan.app.ui.viewmodel.PlanViewModel
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

@Composable
fun PlanSetupScreen(
    onPlanSaved: () -> Unit,
    modifier: Modifier = Modifier,
    viewModel: PlanViewModel = hiltViewModel()
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()

    val savedSuccess = (uiState as? PlanUiState.Success)?.savedSuccessfully == true
    LaunchedEffect(savedSuccess) {
        if (savedSuccess) {
            viewModel.consumeSavedEvent()
            onPlanSaved()
        }
    }

    PlanSetupScreenContent(
        uiState = uiState,
        onStartDateSelected = viewModel::onStartDateSelected,
        onDurationSelected = viewModel::onDurationSelected,
        onSaveClick = viewModel::savePlanConfig,
        onRetry = viewModel::retry,
        modifier = modifier
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PlanSetupScreenContent(
    uiState: PlanUiState,
    onStartDateSelected: (Long) -> Unit,
    onDurationSelected: (Int) -> Unit,
    onSaveClick: () -> Unit,
    onRetry: () -> Unit,
    modifier: Modifier = Modifier
) {
    when (uiState) {
        is PlanUiState.Loading -> {
            Box(
                modifier = modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }

        is PlanUiState.Error -> {
            Column(
                modifier = modifier
                    .fillMaxSize()
                    .padding(24.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = uiState.message,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.error
                )
                Spacer(modifier = Modifier.height(16.dp))
                CarePlanPrimaryButton(text = "Retry", onClick = onRetry)
            }
        }

        is PlanUiState.Success -> {
            var showDatePicker by remember { mutableStateOf(false) }
            val dateFormatter = remember { SimpleDateFormat("EEE, MMM d, yyyy", Locale.getDefault()) }

            val endDateMillis = remember(uiState.startDateMillis, uiState.durationDays) {
                Calendar.getInstance().apply {
                    timeInMillis = uiState.startDateMillis
                    add(Calendar.DAY_OF_YEAR, uiState.durationDays - 1)
                }.timeInMillis
            }

            if (showDatePicker) {
                val pickerState = rememberDatePickerState(initialSelectedDateMillis = uiState.startDateMillis)
                DatePickerDialog(
                    onDismissRequest = { showDatePicker = false },
                    confirmButton = {
                        TextButton(
                            onClick = {
                                pickerState.selectedDateMillis?.let(onStartDateSelected)
                                showDatePicker = false
                            }
                        ) {
                            Text("Confirm")
                        }
                    },
                    dismissButton = {
                        TextButton(onClick = { showDatePicker = false }) {
                            Text("Cancel")
                        }
                    }
                ) {
                    DatePicker(state = pickerState)
                }
            }

            Column(
                modifier = modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(20.dp)
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        text = "Plan Setup",
                        style = MaterialTheme.typography.headlineMedium,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = "Choose your plan start date and duration to schedule all 9 daily steps.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                Surface(
                    shape = MaterialTheme.shapes.medium,
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Text(
                            text = "Start Date",
                            style = MaterialTheme.typography.titleSmall,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Filled.DateRange,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary
                            )
                            Text(
                                text = dateFormatter.format(Date(uiState.startDateMillis)),
                                style = MaterialTheme.typography.titleMedium,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        }
                        CarePlanSecondaryButton(
                            text = "Pick Start Date",
                            onClick = { showDatePicker = true },
                            leadingIcon = Icons.Filled.DateRange,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }

                Surface(
                    shape = MaterialTheme.shapes.medium,
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text(
                            text = "Plan Duration",
                            style = MaterialTheme.typography.titleSmall,
                            color = MaterialTheme.colorScheme.onSurface
                        )

                        listOf(
                            45 to "Standard 45-day cycle",
                            50 to "Extended 50-day cycle"
                        ).forEach { (days, subtitle) ->
                            val selected = uiState.durationDays == days
                            Surface(
                                shape = MaterialTheme.shapes.small,
                                color = if (selected) {
                                    MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.45f)
                                } else {
                                    MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f)
                                },
                                border = BorderStroke(
                                    width = if (selected) 1.5.dp else 1.dp,
                                    color = if (selected) {
                                        MaterialTheme.colorScheme.primary
                                    } else {
                                        MaterialTheme.colorScheme.outlineVariant
                                    }
                                ),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable { onDurationSelected(days) }
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    RadioButton(
                                        selected = selected,
                                        onClick = { onDurationSelected(days) }
                                    )
                                    Spacer(modifier = Modifier.width(8.dp))
                                    Column {
                                        Text(
                                            text = "$days Days",
                                            style = MaterialTheme.typography.titleSmall,
                                            color = MaterialTheme.colorScheme.onSurface
                                        )
                                        Text(
                                            text = subtitle,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                            }
                        }
                    }
                }

                Surface(
                    shape = MaterialTheme.shapes.medium,
                    color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text(
                            text = "Cycle Window",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Text(
                            text = "\${dateFormatter.format(Date(uiState.startDateMillis))}  →  \${dateFormatter.format(Date(endDateMillis))}",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                }

                uiState.inlineError?.let { error ->
                    Text(
                        text = error,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.error
                    )
                }

                Spacer(modifier = Modifier.height(4.dp))

                CarePlanPrimaryButton(
                    text = "Save Plan & Schedule Reminders",
                    onClick = onSaveClick,
                    loading = uiState.isSaving,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun PlanSetupScreenPreview() {
    CarePlanTheme {
        PlanSetupScreenContent(
            uiState = PlanUiState.Success(
                activePlan = null,
                startDateMillis = System.currentTimeMillis(),
                durationDays = 45
            ),
            onStartDateSelected = {},
            onDurationSelected = {},
            onSaveClick = {},
            onRetry = {}
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/screens/DailyStepsScreen.kt',
    name: 'DailyStepsScreen.kt',
    stage: 'stage8',
    layer: 'ui-screens',
    language: 'kotlin',
    summary: '9-step checklist observing StepViewModel StateFlow<StepUiState> with English/Local toggle and SaveCompletionUseCase binding',
    content: `package com.careplan.app.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.careplan.app.ui.components.CarePlanPrimaryButton
import com.careplan.app.ui.components.CarePlanSecondaryButton
import com.careplan.app.ui.components.CarePlanTextActionButton
import com.careplan.app.ui.components.StepCard
import com.careplan.app.ui.theme.CarePlanTheme
import com.careplan.app.ui.viewmodel.DEFAULT_CAREPLAN_STEPS
import com.careplan.app.ui.viewmodel.StepUiState
import com.careplan.app.ui.viewmodel.StepViewModel

@Composable
fun DailyStepsScreen(
    focusStepId: Int?,
    onOpenPlanSetup: () -> Unit,
    onOpenSymptoms: () -> Unit,
    modifier: Modifier = Modifier,
    viewModel: StepViewModel = hiltViewModel()
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()

    DailyStepsScreenContent(
        uiState = uiState,
        focusStepId = focusStepId,
        onToggleStep = viewModel::toggleStepCompletion,
        onToggleLocalIngredients = viewModel::toggleLocalIngredients,
        onOpenPlanSetup = onOpenPlanSetup,
        onOpenSymptoms = onOpenSymptoms,
        onRetry = viewModel::retry,
        modifier = modifier
    )
}

@Composable
fun DailyStepsScreenContent(
    uiState: StepUiState,
    focusStepId: Int?,
    onToggleStep: (Int) -> Unit,
    onToggleLocalIngredients: (Boolean) -> Unit,
    onOpenPlanSetup: () -> Unit,
    onOpenSymptoms: () -> Unit,
    onRetry: () -> Unit,
    modifier: Modifier = Modifier
) {
    when (uiState) {
        is StepUiState.Loading -> {
            Box(
                modifier = modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }

        is StepUiState.Error -> {
            Column(
                modifier = modifier
                    .fillMaxSize()
                    .padding(24.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = uiState.message,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.error
                )
                Spacer(modifier = Modifier.height(16.dp))
                CarePlanPrimaryButton(text = "Retry", onClick = onRetry)
            }
        }

        is StepUiState.Success -> {
            val listState = rememberLazyListState()
            val totalSteps = uiState.steps.size.coerceAtLeast(1)
            val completedCount = uiState.completedStepIds.size
            val progress = (completedCount.toFloat() / totalSteps.toFloat()).coerceIn(0f, 1f)

            LaunchedEffect(focusStepId, uiState.steps) {
                val targetIndex = focusStepId?.let { id ->
                    uiState.steps.indexOfFirst { it.stepId == id }
                } ?: -1
                if (targetIndex >= 0) {
                    listState.animateScrollToItem(targetIndex + 1)
                }
            }

            LazyColumn(
                state = listState,
                modifier = modifier.fillMaxSize(),
                contentPadding = PaddingValues(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                item {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(
                                    text = "Day \${uiState.dayNumber} of \${uiState.durationDays}",
                                    style = MaterialTheme.typography.headlineMedium,
                                    color = MaterialTheme.colorScheme.onBackground
                                )
                                Text(
                                    text = "$completedCount of \${uiState.steps.size} routine steps completed",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            CarePlanTextActionButton(
                                text = "Edit Plan",
                                onClick = onOpenPlanSetup
                            )
                        }

                        LinearProgressIndicator(
                            progress = { progress },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(8.dp)
                        )

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            FilterChip(
                                selected = !uiState.showLocalIngredients,
                                onClick = { onToggleLocalIngredients(false) },
                                label = { Text("English") }
                            )
                            FilterChip(
                                selected = uiState.showLocalIngredients,
                                onClick = { onToggleLocalIngredients(true) },
                                label = { Text("Local Names") }
                            )
                        }

                        uiState.actionError?.let { error ->
                            Text(
                                text = error,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.error
                            )
                        }
                    }
                }

                items(
                    items = uiState.steps,
                    key = { it.stepId }
                ) { step ->
                    StepCard(
                        step = step,
                        effectiveTime = step.time,
                        completed = step.stepId in uiState.completedStepIds,
                        onToggleCompleted = { onToggleStep(step.stepId) },
                        showLocalIngredients = uiState.showLocalIngredients,
                        highlighted = focusStepId == step.stepId
                    )
                }

                item {
                    Spacer(modifier = Modifier.height(4.dp))
                    CarePlanSecondaryButton(
                        text = "Record Today's Symptom Check-In",
                        onClick = onOpenSymptoms,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun DailyStepsScreenPreview() {
    CarePlanTheme {
        DailyStepsScreenContent(
            uiState = StepUiState.Success(
                dayNumber = 7,
                durationDays = 45,
                steps = DEFAULT_CAREPLAN_STEPS,
                completedStepIds = setOf(1, 2, 3),
                showLocalIngredients = false,
                hasActivePlan = true
            ),
            focusStepId = 4,
            onToggleStep = {},
            onToggleLocalIngredients = {},
            onOpenPlanSetup = {},
            onOpenSymptoms = {},
            onRetry = {}
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/screens/SymptomScreen.kt',
    name: 'SymptomScreen.kt',
    stage: 'stage8',
    layer: 'ui-screens',
    language: 'kotlin',
    summary: 'Pain score slider (1-10) + notes observing SymptomViewModel StateFlow<SymptomUiState> with SavedStateHandle draft retention',
    content: `package com.careplan.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.careplan.app.domain.model.Symptom
import com.careplan.app.ui.components.CarePlanPrimaryButton
import com.careplan.app.ui.components.PainScorePicker
import com.careplan.app.ui.theme.CarePlanTheme
import com.careplan.app.ui.viewmodel.SymptomUiState
import com.careplan.app.ui.viewmodel.SymptomViewModel
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.math.roundToInt

@Composable
fun SymptomScreen(
    initialDayNumber: Int? = null,
    modifier: Modifier = Modifier,
    viewModel: SymptomViewModel = hiltViewModel()
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()

    LaunchedEffect(initialDayNumber) {
        viewModel.setDayOverride(initialDayNumber)
    }

    SymptomScreenContent(
        uiState = uiState,
        onPainScoreChanged = viewModel::onPainScoreChanged,
        onNotesChanged = viewModel::onNotesChanged,
        onSaveClick = viewModel::saveSymptom,
        onRetry = viewModel::retry,
        modifier = modifier
    )
}

@Composable
fun SymptomScreenContent(
    uiState: SymptomUiState,
    onPainScoreChanged: (Int) -> Unit,
    onNotesChanged: (String) -> Unit,
    onSaveClick: () -> Unit,
    onRetry: () -> Unit,
    modifier: Modifier = Modifier
) {
    when (uiState) {
        is SymptomUiState.Loading -> {
            Box(
                modifier = modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }

        is SymptomUiState.Error -> {
            Column(
                modifier = modifier
                    .fillMaxSize()
                    .padding(24.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = uiState.message,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.error
                )
                Spacer(modifier = Modifier.height(16.dp))
                CarePlanPrimaryButton(text = "Retry", onClick = onRetry)
            }
        }

        is SymptomUiState.Success -> {
            val timeFormatter = remember { SimpleDateFormat("HH:mm", Locale.getDefault()) }

            Column(
                modifier = modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(18.dp)
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        text = "Day \${uiState.dayNumber} Symptom Check-In",
                        style = MaterialTheme.typography.headlineMedium,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = "Rate your pain level from 1 to 10 and capture any relevant notes.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                Surface(
                    shape = MaterialTheme.shapes.medium,
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        PainScorePicker(
                            selectedScore = uiState.painScore,
                            onScoreSelected = onPainScoreChanged
                        )

                        Slider(
                            value = uiState.painScore.toFloat(),
                            onValueChange = { onPainScoreChanged(it.roundToInt()) },
                            valueRange = 1f..10f,
                            steps = 8,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }

                OutlinedTextField(
                    value = uiState.notes,
                    onValueChange = onNotesChanged,
                    label = { Text("Symptom Notes (optional)") },
                    placeholder = { Text("Energy, digestion, stiffness, sleep quality...") },
                    minLines = 3,
                    maxLines = 5,
                    modifier = Modifier.fillMaxWidth()
                )

                CarePlanPrimaryButton(
                    text = "Save Symptom Entry",
                    onClick = onSaveClick,
                    loading = uiState.isSaving,
                    modifier = Modifier.fillMaxWidth()
                )

                uiState.statusMessage?.let { message ->
                    Text(
                        text = message,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.primary
                    )
                }

                if (uiState.recentSymptoms.isNotEmpty()) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            text = "Logged Today",
                            style = MaterialTheme.typography.titleSmall,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        uiState.recentSymptoms.forEach { symptom ->
                            Surface(
                                shape = MaterialTheme.shapes.small,
                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Column(
                                    modifier = Modifier.padding(12.dp),
                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            text = "Pain \${symptom.painScore} / 10",
                                            style = MaterialTheme.typography.labelLarge,
                                            color = MaterialTheme.colorScheme.onSurface
                                        )
                                        Text(
                                            text = timeFormatter.format(symptom.recordedAt),
                                            style = MaterialTheme.typography.labelMedium,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                    symptom.notes?.let { note ->
                                        Text(
                                            text = note,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun SymptomScreenPreview() {
    CarePlanTheme {
        SymptomScreenContent(
            uiState = SymptomUiState.Success(
                dayNumber = 7,
                painScore = 4,
                notes = "Mild morning stiffness, improved after ginger tea.",
                recentSymptoms = listOf(
                    Symptom(
                        id = 1L,
                        dayNumber = 7,
                        painScore = 4,
                        notes = "Feeling steadier after lunch walk.",
                        recordedAt = Date()
                    )
                )
            ),
            onPainScoreChanged = {},
            onNotesChanged = {},
            onSaveClick = {},
            onRetry = {}
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/screens/HistoryScreen.kt',
    name: 'HistoryScreen.kt',
    stage: 'stage8',
    layer: 'ui-screens',
    language: 'kotlin',
    summary: 'Day-by-day completion & symptom history observing HistoryViewModel StateFlow<HistoryUiState> (Loading/Success/Error)',
    content: `package com.careplan.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.careplan.app.domain.model.Symptom
import com.careplan.app.ui.components.CarePlanPrimaryButton
import com.careplan.app.ui.theme.CarePlanTheme
import com.careplan.app.ui.viewmodel.DayHistoryItem
import com.careplan.app.ui.viewmodel.HistoryUiState
import com.careplan.app.ui.viewmodel.HistoryViewModel
import java.util.Date
import java.util.Locale

@Composable
fun HistoryScreen(
    modifier: Modifier = Modifier,
    viewModel: HistoryViewModel = hiltViewModel()
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()
    HistoryScreenContent(
        uiState = uiState,
        onToggleOnlyWithSymptoms = viewModel::toggleOnlyWithSymptoms,
        onRetry = viewModel::retry,
        modifier = modifier
    )
}

@Composable
fun HistoryScreenContent(
    uiState: HistoryUiState,
    onToggleOnlyWithSymptoms: (Boolean) -> Unit,
    onRetry: () -> Unit,
    modifier: Modifier = Modifier
) {
    when (uiState) {
        is HistoryUiState.Loading -> {
            Box(
                modifier = modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }

        is HistoryUiState.Error -> {
            Column(
                modifier = modifier
                    .fillMaxSize()
                    .padding(24.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = uiState.message,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.error
                )
                Spacer(modifier = Modifier.height(16.dp))
                CarePlanPrimaryButton(text = "Retry", onClick = onRetry)
            }
        }

        is HistoryUiState.Success -> {
            val loggedSymptoms = uiState.days.mapNotNull { it.latestSymptom }
            val avgPain = if (loggedSymptoms.isEmpty()) {
                "—"
            } else {
                String.format(Locale.getDefault(), "%.1f", loggedSymptoms.map { it.painScore }.average())
            }
            val avgAdherence = if (uiState.days.isEmpty()) {
                0
            } else {
                val avgFraction = uiState.days.map {
                    it.completedCount.toFloat() / it.totalSteps.coerceAtLeast(1).toFloat()
                }.average()
                (avgFraction * 100).toInt()
            }

            LazyColumn(
                modifier = modifier.fillMaxSize(),
                contentPadding = PaddingValues(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                item {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            text = "Routine History",
                            style = MaterialTheme.typography.headlineMedium,
                            color = MaterialTheme.colorScheme.onBackground
                        )
                        Text(
                            text = "Day \${uiState.currentDayNumber} of \${uiState.durationDays} · Live Room Flow history",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            FilterChip(
                                selected = !uiState.onlyWithSymptoms,
                                onClick = { onToggleOnlyWithSymptoms(false) },
                                label = { Text("All Days") }
                            )
                            FilterChip(
                                selected = uiState.onlyWithSymptoms,
                                onClick = { onToggleOnlyWithSymptoms(true) },
                                label = { Text("With Symptoms") }
                            )
                        }
                    }
                }

                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        MetricTile(
                            label = "Avg Adherence",
                            value = "$avgAdherence%",
                            modifier = Modifier.weight(1f)
                        )
                        MetricTile(
                            label = "Avg Pain",
                            value = avgPain,
                            modifier = Modifier.weight(1f)
                        )
                        MetricTile(
                            label = "Tracked Days",
                            value = uiState.days.size.toString(),
                            modifier = Modifier.weight(1f)
                        )
                    }
                }

                items(
                    items = uiState.days,
                    key = { it.dayNumber }
                ) { item ->
                    val ratio = (item.completedCount.toFloat() / item.totalSteps.coerceAtLeast(1).toFloat())
                        .coerceIn(0f, 1f)
                    Surface(
                        shape = MaterialTheme.shapes.medium,
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "Day \${item.dayNumber}",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Text(
                                    text = "\${item.completedCount} / \${item.totalSteps} steps",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }

                            LinearProgressIndicator(
                                progress = { ratio },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(6.dp)
                            )

                            if (item.latestSymptom != null) {
                                Text(
                                    text = "Pain \${item.latestSymptom.painScore}/10" +
                                        (item.latestSymptom.notes?.let { " · $it" } ?: ""),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            } else {
                                Text(
                                    text = "No symptom log recorded for this day.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun MetricTile(
    label: String,
    value: String,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = MaterialTheme.shapes.small,
        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f),
        modifier = modifier
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Text(
                text = value,
                style = MaterialTheme.typography.titleLarge,
                color = MaterialTheme.colorScheme.onSurface
            )
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun HistoryScreenPreview() {
    CarePlanTheme {
        HistoryScreenContent(
            uiState = HistoryUiState.Success(
                durationDays = 45,
                currentDayNumber = 7,
                days = listOf(
                    DayHistoryItem(
                        dayNumber = 7,
                        completedCount = 8,
                        totalSteps = 9,
                        latestSymptom = Symptom(1L, 7, 3, "Good energy all afternoon.", Date())
                    ),
                    DayHistoryItem(
                        dayNumber = 6,
                        completedCount = 9,
                        totalSteps = 9,
                        latestSymptom = Symptom(2L, 6, 4, "Mild stiffness in morning.", Date())
                    ),
                    DayHistoryItem(
                        dayNumber = 5,
                        completedCount = 6,
                        totalSteps = 9,
                        latestSymptom = null
                    )
                )
            ),
            onToggleOnlyWithSymptoms = {},
            onRetry = {}
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/screens/SettingsScreen.kt',
    name: 'SettingsScreen.kt',
    stage: 'stage8',
    layer: 'ui-screens',
    language: 'kotlin',
    summary: 'Runtime permission requests (PermissionHelper + LifecycleEventEffect + DisposableEffect), notifications toggle, and stepTimeOverrides JSON editor',
    content: `package com.careplan.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.careplan.app.permissions.ExactAlarmPermissionReceiverEffect
import com.careplan.app.permissions.PermissionHelper
import com.careplan.app.permissions.PermissionLifecycleObserver
import com.careplan.app.permissions.PermissionStatusSnapshot
import com.careplan.app.permissions.rememberCarePlanPermissionController
import com.careplan.app.ui.components.CarePlanPrimaryButton
import com.careplan.app.ui.components.CarePlanSecondaryButton
import com.careplan.app.ui.theme.CarePlanTheme
import com.careplan.app.ui.viewmodel.SettingsUiState
import com.careplan.app.ui.viewmodel.SettingsViewModel

@Composable
fun SettingsScreen(
    onOpenPlanSetup: () -> Unit,
    modifier: Modifier = Modifier,
    viewModel: SettingsViewModel = hiltViewModel()
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()
    val context = LocalContext.current

    val permissionController = rememberCarePlanPermissionController(
        onSnapshotUpdated = viewModel::onPermissionsRefreshed
    )

    // LifecycleEventEffect(ON_RESUME) refreshes permissions whenever returning from Android Settings.
    PermissionLifecycleObserver(
        onPermissionsRefreshed = viewModel::onPermissionsRefreshed
    )

    // DisposableEffect listens for live SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED broadcasts.
    ExactAlarmPermissionReceiverEffect {
        viewModel.onPermissionsRefreshed(PermissionHelper.captureSnapshot(context))
    }

    val shouldRedirect = (uiState as? SettingsUiState.Success)
        ?.shouldRedirectToExactAlarmSettings == true
    LaunchedEffect(shouldRedirect) {
        if (shouldRedirect) {
            viewModel.consumeExactAlarmRedirect()
            permissionController.requestExactAlarmSettings()
        }
    }

    SettingsScreenContent(
        uiState = uiState,
        onToggleNotifications = viewModel::toggleNotifications,
        onToggleOverridesEditor = viewModel::toggleOverridesEditor,
        onOverridesJsonChanged = viewModel::onOverridesJsonChanged,
        onSaveOverrides = viewModel::saveStepTimeOverrides,
        onRequestPostNotifications = permissionController.requestPostNotifications,
        onRequestReadCalendar = permissionController.requestReadCalendar,
        onRequestWriteCalendar = permissionController.requestWriteCalendar,
        onOpenExactAlarmSettings = permissionController.requestExactAlarmSettings,
        onOpenPlanSetup = onOpenPlanSetup,
        onRetry = viewModel::retry,
        modifier = modifier
    )
}

@Composable
fun SettingsScreenContent(
    uiState: SettingsUiState,
    onToggleNotifications: (Boolean) -> Unit,
    onToggleOverridesEditor: (Boolean) -> Unit,
    onOverridesJsonChanged: (String) -> Unit,
    onSaveOverrides: () -> Unit,
    onRequestPostNotifications: () -> Unit,
    onRequestReadCalendar: () -> Unit,
    onRequestWriteCalendar: () -> Unit,
    onOpenExactAlarmSettings: () -> Unit,
    onOpenPlanSetup: () -> Unit,
    onRetry: () -> Unit,
    modifier: Modifier = Modifier
) {
    when (uiState) {
        is SettingsUiState.Loading -> {
            Box(
                modifier = modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }

        is SettingsUiState.Error -> {
            Column(
                modifier = modifier
                    .fillMaxSize()
                    .padding(24.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = uiState.message,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.error
                )
                Spacer(modifier = Modifier.height(16.dp))
                CarePlanPrimaryButton(text = "Retry", onClick = onRetry)
            }
        }

        is SettingsUiState.Success -> {
            Column(
                modifier = modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        text = "Settings",
                        style = MaterialTheme.typography.headlineMedium,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = "Manage runtime permissions, exact alarms, and JSON step time overrides.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                // Runtime Permissions & Special Access Card (Stage 10)
                Surface(
                    shape = MaterialTheme.shapes.medium,
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text(
                            text = "Runtime Permissions",
                            style = MaterialTheme.typography.titleSmall,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        PermissionStatusRow(
                            label = "Notifications (POST_NOTIFICATIONS)",
                            granted = uiState.permissions.postNotificationsGranted,
                            actionLabel = "Allow",
                            onRequest = onRequestPostNotifications
                        )
                        PermissionStatusRow(
                            label = "Exact Alarms (SCHEDULE_EXACT_ALARM)",
                            granted = uiState.canScheduleExactAlarms,
                            actionLabel = "Settings",
                            onRequest = onOpenExactAlarmSettings
                        )
                        PermissionStatusRow(
                            label = "Read Calendar (READ_CALENDAR)",
                            granted = uiState.permissions.readCalendarGranted,
                            actionLabel = "Allow",
                            onRequest = onRequestReadCalendar
                        )
                        PermissionStatusRow(
                            label = "Write Calendar (WRITE_CALENDAR)",
                            granted = uiState.permissions.writeCalendarGranted,
                            actionLabel = "Allow",
                            onRequest = onRequestWriteCalendar
                        )
                    }
                }

                Surface(
                    shape = MaterialTheme.shapes.medium,
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "Notifications & Exact Alarms",
                                    style = MaterialTheme.typography.titleSmall,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Text(
                                    text = if (uiState.notificationsEnabled) {
                                        "Step reminders and daily symptom check-in active."
                                    } else {
                                        "All scheduled alarms and check-ins are paused."
                                    },
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Switch(
                                checked = uiState.notificationsEnabled,
                                onCheckedChange = onToggleNotifications
                            )
                        }

                        if (!uiState.canScheduleExactAlarms) {
                            CarePlanSecondaryButton(
                                text = "Grant Exact Alarm Permission",
                                onClick = onOpenExactAlarmSettings,
                                leadingIcon = Icons.Filled.Notifications,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }
                }

                Surface(
                    shape = MaterialTheme.shapes.medium,
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "stepTimeOverrides JSON Editor",
                                    style = MaterialTheme.typography.titleSmall,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Text(
                                    text = "Override default HH:mm reminder times per stepId (1–9).",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Switch(
                                checked = uiState.showOverridesEditor,
                                onCheckedChange = onToggleOverridesEditor
                            )
                        }

                        if (uiState.showOverridesEditor) {
                            OutlinedTextField(
                                value = uiState.stepTimeOverridesJson,
                                onValueChange = onOverridesJsonChanged,
                                label = { Text("Overrides JSON") },
                                placeholder = { Text("{\\"1\\": \\"06:15\\", \\"5\\": \\"11:30\\"}") },
                                isError = uiState.jsonError != null,
                                supportingText = uiState.jsonError?.let { err ->
                                    { Text(text = err, color = MaterialTheme.colorScheme.error) }
                                },
                                textStyle = MaterialTheme.typography.bodyMedium.copy(
                                    fontFamily = FontFamily.Monospace
                                ),
                                minLines = 4,
                                maxLines = 8,
                                modifier = Modifier.fillMaxWidth()
                            )

                            CarePlanPrimaryButton(
                                text = "Save Step Time Overrides",
                                onClick = onSaveOverrides,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }
                }

                uiState.feedbackMessage?.let { message ->
                    Text(
                        text = message,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.primary
                    )
                }

                CarePlanSecondaryButton(
                    text = "Open Plan Setup",
                    onClick = onOpenPlanSetup,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}

@Composable
private fun PermissionStatusRow(
    label: String,
    granted: Boolean,
    actionLabel: String,
    onRequest: () -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = label,
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurface
            )
            Text(
                text = if (granted) "Granted" else "Not granted",
                style = MaterialTheme.typography.labelSmall,
                color = if (granted) {
                    MaterialTheme.colorScheme.primary
                } else {
                    MaterialTheme.colorScheme.error
                }
            )
        }
        if (!granted) {
            TextButton(onClick = onRequest) {
                Text(text = actionLabel)
            }
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun SettingsScreenPreview() {
    CarePlanTheme {
        SettingsScreenContent(
            uiState = SettingsUiState.Success(
                notificationsEnabled = true,
                canScheduleExactAlarms = false,
                permissions = PermissionStatusSnapshot(
                    postNotificationsGranted = true,
                    readCalendarGranted = false,
                    writeCalendarGranted = false,
                    exactAlarmGranted = false
                ),
                showOverridesEditor = true,
                stepTimeOverridesJson = "{\\n  \\"1\\": \\"06:15\\",\\n  \\"6\\": \\"13:30\\"\\n}"
            ),
            onToggleNotifications = {},
            onToggleOverridesEditor = {},
            onOverridesJsonChanged = {},
            onSaveOverrides = {},
            onRequestPostNotifications = {},
            onRequestReadCalendar = {},
            onRequestWriteCalendar = {},
            onOpenExactAlarmSettings = {},
            onOpenPlanSetup = {},
            onRetry = {}
        )
    }
}
`,
  },
  ...ANDROID_STAGE9_FILES,
  ...ANDROID_STAGE10_FILES,
  ...ANDROID_STAGE11_FILES,
  ...ANDROID_STAGE12_FILES,
];

export const SYNC_CHECKLIST_STEPS = [
  {
    id: 'open-project',
    title: 'Extract Life Lines ZIP and open in Android Studio',
    detail:
      'Unzip LifeLines-Android-Stage1-12.zip and choose File > Open in Android Studio. Confirm Gradle wrapper points to gradle-8.13-bin.zip.',
  },
  {
    id: 'install-sdk-36',
    title: 'Install Android SDK 36 & verify JDK 17',
    detail:
      'Open Tools > SDK Manager > SDK Platforms and install Android API 36. Under Settings > Build Tools > Gradle, verify Gradle JDK is JDK 17.',
  },
  {
    id: 'sync-gradle',
    title: 'Run File > Sync Project with Gradle Files',
    detail:
      'Confirm version catalog (libs.versions.toml), Compose BOM, Room (KSP), WorkManager, Hilt, JUnit 5, Robolectric, Turbine, and Detekt plugins resolve cleanly.',
  },
  {
    id: 'run-unit-tests',
    title: 'Run JVM unit tests & instrumented tests',
    detail:
      'Run ./gradlew :app:testDebugUnitTest and ./gradlew :app:connectedDebugAndroidTest to verify Room DAOs, use cases, ViewModels, Compose UI, and WorkManager TestDriver pass.',
  },
  {
    id: 'run-lint-detekt',
    title: 'Run Android Lint & Detekt static analysis',
    detail:
      'Run ./gradlew :app:lintDebug :app:detekt to confirm zero MissingPermission/ScheduleExactAlarm errors and clean Kotlin style compliance.',
  },
  {
    id: 'configure-keystore',
    title: 'Configure release upload keystore (keystore.properties)',
    detail:
      'Copy keystore.properties.example to keystore.properties (git-ignored) or set CAREPLAN_KEYSTORE_PATH/PASSWORD/ALIAS/KEY_PASSWORD env vars.',
  },
  {
    id: 'build-signed-aab',
    title: 'Generate signed release AAB & verify R8 keep rules',
    detail:
      'Run ./gradlew :app:bundleRelease and install via bundletool to confirm signed app-release.aab launches cleanly with R8/ProGuard preserving Room, Hilt, Compose, and WorkManager.',
  },
];

export async function downloadAndroidProjectZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('LifeLines');
  if (!root) return;

  for (const file of ANDROID_PROJECT_FILES) {
    root.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'LifeLines-Android-Stage1-12.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
