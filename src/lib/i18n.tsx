import { createContext, useContext, type ReactNode } from 'react'
import type { Text } from '../data/cities'
import { useStored } from './storage'

export type Lang = 'bn' | 'en'

const BN_DIGITS = '০১২৩৪৫৬৭৮৯'

export function digits(s: string, lang: Lang): string {
  return lang === 'bn' ? s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]) : s
}

export function num(n: number, lang: Lang): string {
  return digits(Math.round(n).toLocaleString('en-US'), lang)
}

export function taka(n: number, lang: Lang): string {
  return `৳${num(n, lang)}`
}

export function takaRange(r: [number, number], lang: Lang): string {
  return r[0] === r[1] ? taka(r[0], lang) : `${taka(r[0], lang)}–${num(r[1], lang)}`
}

/** "4.5–6 h" or "৪.৫–৬ ঘণ্টা". */
export function hoursRange(r: [number, number], lang: Lang): string {
  const f = (h: number) => {
    const rounded = Math.round(h * 2) / 2
    return digits(Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1), lang)
  }
  const unit = lang === 'bn' ? ' ঘণ্টা' : ' h'
  return (r[0] === r[1] ? f(r[0]) : `${f(r[0])}–${f(r[1])}`) + unit
}

/** "35–50 min", or hours once a trip can pass two hours. Rounded to 5 minutes. */
export function minutesRange(r: [number, number], lang: Lang): string {
  if (r[1] >= 120) return hoursRange([r[0] / 60, r[1] / 60], lang)
  const f = (m: number) => digits(String(Math.max(5, Math.round(m / 5) * 5)), lang)
  const lo = f(r[0])
  const hi = f(r[1])
  return `${lo === hi ? lo : `${lo}–${hi}`}${lang === 'bn' ? ' মিনিট' : ' min'}`
}

