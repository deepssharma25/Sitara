/* Seed data for the demo family — ported from the prototype's initial state.
   Used by the local mock repository, and by the Supabase SQL seed.
   Chore/reward names are localized; anything a parent types later exists only
   in the language they typed it in (see DEVELOPMENT.md). */
import type { ActivityEvent, Adult, Kid, Redemption, Reward, Task } from "./types";
import { last7Days } from "./insights";

export const DEMO_EMAIL = "family@sitara.app";

export const seedKids: Kid[] = [
  {
    id: "aarav",
    name: "Aarav",
    age: 8,
    avatar: "tiger",
    stars: 12,
    lifetime: 23,
    goalId: "outing",
    streak: 4,
    best: 6,
    weekMap: [false, true, true, true, true, false, false],
  },
  {
    id: "diya",
    name: "Diya",
    age: 12,
    avatar: "peacock",
    stars: 21,
    lifetime: 61,
    goalId: "movie",
    streak: 6,
    best: 9,
    weekMap: [true, true, true, true, true, true, false],
  },
];

export const seedAdults: Adult[] = [
  { id: "deeps", name: "Deeps", role: "parent", avatar: "monkey" },
  { id: "partner", name: "Partner", role: "parent", avatar: "panda" },
  { id: "dadi", name: "Dadi", role: "grandparent", avatar: "elephant" },
  { id: "anita", name: "Anita didi", role: "helper", avatar: "parrot" },
];

export const seedTasks: Task[] = [
  {
    id: "t1", kidId: "aarav", icon: "plant", stars: 1, freq: "repeats", days: [0, 1, 2, 3, 4, 5, 6], state: "pending",
    title: { en: "Water the tulsi", hi: "तुलसी को पानी दो", kn: "ತುಳಸಿಗೆ ನೀರು ಹಾಕು", ta: "துளசிக்கு தண்ணீர் ஊற்று", te: "తులసికి నీళ్ళు పోయి" },
  },
  {
    id: "t2", kidId: "aarav", icon: "pet", stars: 2, freq: "repeats", days: [0, 1, 2, 3, 4, 5, 6], state: "pending",
    title: { en: "Feed Simba", hi: "सिम्बा को खाना दो", kn: "ಸಿಂಬಾಗೆ ಊಟ ಹಾಕು", ta: "சிம்பாவுக்கு உணவு கொடு", te: "సింబాకు తిండి పెట్టు" },
  },
  {
    id: "t3", kidId: "aarav", icon: "shoes", stars: 2, freq: "once", state: "redo",
    title: { en: "Tidy the shoe rack", hi: "जूते ठीक से रखो", kn: "ಚಪ್ಪಲಿ ಜೋಡಿಸು", ta: "செருப்பை ஒழுங்கு செய்", te: "చెప్పులు సర్దు" },
    redoNote: { en: "Two shoes are still outside", hi: "दो जूते अभी बाहर हैं", kn: "ಎರಡು ಚಪ್ಪಲಿ ಇನ್ನೂ ಹೊರಗಿದೆ", ta: "இரண்டு செருப்பு இன்னும் வெளியே", te: "రెండు చెప్పులు ఇంకా బయటే" },
  },
  {
    id: "t4", kidId: "aarav", icon: "plate", stars: 1, freq: "repeats", days: [0, 1, 2, 3, 4, 5, 6], state: "awaiting", minutesAgo: 25,
    title: { en: "Clear your plate", hi: "अपनी प्लेट उठाओ", kn: "ನಿನ್ನ ತಟ್ಟೆ ಎತ್ತು", ta: "உன் தட்டை எடு", te: "నీ ప్లేటు తీయి" },
  },
  {
    id: "t5", kidId: "aarav", icon: "bottle", stars: 1, freq: "repeats", days: [0, 1, 2, 3, 4, 5, 6], state: "awaiting", minutesAgo: 130,
    title: { en: "Fill the water bottles", hi: "पानी की बोतलें भरो", kn: "ನೀರಿನ ಬಾಟಲಿ ತುಂಬಿಸು", ta: "தண்ணீர் பாட்டில் நிரப்பு", te: "నీళ్ళ సీసాలు నింపు" },
  },
  {
    id: "t6", kidId: "diya", icon: "table", stars: 2, freq: "repeats", days: [0, 1, 2, 3, 4, 5, 6], state: "pending",
    title: { en: "Set the dinner table", hi: "खाने की मेज़ लगाओ", kn: "ಊಟದ ಮೇಜು ಸಿದ್ಧಪಡಿಸು", ta: "சாப்பாட்டு மேசை தயார் செய்", te: "భోజనం బల్ల సర్దు" },
  },
  {
    id: "t7", kidId: "diya", icon: "bag", stars: 1, freq: "repeats", days: [0, 1, 2, 3, 4, 5, 6], state: "pending",
    title: { en: "Pack your school bag", hi: "स्कूल बैग लगाओ", kn: "ಶಾಲಾ ಬ್ಯಾಗ್ ಜೋಡಿಸು", ta: "பள்ளிப் பை தயார் செய்", te: "స్కూల్ బ్యాగ్ సర్దు" },
  },
  {
    id: "t8", kidId: "diya", icon: "socks", stars: 2, freq: "repeats", days: [5, 6], state: "awaiting", minutesAgo: 40,
    title: { en: "Fold the laundry", hi: "कपड़े तह करो", kn: "ಬಟ್ಟೆ ಮಡಚು", ta: "துணி மடி", te: "బట్టలు మడత పెట్టు" },
  },
  {
    id: "t9", kidId: "diya", icon: "plant", stars: 1, freq: "repeats", days: [0, 1, 2, 3, 4, 5, 6], state: "verified", verifiedBy: "Anita didi",
    title: { en: "Water the balcony plants", hi: "बालकनी के पौधों को पानी दो", kn: "ಬಾಲ್ಕನಿ ಗಿಡಗಳಿಗೆ ನೀರು ಹಾಕು", ta: "பால்கனி செடிகளுக்கு தண்ணீர் ஊற்று", te: "బాల్కనీ మొక్కలకు నీళ్ళు పోయి" },
  },
  {
    id: "t10", kidId: "diya", icon: "diya", stars: 3, freq: "once", state: "verified", verifiedBy: "Dadi",
    title: { en: "Help Dadi with puja prep", hi: "दादी के साथ पूजा की तैयारी", kn: "ಅಜ್ಜಿಗೆ ಪೂಜೆ ತಯಾರಿಯಲ್ಲಿ ಸಹಾಯ", ta: "பாட்டிக்கு பூஜை தயாரிப்பில் உதவு", te: "నానమ్మకు పూజ ఏర్పాట్లలో సాయం" },
  },
];

