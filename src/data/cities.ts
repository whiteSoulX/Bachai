// Intercity routes from Dhaka used by Travel mode.
//
// IMPORTANT: Phase 1 values are ESTIMATES, not checked prices or timetables.
// Phase 2 replaces them with checked data (operator sites, railway e-ticket
// site, user reports). Every route keeps `source` and `checked` so the UI can
// label estimates honestly.

export type ModeId =
  | 'bus_nonac'
  | 'bus_ac'
  | 'train_chair'
  | 'train_ac'
  | 'flight'
  | 'launch_deck'
  | 'launch_cabin'

export interface Text {
  en: string
  bn: string
}

export interface City {
  id: string
  name: Text
  /** Approximate road distance from Dhaka in km. */
  roadKm: number
  /** In-vehicle hours, [fastest, slowest]. */
  bus: [number, number]
  train?: [number, number]
  launch?: [number, number]
  flight?: {
    minutes: number
    /** Airport used when it is not in the destination city. */
    via?: Text
    /** Extra road hours from that airport to the city. */
    extraHours?: number
  }
  note?: Text
  source: 'estimate' | 'checked'
  /** ISO date when a person last checked these numbers; null for estimates. */
  checked: string | null
}

export const CITIES: City[] = [
  {
    id: 'chattogram',
    name: { en: 'Chattogram', bn: 'চট্টগ্রাম' },
    roadKm: 250,
    bus: [5, 7],
    train: [5.5, 7],
    flight: { minutes: 45 },
    source: 'estimate',
    checked: null,
  },
  {
    id: 'coxsbazar',
    name: { en: "Cox's Bazar", bn: 'কক্সবাজার' },
    roadKm: 400,
    bus: [9, 11],
    train: [8, 10],
    flight: { minutes: 55 },
    source: 'estimate',
    checked: null,
  },
  {
    id: 'sylhet',
    name: { en: 'Sylhet', bn: 'সিলেট' },
    roadKm: 245,
    bus: [5, 6.5],
    train: [6.5, 8],
    flight: { minutes: 45 },
    source: 'estimate',
    checked: null,
  },
  {
    id: 'sreemangal',
    name: { en: 'Sreemangal', bn: 'শ্রীমঙ্গল' },
    roadKm: 190,
    bus: [4, 5],
    train: [4, 5],
    source: 'estimate',
    checked: null,
  },
  {
    id: 'rajshahi',
    name: { en: 'Rajshahi', bn: 'রাজশাহী' },
    roadKm: 255,
    bus: [5, 6],
    train: [5, 6],
    flight: { minutes: 45 },
    source: 'estimate',
    checked: null,
  },
  {
    id: 'khulna',
    name: { en: 'Khulna', bn: 'খুলনা' },
    roadKm: 220,
    bus: [4, 5],
    train: [5, 9],
    flight: { minutes: 40, via: { en: 'Jashore', bn: 'যশোর' }, extraHours: 1.5 },
    note: {
      en: 'Train times vary a lot by route; check the timetable before you go.',
      bn: 'রুটভেদে ট্রেনের সময় অনেক আলাদা; যাওয়ার আগে সময়সূচি দেখে নিন।',
    },
    source: 'estimate',
    checked: null,
  },
  {
    id: 'barishal',
    name: { en: 'Barishal', bn: 'বরিশাল' },
    roadKm: 170,
    bus: [3.5, 4.5],
    launch: [8, 10],
    flight: { minutes: 35 },
    note: {
      en: 'Launches mostly leave Sadarghat in the evening and arrive early morning.',
      bn: 'লঞ্চ সাধারণত সন্ধ্যায় সদরঘাট ছাড়ে এবং ভোরে পৌঁছায়।',
    },
    source: 'estimate',
    checked: null,
  },
  {
    id: 'rangpur',
    name: { en: 'Rangpur', bn: 'রংপুর' },
    roadKm: 300,
    bus: [6, 8],
    train: [8, 9.5],
    flight: { minutes: 60, via: { en: 'Saidpur', bn: 'সৈয়দপুর' }, extraHours: 1 },
    source: 'estimate',
    checked: null,
  },
  {
    id: 'mymensingh',
    name: { en: 'Mymensingh', bn: 'ময়মনসিংহ' },
    roadKm: 120,
    bus: [2.5, 3.5],
    train: [2.5, 3.5],
    source: 'estimate',
    checked: null,
  },
  {
    id: 'bandarban',
    name: { en: 'Bandarban', bn: 'বান্দরবান' },
    roadKm: 320,
    bus: [7, 9],
    note: {
      en: 'No train or flight goes to Bandarban; hill roads are slow after rain.',
      bn: 'বান্দরবানে ট্রেন বা বিমান নেই; বৃষ্টির পর পাহাড়ি রাস্তায় সময় বেশি লাগে।',
    },
    source: 'estimate',
    checked: null,
  },
]

export function findCity(id: string | null | undefined): City | undefined {
  return CITIES.find((c) => c.id === id)
}