const STRINGS = {
  appName: { en: 'Bachai', bn: 'বাছাই' },
  tagline: { en: 'Compare, then choose', bn: 'তুলনা করুন, তারপর বাছাই করুন' },
  askTravel: { en: 'How should I get there?', bn: 'কিভাবে যাবো?' },
  askFood: { en: 'What should I eat?', bn: 'কী খাবো?' },
  travelHint: { en: 'Across Dhaka or to another city, every option compared in taka', bn: 'ঢাকার ভেতরে বা অন্য শহরে, সব উপায় টাকায় তুলনা' },
  foodHint: { en: 'Dishes that fit your budget, with a health grade', bn: 'বাজেটের মধ্যে খাবার, স্বাস্থ্য গ্রেডসহ' },
  decideLunch: { en: 'Decide my meal now', bn: 'এখনই খাবার বাছাই করুন' },
  navHome: { en: 'Home', bn: 'হোম' },
  navTravel: { en: 'Travel', bn: 'যাত্রা' },
  navFood: { en: 'Food', bn: 'খাবার' },
  navSaved: { en: 'Saved', bn: 'সেভ করা' },
  navAbout: { en: 'About', bn: 'পরিচিতি' },
  from: { en: 'From', bn: 'কোথা থেকে' },
  dhaka: { en: 'Dhaka', bn: 'ঢাকা' },
  to: { en: 'To', bn: 'কোথায়' },
  people: { en: 'People', bn: 'যাত্রী' },
  peopleCount: { en: 'people', bn: 'জন' },
  when: { en: 'When', bn: 'কখন' },
  morning: { en: 'Morning', bn: 'সকাল' },
  day: { en: 'Daytime', bn: 'দিনে' },
  night: { en: 'Night', bn: 'রাতে' },
  budget: { en: 'Budget', bn: 'বাজেট' },
  budgetTotal: { en: 'Total budget (optional)', bn: 'মোট বাজেট (ঐচ্ছিক)' },
  budgetPerPerson: { en: 'Budget per person', bn: 'জনপ্রতি বাজেট' },
  priority: { en: 'What matters most?', bn: 'কোনটা সবচেয়ে জরুরি?' },
  balanced: { en: 'Balanced', bn: 'ভারসাম্য' },
  cheapest: { en: 'Cheapest', bn: 'সবচেয়ে সস্তা' },
  fastest: { en: 'Fastest', bn: 'সবচেয়ে দ্রুত' },
  safest: { en: 'Safest', bn: 'সবচেয়ে নিরাপদ' },
  healthiest: { en: 'Healthiest', bn: 'সবচেয়ে স্বাস্থ্যকর' },
  area: { en: 'Area in Dhaka', bn: 'ঢাকার এলাকা' },
  meal: { en: 'Meal', bn: 'বেলা' },
  breakfast: { en: 'Breakfast', bn: 'নাস্তা' },
  lunch: { en: 'Lunch', bn: 'দুপুর' },
  snacks: { en: 'Snacks', bn: 'বিকেলের নাস্তা' },
  dinner: { en: 'Dinner', bn: 'রাত' },
  prefs: { en: 'Preferences', bn: 'পছন্দ' },
  vegetarian: { en: 'Vegetarian', bn: 'নিরামিষ' },
  noBeef: { en: 'No beef', bn: 'গরুর মাংস নয়' },
  light: { en: 'Light', bn: 'হালকা' },
  spicy: { en: 'Spicy', bn: 'ঝাল' },
  sweet: { en: 'Sweet', bn: 'মিষ্টি' },
  bestPick: { en: 'Best pick', bn: 'সেরা পছন্দ' },
  overBudget: { en: 'Over your budget', bn: 'বাজেটের বাইরে' },
  doorToDoor: { en: 'door to door', bn: 'দরজা থেকে দরজা' },
  comfort: { en: 'Comfort', bn: 'আরাম' },
  safetyLow: { en: 'Low concern', bn: 'ঝুঁকি কম' },
  safetyMedium: { en: 'Some concern', bn: 'কিছুটা ঝুঁকি' },
  safetyHigh: { en: 'High concern', bn: 'ঝুঁকি বেশি' },
  estimate: { en: 'Estimate', bn: 'আনুমানিক' },
  estimateNote: {
    en: 'Prices and times are estimates for now. Checked prices arrive in the next update.',
    bn: 'দাম ও সময় এখন আনুমানিক। যাচাই করা দাম পরের আপডেটে আসবে।',
  },
  why: { en: 'Why this pick', bn: 'কেন এই পছন্দ' },
  scoreCost: { en: 'Cost', bn: 'খরচ' },
  scoreTime: { en: 'Time', bn: 'সময়' },
  scoreSafety: { en: 'Safety', bn: 'নিরাপত্তা' },
  scoreComfort: { en: 'Comfort', bn: 'আরাম' },
  scoreHealth: { en: 'Health', bn: 'স্বাস্থ্য' },
  scoreFit: { en: 'Fits your wishes', bn: 'পছন্দের সাথে মিল' },
  save: { en: 'Save', bn: 'সেভ' },
  saved: { en: 'Saved', bn: 'সেভ হয়েছে' },
  hide: { en: 'Hide', bn: 'লুকান' },
  hiddenCount: { en: 'hidden', bn: 'টি লুকানো' },
  showHidden: { en: 'Show hidden', bn: 'লুকানো দেখান' },
  share: { en: 'Share', bn: 'শেয়ার' },
  copied: { en: 'Link copied', bn: 'লিংক কপি হয়েছে' },
  shareFailed: { en: "Couldn't share. Copy the address from the browser bar.", bn: 'শেয়ার করা যায়নি। ব্রাউজারের ঠিকানা কপি করুন।' },
  directions: { en: 'Directions', bn: 'পথনির্দেশ' },
  findNearby: { en: 'Find nearby', bn: 'কাছাকাছি খুঁজুন' },
  chooseCity: { en: 'Choose a destination to compare ways to get there.', bn: 'কোথায় যাবেন বেছে নিন, যাওয়ার উপায়গুলো তুলনা দেখাবে।' },
  noFood: { en: 'Nothing matches these filters. Turn off a preference or raise the budget.', bn: 'এই ফিল্টারে কিছু মেলেনি। একটি পছন্দ বন্ধ করুন বা বাজেট বাড়ান।' },
  allOver: { en: 'Every option is over your budget. The cheapest is shown below.', bn: 'সব বিকল্পই বাজেটের বাইরে। সবচেয়ে সস্তাটি নিচে দেখানো হলো।' },
  emergency: { en: 'Emergency: call 999', bn: 'জরুরি প্রয়োজনে ৯৯৯ নম্বরে কল করুন' },
  emptySaved: { en: 'Nothing saved yet. Tap Save on any trip or dish to keep it here.', bn: 'এখনও কিছু সেভ করা হয়নি। যেকোনো যাত্রা বা খাবারে সেভ চাপুন।' },
  remove: { en: 'Remove', bn: 'মুছুন' },
  open: { en: 'Open', bn: 'খুলুন' },
  healthNote: { en: 'Health grades are general nutrition information, not medical advice.', bn: 'স্বাস্থ্য গ্রেড সাধারণ পুষ্টি তথ্য, চিকিৎসা পরামর্শ নয়।' },
  perPerson: { en: 'per person', bn: 'জনপ্রতি' },
  forGroup: { en: 'total', bn: 'মোট' },
  recent: { en: 'Recent', bn: 'সাম্প্রতিক' },
  pickDestination: { en: 'Where are you going from Dhaka?', bn: 'ঢাকা থেকে কোথায় যাবেন?' },
  change: { en: 'Change', bn: 'বদলান' },
  yourOptions: { en: 'Your options', bn: 'আপনার বিকল্পগুলো' },
  withinDhaka: { en: 'Within Dhaka', bn: 'ঢাকার ভেতরে' },
  outsideDhaka: { en: 'To another city', bn: 'ঢাকার বাইরে' },
  tripType: { en: 'Trip type', bn: 'যাত্রার ধরন' },
  swap: { en: 'Swap From and To', bn: 'কোথা থেকে ও কোথায় অদলবদল' },
  sameArea: { en: 'Choose two different areas.', bn: 'দুটি আলাদা এলাকা বেছে নিন।' },
  chooseArea: { en: 'Choose where you are going.', bn: 'কোথায় যাবেন বেছে নিন।' },
  rushHour: { en: 'Rush hour', bn: 'ভিড়ের সময়' },
  normalHours: { en: 'Normal hours', bn: 'স্বাভাবিক সময়' },
  lateNight: { en: 'Night', bn: 'রাত' },
  stops: { en: 'stops', bn: 'স্টেশন' },
  metroNight: { en: 'Metro Rail is not shown at night because it stops running in the late evening.', bn: 'রাতে মেট্রো রেল দেখানো হয়নি, কারণ সন্ধ্যার পর শেষ ট্রেন চলে যায়।' },
  reportPrice: { en: 'Report price', bn: 'দাম জানান' },
  reportTitle: { en: 'How much did you pay?', bn: 'আপনি কত দিয়েছেন?' },
  reportUnitPerson: { en: 'Fare for one person', bn: 'একজনের ভাড়া' },
  reportUnitRide: { en: 'Fare for the whole ride, not per person', bn: 'পুরো রাইডের ভাড়া, জনপ্রতি নয়' },
  reportUnitDish: { en: 'Price for one person', bn: 'একজনের খাবারের দাম' },
  reportWhy: { en: 'Your report helps others see real prices. Only the price and the item are shared.', bn: 'আপনার দেওয়া দাম অন্যদের আসল দাম জানতে সাহায্য করে। শুধু দাম আর বিষয়টি পাঠানো হয়।' },
  send: { en: 'Send', bn: 'পাঠান' },
  sendAnyway: { en: 'Send anyway', bn: 'তবুও পাঠান' },
  cancel: { en: 'Cancel', bn: 'বাতিল' },
  reportSent: { en: 'Thank you! It will show for everyone after review.', bn: 'ধন্যবাদ! পর্যালোচনার পর সবার জন্য দেখানো হবে।' },
  reportQueued: { en: "Saved on your phone; it will be sent when you're online.", bn: 'ফোনে রাখা হলো; ইন্টারনেট পেলে পাঠানো হবে।' },
  reportQueuedOff: { en: 'Saved on your phone; it will be sent when community prices go live.', bn: 'ফোনে রাখা হলো; কমিউনিটি দাম চালু হলে পাঠানো হবে।' },
  reportCheck: { en: 'This is far from the usual price. Is it right?', bn: 'এই দাম স্বাভাবিকের চেয়ে অনেক আলাদা। ঠিক আছে তো?' },
  invalidPrice: { en: 'Enter a whole number from 1 to 50,000.', bn: '১ থেকে ৫০,০০০-এর মধ্যে একটি পূর্ণ সংখ্যা লিখুন।' },
  fromReports: { en: 'reports', bn: 'জনের রিপোর্ট' },
  myReportsTitle: { en: 'Prices you reported', bn: 'আপনার জানানো দাম' },
  myReportsNone: { en: 'You have not reported a price yet. Tap "Report price" after a trip or a meal.', bn: 'এখনও কোনো দাম জানাননি। যাত্রা বা খাবারের পর "দাম জানান" চাপুন।' },
  myReportsSent: { en: 'sent', bn: 'টি পাঠানো হয়েছে' },
  myReportsWaiting: { en: 'waiting to send', bn: 'টি পাঠানোর অপেক্ষায়' },
  useLocation: { en: 'Use my location', bn: 'আমার অবস্থান' },
  locating: { en: 'Finding you…', bn: 'খুঁজছি…' },
  locationFar: { en: "You're far from the listed areas; choose one yourself.", bn: 'আপনি তালিকার এলাকাগুলো থেকে দূরে; নিজে একটি বেছে নিন।' },
  locationFailed: { en: "Couldn't get your location. Allow it, or choose an area yourself.", bn: 'অবস্থান পাওয়া যায়নি। অনুমতি দিন, বা নিজে এলাকা বেছে নিন।' },
  areaNote: { en: 'Distances are measured between area centres; your exact address can add a few minutes.', bn: 'দূরত্ব এলাকার কেন্দ্র থেকে মাপা; আপনার ঠিকানা অনুযায়ী কয়েক মিনিট বেশি লাগতে পারে।' },
  moreOptions: { en: 'Budget', bn: 'বাজেট' },
  popular: { en: 'Popular trips', bn: 'জনপ্রিয় যাত্রা' },
  km: { en: 'km', bn: 'কিমি' },
  install: { en: 'Install Bachai on your phone', bn: 'ফোনে বাছাই ইনস্টল করুন' },
  installHint: { en: 'Opens like an app and works offline.', bn: 'অ্যাপের মতো খুলবে, ইন্টারনেট ছাড়াও চলবে।' },
  installBtn: { en: 'Install', bn: 'ইনস্টল' },
  welcomeTitle: { en: 'How Bachai works', bn: 'বাছাই যেভাবে কাজ করে' },
  welcome1: { en: 'Tell it where you are going or what you want to eat.', bn: 'কোথায় যাবেন বা কী খেতে চান, জানান।' },
  welcome2: { en: 'It compares every option in taka, time and safety or health.', bn: 'প্রতিটি বিকল্প টাকা, সময় ও নিরাপত্তা বা স্বাস্থ্যে তুলনা করে।' },
  welcome3: { en: 'You get one clear pick and the reason for it.', bn: 'একটি স্পষ্ট পছন্দ আর তার কারণ পাবেন।' },
  gotIt: { en: 'Got it', bn: 'বুঝেছি' },
  less: { en: 'Fewer', bn: 'কমান' },
  more: { en: 'More', bn: 'বাড়ান' },
  quickBudget: { en: 'Quick budget', bn: 'দ্রুত বাজেট' },
} satisfies Record<string, Text>

export type StringKey = keyof typeof STRINGS

interface LangContextValue {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: StringKey) => string
  pick: (text: Text) => string
}

const LangContext = createContext<LangContextValue | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useStored<Lang>('bachai.lang', 'bn')
  const value: LangContextValue = {
    lang,
    setLang,
    t: (key) => STRINGS[key][lang],
    pick: (text) => text[lang],
  }
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used inside LangProvider')
  return ctx
}
