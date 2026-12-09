import { PhoneIcon } from '../components/Icons'
import { useLang } from '../lib/i18n'

const COPY = {
  en: {
    title: 'About Bachai',
    what: 'Bachai compares your everyday choices (how to travel, what to eat) on cost, time, safety or health, and comfort, then recommends one and tells you why.',
    howTitle: 'How it decides',
    how: 'Each option gets a score from 0 to 1 on every factor, compared with the other options on screen. Your priority (Balanced, Cheapest, Fastest, Safest or Healthiest) sets how much each factor counts. The ranking is plain arithmetic, so the same search always gives the same answer.',
    dataTitle: 'Where the numbers come from',
    data: 'This first version uses estimated fares, travel times and dish prices, and every one is labelled as an estimate. Checked prices from operators, menus and user reports arrive in the next phase.',
    cityTitle: 'Trips within Dhaka',
    city: 'Three fares follow published government rates: CNG meters (Tk 40 for the first 2 km, Tk 12 per km after, Tk 2 per minute of waiting), city buses (Tk 2.70 per km, minimum Tk 10) and Metro Rail (Tk 5 per km, Tk 20 to Tk 100). CNG drivers often ask more than the meter, so Bachai shows the meter fare as the low end. Rickshaw and ride-share prices, and travel times in rush hour, normal hours and at night, are estimates. Distances are measured between area centres.',
    healthTitle: 'Health grades',
    health: 'Grades from A to E come from simple rules: points for vegetables, fruit, lentils and protein; points off for deep-frying, sugar, white flour and red meat. They are general nutrition information, not medical advice.',
    safetyTitle: 'Safety notes',
    safety: 'Safety notes describe the trip: time of day, season and mode. Bachai never labels an area or a group of people as dangerous.',
    privacyTitle: 'Your data',
    privacy: 'Saved items, hidden items and your language stay in this browser. Bachai has no account. When you report a price, it sends only the item, the price, your app language and a random code made on this phone (used to stop spam). "Use my location" works on the phone; your position is never stored or sent.',
    communityTitle: 'Prices from people',
    community: 'Reports are checked by a person before they count. Once an item has at least three approved reports from the last 120 days, Bachai shows the middle half of those prices and marks them as reports instead of an estimate.',
    code: 'Source code',
  },
  bn: {
    title: 'বাছাই সম্পর্কে',
    what: 'বাছাই আপনার প্রতিদিনের সিদ্ধান্ত (কিভাবে যাবেন, কী খাবেন) খরচ, সময়, নিরাপত্তা বা স্বাস্থ্য এবং আরামের ভিত্তিতে তুলনা করে, তারপর একটি সুপারিশ করে এবং কারণ জানায়।',
    howTitle: 'কিভাবে বাছাই করে',
    how: 'স্ক্রিনের অন্য বিকল্পগুলোর তুলনায় প্রতিটি বিকল্প প্রতিটি বিষয়ে ০ থেকে ১ পর্যন্ত নম্বর পায়। আপনার অগ্রাধিকার (ভারসাম্য, সবচেয়ে সস্তা, দ্রুত, নিরাপদ বা স্বাস্থ্যকর) ঠিক করে কোন বিষয়ের গুরুত্ব কতটা। হিসাবটি সরল অঙ্ক, তাই একই খোঁজে সবসময় একই উত্তর আসে।',
    dataTitle: 'সংখ্যাগুলো কোথা থেকে',
    data: 'এই প্রথম সংস্করণে ভাড়া, যাত্রার সময় ও খাবারের দাম আনুমানিক, এবং প্রতিটিতে “আনুমানিক” লেখা আছে। অপারেটর, মেন্যু ও ব্যবহারকারীদের থেকে যাচাই করা দাম পরের ধাপে আসবে।',
    cityTitle: 'ঢাকার ভেতরের যাত্রা',
    city: 'তিনটি ভাড়া সরকারি হার মেনে হিসাব করা: সিএনজি মিটার (প্রথম ২ কিমি ৪০ টাকা, এরপর প্রতি কিমি ১২ টাকা, অপেক্ষার প্রতি মিনিট ২ টাকা), সিটি বাস (প্রতি কিমি ২.৭০ টাকা, সর্বনিম্ন ১০ টাকা) এবং মেট্রো রেল (প্রতি কিমি ৫ টাকা, ২০ থেকে ১০০ টাকা)। সিএনজি চালকেরা প্রায়ই মিটারের চেয়ে বেশি চান, তাই বাছাই মিটার ভাড়াকে নিচের সীমা হিসেবে দেখায়। রিকশা ও রাইড শেয়ারের দাম এবং ভিড়ের সময়, স্বাভাবিক সময় ও রাতের যাত্রার সময় আনুমানিক। দূরত্ব এলাকার কেন্দ্র থেকে মাপা।',
    healthTitle: 'স্বাস্থ্য গ্রেড',
    health: 'A থেকে E গ্রেড সহজ নিয়মে আসে: সবজি, ফল, ডাল ও প্রোটিনে নম্বর বাড়ে; ডুবো তেলে ভাজা, চিনি, ময়দা ও লাল মাংসে নম্বর কমে। এটি সাধারণ পুষ্টি তথ্য, চিকিৎসা পরামর্শ নয়।',
    safetyTitle: 'নিরাপত্তা তথ্য',
    safety: 'নিরাপত্তা তথ্য যাত্রা নিয়ে: সময়, ঋতু ও যানবাহন। বাছাই কখনো কোনো এলাকা বা মানুষের দলকে বিপজ্জনক বলে না।',
    privacyTitle: 'আপনার তথ্য',
    privacy: 'সেভ করা ও লুকানো জিনিস এবং ভাষা এই ব্রাউজারেই থাকে। বাছাইয়ে কোনো অ্যাকাউন্ট নেই। দাম জানালে শুধু বিষয়টি, দাম, অ্যাপের ভাষা আর এই ফোনে তৈরি একটি এলোমেলো কোড (স্প্যাম ঠেকাতে) পাঠানো হয়। "আমার অবস্থান" ফোনেই কাজ করে; আপনার অবস্থান কখনো রাখা বা পাঠানো হয় না।',
    communityTitle: 'মানুষের জানানো দাম',
    community: 'প্রতিটি রিপোর্ট গণনায় আসার আগে একজন মানুষ যাচাই করেন। কোনো বিষয়ে গত ১২০ দিনে অন্তত তিনটি অনুমোদিত রিপোর্ট হলে, বাছাই সেই দামগুলোর মাঝের অংশ দেখায় এবং আনুমানিকের বদলে রিপোর্ট হিসেবে চিহ্নিত করে।',
    code: 'সোর্স কোড',
  },
}

export default function About() {
  const { lang, t } = useLang()
  const c = COPY[lang]
  return (
    <article className="mode about">
      <h1 className="question question-small">{c.title}</h1>
      <p className="lead">{c.what}</p>
      <h2>{c.howTitle}</h2>
      <p>{c.how}</p>
      <h2>{c.dataTitle}</h2>
      <p>{c.data}</p>
      <h2>{c.cityTitle}</h2>
      <p>{c.city}</p>
      <h2>{c.healthTitle}</h2>
      <p>{c.health}</p>
      <h2>{c.safetyTitle}</h2>
      <p>{c.safety}</p>
      <h2>{c.communityTitle}</h2>
      <p>{c.community}</p>
      <h2>{c.privacyTitle}</h2>
      <p>{c.privacy}</p>
      <a className="emergency" href="tel:999">
        <PhoneIcon /> {t('emergency')}
      </a>
      <p className="soft small">
        {c.code}: <a href="https://github.com/whiteSoulX/Bachai">github.com/whiteSoulX/Bachai</a>
      </p>
    </article>
  )
}
