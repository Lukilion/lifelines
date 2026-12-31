import { RoutineDatabaseState, StepItem } from '../types/routine';

export const DEFAULT_STEPS: StepItem[] = [
  {
    stepId: 1,
    title: 'Warm Fennel & Cumin Infusion',
    time: '06:30',
    ingredientsEnglish: ['1 tsp Fennel seeds', '1/2 tsp Cumin seeds', '250 ml Warm filtered water'],
    ingredientsLocal: ['1 chammach Saunf', '1/2 chammach Zeera', '1 glass Neem garam pani'],
    prepNote: 'Steep seeds in boiled water for 8 minutes, strain, and sip slowly on an empty stomach.',
    isActive: true,
  },
  {
    stepId: 2,
    title: 'Soaked Fenugreek & Flax Mix',
    time: '07:15',
    ingredientsEnglish: ['1 tsp Fenugreek seeds (soaked overnight)', '1 tsp Ground flaxseed'],
    ingredientsLocal: ['1 chammach Methi dana (bhigoya hua)', '1 chammach Alsi powder'],
    prepNote: 'Chew soaked seeds thoroughly before drinking water. Wait 20 minutes before breakfast.',
    isActive: true,
  },
  {
    stepId: 3,
    title: 'Anti-Inflammatory Morning Breakfast',
    time: '08:15',
    ingredientsEnglish: ['1/2 cup Rolled oats', '1/4 tsp Turmeric', 'Pinch Black pepper', '5 Soaked almonds'],
    ingredientsLocal: ['1/2 cup Jau ka daliya', '1/4 chammach Haldi', 'Chutki Kali mirch', '5 Bhigoye badam'],
    prepNote: 'Peel soaked almonds. Cook oats lightly without refined sugar; stir in turmeric at the end.',
    isActive: true,
  },
  {
    stepId: 4,
    title: 'Mid-Morning Ginger & Mint Tonic',
    time: '10:45',
    ingredientsEnglish: ['1 cm Fresh ginger root', '6 Fresh mint leaves', '200 ml Warm water'],
    ingredientsLocal: ['1 tukra Taza adrak', '6 Podina pattay', '1 cup Garam pani'],
    prepNote: 'Lightly crush ginger and simmer 4 minutes. Add mint off the heat and cover for 2 minutes.',
    isActive: true,
  },
  {
    stepId: 5,
    title: 'Pre-Lunch Psyllium Hydration',
    time: '12:45',
    ingredientsEnglish: ['1 tsp Psyllium husk', '250 ml Room-temperature water'],
    ingredientsLocal: ['1 chammach Ispaghol chilka', '1 glass Sada pani'],
    prepNote: 'Stir briskly and consume immediately 20 minutes before lunch, followed by half a glass of water.',
    isActive: true,
  },
  {
    stepId: 6,
    title: 'Balanced Herbal Lunch & Digestif',
    time: '13:30',
    ingredientsEnglish: ['Steamed seasonal vegetables', '1/2 tsp Carom seeds', 'Pinch Pink Himalayan salt'],
    ingredientsLocal: ['Ubli hui sabziyan', '1/2 chammach Ajwain', 'Chutki Lahori namak'],
    prepNote: 'Keep lunch low in oil and spices. Take carom seeds with two sips of warm water after eating.',
    isActive: true,
  },
  {
    stepId: 7,
    title: 'Afternoon Coriander Seed Cooling Water',
    time: '16:30',
    ingredientsEnglish: ['1 tsp Coriander seeds', '250 ml Cool infused water'],
    ingredientsLocal: ['1 chammach Sabut dhaniya', '1 glass Pani'],
    prepNote: 'Use seeds soaked since morning. Strain and drink slowly to calm afternoon acidity.',
    isActive: true,
  },
  {
    stepId: 8,
    title: 'Light Early Dinner & Mobility Walk',
    time: '19:15',
    ingredientsEnglish: ['Warm lentil soup', '1/4 tsp Cumin powder', '15 min Gentle post-meal walk'],
    ingredientsLocal: ['Moong daal shorba', '1/4 chammach Pisa zeera', '15 min Halka walk'],
    prepNote: 'Finish dinner at least 2.5 hours before sleep. Avoid cold beverages during the meal.',
    isActive: true,
  },
  {
    stepId: 9,
    title: 'Bedtime Chamomile & Cardamom Steep',
    time: '21:30',
    ingredientsEnglish: ['1 tsp Dried chamomile flowers', '2 Green cardamom pods', '200 ml Warm water'],
    ingredientsLocal: ['1 chammach Babuna phool', '2 Sabz elaichi', '1 cup Garam pani'],
    prepNote: 'Lightly crack cardamom pods, steep covered for 5 minutes, and log daily pain score before bed.',
    isActive: true,
  },
];

export function getTodayDateString(date = new Date()): string {
  const today = date;
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialDatabaseState(): RoutineDatabaseState {
  return {
    planConfigs: [
      {
        id: 1,
        startDate: getTodayDateString(),
        durationDays: 45,
        isActive: true,
        stepTimeOverrides: {
          1: '06:30',
          9: '21:45',
        },
      },
    ],
    steps: DEFAULT_STEPS.map((s) => ({
      ...s,
      ingredientsEnglish: [...s.ingredientsEnglish],
      ingredientsLocal: [...s.ingredientsLocal],
    })),
    completions: [],
    symptoms: [],
  };
}
