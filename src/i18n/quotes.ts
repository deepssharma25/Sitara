/* Fun, Tara-voiced lines sprinkled through the kid screens. One is picked per
   context and rotates **daily**, so the app feels alive without flickering as
   you tap around (the pick is stable within a day).

   Tone: warm, playful, never nagging. Praise effort, not perfection — a chore
   app for kids should never feel like a boss. `{name}` = the kid's first name.

   ⚠️ Same caveat as strings.ts: have a native speaker review the humour. */
import type { LangCode } from "./languages";

export type QuoteContext = "today" | "wallet" | "shop" | "garden" | "celebrate";

type QuoteSet = Record<QuoteContext, string[]>;

const en: QuoteSet = {
  today: [
    "Small quests, big shine. Let's go, {name}! ✦",
    "One chore now, and the day is yours, {name}.",
    "Every star started as a tiny sparkle. Yours too, {name}!",
    "You don't have to be perfect — just be here, {name}. ✦",
  ],
  wallet: [
    "You earned every single one of these, {name}. ✦",
    "Stars saved are adventures waiting, {name}!",
    "Look at that pile! Somebody's been busy. ✦",
  ],
  shop: [
    "Pick something that makes you grin, {name}!",
    "Stars buy fun, never money things — that's the rule ✦",
    "Dream big, {name}. The kite is waiting.",
  ],
  garden: [
    "Every star grows your garden — new lands await, {name}!",
    "Little by little, a tiny seed becomes a jungle, {name}. ✦",
    "Your garden remembers every good deed, {name}.",
  ],
  celebrate: [
    "Hooray! Tara is doing a happy spin ✦",
    "That's the good stuff, {name}!",
    "Superstar behaviour detected 🌟",
  ],
};

const hi: QuoteSet = {
  today: [
    "छोटे काम, बड़ी चमक। चलो {name}! ✦",
    "एक काम अभी, फिर पूरा दिन तुम्हारा, {name}।",
    "हर सितारा एक छोटी चिंगारी से शुरू होता है — तुम्हारा भी, {name}!",
    "परफ़ेक्ट नहीं, बस कोशिश करो, {name}। ✦",
  ],
  wallet: [
    "ये सारे तुमने खुद कमाए हैं, {name}। ✦",
    "जमा सितारे मतलब आने वाली मस्ती, {name}!",
    "वाह, कितने सारे! कोई तो बहुत मेहनती है ✦",
  ],
  shop: [
    "वो चुनो जिससे तुम्हारी हँसी छूटे, {name}!",
    "सितारों से मस्ती मिलती है, पैसे नहीं — यही नियम है ✦",
    "बड़े सपने देखो, {name}। पतंग इंतज़ार कर रही है।",
  ],
  garden: [
    "हर सितारे से बगीचा बढ़ता है — नई दुनिया इंतज़ार में, {name}!",
    "धीरे-धीरे छोटा बीज जंगल बन जाता है, {name}। ✦",
    "तुम्हारा बगीचा हर अच्छा काम याद रखता है, {name}।",
  ],
  celebrate: [
    "वाह! Tara खुशी से घूम रही है ✦",
    "यही तो चाहिए था, {name}!",
    "सुपरस्टार वाली बात है 🌟",
  ],
};

const kn: QuoteSet = {
  today: [
    "ಸಣ್ಣ ಕೆಲಸ, ದೊಡ್ಡ ಹೊಳಪು. ನಡಿ {name}! ✦",
    "ಈಗ ಒಂದು ಕೆಲಸ, ಆಮೇಲೆ ಇಡೀ ದಿನ ನಿನ್ನದೇ, {name}.",
    "ಪ್ರತಿ ನಕ್ಷತ್ರವೂ ಸಣ್ಣ ಕಿಡಿಯಿಂದಲೇ ಶುರು — ನಿನ್ನದೂ ಸಹ, {name}!",
    "ಪರಿಪೂರ್ಣ ಆಗಬೇಕಿಲ್ಲ, ಪ್ರಯತ್ನ ಸಾಕು, {name}. ✦",
  ],
  wallet: [
    "ಇವೆಲ್ಲವನ್ನೂ ನೀನೇ ಗಳಿಸಿದ್ದು, {name}. ✦",
    "ಕೂಡಿಟ್ಟ ನಕ್ಷತ್ರ ಅಂದ್ರೆ ಮುಂದಿನ ಮಜಾ, {name}!",
    "ಎಷ್ಟೊಂದು! ಯಾರೋ ತುಂಬಾ ಶ್ರಮ ಪಟ್ಟಿದ್ದಾರೆ ✦",
  ],
  shop: [
    "ನಿನಗೆ ನಗು ತರಿಸೋದನ್ನ ಆರಿಸು, {name}!",
    "ನಕ್ಷತ್ರ ಮಜಾ ಕೊಡುತ್ತೆ, ಹಣ ಅಲ್ಲ — ಇದೇ ನಿಯಮ ✦",
    "ದೊಡ್ಡ ಕನಸು ಕಾಣು, {name}. ಗಾಳಿಪಟ ಕಾಯ್ತಿದೆ.",
  ],
  garden: [
    "ಪ್ರತಿ ನಕ್ಷತ್ರವೂ ತೋಟ ಬೆಳೆಸುತ್ತೆ — ಹೊಸ ಲೋಕ ಕಾಯುತ್ತಿದೆ, {name}!",
    "ನಿಧಾನವಾಗಿ ಸಣ್ಣ ಬೀಜ ಕಾಡಾಗುತ್ತೆ, {name}. ✦",
    "ನಿನ್ನ ತೋಟ ಪ್ರತಿ ಒಳ್ಳೆಯ ಕೆಲಸ ನೆನಪಿಟ್ಟುಕೊಳ್ಳುತ್ತೆ, {name}.",
  ],
  celebrate: [
    "ಭೇಷ್! Tara ಖುಷಿಯಲ್ಲಿ ಗಿರಗಿರ ತಿರುಗ್ತಿದ್ದಾಳೆ ✦",
    "ಇದೇ ಬೇಕಿತ್ತು, {name}!",
    "ಸೂಪರ್‌ಸ್ಟಾರ್ ಕೆಲಸ 🌟",
  ],
};