export const seedRewards: Reward[] = [
  {
    id: "screen", icon: "screen", price: 10, limit: { count: 1, per: "day" },
    title: { en: "30 min extra screen time", hi: "30 मिनट एक्स्ट्रा स्क्रीन टाइम", kn: "30 ನಿಮಿಷ ಹೆಚ್ಚು ಸ್ಕ್ರೀನ್ ಟೈಮ್", ta: "30 நிமிடம் கூடுதல் ஸ்கிரீன் நேரம்", te: "30 నిమిషాలు అదనపు స్క్రీన్ టైమ్" },
  },
  {
    id: "meal", icon: "meal", price: 15, limit: { count: 1, per: "week" },
    title: { en: "Pick Sunday's special meal", hi: "संडे का खाना तुम चुनो", kn: "ಭಾನುವಾರದ ಊಟ ನೀನೇ ಆರಿಸು", ta: "ஞாயிறு உணவை நீ தேர்வு செய்", te: "ఆదివారం భోజనం నువ్వే ఎంచుకో" },
  },
  {
    id: "bedtime", icon: "moon", price: 12, limit: { count: 1, per: "week" },
    title: { en: "30 min later bedtime (Friday)", hi: "शुक्रवार को देर से सोना", kn: "ಶುಕ್ರವಾರ 30 ನಿಮಿಷ ತಡವಾಗಿ ಮಲಗು", ta: "வெள்ளிக்கிழமை 30 நிமிடம் தாமதமாக தூங்கு", te: "శుక్రవారం 30 నిమిషాలు ఆలస్యంగా నిద్ర" },
  },
  {
    id: "movie", icon: "movie", price: 18, limit: { count: 1, per: "week" },
    title: { en: "Movie night — your pick", hi: "मूवी नाइट — तुम्हारी पसंद", kn: "ಸಿನಿಮಾ ರಾತ್ರಿ — ನಿನ್ನ ಆಯ್ಕೆ", ta: "திரைப்பட இரவு — உன் தேர்வு", te: "సినిమా రాత్రి — నీ ఎంపిక" },
  },
  {
    id: "outing", icon: "kite", price: 25, limit: { count: 1, per: "month" },
    title: { en: "Choose the weekend outing", hi: "वीकेंड की सैर तुम चुनो", kn: "ವಾರಾಂತ್ಯದ ಸುತ್ತಾಟ ನೀನೇ ಆರಿಸು", ta: "வார இறுதி சுற்றுலா நீ தேர்வு செய்", te: "వారాంతం విహారం నువ్వే ఎంచుకో" },
  },
];

export const seedRedemptions: Redemption[] = [
  { id: "r1", kidId: "diya", rewardId: "meal", status: "pending", code: "SITA-4821", at: new Date().toISOString() },
];

/* A week of timestamped history, synthesised from each kid's weekMap so the
   demo's weekly view and per-child comparison have something to show on first
   load. Real events (from verifying chores) are appended on top of these. */
export function buildSeedActivity(kids: Kid[]): ActivityEvent[] {
  const days = last7Days();
  const events: ActivityEvent[] = [];
  let n = 0;
  for (const kid of kids) {
    kid.weekMap.forEach((active, i) => {
      if (!active) return;
      const at = new Date(days[i]);
      at.setHours(18, 30, 0, 0); // an evening cheer
      events.push({ id: `seed-ev-${n++}`, kidId: kid.id, type: "verified", at: at.toISOString(), stars: 1 });
    });
  }
  return events;
}

export const seedActivity: ActivityEvent[] = buildSeedActivity(seedKids);
