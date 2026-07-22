/* Preset chores the parent can assign, plus the icon choices for a custom one.
   Ported from the prototype's task library, localized so a preset lands on the
   kid's Today screen in their language. Each preset carries the age band it
   suits, so the Assign wizard can lead with chores that fit the chosen child
   (the app already stores every kid's age — this puts it to work). */
import type { IconName } from "@/icons";
import type { Localized } from "./types";

export interface LibraryTask {
  key: string;
  icon: IconName;
  title: Localized;
  stars: number;
  /** Suitable age band, inclusive: [min, max]. */
  ages: [number, number];
}

export const TASK_LIBRARY: LibraryTask[] = [
  { key: "plate", icon: "plate", stars: 1, ages: [4, 15], title: { en: "Clear your plate", hi: "अपनी प्लेट उठाओ", kn: "ನಿನ್ನ ತಟ್ಟೆ ಎತ್ತು", ta: "உன் தட்டை எடு", te: "నీ ప్లేటు తీయి" } },
  { key: "bottle", icon: "bottle", stars: 1, ages: [6, 15], title: { en: "Fill the water bottles", hi: "पानी की बोतलें भरो", kn: "ನೀರಿನ ಬಾಟಲಿ ತುಂಬಿಸು", ta: "தண்ணீர் பாட்டில் நிரப்பு", te: "నీళ్ళ సీసాలు నింపు" } },
  { key: "tulsi", icon: "plant", stars: 1, ages: [4, 15], title: { en: "Water the tulsi", hi: "तुलसी को पानी दो", kn: "ತುಳಸಿಗೆ ನೀರು ಹಾಕು", ta: "துளசிக்கு தண்ணீர் ஊற்று", te: "తులసికి నీళ్ళు పోయి" } },
  { key: "socks", icon: "socks", stars: 2, ages: [7, 15], title: { en: "Fold the clothes", hi: "कपड़े तह करो", kn: "ಬಟ್ಟೆ ಮಡಚು", ta: "துணி மடி", te: "బట్టలు మడత పెట్టు" } },
  { key: "table", icon: "table", stars: 2, ages: [7, 15], title: { en: "Set the dinner table", hi: "खाने की मेज़ लगाओ", kn: "ಊಟದ ಮೇಜು ಸಿದ್ಧಪಡಿಸು", ta: "சாப்பாட்டு மேசை தயார் செய்", te: "భోజనం బల్ల సర్దు" } },
  { key: "shoes", icon: "shoes", stars: 2, ages: [6, 15], title: { en: "Tidy the shoe rack", hi: "जूते ठीक से रखो", kn: "ಚಪ್ಪಲಿ ಜೋಡಿಸು", ta: "செருப்பை ஒழுங்கு செய்", te: "చెప్పులు సర్దు" } },
  { key: "pet", icon: "pet", stars: 2, ages: [8, 15], title: { en: "Feed the pet", hi: "पालतू को खाना दो", kn: "ಸಾಕುಪ್ರಾಣಿಗೆ ಊಟ ಹಾಕು", ta: "செல்லப்பிராணிக்கு உணவு கொடு", te: "పెంపుడు జంతువుకు తిండి పెట్టు" } },
  { key: "bag", icon: "bag", stars: 1, ages: [5, 15], title: { en: "Pack your school bag", hi: "स्कूल बैग लगाओ", kn: "ಶಾಲಾ ಬ್ಯಾಗ್ ಜೋಡಿಸು", ta: "பள்ளிப் பை தயார் செய்", te: "స్కూల్ బ్యాగ్ సర్దు" } },
  { key: "room", icon: "broom", stars: 3, ages: [10, 15], title: { en: "Tidy your room", hi: "कमरा साफ़ करो", kn: "ನಿನ್ನ ಕೋಣೆ ಸ್ವಚ್ಛ ಮಾಡು", ta: "உன் அறையை சுத்தம் செய்", te: "నీ గది శుభ్రం చేయి" } },
];

/** Does a preset suit this child's age? */
export function fitsAge(task: LibraryTask, age: number): boolean {
  return age >= task.ages[0] && age <= task.ages[1];
}

/** Icons a parent can pick for a custom chore or a new reward. */
export const CUSTOM_ICONS: IconName[] = [
  "starTask", "plate", "plant", "socks", "bottle", "table",
  "shoes", "pet", "bag", "broom", "diya", "screen", "meal", "kite", "moon", "movie", "ticket",
];