const ta: QuoteSet = {
  today: [
    "சின்ன வேலை, பெரிய பளபளப்பு. வா {name}! ✦",
    "இப்போ ஒரு வேலை, அப்புறம் நாள் முழுக்க உன்னோடது, {name}.",
    "ஒவ்வொரு நட்சத்திரமும் சின்ன தீப்பொறியில் தான் ஆரம்பம் — உன்னோடதும், {name}!",
    "சரியா செய்யணும்னு இல்ல, முயற்சி பண்ணா போதும், {name}. ✦",
  ],
  wallet: [
    "இதெல்லாம் நீயே சம்பாதிச்சது, {name}. ✦",
    "சேமிச்ச நட்சத்திரம்னா வர்ற மகிழ்ச்சி, {name}!",
    "எவ்ளோ இருக்கு! யாரோ ரொம்ப உழைச்சிருக்காங்க ✦",
  ],
  shop: [
    "உனக்கு சிரிப்பு வர்றத தேர்ந்தெடு, {name}!",
    "நட்சத்திரம் மகிழ்ச்சி தரும், பணம் இல்ல — இதுதான் விதி ✦",
    "பெரிசா கனவு காணு, {name}. காத்தாடி காத்திருக்கு.",
  ],
  garden: [
    "ஒவ்வொரு நட்சத்திரமும் தோட்டத்தை வளர்க்கும் — புதிய உலகம் காத்திருக்கு, {name}!",
    "கொஞ்சம் கொஞ்சமா சின்ன விதை காடா மாறும், {name}. ✦",
    "உன் தோட்டம் ஒவ்வொரு நல்ல வேலையையும் நினைவில் வெச்சிருக்கு, {name}.",
  ],
  celebrate: [
    "அருமை! Tara சந்தோஷத்துல சுத்துறா ✦",
    "இதுதான் வேணும், {name}!",
    "சூப்பர்ஸ்டார் வேலை 🌟",
  ],
};

const te: QuoteSet = {
  today: [
    "చిన్న పనులు, పెద్ద మెరుపు. పద {name}! ✦",
    "ఇప్పుడు ఒక పని, ఆ తర్వాత రోజంతా నీదే, {name}.",
    "ప్రతి నక్షత్రం చిన్న మెరుపుతోనే మొదలు — నీదీ అంతే, {name}!",
    "పర్ఫెక్ట్ కానక్కర్లేదు, ప్రయత్నం చాలు, {name}. ✦",
  ],
  wallet: [
    "వీటన్నింటినీ నువ్వే సంపాదించావు, {name}. ✦",
    "దాచిన నక్షత్రాలంటే రాబోయే సరదా, {name}!",
    "ఎన్ని ఉన్నాయో! ఎవరో బాగా కష్టపడ్డారు ✦",
  ],
  shop: [
    "నీకు నవ్వు తెప్పించేది ఎంచుకో, {name}!",
    "నక్షత్రాలు సరదా ఇస్తాయి, డబ్బు కాదు — ఇదే నియమం ✦",
    "పెద్ద కల కను, {name}. గాలిపటం ఎదురుచూస్తోంది.",
  ],
  garden: [
    "ప్రతి నక్షత్రం తోటను పెంచుతుంది — కొత్త లోకాలు ఎదురు చూస్తున్నాయి, {name}!",
    "మెల్లగా చిన్న విత్తనం అడవి అవుతుంది, {name}. ✦",
    "నీ తోట ప్రతి మంచి పనిని గుర్తుంచుకుంటుంది, {name}.",
  ],
  celebrate: [
    "అద్భుతం! Tara సంతోషంతో గిరగిర తిరుగుతోంది ✦",
    "ఇదే కావాలి, {name}!",
    "సూపర్‌స్టార్ పని 🌟",
  ],
};

export const QUOTES: Record<LangCode, QuoteSet> = { en, hi, kn, ta, te };

/** Day number since epoch — rotates the pick once a day. */
export function daySeed(): number {
  return Math.floor(Date.now() / 86_400_000);
}

/** Pick a quote for a context, stable for the whole day. */
export function pickQuote(lang: LangCode, context: QuoteContext, offset = 0): string {
  const set = QUOTES[lang]?.[context]?.length ? QUOTES[lang][context] : QUOTES.en[context];
  return set[(daySeed() + offset) % set.length];
}
