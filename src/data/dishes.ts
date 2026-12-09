// Common Bangladeshi dishes used by Food mode.
//
// IMPORTANT: Phase 1 prices are ESTIMATED typical ranges per person in Dhaka,
// not checked menu prices. Phase 2 replaces them with prices collected from
// real places and user reports. Health grades are general nutrition
// information calculated from the tags below, not medical advice.

import type { Text } from './cities'

export type Meal = 'breakfast' | 'lunch' | 'snacks' | 'dinner'

export type Tag =
  // scored for health
  | 'fried'
  | 'oily'
  | 'sugar'
  | 'refined'
  | 'redmeat'
  | 'processed'
  | 'protein'
  | 'veg'
  | 'pulse'
  | 'fruit'
  | 'dairy'
  | 'wholegrain'
  | 'light'
  // used for preferences and filters only
  | 'spicy'
  | 'sweet'
  | 'vegetarian'
  | 'beef'

export interface Dish {
  id: string
  name: Text
  meals: Meal[]
  /** Estimated typical price per person in BDT, [low, high]. */
  price: [number, number]
  tags: Tag[]
  /** Search words for "Find nearby" on Google Maps. */
  query: string
  source: 'estimate' | 'checked'
}

const d = (
  id: string,
  en: string,
  bn: string,
  meals: Meal[],
  price: [number, number],
  tags: Tag[],
  query: string,
): Dish => ({ id, name: { en, bn }, meals, price, tags, query, source: 'estimate' })

