// Dhaka areas and Metro Rail (MRT Line 6) stations used by city trips and Food.
//
// Area points are APPROXIMATE centres, good enough for distance estimates,
// not for navigation. Station chainage (km from Uttara North) is approximate
// except Agargaon (11.73 km) and Motijheel (20.10 km), which are published.

import type { Text } from './cities'

export interface Area {
  id: string
  name: Text
  lat: number
  lon: number
}

export const AREAS: Area[] = [
  { id: 'dhanmondi', name: { en: 'Dhanmondi', bn: 'ধানমন্ডি' }, lat: 23.7461, lon: 90.3742 },
  { id: 'mohammadpur', name: { en: 'Mohammadpur', bn: 'মোহাম্মদপুর' }, lat: 23.7662, lon: 90.3589 },
  { id: 'mirpur', name: { en: 'Mirpur 10', bn: 'মিরপুর ১০' }, lat: 23.8069, lon: 90.3687 },
  { id: 'mirpur1', name: { en: 'Mirpur 1', bn: 'মিরপুর ১' }, lat: 23.7953, lon: 90.3537 },
  { id: 'uttara', name: { en: 'Uttara', bn: 'উত্তরা' }, lat: 23.87, lon: 90.395 },
  { id: 'airport', name: { en: 'Airport', bn: 'এয়ারপোর্ট' }, lat: 23.8433, lon: 90.4 },
  { id: 'gulshan', name: { en: 'Gulshan', bn: 'গুলশান' }, lat: 23.788, lon: 90.415 },
  { id: 'banani', name: { en: 'Banani', bn: 'বনানী' }, lat: 23.7937, lon: 90.4066 },
  { id: 'bashundhara', name: { en: 'Bashundhara', bn: 'বসুন্ধরা' }, lat: 23.818, lon: 90.433 },
  { id: 'badda', name: { en: 'Badda', bn: 'বাড্ডা' }, lat: 23.7807, lon: 90.4267 },
  { id: 'rampura', name: { en: 'Rampura', bn: 'রামপুরা' }, lat: 23.7612, lon: 90.4207 },
  { id: 'mohakhali', name: { en: 'Mohakhali', bn: 'মহাখালী' }, lat: 23.7781, lon: 90.4006 },
  { id: 'tejgaon', name: { en: 'Tejgaon', bn: 'তেজগাঁও' }, lat: 23.764, lon: 90.399 },
  { id: 'shyamoli', name: { en: 'Shyamoli', bn: 'শ্যামলী' }, lat: 23.7742, lon: 90.3654 },
  { id: 'farmgate', name: { en: 'Farmgate', bn: 'ফার্মগেট' }, lat: 23.7577, lon: 90.3899 },
  { id: 'kawran_bazar', name: { en: 'Kawran Bazar', bn: 'কারওয়ান বাজার' }, lat: 23.7512, lon: 90.3932 },
  { id: 'shahbagh', name: { en: 'Shahbagh', bn: 'শাহবাগ' }, lat: 23.7389, lon: 90.3958 },
  { id: 'azimpur', name: { en: 'Azimpur', bn: 'আজিমপুর' }, lat: 23.727, lon: 90.386 },
  { id: 'malibagh', name: { en: 'Malibagh', bn: 'মালিবাগ' }, lat: 23.7485, lon: 90.4123 },
  { id: 'khilgaon', name: { en: 'Khilgaon', bn: 'খিলগাঁও' }, lat: 23.7516, lon: 90.4255 },
  { id: 'motijheel', name: { en: 'Motijheel', bn: 'মতিঝিল' }, lat: 23.733, lon: 90.4172 },
  { id: 'old_dhaka', name: { en: 'Old Dhaka', bn: 'পুরান ঢাকা' }, lat: 23.714, lon: 90.406 },
  { id: 'jatrabari', name: { en: 'Jatrabari', bn: 'যাত্রাবাড়ী' }, lat: 23.7104, lon: 90.434 },
]

export function findArea(id: string | null | undefined): Area | undefined {
  return AREAS.find((a) => a.id === id)
}

export interface Station {
  id: string
  name: Text
  lat: number
  lon: number
  /** Approximate km from Uttara North along the line. */
  km: number
}

/** MRT Line 6, north to south. */
export const METRO_STATIONS: Station[] = [
  { id: 'uttara_north', name: { en: 'Uttara North', bn: 'উত্তরা উত্তর' }, lat: 23.8696, lon: 90.3672, km: 0 },
  { id: 'uttara_center', name: { en: 'Uttara Center', bn: 'উত্তরা সেন্টার' }, lat: 23.8597, lon: 90.3655, km: 1.2 },
  { id: 'uttara_south', name: { en: 'Uttara South', bn: 'উত্তরা দক্ষিণ' }, lat: 23.8452, lon: 90.3634, km: 2.6 },
  { id: 'pallabi', name: { en: 'Pallabi', bn: 'পল্লবী' }, lat: 23.8263, lon: 90.3644, km: 5.0 },
  { id: 'mirpur11', name: { en: 'Mirpur 11', bn: 'মিরপুর ১১' }, lat: 23.819, lon: 90.3653, km: 6.0 },
  { id: 'mirpur10', name: { en: 'Mirpur 10', bn: 'মিরপুর ১০' }, lat: 23.807, lon: 90.3685, km: 7.0 },
  { id: 'kazipara', name: { en: 'Kazipara', bn: 'কাজীপাড়া' }, lat: 23.7978, lon: 90.3723, km: 8.0 },
  { id: 'shewrapara', name: { en: 'Shewrapara', bn: 'শেওড়াপাড়া' }, lat: 23.7906, lon: 90.3755, km: 9.0 },
  { id: 'agargaon', name: { en: 'Agargaon', bn: 'আগারগাঁও' }, lat: 23.7781, lon: 90.38, km: 11.73 },
  { id: 'bijoy_sarani', name: { en: 'Bijoy Sarani', bn: 'বিজয় সরণি' }, lat: 23.7652, lon: 90.3875, km: 13.0 },
  { id: 'farmgate', name: { en: 'Farmgate', bn: 'ফার্মগেট' }, lat: 23.7577, lon: 90.3903, km: 14.0 },
  { id: 'kawran_bazar', name: { en: 'Kawran Bazar', bn: 'কারওয়ান বাজার' }, lat: 23.7512, lon: 90.3932, km: 15.0 },
  { id: 'shahbagh', name: { en: 'Shahbagh', bn: 'শাহবাগ' }, lat: 23.7393, lon: 90.3956, km: 16.3 },
  { id: 'dhaka_university', name: { en: 'Dhaka University', bn: 'ঢাকা বিশ্ববিদ্যালয়' }, lat: 23.7336, lon: 90.399, km: 17.3 },
  { id: 'secretariat', name: { en: 'Bangladesh Secretariat', bn: 'বাংলাদেশ সচিবালয়' }, lat: 23.7302, lon: 90.4073, km: 18.6 },
  { id: 'motijheel', name: { en: 'Motijheel', bn: 'মতিঝিল' }, lat: 23.7276, lon: 90.4195, km: 20.1 },
]
