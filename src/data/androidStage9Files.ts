import { AndroidProjectFile } from '../types/routine';

export const ANDROID_STAGE9_FILES: AndroidProjectFile[] = [
  // =========================================================================
  // STAGE 9: VIEWMODELS & STATE MANAGEMENT (SavedStateHandle + Sealed UI States)
  // =========================================================================
  {
    path: 'app/src/main/java/com/careplan/app/ui/viewmodel/DefaultCarePlanSeed.kt',
    name: 'DefaultCarePlanSeed.kt',
    stage: 'stage9',
    layer: 'ui-viewmodel',
    language: 'kotlin',
    summary: 'Shared 9-step default seed and current plan day helper used by ViewModels and Compose Previews',
    content: `package com.careplan.app.ui.viewmodel

import com.careplan.app.domain.model.PlanConfig
import com.careplan.app.domain.model.Step
import java.util.Calendar
import java.util.Date

val DEFAULT_CAREPLAN_STEPS: List<Step> = listOf(
    Step(
        stepId = 1,
        title = "Warm Hydration & Morning Detox",
        time = "06:30",
        ingredientsEnglish = listOf("Warm water 250 ml", "Fresh lemon 1/2 tsp", "Raw honey 1/2 tsp"),
        ingredientsLocal = listOf("Garam pani", "Nimbu ras", "Kachcha shehad"),
        prepNote = "Sip slowly on an empty stomach."
    ),
    Step(
        stepId = 2,
        title = "Soaked Fenugreek Infusion",
        time = "07:00",
        ingredientsEnglish = listOf("Fenugreek seeds 1 tsp", "Soaking water 150 ml"),
        ingredientsLocal = listOf("Bhigi methi dana", "Pani"),
        prepNote = "Soak overnight in a glass cup; strain before drinking."
    ),
    Step(
        stepId = 3,
        title = "Gentle Mobility & Breathing",
        time = "07:30",
        ingredientsEnglish = listOf("15 min stretching", "5 min diaphragmatic breathing"),
        ingredientsLocal = listOf("Halki kasrat", "Pranayama"),
        prepNote = "Avoid high-impact movement if pain score > 6."
    ),
    Step(
        stepId = 4,
        title = "Anti-Inflammatory Breakfast",
        time = "08:30",
        ingredientsEnglish = listOf("Oats or millet porridge", "Turmeric pinch", "Soaked almonds (5)"),
        ingredientsLocal = listOf("Daliya / Bajra", "Haldi", "Bhige badam"),
        prepNote = "Eat warm; avoid refined sugar."
    ),
    Step(
        stepId = 5,
        title = "Mid-Morning Herbal Tea",
        time = "11:00",
        ingredientsEnglish = listOf("Fresh ginger 1 cm", "Cinnamon stick", "Tulsi leaves (4)"),
        ingredientsLocal = listOf("Adrak", "Dalchini", "Tulsi patta"),
        prepNote = "Steep covered for 5 minutes."
    ),
    Step(
        stepId = 6,
        title = "Balanced Lunch & Digestive Mix",
        time = "13:15",
        ingredientsEnglish = listOf("Steamed vegetables", "Lentil soup", "Roasted cumin 1/2 tsp"),
        ingredientsLocal = listOf("Sabzi", "Moong dal", "Bhuna jeera"),
        prepNote = "Take a 10-minute relaxed walk afterward."
    ),
    Step(
        stepId = 7,
        title = "Afternoon Fennel & Hydration",
        time = "16:30",
        ingredientsEnglish = listOf("Fennel seeds 1/2 tsp", "Warm water 200 ml"),
        ingredientsLocal = listOf("Saunf", "Gunguna pani"),
        prepNote = "Helps settle afternoon bloating."
    ),
    Step(
        stepId = 8,
        title = "Light Early Dinner",
        time = "19:30",
        ingredientsEnglish = listOf("Clear vegetable soup", "Soft cooked grains", "Black pepper pinch"),
        ingredientsLocal = listOf("Sabzi shorba", "Khichdi", "Kali mirch"),
        prepNote = "Finish at least 2 hours before sleep."
    ),
    Step(
        stepId = 9,
        title = "Evening Golden Milk & Rest",
        time = "21:30",
        ingredientsEnglish = listOf("Warm milk or oat milk 200 ml", "Turmeric 1/4 tsp", "Nutmeg pinch"),
        ingredientsLocal = listOf("Garam doodh", "Haldi", "Jaiphal"),
        prepNote = "Log daily symptom score before winding down."
    )
)

internal fun computeCurrentPlanDay(config: PlanConfig?, referenceDate: Date = Date()): Int {
    if (config == null) return 1
    val startMillis = normalizeDateToMidnight(config.startDate)
    val nowMillis = normalizeDateToMidnight(referenceDate)
    val elapsedDays = ((nowMillis - startMillis) / 86_400_000L).toInt() + 1
    return elapsedDays.coerceIn(1, config.durationDays)
}

private fun normalizeDateToMidnight(date: Date): Long = Calendar.getInstance().apply {
    time = date
    set(Calendar.HOUR_OF_DAY, 0)
    set(Calendar.MINUTE, 0)
    set(Calendar.SECOND, 0)
    set(Calendar.MILLISECOND, 0)
}.timeInMillis
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/viewmodel/PlanViewModel.kt',
    name: 'PlanViewModel.kt',
    stage: 'stage9',
    layer: 'ui-viewmodel',
    language: 'kotlin',
    summary: 'StateFlow<PlanUiState> (Loading/Success/Error), triggers GetActivePlanConfigUseCase, persists unsaved form fields in SavedStateHandle',
    content: `package com.careplan.app.ui.viewmodel

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.careplan.app.di.CarePlanSchedulerCollaborators
import com.careplan.app.domain.model.PlanConfig
import com.careplan.app.domain.usecase.GetActivePlanConfigUseCase
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.util.Date
import javax.inject.Inject

sealed interface PlanUiState {
    data object Loading : PlanUiState
    data class Success(
        val activePlan: PlanConfig?,
        val startDateMillis: Long,
        val durationDays: Int,
        val isSaving: Boolean = false,
        val savedSuccessfully: Boolean = false,
        val inlineError: String? = null
    ) : PlanUiState
    data class Error(val message: String) : PlanUiState
}

@OptIn(ExperimentalCoroutinesApi::class)
@HiltViewModel
class PlanViewModel @Inject constructor(
    private val getActivePlanConfigUseCase: GetActivePlanConfigUseCase,
    private val collaborators: CarePlanSchedulerCollaborators,
    private val savedStateHandle: SavedStateHandle
) : ViewModel() {

    private val retryTrigger = MutableStateFlow(0)
    private val isSaving = MutableStateFlow(false)
    private val savedSuccessfully = MutableStateFlow(false)
    private val inlineError = MutableStateFlow<String?>(null)

    private val draftStartDateMillis: StateFlow<Long?> =
        savedStateHandle.getStateFlow(KEY_START_DATE_MILLIS, null)
    private val draftDurationDays: StateFlow<Int?> =
        savedStateHandle.getStateFlow(KEY_DURATION_DAYS, null)

    val uiState: StateFlow<PlanUiState> = retryTrigger
        .flatMapLatest {
            combine(
                getActivePlanConfigUseCase(),
                draftStartDateMillis,
                draftDurationDays,
                combine(isSaving, savedSuccessfully, inlineError) { saving, saved, error ->
                    Triple(saving, saved, error)
                }
            ) { activePlan, draftStart, draftDuration, status ->
                val resolvedStart = draftStart
                    ?: activePlan?.startDate?.time
                    ?: System.currentTimeMillis()
                val resolvedDuration = draftDuration
                    ?: activePlan?.durationDays
                    ?: 45

                PlanUiState.Success(
                    activePlan = activePlan,
                    startDateMillis = resolvedStart,
                    durationDays = resolvedDuration,
                    isSaving = status.first,
                    savedSuccessfully = status.second,
                    inlineError = status.third
                ) as PlanUiState
            }.catch { throwable ->
                emit(PlanUiState.Error(throwable.message ?: "Failed to load active plan."))
            }
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000),
            initialValue = PlanUiState.Loading
        )

    fun onStartDateSelected(millis: Long) {
        savedStateHandle[KEY_START_DATE_MILLIS] = millis
        inlineError.value = null
    }

    fun onDurationSelected(days: Int) {
        if (days == 45 || days == 50) {
            savedStateHandle[KEY_DURATION_DAYS] = days
            inlineError.value = null
        }
    }

    fun consumeSavedEvent() {
        savedSuccessfully.value = false
    }

    fun retry() {
        retryTrigger.value += 1
    }

    fun savePlanConfig() {
        val current = uiState.value as? PlanUiState.Success ?: return
        viewModelScope.launch {
            isSaving.value = true
            inlineError.value = null
            runCatching {
                val repo = collaborators.planRepository
                val existingSteps = repo.observeAllSteps().first()
                val activeSteps = if (existingSteps.isEmpty()) {
                    repo.insertSteps(DEFAULT_CAREPLAN_STEPS)
                    DEFAULT_CAREPLAN_STEPS
                } else {
                    existingSteps.filter { it.isActive }
                }

                val existingOverrides = current.activePlan?.stepTimeOverrides.orEmpty()
                val newConfig = PlanConfig(
                    startDate = Date(current.startDateMillis),
                    durationDays = current.durationDays,
                    isActive = true,
                    stepTimeOverrides = existingOverrides
                )
                repo.setActivePlanConfig(newConfig)
                collaborators.alarmScheduler.schedulePlanAlarms(newConfig, activeSteps)
                collaborators.workScheduler.enqueueDailySymptomCheckIn()
            }.onSuccess {
                savedStateHandle[KEY_START_DATE_MILLIS] = null
                savedStateHandle[KEY_DURATION_DAYS] = null
                isSaving.value = false
                savedSuccessfully.value = true
            }.onFailure { throwable ->
                isSaving.value = false
                inlineError.value = throwable.message ?: "Unable to save plan configuration."
            }
        }
    }

    private companion object {
        const val KEY_START_DATE_MILLIS = "plan_draft_start_date_millis"
        const val KEY_DURATION_DAYS = "plan_draft_duration_days"
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/viewmodel/StepViewModel.kt',
    name: 'StepViewModel.kt',
    stage: 'stage9',
    layer: 'ui-viewmodel',
    language: 'kotlin',
    summary: 'Collects Flow<List<Step>> via GetStepsForDayUseCase, saves completions via SaveCompletionUseCase, preserves toggle state in SavedStateHandle',
    content: `package com.careplan.app.ui.viewmodel

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.careplan.app.di.CarePlanUseCases
import com.careplan.app.domain.model.Step
import com.careplan.app.domain.repository.PlanRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed interface StepUiState {
    data object Loading : StepUiState
    data class Success(
        val dayNumber: Int,
        val durationDays: Int,
        val steps: List<Step>,
        val completedStepIds: Set<Int>,
        val showLocalIngredients: Boolean,
        val hasActivePlan: Boolean,
        val actionError: String? = null
    ) : StepUiState
    data class Error(val message: String) : StepUiState
}

@OptIn(ExperimentalCoroutinesApi::class)
@HiltViewModel
class StepViewModel @Inject constructor(
    private val useCases: CarePlanUseCases,
    private val planRepository: PlanRepository,
    private val savedStateHandle: SavedStateHandle
) : ViewModel() {

    private val retryTrigger = MutableStateFlow(0)
    private val actionError = MutableStateFlow<String?>(null)

    private val showLocalIngredients: StateFlow<Boolean> =
        savedStateHandle.getStateFlow(KEY_SHOW_LOCAL_INGREDIENTS, false)

    val uiState: StateFlow<StepUiState> = retryTrigger
        .flatMapLatest {
            useCases.getActivePlanConfig().flatMapLatest { config ->
                val dayNumber = computeCurrentPlanDay(config)
                combine(
                    useCases.getStepsForDay(dayNumber),
                    useCases.getTodayCompletions(),
                    showLocalIngredients,
                    actionError
                ) { steps, completions, showLocal, error ->
                    val completedIds = completions
                        .filter { it.completed }
                        .map { it.stepId }
                        .toSet()

                    StepUiState.Success(
                        dayNumber = dayNumber,
                        durationDays = config?.durationDays ?: 45,
                        steps = steps,
                        completedStepIds = completedIds,
                        showLocalIngredients = showLocal,
                        hasActivePlan = config != null,
                        actionError = error
                    ) as StepUiState
                }
            }.catch { throwable ->
                emit(StepUiState.Error(throwable.message ?: "Failed to load daily steps."))
            }
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000),
            initialValue = StepUiState.Loading
        )

    init {
        viewModelScope.launch {
            if (planRepository.observeAllSteps().first().isEmpty()) {
                planRepository.insertSteps(DEFAULT_CAREPLAN_STEPS)
            }
        }
    }

    fun toggleLocalIngredients(showLocal: Boolean) {
        savedStateHandle[KEY_SHOW_LOCAL_INGREDIENTS] = showLocal
    }

    fun toggleStepCompletion(stepId: Int) {
        val current = uiState.value as? StepUiState.Success ?: return
        val nextCompleted = stepId !in current.completedStepIds
        viewModelScope.launch {
            actionError.value = null
            runCatching {
                useCases.saveCompletion(
                    dayNumber = current.dayNumber,
                    stepId = stepId,
                    completed = nextCompleted
                )
            }.onFailure { throwable ->
                actionError.value = throwable.message ?: "Unable to update step completion."
            }
        }
    }

    fun retry() {
        actionError.value = null
        retryTrigger.value += 1
    }

    private companion object {
        const val KEY_SHOW_LOCAL_INGREDIENTS = "steps_show_local_ingredients"
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/viewmodel/SymptomViewModel.kt',
    name: 'SymptomViewModel.kt',
    stage: 'stage9',
    layer: 'ui-viewmodel',
    language: 'kotlin',
    summary: 'StateFlow<SymptomUiState> (Loading/Success/Error) persisting unsaved painScore & notes in SavedStateHandle across recreation',
    content: `package com.careplan.app.ui.viewmodel

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.careplan.app.di.CarePlanUseCases
import com.careplan.app.domain.model.Symptom
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed interface SymptomUiState {
    data object Loading : SymptomUiState
    data class Success(
        val dayNumber: Int,
        val painScore: Int,
        val notes: String,
        val isSaving: Boolean = false,
        val statusMessage: String? = null,
        val recentSymptoms: List<Symptom> = emptyList()
    ) : SymptomUiState
    data class Error(val message: String) : SymptomUiState
}

@OptIn(ExperimentalCoroutinesApi::class)
@HiltViewModel
class SymptomViewModel @Inject constructor(
    private val useCases: CarePlanUseCases,
    private val savedStateHandle: SavedStateHandle
) : ViewModel() {

    private val retryTrigger = MutableStateFlow(0)
    private val isSaving = MutableStateFlow(false)
    private val statusMessage = MutableStateFlow<String?>(null)

    private val draftPainScore: StateFlow<Int> =
        savedStateHandle.getStateFlow(KEY_PAIN_SCORE, 3)
    private val draftNotes: StateFlow<String> =
        savedStateHandle.getStateFlow(KEY_NOTES, "")
    private val overrideDayNumber: StateFlow<Int?> =
        savedStateHandle.getStateFlow(KEY_DAY_NUMBER, null)

    val uiState: StateFlow<SymptomUiState> = retryTrigger
        .flatMapLatest {
            combine(
                useCases.getActivePlanConfig(),
                useCases.getSymptomHistory(),
                draftPainScore,
                draftNotes,
                combine(isSaving, statusMessage, overrideDayNumber) { saving, message, dayOverride ->
                    Triple(saving, message, dayOverride)
                }
            ) { config, history, score, notes, meta ->
                val dayNumber = meta.third ?: computeCurrentPlanDay(config)
                SymptomUiState.Success(
                    dayNumber = dayNumber,
                    painScore = score.coerceIn(1, 10),
                    notes = notes,
                    isSaving = meta.first,
                    statusMessage = meta.second,
                    recentSymptoms = history.filter { it.dayNumber == dayNumber }
                ) as SymptomUiState
            }.catch { throwable ->
                emit(SymptomUiState.Error(throwable.message ?: "Failed to load symptom history."))
            }
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000),
            initialValue = SymptomUiState.Loading
        )

    fun setDayOverride(dayNumber: Int?) {
        val valid = dayNumber?.takeIf { it >= 1 }
        if (savedStateHandle.get<Int?>(KEY_DAY_NUMBER) != valid) {
            savedStateHandle[KEY_DAY_NUMBER] = valid
        }
    }

    fun onPainScoreChanged(score: Int) {
        savedStateHandle[KEY_PAIN_SCORE] = score.coerceIn(1, 10)
        statusMessage.value = null
    }

    fun onNotesChanged(value: String) {
        savedStateHandle[KEY_NOTES] = value
        statusMessage.value = null
    }

    fun saveSymptom() {
        val current = uiState.value as? SymptomUiState.Success ?: return
        viewModelScope.launch {
            isSaving.value = true
            runCatching {
                useCases.recordSymptom(
                    dayNumber = current.dayNumber,
                    painScore = current.painScore,
                    notes = current.notes
                )
            }.onSuccess {
                savedStateHandle[KEY_NOTES] = ""
                statusMessage.value = "Saved Day \${current.dayNumber} check-in (Pain \${current.painScore}/10)."
            }.onFailure { throwable ->
                statusMessage.value = throwable.message ?: "Failed to save symptom log."
            }
            isSaving.value = false
        }
    }

    fun retry() {
        retryTrigger.value += 1
    }

    private companion object {
        const val KEY_PAIN_SCORE = "symptom_draft_pain_score"
        const val KEY_NOTES = "symptom_draft_notes"
        const val KEY_DAY_NUMBER = "symptom_override_day_number"
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/viewmodel/HistoryViewModel.kt',
    name: 'HistoryViewModel.kt',
    stage: 'stage9',
    layer: 'ui-viewmodel',
    language: 'kotlin',
    summary: 'Day-by-day history StateFlow<HistoryUiState> (Loading/Success/Error) combining completion & symptom Flows with SavedStateHandle filter',
    content: `package com.careplan.app.ui.viewmodel

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.careplan.app.di.CarePlanUseCases
import com.careplan.app.domain.model.Symptom
import com.careplan.app.domain.repository.PlanRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.stateIn
import javax.inject.Inject

data class DayHistoryItem(
    val dayNumber: Int,
    val completedCount: Int,
    val totalSteps: Int,
    val latestSymptom: Symptom?
)

sealed interface HistoryUiState {
    data object Loading : HistoryUiState
    data class Success(
        val durationDays: Int,
        val currentDayNumber: Int,
        val days: List<DayHistoryItem>,
        val onlyWithSymptoms: Boolean = false
    ) : HistoryUiState
    data class Error(val message: String) : HistoryUiState
}

@OptIn(ExperimentalCoroutinesApi::class)
@HiltViewModel
class HistoryViewModel @Inject constructor(
    private val planRepository: PlanRepository,
    private val useCases: CarePlanUseCases,
    private val savedStateHandle: SavedStateHandle
) : ViewModel() {

    private val retryTrigger = MutableStateFlow(0)
    private val onlyWithSymptoms: StateFlow<Boolean> =
        savedStateHandle.getStateFlow(KEY_ONLY_WITH_SYMPTOMS, false)

    val uiState: StateFlow<HistoryUiState> = retryTrigger
        .flatMapLatest {
            combine(
                useCases.getActivePlanConfig(),
                planRepository.observeActiveSteps(),
                planRepository.observeAllCompletions(),
                useCases.getSymptomHistory(),
                onlyWithSymptoms
            ) { config, activeSteps, completions, symptoms, filterSymptomsOnly ->
                val duration = config?.durationDays ?: 45
                val currentDay = computeCurrentPlanDay(config)
                val totalSteps = activeSteps.size.coerceAtLeast(1)
                val completionsByDay = completions.filter { it.completed }.groupBy { it.dayNumber }
                val symptomsByDay = symptoms.groupBy { it.dayNumber }

                val recordedDays = (completionsByDay.keys + symptomsByDay.keys + currentDay)
                    .filter { it in 1..duration }
                    .distinct()
                    .sortedDescending()

                val items = recordedDays.map { day ->
                    DayHistoryItem(
                        dayNumber = day,
                        completedCount = completionsByDay[day]?.size ?: 0,
                        totalSteps = totalSteps,
                        latestSymptom = symptomsByDay[day]?.maxByOrNull { it.recordedAt }
                    )
                }.let { list ->
                    if (filterSymptomsOnly) list.filter { it.latestSymptom != null } else list
                }

                HistoryUiState.Success(
                    durationDays = duration,
                    currentDayNumber = currentDay,
                    days = items,
                    onlyWithSymptoms = filterSymptomsOnly
                ) as HistoryUiState
            }.catch { throwable ->
                emit(HistoryUiState.Error(throwable.message ?: "Failed to load routine history."))
            }
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000),
            initialValue = HistoryUiState.Loading
        )

    fun toggleOnlyWithSymptoms(enabled: Boolean) {
        savedStateHandle[KEY_ONLY_WITH_SYMPTOMS] = enabled
    }

    fun retry() {
        retryTrigger.value += 1
    }

    private companion object {
        const val KEY_ONLY_WITH_SYMPTOMS = "history_only_with_symptoms"
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/careplan/app/ui/viewmodel/SettingsViewModel.kt',
    name: 'SettingsViewModel.kt',
    stage: 'stage9',
    layer: 'ui-viewmodel',
    language: 'kotlin',
    summary: 'StateFlow<SettingsUiState> (Loading/Success/Error) preserving unsaved stepTimeOverrides JSON & toggles in SavedStateHandle',
    content: `package com.careplan.app.ui.viewmodel

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.careplan.app.domain.repository.PlanRepository
import com.careplan.app.notifications.alarm.AlarmScheduler
import com.careplan.app.notifications.work.CarePlanWorkScheduler
import com.careplan.app.permissions.PermissionStatusSnapshot
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import javax.inject.Inject

sealed interface SettingsUiState {
    data object Loading : SettingsUiState
    data class Success(
        val notificationsEnabled: Boolean,
        val canScheduleExactAlarms: Boolean,
        val permissions: PermissionStatusSnapshot = PermissionStatusSnapshot(),
        val shouldRedirectToExactAlarmSettings: Boolean = false,
        val showOverridesEditor: Boolean,
        val stepTimeOverridesJson: String,
        val jsonError: String? = null,
        val feedbackMessage: String? = null
    ) : SettingsUiState
    data class Error(val message: String) : SettingsUiState
}

@OptIn(ExperimentalCoroutinesApi::class)
@HiltViewModel
class SettingsViewModel @Inject constructor(
    private val planRepository: PlanRepository,
    private val alarmScheduler: AlarmScheduler,
    private val workScheduler: CarePlanWorkScheduler,
    private val savedStateHandle: SavedStateHandle
) : ViewModel() {

    private val json = Json { prettyPrint = true }
    private val retryTrigger = MutableStateFlow(0)
    private val jsonError = MutableStateFlow<String?>(null)
    private val feedbackMessage = MutableStateFlow<String?>(null)
    private val permissionSnapshot = MutableStateFlow(
        PermissionStatusSnapshot(exactAlarmGranted = alarmScheduler.canScheduleExactAlarms())
    )
    private val redirectToExactAlarmSettings = MutableStateFlow(false)

    private val notificationsEnabled: StateFlow<Boolean> =
        savedStateHandle.getStateFlow(KEY_NOTIFICATIONS_ENABLED, true)
    private val showOverridesEditor: StateFlow<Boolean> =
        savedStateHandle.getStateFlow(KEY_SHOW_OVERRIDES_EDITOR, false)
    private val draftOverridesJson: StateFlow<String?> =
        savedStateHandle.getStateFlow(KEY_OVERRIDES_JSON, null)

    val uiState: StateFlow<SettingsUiState> = retryTrigger
        .flatMapLatest {
            combine(
                planRepository.activePlanConfig,
                notificationsEnabled,
                showOverridesEditor,
                draftOverridesJson,
                combine(
                    jsonError,
                    feedbackMessage,
                    permissionSnapshot,
                    redirectToExactAlarmSettings
                ) { err, msg, perms, redirect ->
                    SettingsMeta(err, msg, perms, redirect)
                }
            ) { config, notifOn, showEditor, draftJson, meta ->
                val persistedJson = config?.stepTimeOverrides.orEmpty()
                    .mapKeys { it.key.toString() }
                    .let { map -> if (map.isEmpty()) "{}" else json.encodeToString(map) }

                val exactAllowed = meta.permissions.exactAlarmGranted &&
                    alarmScheduler.canScheduleExactAlarms()

                SettingsUiState.Success(
                    notificationsEnabled = notifOn,
                    canScheduleExactAlarms = exactAllowed,
                    permissions = meta.permissions.copy(exactAlarmGranted = exactAllowed),
                    shouldRedirectToExactAlarmSettings = meta.redirectToExactAlarm,
                    showOverridesEditor = showEditor,
                    stepTimeOverridesJson = draftJson ?: persistedJson,
                    jsonError = meta.jsonError,
                    feedbackMessage = meta.feedbackMessage
                ) as SettingsUiState
            }.catch { throwable ->
                emit(SettingsUiState.Error(throwable.message ?: "Failed to load settings."))
            }
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000),
            initialValue = SettingsUiState.Loading
        )

    fun onPermissionsRefreshed(snapshot: PermissionStatusSnapshot) {
        val previouslyGranted = permissionSnapshot.value.exactAlarmGranted
        permissionSnapshot.value = snapshot
        if (!previouslyGranted && snapshot.exactAlarmGranted && notificationsEnabled.value) {
            rescheduleActiveAlarmsIfAvailable("Exact alarm permission granted; reminders upgraded to exact timing.")
        }
    }

    fun consumeExactAlarmRedirect() {
        redirectToExactAlarmSettings.value = false
    }

    fun toggleNotifications(enabled: Boolean) {
        savedStateHandle[KEY_NOTIFICATIONS_ENABLED] = enabled
        viewModelScope.launch {
            if (enabled) {
                val activePlan = planRepository.activePlanConfig.first()
                val activeSteps = planRepository.observeActiveSteps().first()
                if (activePlan != null) {
                    alarmScheduler.schedulePlanAlarms(activePlan, activeSteps)
                }
                workScheduler.enqueueDailySymptomCheckIn()
                if (!alarmScheduler.canScheduleExactAlarms()) {
                    redirectToExactAlarmSettings.value = true
                    feedbackMessage.value =
                        "Exact alarm permission required for on-time reminders. Opening Android Settings..."
                } else {
                    feedbackMessage.value = "Step alarms and daily symptom check-in enabled."
                }
            } else {
                alarmScheduler.cancelAllStepAlarms()
                workScheduler.cancelDailySymptomCheckIn()
                feedbackMessage.value = "All scheduled reminders paused."
            }
        }
    }

    fun toggleOverridesEditor(visible: Boolean) {
        savedStateHandle[KEY_SHOW_OVERRIDES_EDITOR] = visible
        jsonError.value = null
    }

    fun onOverridesJsonChanged(raw: String) {
        savedStateHandle[KEY_OVERRIDES_JSON] = raw
        jsonError.value = null
        feedbackMessage.value = null
    }

    fun saveStepTimeOverrides() {
        val current = uiState.value as? SettingsUiState.Success ?: return
        val raw = current.stepTimeOverridesJson.trim().ifEmpty { "{}" }
        val parsedMap = runCatching {
            val stringMap = json.decodeFromString<Map<String, String>>(raw)
            buildMap {
                for ((k, v) in stringMap) {
                    val stepId = k.toIntOrNull()
                    require(stepId != null && stepId in 1..9) {
                        "Invalid stepId key '$k' (must be 1..9)."
                    }
                    require(TIME_REGEX.matches(v)) {
                        "Invalid time '$v' for step $stepId (expected HH:mm)."
                    }
                    put(stepId, v)
                }
            }
        }.getOrElse { err ->
            jsonError.value = err.message ?: "Invalid JSON format."
            return
        }

        viewModelScope.launch {
            val currentPlan = planRepository.activePlanConfig.first()
            if (currentPlan == null) {
                jsonError.value = "Configure an active plan in Plan Setup before saving overrides."
                return@launch
            }
            val updatedPlan = currentPlan.copy(stepTimeOverrides = parsedMap)
            planRepository.updatePlanConfig(updatedPlan)
            savedStateHandle[KEY_OVERRIDES_JSON] = null
            if (current.notificationsEnabled) {
                val activeSteps = planRepository.observeActiveSteps().first()
                alarmScheduler.schedulePlanAlarms(updatedPlan, activeSteps)
                if (!alarmScheduler.canScheduleExactAlarms()) {
                    redirectToExactAlarmSettings.value = true
                }
            }
            jsonError.value = null
            feedbackMessage.value = "Saved \${parsedMap.size} step time override(s) and updated alarms."
        }
    }

    private fun rescheduleActiveAlarmsIfAvailable(message: String) {
        viewModelScope.launch {
            val activePlan = planRepository.activePlanConfig.first()
            if (activePlan != null && activePlan.isActive) {
                val activeSteps = planRepository.observeActiveSteps().first()
                alarmScheduler.schedulePlanAlarms(activePlan, activeSteps)
                feedbackMessage.value = message
            }
        }
    }

    fun exactAlarmSettingsIntent() = alarmScheduler.buildExactAlarmSettingsIntent()

    fun retry() {
        retryTrigger.value += 1
    }

    private data class SettingsMeta(
        val jsonError: String?,
        val feedbackMessage: String?,
        val permissions: PermissionStatusSnapshot,
        val redirectToExactAlarm: Boolean
    )

    private companion object {
        const val KEY_NOTIFICATIONS_ENABLED = "settings_notifications_enabled"
        const val KEY_SHOW_OVERRIDES_EDITOR = "settings_show_overrides_editor"
        const val KEY_OVERRIDES_JSON = "settings_draft_overrides_json"
        val TIME_REGEX = Regex("^([01][0-9]|2[0-3]):[0-5][0-9]$")
    }
}
`,
  },
];