export const DISHES: Dish[] = [
  // Breakfast
  d('paratha_dal', 'Paratha with dal', 'পরোটা ও ডাল', ['breakfast'], [40, 80], ['oily', 'refined', 'pulse', 'vegetarian'], 'paratha dal'),
  d('paratha_egg', 'Paratha with fried egg', 'পরোটা ও ডিম ভাজি', ['breakfast'], [50, 90], ['oily', 'refined', 'protein'], 'paratha egg'),
  d('ruti_sabzi', 'Ruti with mixed vegetables', 'রুটি ও সবজি', ['breakfast', 'dinner'], [40, 80], ['wholegrain', 'veg', 'light', 'vegetarian'], 'ruti sabzi'),
  d('luchi_aloo', 'Luchi with aloo dum', 'লুচি ও আলুর দম', ['breakfast', 'snacks'], [60, 120], ['fried', 'refined', 'vegetarian'], 'luchi aloo dum'),
  d('toast_egg_tea', 'Toast, egg and tea', 'টোস্ট, ডিম ও চা', ['breakfast'], [60, 120], ['refined', 'protein', 'light'], 'breakfast cafe'),
  d('chira_doi', 'Chira with doi and banana', 'চিড়া, দই ও কলা', ['breakfast'], [50, 100], ['dairy', 'fruit', 'light', 'vegetarian', 'sweet'], 'doi chira'),
  d('nehari', 'Nehari with naan', 'নেহারি ও নান', ['breakfast', 'dinner'], [150, 280], ['redmeat', 'oily', 'refined', 'protein', 'spicy', 'beef'], 'nehari'),
  d('khichuri_egg', 'Khichuri with egg', 'খিচুড়ি ও ডিম', ['breakfast', 'lunch', 'dinner'], [100, 180], ['pulse', 'protein'], 'khichuri'),

  // Lunch and dinner
  d('bhat_dal_bhorta', 'Rice, dal and bhorta', 'ভাত, ডাল ও ভর্তা', ['lunch', 'dinner'], [80, 150], ['pulse', 'veg', 'light', 'vegetarian', 'spicy'], 'bhorta bhat restaurant'),
  d('bhat_veg', 'Rice with vegetables and dal', 'ভাত, সবজি ও ডাল', ['lunch', 'dinner'], [90, 160], ['veg', 'pulse', 'light', 'vegetarian'], 'bangla restaurant'),
  d('bhat_fish', 'Rice with fish curry', 'ভাত ও মাছের তরকারি', ['lunch', 'dinner'], [130, 250], ['protein', 'light'], 'fish curry rice'),
  d('bhat_chicken', 'Rice with chicken curry', 'ভাত ও মুরগির তরকারি', ['lunch', 'dinner'], [150, 260], ['protein', 'oily'], 'chicken curry rice'),
  d('bhat_beef', 'Rice with beef curry', 'ভাত ও গরুর মাংস', ['lunch', 'dinner'], [200, 350], ['redmeat', 'oily', 'protein', 'spicy', 'beef'], 'beef curry rice'),
  d('kacchi', 'Kacchi biryani', 'কাচ্চি বিরিয়ানি', ['lunch', 'dinner'], [280, 480], ['redmeat', 'oily', 'refined', 'protein', 'spicy'], 'kacchi biryani'),
  d('tehari', 'Beef tehari', 'গরুর তেহারি', ['lunch', 'dinner'], [130, 220], ['redmeat', 'oily', 'refined', 'protein', 'spicy', 'beef'], 'tehari'),
  d('morog_polao', 'Morog polao', 'মোরগ পোলাও', ['lunch', 'dinner'], [220, 380], ['oily', 'refined', 'protein'], 'morog polao'),
  d('chicken_biryani', 'Chicken biryani', 'চিকেন বিরিয়ানি', ['lunch', 'dinner'], [180, 320], ['oily', 'refined', 'protein', 'spicy'], 'chicken biryani'),
  d('bhuna_khichuri', 'Bhuna khichuri with beef', 'ভুনা খিচুড়ি ও গরুর মাংস', ['lunch', 'dinner'], [200, 350], ['pulse', 'redmeat', 'oily', 'protein', 'beef'], 'bhuna khichuri'),
  d('chinese_set', 'Chinese set menu', 'চাইনিজ সেট মেনু', ['lunch', 'dinner'], [250, 450], ['oily', 'refined', 'protein', 'veg'], 'chinese restaurant'),
  d('chicken_soup', 'Thai chicken soup', 'থাই চিকেন স্যুপ', ['dinner', 'snacks'], [120, 250], ['protein', 'veg', 'light'], 'thai soup'),
  d('grill_naan', 'Grilled chicken with naan', 'গ্রিল চিকেন ও নান', ['dinner'], [220, 380], ['protein', 'refined'], 'grill chicken naan'),
  d('fried_chicken', 'Fried chicken meal', 'ফ্রাইড চিকেন', ['lunch', 'dinner', 'snacks'], [180, 350], ['fried', 'refined', 'protein'], 'fried chicken'),
  d('burger', 'Beef burger', 'বিফ বার্গার', ['lunch', 'dinner', 'snacks'], [180, 450], ['refined', 'redmeat', 'oily', 'protein', 'beef'], 'burger'),
  d('pizza', 'Pizza, shared', 'পিৎজা (ভাগ করে)', ['lunch', 'dinner'], [300, 700], ['oily', 'refined', 'processed'], 'pizza'),
  d('salad_bowl', 'Chicken salad bowl', 'চিকেন সালাদ বোল', ['lunch', 'dinner'], [220, 420], ['veg', 'protein', 'light'], 'salad'),
  d('noodles', 'Fried noodles', 'ফ্রাইড নুডলস', ['lunch', 'dinner', 'snacks'], [140, 260], ['oily', 'refined'], 'noodles'),
  d('shawarma', 'Chicken shawarma', 'চিকেন শর্মা', ['snacks', 'dinner'], [130, 220], ['refined', 'protein', 'oily'], 'shawarma'),
  d('haleem', 'Haleem', 'হালিম', ['snacks', 'dinner'], [80, 200], ['pulse', 'redmeat', 'oily', 'protein', 'spicy'], 'haleem'),

  // Snacks and street food
  d('fuchka', 'Fuchka', 'ফুচকা', ['snacks'], [60, 120], ['fried', 'pulse', 'spicy', 'vegetarian'], 'fuchka'),
  d('chotpoti', 'Chotpoti', 'চটপটি', ['snacks'], [50, 100], ['pulse', 'spicy', 'vegetarian'], 'chotpoti'),
  d('jhalmuri', 'Jhalmuri', 'ঝালমুড়ি', ['snacks'], [20, 50], ['light', 'spicy', 'vegetarian'], 'jhalmuri'),
  d('boot_muri', 'Boot-muri (chickpeas and puffed rice)', 'বুট-মুড়ি', ['snacks'], [30, 60], ['pulse', 'light', 'spicy', 'vegetarian'], 'boot muri'),
  d('singara', 'Singara, 2 pieces', 'সিঙ্গারা (২টি)', ['snacks', 'breakfast'], [20, 40], ['fried', 'refined', 'vegetarian'], 'singara'),
  d('dal_puri', 'Dal puri, 2 pieces', 'ডাল পুরি (২টি)', ['snacks'], [20, 40], ['fried', 'refined', 'pulse', 'vegetarian'], 'dal puri'),
  d('momo', 'Steamed chicken momo', 'চিকেন মোমো', ['snacks', 'dinner'], [140, 240], ['protein', 'refined', 'light'], 'momo'),
  d('egg_roll', 'Egg roll', 'ডিম রোল', ['snacks'], [50, 110], ['oily', 'refined', 'protein'], 'egg roll'),
  d('bhapa_pitha', 'Bhapa pitha', 'ভাপা পিঠা', ['snacks', 'breakfast'], [15, 40], ['sugar', 'light', 'sweet', 'vegetarian'], 'bhapa pitha'),
  d('fruit_plate', 'Fruit plate', 'ফলের প্লেট', ['snacks', 'breakfast'], [60, 150], ['fruit', 'light', 'sweet', 'vegetarian'], 'fruit shop'),
  d('daab', 'Green coconut water', 'ডাবের পানি', ['snacks'], [80, 150], ['fruit', 'light', 'vegetarian'], 'daab green coconut'),
  d('lassi', 'Lassi', 'লাচ্ছি', ['snacks'], [60, 130], ['dairy', 'sugar', 'sweet', 'vegetarian'], 'lassi'),
  d('mishti_doi', 'Mishti doi', 'মিষ্টি দই', ['snacks'], [40, 90], ['dairy', 'sugar', 'sweet', 'vegetarian'], 'mishti doi'),
  d('tea_biscuit', 'Tea and biscuits', 'চা ও বিস্কুট', ['snacks', 'breakfast'], [15, 40], ['sugar', 'refined', 'light', 'sweet', 'vegetarian'], 'tea stall'),
  d('sugarcane', 'Sugarcane juice', 'আখের রস', ['snacks'], [20, 50], ['sugar', 'sweet', 'vegetarian'], 'sugarcane juice'),
]

