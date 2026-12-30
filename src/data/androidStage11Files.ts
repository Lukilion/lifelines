import { AndroidProjectFile } from '../types/routine';

export const ANDROID_STAGE11_FILES: AndroidProjectFile[] = [
  // =========================================================================
  // STAGE 11: TESTING & QUALITY ASSURANCE
  // =========================================================================
  {
    path: 'app/src/test/java/com/careplan/app/testutil/FakeCarePlanDoubles.kt',
    name: 'FakeCarePlanDoubles.kt',
    stage: 'stage11',
    layer: 'test-unit',
    language: 'kotlin',
    summary:
      'Pure-Kotlin in-memory FakePlanRepository, FakeAlarmScheduler, and FakeCarePlanWorkScheduler for deterministic JVM unit tests',
    content: `package com.careplan.app.testutil

import android.content.Intent
import com.careplan.app.domain.model.Completion
import com.careplan.app.domain.model.PlanConfig
import com.careplan.app.domain.model.Step
import com.careplan.app.domain.model.Symptom
import com.careplan.app.domain.repository.PlanRepository
import com.careplan.app.notifications.alarm.AlarmScheduler
import com.careplan.app.notifications.work.CarePlanWorkScheduler
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.map
import java.util.Date

class FakePlanRepository : PlanRepository {

    private val _activePlanConfig = MutableStateFlow<PlanConfig?>(null)
    override val activePlanConfig: StateFlow<PlanConfig?> = _activePlanConfig.asStateFlow()

    private val stepsFlow = MutableStateFlow<List<Step>>(emptyList())
    private val completionsFlow = MutableStateFlow<List<Completion>>(emptyList())
    private val symptomsFlow = MutableStateFlow<List<Symptom>>(emptyList())

    private var nextPlanId = 1L
    private var nextSymptomId = 1L

    override fun observeActiveSteps(): Flow<List<Step>> =
        stepsFlow.map { list -> list.filter { it.isActive }.sortedBy { it.stepId } }

    override fun observeAllSteps(): Flow<List<Step>> =
        stepsFlow.map { list -> list.sortedBy { it.stepId } }

    override suspend fun getStep(stepId: Int): Step? =
        stepsFlow.value.firstOrNull { it.stepId == stepId }

    override fun observeCompletionsForDay(dayNumber: Int): Flow<List<Completion>> =
        completionsFlow.map { list ->
            list.filter { it.dayNumber == dayNumber }.sortedBy { it.stepId }
        }

    override fun observeAllCompletions(): Flow<List<Completion>> =
        completionsFlow.map { list ->
            list.sortedWith(compareByDescending<Completion> { it.dayNumber }.thenBy { it.stepId })
        }

    override suspend fun getCompletion(dayNumber: Int, stepId: Int): Completion? =
        completionsFlow.value.firstOrNull { it.dayNumber == dayNumber && it.stepId == stepId }

    override fun observeSymptomHistory(): Flow<List<Symptom>> =
        symptomsFlow.map { list ->
            list.sortedWith(compareByDescending<Symptom> { it.dayNumber }.thenByDescending { it.recordedAt })
        }

    override fun observeSymptomsForDay(dayNumber: Int): Flow<List<Symptom>> =
        symptomsFlow.map { list ->
            list.filter { it.dayNumber == dayNumber }.sortedByDescending { it.recordedAt }
        }

    override suspend fun insertPlanConfig(config: PlanConfig): Long {
        val id = if (config.id == 0L) nextPlanId++ else config.id
        val stored = config.copy(id = id)
        if (stored.isActive) {
            _activePlanConfig.value = stored
        }
        return id
    }

    override suspend fun setActivePlanConfig(config: PlanConfig): Long {
        val id = if (config.id == 0L) nextPlanId++ else config.id
        _activePlanConfig.value = config.copy(id = id, isActive = true)
        return id
    }

    override suspend fun updatePlanConfig(config: PlanConfig) {
        _activePlanConfig.value = config
    }

    override suspend fun deletePlanConfig(config: PlanConfig) {
        if (_activePlanConfig.value?.id == config.id) {
            _activePlanConfig.value = null
        }
    }

    override suspend fun insertStep(step: Step) {
        stepsFlow.value = stepsFlow.value.filterNot { it.stepId == step.stepId } + step
    }

    override suspend fun insertSteps(steps: List<Step>) {
        val byId = stepsFlow.value.associateBy { it.stepId }.toMutableMap()
        steps.forEach { byId[it.stepId] = it }
        stepsFlow.value = byId.values.toList()
    }

    override suspend fun updateStep(step: Step) = insertStep(step)

    override suspend fun deleteStep(step: Step) {
        stepsFlow.value = stepsFlow.value.filterNot { it.stepId == step.stepId }
    }

    override suspend fun insertCompletion(completion: Completion) {
        completionsFlow.value = completionsFlow.value.filterNot {
            it.dayNumber == completion.dayNumber && it.stepId == completion.stepId
        } + completion
    }

    override suspend fun updateCompletion(completion: Completion) = insertCompletion(completion)

    override suspend fun deleteCompletion(completion: Completion) {
        completionsFlow.value = completionsFlow.value.filterNot {
            it.dayNumber == completion.dayNumber && it.stepId == completion.stepId
        }
    }

    override suspend fun insertSymptom(symptom: Symptom): Long {
        val id = if (symptom.id == 0L) nextSymptomId++ else symptom.id
        symptomsFlow.value = symptomsFlow.value + symptom.copy(id = id)
        return id
    }

    override suspend fun updateSymptom(symptom: Symptom) {
        symptomsFlow.value = symptomsFlow.value.filterNot { it.id == symptom.id } + symptom
    }

    override suspend fun deleteSymptom(symptom: Symptom) {
        symptomsFlow.value = symptomsFlow.value.filterNot { it.id == symptom.id }
    }
}

class FakeAlarmScheduler(
    var exactAlarmAllowed: Boolean = true
) : AlarmScheduler {

    var scheduledPlanCount: Int = 0
        private set
    var cancelledAllCount: Int = 0
        private set
    var lastScheduledConfig: PlanConfig? = null
        private set

    override fun canScheduleExactAlarms(): Boolean = exactAlarmAllowed

    override fun buildExactAlarmSettingsIntent(): Intent = Intent("android.settings.REQUEST_SCHEDULE_EXACT_ALARM")

    override fun schedulePlanAlarms(planConfig: PlanConfig, steps: List<Step>, now: Date) {
        scheduledPlanCount += 1
        lastScheduledConfig = planConfig
    }

    override fun scheduleStepAlarm(
        stepId: Int,
        stepTitle: String,
        triggerAtMillis: Long,
        useForegroundDelivery: Boolean
    ) = Unit

    override fun cancelStepAlarm(stepId: Int) = Unit

    override fun cancelAllStepAlarms() {
        cancelledAllCount += 1
    }

    override fun startForegroundAlarmDelivery(stepId: Int, stepTitle: String) = Unit

    override fun stopForegroundAlarmDelivery() = Unit
}

class FakeCarePlanWorkScheduler : CarePlanWorkScheduler {
    var enqueuedCount: Int = 0
        private set
    var cancelledCount: Int = 0
        private set

    override fun enqueueDailySymptomCheckIn(requireCharging: Boolean) {
        enqueuedCount += 1
    }

    override fun cancelDailySymptomCheckIn() {
        cancelledCount += 1
    }
}
`,
  },
  {
    path: 'app/src/test/java/com/careplan/app/data/local/CarePlanDaoTest.kt',
    name: 'CarePlanDaoTest.kt',
    stage: 'stage11',
    layer: 'test-unit',
    language: 'kotlin',
    summary:
      'Robolectric + Room in-memory database + Turbine unit tests for PlanConfigDao, StepDao, CompletionDao, and SymptomDao',
    content: `package com.careplan.app.data.local

import android.content.Context
import androidx.room.Room
import androidx.test.core.app.ApplicationProvider
import app.cash.turbine.test
import com.careplan.app.data.local.entity.CompletionEntity
import com.careplan.app.data.local.entity.PlanConfigEntity
import com.careplan.app.data.local.entity.StepEntity
import com.careplan.app.data.local.entity.SymptomEntity
import kotlinx.coroutines.test.runTest
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.util.Date

/**
 * Runs on JVM via Robolectric + JUnit Vintage engine inside Gradle's useJUnitPlatform().
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class CarePlanDaoTest {

    private lateinit var database: AppDatabase

    @Before
    fun setUp() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        database = Room.inMemoryDatabaseBuilder(context, AppDatabase::class.java)
            .allowMainThreadQueries()
            .build()
    }

    @After
    fun tearDown() {
        database.close()
    }

    @Test
    fun setActiveConfig_deactivatesPreviousPlanAndEmitsLatestViaFlow() = runTest {
        val dao = database.planConfigDao()
        val firstStart = Date(1_735_689_600_000L)
        val secondStart = Date(1_736_294_400_000L)

        dao.observeActiveConfig().test {
            assertEquals(null, awaitItem())

            dao.setActiveConfig(
                PlanConfigEntity(
                    startDate = firstStart,
                    durationDays = 45,
                    isActive = true,
                    stepTimeOverrides = """{"1":"06:15"}"""
                )
            )
            val firstActive = awaitItem()
            assertNotNull(firstActive)
            assertEquals(45, firstActive?.durationDays)

            dao.setActiveConfig(
                PlanConfigEntity(
                    startDate = secondStart,
                    durationDays = 50,
                    isActive = true,
                    stepTimeOverrides = """{"2":"07:10"}"""
                )
            )
            val secondActive = awaitItem()
            assertEquals(50, secondActive?.durationDays)
            assertEquals("""{"2":"07:10"}""", secondActive?.stepTimeOverrides)

            cancelAndIgnoreRemainingEvents()
        }
    }

    @Test
    fun stepDao_persistsListTypeConvertersAndFiltersActiveSteps() = runTest {
        val dao = database.stepDao()
        val steps = listOf(
            StepEntity(
                stepId = 2,
                title = "Fenugreek Infusion",
                time = "07:00",
                ingredientsEnglish = listOf("Fenugreek seeds 1 tsp", "Water 150 ml"),
                ingredientsLocal = listOf("Bhigi methi", "Pani"),
                prepNote = "Soak overnight",
                isActive = true
            ),
            StepEntity(
                stepId = 1,
                title = "Warm Hydration",
                time = "06:30",
                ingredientsEnglish = listOf("Warm water", "Lemon"),
                ingredientsLocal = listOf("Garam pani", "Nimbu"),
                prepNote = "Drink slowly",
                isActive = true
            ),
            StepEntity(
                stepId = 3,
                title = "Paused Step",
                time = "08:00",
                ingredientsEnglish = listOf("Stretch"),
                ingredientsLocal = listOf("Kasrat"),
                prepNote = null,
                isActive = false
            )
        )
        dao.insertAll(steps)

        dao.observeActiveSteps().test {
            val active = awaitItem()
            assertEquals(listOf(1, 2), active.map { it.stepId })
            assertEquals(listOf("Warm water", "Lemon"), active.first().ingredientsEnglish)
            cancelAndIgnoreRemainingEvents()
        }
    }

    @Test
    fun completionDao_replacesOnCompositePrimaryKeyConflict() = runTest {
        val dao = database.completionDao()
        val now = Date(1_735_689_600_000L)

        dao.insert(CompletionEntity(dayNumber = 3, stepId = 1, completed = true, completedAt = now))
        dao.insert(CompletionEntity(dayNumber = 3, stepId = 2, completed = true, completedAt = now))

        dao.observeCompletionsForDay(3).test {
            val initial = awaitItem()
            assertEquals(2, initial.size)
            assertTrue(initial.all { it.completed })

            // Upsert same (dayNumber = 3, stepId = 1) to false
            dao.insert(
                CompletionEntity(
                    dayNumber = 3,
                    stepId = 1,
                    completed = false,
                    completedAt = Date(now.time + 60_000L)
                )
            )
            val updated = awaitItem()
            assertEquals(2, updated.size)
            assertFalse(updated.first { it.stepId == 1 }.completed)

            cancelAndIgnoreRemainingEvents()
        }
    }

    @Test
    fun symptomDao_ordersHistoryByDayDescendingAndRecordedAtDescending() = runTest {
        val dao = database.symptomDao()
        dao.insert(SymptomEntity(dayNumber = 1, painScore = 6, notes = "Day 1", recordedAt = Date(1000L)))
        dao.insert(SymptomEntity(dayNumber = 3, painScore = 3, notes = "Day 3 AM", recordedAt = Date(2000L)))
        dao.insert(SymptomEntity(dayNumber = 3, painScore = 2, notes = "Day 3 PM", recordedAt = Date(3000L)))

        dao.observeSymptomHistory().test {
            val history = awaitItem()
            assertEquals(3, history.size)
            assertEquals("Day 3 PM", history[0].notes)
            assertEquals("Day 3 AM", history[1].notes)
            assertEquals("Day 1", history[2].notes)
            cancelAndIgnoreRemainingEvents()
        }
    }
}
`,
  },
  {
    path: 'app/src/test/java/com/careplan/app/domain/usecase/CarePlanUseCaseTest.kt',
    name: 'CarePlanUseCaseTest.kt',
    stage: 'stage11',
    layer: 'test-unit',
    language: 'kotlin',
    summary:
      'JUnit 5 + Turbine unit tests for all 6 pure-Kotlin domain use cases (overrides, day math, bounds validation, symptom history)',
    content: `package com.careplan.app.domain.usecase

import app.cash.turbine.test
import com.careplan.app.domain.model.PlanConfig
import com.careplan.app.domain.model.Step
import com.careplan.app.testutil.FakePlanRepository
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.runTest
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertNull
import org.junit.jupiter.api.Assertions.assertThrows
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.DisplayName
import org.junit.jupiter.api.Test
import java.util.Calendar
import java.util.Date

class CarePlanUseCaseTest {

    private lateinit var repository: FakePlanRepository
    private val testDispatcher = StandardTestDispatcher()

    private lateinit var getActivePlanConfig: GetActivePlanConfigUseCase
    private lateinit var getStepsForDay: GetStepsForDayUseCase
    private lateinit var getTodayCompletions: GetTodayCompletionsUseCase
    private lateinit var saveCompletion: SaveCompletionUseCase
    private lateinit var recordSymptom: RecordSymptomUseCase
    private lateinit var getSymptomHistory: GetSymptomHistoryUseCase

    @BeforeEach
    fun setUp() {
        repository = FakePlanRepository()
        getActivePlanConfig = GetActivePlanConfigUseCase(repository, testDispatcher)
        getStepsForDay = GetStepsForDayUseCase(repository, testDispatcher)
        getTodayCompletions = GetTodayCompletionsUseCase(repository, testDispatcher)
        saveCompletion = SaveCompletionUseCase(repository, testDispatcher)
        recordSymptom = RecordSymptomUseCase(repository, testDispatcher)
        getSymptomHistory = GetSymptomHistoryUseCase(repository, testDispatcher)
    }

    @Test
    @DisplayName("GetStepsForDayUseCase merges stepTimeOverrides and respects durationDays upper bound")
    fun getStepsForDay_mergesTimeOverridesAndBoundsCheck() = runTest(testDispatcher) {
        repository.setActivePlanConfig(
            PlanConfig(
                startDate = Date(),
                durationDays = 45,
                isActive = true,
                stepTimeOverrides = mapOf(1 to "06:05")
            )
        )
        repository.insertSteps(
            listOf(
                Step(
                    stepId = 1,
                    title = "Warm Hydration",
                    time = "06:30",
                    ingredientsEnglish = listOf("Warm water"),
                    ingredientsLocal = listOf("Garam pani")
                ),
                Step(
                    stepId = 2,
                    title = "Herbal Tea",
                    time = "11:00",
                    ingredientsEnglish = listOf("Ginger"),
                    ingredientsLocal = listOf("Adrak")
                )
            )
        )

        getStepsForDay(dayNumber = 5).test {
            val steps = awaitItem()
            assertEquals(2, steps.size)
            assertEquals("06:05", steps.first { it.stepId == 1 }.time)
            assertEquals("11:00", steps.first { it.stepId == 2 }.time)
            cancelAndIgnoreRemainingEvents()
        }

        getStepsForDay(dayNumber = 46).test {
            assertTrue(awaitItem().isEmpty())
            cancelAndIgnoreRemainingEvents()
        }
    }

    @Test
    @DisplayName("GetTodayCompletionsUseCase computes current day from startDate and streams matching completions")
    fun getTodayCompletions_computesCurrentDayAndStreamsMatches() = runTest(testDispatcher) {
        val startCal = Calendar.getInstance().apply {
            set(2026, Calendar.JANUARY, 1, 9, 0, 0)
            set(Calendar.MILLISECOND, 0)
        }
        val dayFourCal = (startCal.clone() as Calendar).apply {
            add(Calendar.DAY_OF_YEAR, 3) // Day 4
        }

        repository.setActivePlanConfig(
            PlanConfig(startDate = startCal.time, durationDays = 50, isActive = true)
        )
        saveCompletion(dayNumber = 4, stepId = 1, completed = true)
        saveCompletion(dayNumber = 2, stepId = 1, completed = true)

        getTodayCompletions(now = dayFourCal.time).test {
            val completions = awaitItem()
            assertEquals(1, completions.size)
            assertEquals(4, completions.first().dayNumber)
            assertEquals(1, completions.first().stepId)
            cancelAndIgnoreRemainingEvents()
        }
    }

    @Test
    @DisplayName("SaveCompletionUseCase rejects out-of-range stepId values")
    fun saveCompletion_rejectsInvalidStepId() = runTest(testDispatcher) {
        var threw = false
        try {
            saveCompletion(dayNumber = 1, stepId = 12, completed = true)
        } catch (_: IllegalArgumentException) {
            threw = true
        }
        assertTrue(threw, "Expected IllegalArgumentException for stepId=12")
    }

    @Test
    @DisplayName("RecordSymptomUseCase trims blank notes to null and streams via GetSymptomHistoryUseCase")
    fun recordSymptom_sanitizesNotesAndStreamsHistory() = runTest(testDispatcher) {
        recordSymptom(dayNumber = 2, painScore = 4, notes = "   ")
        recordSymptom(dayNumber = 2, painScore = 3, notes = "  Better after stretching  ")

        getSymptomHistory().test {
            val list = awaitItem()
            assertEquals(2, list.size)
            assertTrue(list.any { it.notes == "Better after stretching" && it.painScore == 3 })
            assertTrue(list.any { it.notes == null && it.painScore == 4 })
            cancelAndIgnoreRemainingEvents()
        }
    }

    @Test
    @DisplayName("GetActivePlanConfigUseCase emits null initially then active plan")
    fun getActivePlanConfig_emitsUpdates() = runTest(testDispatcher) {
        getActivePlanConfig().test {
            assertNull(awaitItem())

            val config = PlanConfig(startDate = Date(), durationDays = 50, isActive = true)
            repository.setActivePlanConfig(config)

            val active = awaitItem()
            assertEquals(50, active?.durationDays)
            cancelAndIgnoreRemainingEvents()
        }
    }

    @Test
    @DisplayName("GetStepsForDayUseCase throws IllegalArgumentException for dayNumber < 1")
    fun getStepsForDay_throwsForZeroDay() {
        assertThrows(IllegalArgumentException::class.java) {
            getStepsForDay(0)
        }
    }
}
`,
  },
  {
    path: 'app/src/test/java/com/careplan/app/ui/viewmodel/CarePlanViewModelsTest.kt',
    name: 'CarePlanViewModelsTest.kt',
    stage: 'stage11',
    layer: 'test-unit',
    language: 'kotlin',
    summary:
      'JUnit 5 + Turbine ViewModel unit tests verifying sealed Loading/Success states, SavedStateHandle survival across recreation, and exact-alarm redirect',
    content: `package com.careplan.app.ui.viewmodel

import androidx.lifecycle.SavedStateHandle
import app.cash.turbine.test
import com.careplan.app.di.CarePlanSchedulerCollaborators
import com.careplan.app.di.CarePlanUseCases
import com.careplan.app.domain.model.PlanConfig
import com.careplan.app.domain.usecase.GetActivePlanConfigUseCase
import com.careplan.app.domain.usecase.GetStepsForDayUseCase
import com.careplan.app.domain.usecase.GetSymptomHistoryUseCase
import com.careplan.app.domain.usecase.GetTodayCompletionsUseCase
import com.careplan.app.domain.usecase.RecordSymptomUseCase
import com.careplan.app.domain.usecase.SaveCompletionUseCase
import com.careplan.app.testutil.FakeAlarmScheduler
import com.careplan.app.testutil.FakeCarePlanWorkScheduler
import com.careplan.app.testutil.FakePlanRepository
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.DisplayName
import org.junit.jupiter.api.Test
import java.util.Date

@OptIn(ExperimentalCoroutinesApi::class)
class CarePlanViewModelsTest {

    private val testDispatcher = StandardTestDispatcher()
    private lateinit var repository: FakePlanRepository
    private lateinit var alarmScheduler: FakeAlarmScheduler
    private lateinit var workScheduler: FakeCarePlanWorkScheduler
    private lateinit var useCases: CarePlanUseCases
    private lateinit var collaborators: CarePlanSchedulerCollaborators

    @BeforeEach
    fun setUp() {
        Dispatchers.setMain(testDispatcher)
        repository = FakePlanRepository()
        alarmScheduler = FakeAlarmScheduler(exactAlarmAllowed = true)
        workScheduler = FakeCarePlanWorkScheduler()
        useCases = CarePlanUseCases(
            getActivePlanConfig = GetActivePlanConfigUseCase(repository, testDispatcher),
            getStepsForDay = GetStepsForDayUseCase(repository, testDispatcher),
            getTodayCompletions = GetTodayCompletionsUseCase(repository, testDispatcher),
            saveCompletion = SaveCompletionUseCase(repository, testDispatcher),
            recordSymptom = RecordSymptomUseCase(repository, testDispatcher),
            getSymptomHistory = GetSymptomHistoryUseCase(repository, testDispatcher)
        )
        collaborators = CarePlanSchedulerCollaborators(
            planRepository = repository,
            alarmScheduler = alarmScheduler,
            workScheduler = workScheduler
        )
    }

    @AfterEach
    fun tearDown() {
        Dispatchers.resetMain()
    }

    @Test
    @DisplayName("PlanViewModel retains unsaved form fields in SavedStateHandle across recreation and saves config")
    fun planViewModel_retainsDraftAcrossRecreationAndSaves() = runTest(testDispatcher) {
        val sharedHandle = SavedStateHandle()
        val chosenStartMillis = 1_736_000_000_000L

        val firstVm = PlanViewModel(useCases.getActivePlanConfig, collaborators, sharedHandle)
        firstVm.onStartDateSelected(chosenStartMillis)
        firstVm.onDurationSelected(50)

        // Simulate ViewModel recreation with preserved SavedStateHandle
        val recreatedVm = PlanViewModel(useCases.getActivePlanConfig, collaborators, sharedHandle)
        recreatedVm.uiState.test {
            assertEquals(PlanUiState.Loading, awaitItem())
            val success = awaitItem() as PlanUiState.Success
            assertEquals(chosenStartMillis, success.startDateMillis)
            assertEquals(50, success.durationDays)

            recreatedVm.savePlanConfig()
            advanceUntilIdle()

            val finalState = expectMostRecentItem() as PlanUiState.Success
            assertTrue(finalState.savedSuccessfully)
            assertEquals(1, alarmScheduler.scheduledPlanCount)
            assertEquals(1, workScheduler.enqueuedCount)
            cancelAndIgnoreRemainingEvents()
        }
    }

    @Test
    @DisplayName("StepViewModel seeds 9 steps, toggles completion via SaveCompletionUseCase, and retains language toggle")
    fun stepViewModel_togglesStepCompletion() = runTest(testDispatcher) {
        repository.setActivePlanConfig(PlanConfig(startDate = Date(), durationDays = 45, isActive = true))
        val handle = SavedStateHandle()
        val viewModel = StepViewModel(useCases, repository, handle)

        viewModel.uiState.test {
            assertEquals(StepUiState.Loading, awaitItem())
            advanceUntilIdle()

            val loaded = expectMostRecentItem() as StepUiState.Success
            assertEquals(9, loaded.steps.size)
            assertTrue(loaded.completedStepIds.isEmpty())

            viewModel.toggleLocalIngredients(true)
            viewModel.toggleStepCompletion(stepId = 1)
            advanceUntilIdle()

            val updated = expectMostRecentItem() as StepUiState.Success
            assertTrue(1 in updated.completedStepIds)
            assertTrue(updated.showLocalIngredients)
            cancelAndIgnoreRemainingEvents()
        }
    }

    @Test
    @DisplayName("SymptomViewModel preserves unsaved painScore and notes across recreation and records check-in")
    fun symptomViewModel_preservesDraftAndRecordsSymptom() = runTest(testDispatcher) {
        repository.setActivePlanConfig(PlanConfig(startDate = Date(), durationDays = 45, isActive = true))
        val handle = SavedStateHandle()

        val initialVm = SymptomViewModel(useCases, handle)
        initialVm.onPainScoreChanged(7)
        initialVm.onNotesChanged("Stiffness after waking")

        val recreatedVm = SymptomViewModel(useCases, handle)
        recreatedVm.uiState.test {
            assertEquals(SymptomUiState.Loading, awaitItem())
            val state = awaitItem() as SymptomUiState.Success
            assertEquals(7, state.painScore)
            assertEquals("Stiffness after waking", state.notes)

            recreatedVm.saveSymptom()
            advanceUntilIdle()

            val afterSave = expectMostRecentItem() as SymptomUiState.Success
            assertEquals("", afterSave.notes)
            assertEquals(1, afterSave.recentSymptoms.size)
            assertEquals(7, afterSave.recentSymptoms.first().painScore)
            cancelAndIgnoreRemainingEvents()
        }
    }

    @Test
    @DisplayName("SettingsViewModel redirects to Exact Alarm Settings when enabling notifications without permission")
    fun settingsViewModel_redirectsWhenExactAlarmDenied() = runTest(testDispatcher) {
        alarmScheduler.exactAlarmAllowed = false
        repository.setActivePlanConfig(PlanConfig(startDate = Date(), durationDays = 45, isActive = true))

        val viewModel = SettingsViewModel(
            planRepository = repository,
            alarmScheduler = alarmScheduler,
            workScheduler = workScheduler,
            savedStateHandle = SavedStateHandle()
        )

        viewModel.uiState.test {
            assertEquals(SettingsUiState.Loading, awaitItem())
            val initial = awaitItem() as SettingsUiState.Success
            assertEquals(false, initial.canScheduleExactAlarms)

            viewModel.toggleNotifications(true)
            advanceUntilIdle()

            val updated = expectMostRecentItem() as SettingsUiState.Success
            assertTrue(updated.shouldRedirectToExactAlarmSettings)
            cancelAndIgnoreRemainingEvents()
        }
    }
}
`,
  },
  {
    path: 'app/src/androidTest/java/com/careplan/app/ui/CarePlanScreensUiTest.kt',
    name: 'CarePlanScreensUiTest.kt',
    stage: 'stage11',
    layer: 'test-instrumented',
    language: 'kotlin',
    summary:
      'Instrumented Jetpack Compose UI tests (createComposeRule) for PlanSetup, DailySteps, Symptom, and Settings screens',
    content: `package com.careplan.app.ui

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.careplan.app.permissions.PermissionStatusSnapshot
import com.careplan.app.ui.screens.DailyStepsScreenContent
import com.careplan.app.ui.screens.PlanSetupScreenContent
import com.careplan.app.ui.screens.SettingsScreenContent
import com.careplan.app.ui.screens.SymptomScreenContent
import com.careplan.app.ui.theme.CarePlanTheme
import com.careplan.app.ui.viewmodel.DEFAULT_CAREPLAN_STEPS
import com.careplan.app.ui.viewmodel.PlanUiState
import com.careplan.app.ui.viewmodel.SettingsUiState
import com.careplan.app.ui.viewmodel.StepUiState
import com.careplan.app.ui.viewmodel.SymptomUiState
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class CarePlanScreensUiTest {

    @get:Rule
    val composeRule = createComposeRule()

    @Test
    fun planSetupScreen_selects50DaysAndInvokesSave() {
        var selectedDuration = 45
        var saveClicked = false

        composeRule.setContent {
            CarePlanTheme {
                PlanSetupScreenContent(
                    uiState = PlanUiState.Success(
                        activePlan = null,
                        startDateMillis = 1_736_000_000_000L,
                        durationDays = selectedDuration
                    ),
                    onStartDateSelected = {},
                    onDurationSelected = { selectedDuration = it },
                    onSaveClick = { saveClicked = true },
                    onRetry = {}
                )
            }
        }

        composeRule.onNodeWithText("50 Days").performClick()
        assertEquals(50, selectedDuration)

        composeRule.onNodeWithText("Save Plan & Schedule Reminders").performClick()
        assertTrue(saveClicked)
    }

    @Test
    fun dailyStepsScreen_switchesToLocalIngredientsAndDisplaysStepList() {
        var showLocal by mutableStateOf(false)

        composeRule.setContent {
            CarePlanTheme {
                DailyStepsScreenContent(
                    uiState = StepUiState.Success(
                        dayNumber = 3,
                        durationDays = 45,
                        steps = DEFAULT_CAREPLAN_STEPS.take(2),
                        completedStepIds = setOf(1),
                        showLocalIngredients = showLocal,
                        hasActivePlan = true
                    ),
                    focusStepId = null,
                    onToggleStep = {},
                    onToggleLocalIngredients = { showLocal = it },
                    onOpenPlanSetup = {},
                    onOpenSymptoms = {},
                    onRetry = {}
                )
            }
        }

        composeRule.onNodeWithText("Day 3 of 45").assertIsDisplayed()
        composeRule.onNodeWithText("Local Names").performClick()
        assertTrue(showLocal)
    }

    @Test
    fun symptomScreen_acceptsNotesAndTriggersSaveCallback() {
        var notes by mutableStateOf("")
        var saved = false

        composeRule.setContent {
            CarePlanTheme {
                SymptomScreenContent(
                    uiState = SymptomUiState.Success(
                        dayNumber = 4,
                        painScore = 4,
                        notes = notes
                    ),
                    onPainScoreChanged = {},
                    onNotesChanged = { notes = it },
                    onSaveClick = { saved = true },
                    onRetry = {}
                )
            }
        }

        composeRule.onNodeWithText("Symptom Notes (optional)")
            .performTextInput("Steady energy after lunch")
        composeRule.onNodeWithText("Save Symptom Entry").performClick()

        assertEquals("Steady energy after lunch", notes)
        assertTrue(saved)
    }

    @Test
    fun settingsScreen_showsDeniedPermissionsWithoutCrashingAndTriggersExactAlarmSettings() {
        var exactAlarmRequested = false

        composeRule.setContent {
            CarePlanTheme {
                SettingsScreenContent(
                    uiState = SettingsUiState.Success(
                        notificationsEnabled = true,
                        canScheduleExactAlarms = false,
                        permissions = PermissionStatusSnapshot(
                            postNotificationsGranted = false,
                            readCalendarGranted = false,
                            writeCalendarGranted = false,
                            exactAlarmGranted = false
                        ),
                        showOverridesEditor = false,
                        stepTimeOverridesJson = "{}"
                    ),
                    onToggleNotifications = {},
                    onToggleOverridesEditor = {},
                    onOverridesJsonChanged = {},
                    onSaveOverrides = {},
                    onRequestPostNotifications = {},
                    onRequestReadCalendar = {},
                    onRequestWriteCalendar = {},
                    onOpenExactAlarmSettings = { exactAlarmRequested = true },
                    onOpenPlanSetup = {},
                    onRetry = {}
                )
            }
        }

        composeRule.onNodeWithText("Runtime Permissions").assertIsDisplayed()
        composeRule.onNodeWithText("Grant Exact Alarm Permission").performClick()
        assertTrue(exactAlarmRequested)
    }
}
`,
  },
  {
    path: 'app/src/androidTest/java/com/careplan/app/notifications/CompletionWorkerInstrumentedTest.kt',
    name: 'CompletionWorkerInstrumentedTest.kt',
    stage: 'stage11',
    layer: 'test-instrumented',
    language: 'kotlin',
    summary:
      'Instrumented WorkManager test using WorkManagerTestInitHelper + TestDriver verifying constraints, periodic delay execution, and crash-free completion',
    content: `package com.careplan.app.notifications

import android.content.Context
import android.util.Log
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.work.Configuration
import androidx.work.WorkInfo
import androidx.work.WorkManager
import androidx.work.testing.SynchronousExecutor
import androidx.work.testing.WorkManagerTestInitHelper
import com.careplan.app.notifications.work.CarePlanWorkSchedulerImpl
import com.careplan.app.notifications.work.CompletionWorker
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class CompletionWorkerInstrumentedTest {

    private lateinit var context: Context
    private lateinit var workManager: WorkManager

    @Before
    fun setUp() {
        context = ApplicationProvider.getApplicationContext()
        val config = Configuration.Builder()
            .setMinimumLoggingLevel(Log.DEBUG)
            .setExecutor(SynchronousExecutor())
            .build()
        WorkManagerTestInitHelper.initializeTestWorkManager(context, config)
        workManager = WorkManager.getInstance(context)
    }

    @Test
    fun enqueueDailySymptomCheckIn_runsToSuccessWhenConstraintsAndPeriodDelayMet() {
        val scheduler = CarePlanWorkSchedulerImpl(workManager)
        scheduler.enqueueDailySymptomCheckIn(requireCharging = false)

        val testDriver = WorkManagerTestInitHelper.getTestDriver(context)
        assertNotNull(testDriver)

        val initialInfos = workManager
            .getWorkInfosForUniqueWork(CompletionWorker.UNIQUE_WORK_NAME)
            .get()
        assertEquals(1, initialInfos.size)

        val workId = initialInfos.first().id
        testDriver?.setAllConstraintsMet(workId)
        testDriver?.setPeriodDelayMet(workId)

        val afterRun = workManager.getWorkInfoById(workId).get()
        // PeriodicWorkRequest transitions back to ENQUEUED after Result.success()
        assertEquals(WorkInfo.State.ENQUEUED, afterRun?.state)
    }

    @Test
    fun cancelDailySymptomCheckIn_cancelsUniquePeriodicWork() {
        val scheduler = CarePlanWorkSchedulerImpl(workManager)
        scheduler.enqueueDailySymptomCheckIn()
        scheduler.cancelDailySymptomCheckIn()

        val infos = workManager
            .getWorkInfosForUniqueWork(CompletionWorker.UNIQUE_WORK_NAME)
            .get()
        assertEquals(WorkInfo.State.CANCELLED, infos.first().state)
    }
}
`,
  },
  {
    path: 'app/lint.xml',
    name: 'app/lint.xml',
    stage: 'stage11',
    layer: 'qa-config',
    language: 'xml',
    summary:
      'Android Lint rules enforcing MissingPermission & ScheduleExactAlarm as errors while keeping Compose/version checks clean',
    content: `<?xml version="1.0" encoding="UTF-8"?>
<lint>
    <!-- Treat missing runtime permission & exact-alarm guards as build-breaking errors -->
    <issue id="MissingPermission" severity="error" />
    <issue id="ScheduleExactAlarm" severity="error" />
    <issue id="UseExactAlarm" severity="error" />
    <issue id="ProtectedPermissions" severity="error" />
    <issue id="NewApi" severity="error" />

    <!-- Keep code hygiene strict without blocking offline icon/version iterations -->
    <issue id="UnusedResources" severity="warning" />
    <issue id="GradleDependency" severity="informational" />
    <issue id="AndroidGradlePluginVersion" severity="informational" />
</lint>
`,
  },
  {
    path: 'config/detekt/detekt.yml',
    name: 'config/detekt/detekt.yml',
    stage: 'stage11',
    layer: 'qa-config',
    language: 'yaml',
    summary:
      'Detekt 1.23.x static analysis configuration tuned for Jetpack Compose (@Composable PascalCase, @Preview allowance) and Clean MVVM',
    content: `build:
  maxIssues: 0
  excludeCorrectable: false

config:
  validation: true
  warningsAsErrors: false

complexity:
  LongMethod:
    active: true
    threshold: 90
    ignoreAnnotated: ['Composable']
  LongParameterList:
    active: true
    functionThreshold: 10
    constructorThreshold: 8
    ignoreDefaultParameters: true
    ignoreAnnotated: ['Composable']
  TooManyFunctions:
    active: true
    thresholdInFiles: 20
    thresholdInClasses: 20

naming:
  FunctionNaming:
    active: true
    ignoreAnnotated: ['Composable']
  TopLevelPropertyNaming:
    active: true
    constantPattern: '[A-Z][_A-Z0-9]*'

style:
  MagicNumber:
    active: true
    ignoreNumbers:
      - '-1'
      - '0'
      - '1'
      - '2'
      - '3'
      - '4'
      - '5'
      - '7'
      - '9'
      - '10'
      - '45'
      - '50'
    ignorePropertyDeclaration: true
    ignoreCompanionObjectPropertyDeclaration: true
    ignoreAnnotation: true
    ignoreNamedArgument: true
    ignoreEnums: true
    ignoreAnnotated: ['Composable', 'Preview']
  MaxLineLength:
    active: true
    maxLineLength: 120
    excludeCommentStatements: true
    excludeImportStatements: true
  UnusedPrivateMember:
    active: true
    ignoreAnnotated: ['Preview']
  ReturnCount:
    active: true
    max: 4
`,
  },
];
