import { RoutineDatabaseState, StepItem } from '../types/routine';

export const DEFAULT_STEPS: StepItem[] = [
  {
    stepId: 1,
    title: 'Morning Detox Drink',
    time: '09:30',
    ingredientsEnglish: ['Warm water', 'Lemon juice', '1 tsp Apple cider vinegar (ACV)'],
    ingredientsLocal: ['Garam pani', 'Limoo', 'Saib ka sirka (1 chammach)'],
    prepNote: 'Take on an empty stomach before 10:00 AM.',
    isActive: true,
  },
  {
    stepId: 2,
    title: 'Raw Anti-Inflammatory Shot',
    time: '10:15',
    ingredientsEnglish: ['Raw turmeric', 'Garlic', '10-12 Neem / tulsi / spinach leaves'],
    ingredientsLocal: ['Kachi haldi', 'Lehsan', '10-12 Neem / tulsi / palak ke pattay'],
    prepNote: 'Pair with bitter and sour foods.',
    isActive: true,
  },
  {
    stepId: 3,
    title: 'Herbal Spiced Tea',
    time: '10:45',
    ingredientsEnglish: ['Cinnamon', 'Black pepper', 'Clove', 'Cardamom', 'Pinch of jaggery'],
    ingredientsLocal: ['Darchini', 'Kali mirch', 'Laung', 'Choti elaichi', 'Chutki gurr'],
    prepNote: 'Black pepper aids turmeric absorption.',
    isActive: true,
  },
  {
    stepId: 4,
    title: 'Hydration Base (Petha Juice)',
    time: '11:30',
    ingredientsEnglish: ['1 glass White petha juice', 'Soaked nuts'],
    ingredientsLocal: ['1 glass Safed petha juice', 'Bhigoye hue nuts'],
    prepNote: 'Take before the main meal.',
    isActive: true,
  },
  {
    stepId: 5,
    title: 'Fruit & Nuts Bowl',
    time: '13:30',
    ingredientsEnglish: [
      'Berries / pomegranate / amla / mulberry',
      '4 Walnuts',
      '2 Brazil nuts',
      'Macadamia & peanuts',
    ],
    ingredientsLocal: ['Anar + amla + shehtoot', '4 Akhrot', '2 Brazil nuts', 'Macadamia + moongphali'],
    prepNote: 'Eat after a 1-2 hr break; use unsalted nuts.',
    isActive: true,
  },
  {
    stepId: 6,
    title: 'Veg-Fruit Juice',
    time: '14:30',
    ingredientsEnglish: ['Beetroot', 'Carrot', 'Amla juice'],
    ingredientsLocal: ['Chukandar', 'Gajar', 'Amla'],
    prepNote: 'Drink fresh with no added sugar.',
    isActive: true,
  },
  {
    stepId: 7,
    title: 'Main Meal (Early Dinner)',
    time: '16:30',
    ingredientsEnglish: [
      'Quinoa or almond flour roti',
      'Vegetables & raw salad',
      '1 tbsp 4-seed mix (White sesame, Flax, Pumpkin, Sunflower/Chia)',
    ],
    ingredientsLocal: [
      'Quinoa / badam ata roti',
      'Sabzi + kacha salad',
      '1 chammach 4-beej mix (Til, Alsi, Kaddu ke beej, Surajmukhi ke beej)',
    ],
    prepNote:
      'Use cold-pressed mustard oil or olive oil, and almond or coconut milk instead of dairy.',
    isActive: true,
  },
  {
    stepId: 8,
    title: 'Fasting Window Starts',
    time: '18:00',
    ingredientsEnglish: ['Last meal before dusk (by 6:30 PM)', 'Water or plain herbal tea only'],
    ingredientsLocal: ['Shaam se pehle aakhri khana', 'Sirf sada pani ya plain herbal chai'],
    prepNote: '15-16 hr overnight fast until 10:00 AM. Avoid meals after sunset.',
    isActive: true,
  },
  {
    stepId: 9,
    title: 'Sunshine, Movement & Mindset',
    time: '08:30',
    ingredientsEnglish: [
      '15-20 min Morning sunlight',
      'Gentle walking or yoga',
      'Positive & calm daily routine',
      'Plain water throughout the day',
    ],
    ingredientsLocal: [
      '15-20 min Subah ki dhoop',
      'Halki walk ya yoga',
      'Sakoon aur positive mindset',
      'Din bhar sada pani',
    ],
    prepNote:
      'Avoid refined sugar, packaged drinks, milk/dairy, wheat/maida/white rice, and refined cooking oils.',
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
        durationDays: 50,
        isActive: true,
        stepTimeOverrides: null,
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