export interface Area {
  id: string
  name: Text
}

export const AREAS: Area[] = [
  { id: 'dhanmondi', name: { en: 'Dhanmondi', bn: 'ধানমন্ডি' } },
  { id: 'mirpur', name: { en: 'Mirpur', bn: 'মিরপুর' } },
  { id: 'uttara', name: { en: 'Uttara', bn: 'উত্তরা' } },
  { id: 'gulshan', name: { en: 'Gulshan', bn: 'গুলশান' } },
  { id: 'banani', name: { en: 'Banani', bn: 'বনানী' } },
  { id: 'mohammadpur', name: { en: 'Mohammadpur', bn: 'মোহাম্মদপুর' } },
  { id: 'bashundhara', name: { en: 'Bashundhara', bn: 'বসুন্ধরা' } },
  { id: 'motijheel', name: { en: 'Motijheel', bn: 'মতিঝিল' } },
  { id: 'farmgate', name: { en: 'Farmgate', bn: 'ফার্মগেট' } },
  { id: 'old_dhaka', name: { en: 'Old Dhaka', bn: 'পুরান ঢাকা' } },
  { id: 'badda', name: { en: 'Badda', bn: 'বাড্ডা' } },
  { id: 'khilgaon', name: { en: 'Khilgaon', bn: 'খিলগাঁও' } },
  { id: 'shahbagh', name: { en: 'Shahbagh', bn: 'শাহবাগ' } },
  { id: 'tejgaon', name: { en: 'Tejgaon', bn: 'তেজগাঁও' } },
  { id: 'mohakhali', name: { en: 'Mohakhali', bn: 'মহাখালী' } },
]

export function findArea(id: string | null | undefined): Area | undefined {
  return AREAS.find((a) => a.id === id)
}
