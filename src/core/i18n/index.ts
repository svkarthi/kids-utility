export type SupportedLocale = 'en' | 'ta';

/**
 * Segments text into user-perceived grapheme clusters without splitting Tamil
 * combining vowel signs (e.g., பூ -> ['பூ'], மீன் -> ['மீ', 'ன்'], மரம் -> ['ம', 'ர', 'ம்']).
 */
export function segmentGraphemes(text: string, locale: SupportedLocale = 'ta'): string[] {
  if (!text) return [];
  const intlAny = Intl as unknown as {
    Segmenter?: new (
      loc?: string,
      opts?: { granularity: 'grapheme' },
    ) => { segment: (input: string) => Iterable<{ segment: string }> };
  };
  if (typeof intlAny.Segmenter === 'function') {
    const seg = new intlAny.Segmenter(locale, { granularity: 'grapheme' });
    return Array.from(seg.segment(text), (item) => item.segment);
  }

  // Offline fallback regex for Tamil base letters + combining marks (U+0B82..U+0BCD, U+0BD7)
  const clusters: string[] = [];
  const chars = Array.from(text);
  for (const ch of chars) {
    const cp = ch.codePointAt(0) ?? 0;
    const isCombining =
      (cp >= 0x0b82 && cp <= 0x0b83) ||
      (cp >= 0x0bbe && cp <= 0x0bcd) ||
      cp === 0x0bd7 ||
      (cp >= 0x0300 && cp <= 0x036f);
    if (isCombining && clusters.length > 0) {
      clusters[clusters.length - 1] += ch;
    } else {
      clusters.push(ch);
    }
  }
  return clusters;
}

const STRINGS: Record<SupportedLocale, Record<string, string>> = {
  en: {
    'app.title': 'Kids Utility',
    'home.welcome': 'Welcome, Explorer!',
    'home.subtitle': 'Pick an adventure to play, build, and discover offline.',
    'home.continue': 'Continue',
    'home.suggested': 'Suggested for You',
    'home.allAdventures': 'All Adventures',
    'home.searchPlaceholder': 'Search adventures…',
    'home.house': 'Dream House',
    'home.garage': 'Garage',
    'home.digAndDrive': 'Dig & Drive',
    'home.coins': 'Coins',
    'home.stars': 'Stars',
    'home.playingNow': 'Playing now',
    'home.tapToPlay': 'Tap to play',
    'common.home': 'Home',
    'common.back': 'Back',
    'common.retry': 'Try Again',
    'common.confirm': 'Confirm',
    'common.cancel': 'Cancel',
    'common.buy': 'Get It',
    'common.owned': 'Owned',
    'common.equip': 'Use',
    'common.equipped': 'Active',
    'common.undo': 'Undo',
    'common.reset': 'Reset',
    'common.play': 'Play',
    'common.replay': 'Play Again',
    'common.hint': 'Show me',
    'common.hear': 'Hear',
    'common.greatJob': 'Great job!',
    'common.tryAgain': 'Let us look closely and try again.',
    'common.restTitle': 'Time for a little break!',
    'common.restBody': 'Your progress is saved safely. Ask a grown-up to add more time.',
    'adv.island-builders': 'Island Builders',
    'adv.wild-wonders': 'Wild Wonders',
    'adv.town-trails': 'Town Trails',
    'adv.mega-builders': 'Mega Builders',
    'adv.pirate-treasure': "Pirate's Treasure",
    'adv.chola-kingdom': 'Chola Kingdom',
    'adv.robot-factory': 'Robot Factory',
    'adv.secret-agents': 'Secret Agents',
    'adv.galaxy-explorers': 'Galaxy Explorers',
    'adv.happy-farm': 'Happy Farm',
    'adv.mini-tycoon': 'Mini Tycoon',
    'adv.magic-studio': 'Magic Studio',
    'adv.turbo-racers': 'Turbo Racers',
    'yard.title': 'Construction Yard',
    'yard.modeDrive': 'Drive',
    'yard.modeFront': 'Front Shovel',
    'yard.modeRear': 'Rear Digger',
    'yard.scoop': 'Scoop',
    'yard.dump': 'Dump',
    'yard.horn': 'Horn',
    'yard.lights': 'Lights',
    'yard.cameraThird': 'Outside View',
    'yard.cameraCabin': 'Cabin View',
    'yard.refill': 'Refill Sand',
    'yard.resetVehicle': 'Reset Machine',
    'yard.playground': 'Build a Playground',
    'parent.title': 'Parent Dashboard',
    'parent.today': 'Today',
    'parent.week': 'Last 7 Days',
    'parent.stillLearning': 'Still learning about this',
    'parent.activeMinutes': 'Active minutes',
    'parent.independent': 'Independent',
    'parent.supported': 'Supported',
    'parent.language': 'Instruction Language',
    'parent.playLimit': 'Session Limit',
    'parent.dailyLimit': 'Daily Limit',
    'parent.off': 'Off',
  },
  ta: {
    'app.title': 'குழந்தைகள் உலகம்',
    'home.welcome': 'வாருங்கள், ஆய்வாளரே!',
    'home.subtitle': 'விளையாட, உருவாக்க மற்றும் கண்டறிய ஒரு சாகசத்தைத் தேர்ந்தெடுக்கவும்.',
    'home.continue': 'தொடரவும்',
    'home.suggested': 'உங்களுக்கான பரிந்துரைகள்',
    'home.allAdventures': 'அனைத்து சாகசங்களும்',
    'home.searchPlaceholder': 'சாகசங்களைத் தேடுங்கள்…',
    'home.house': 'கனவு இல்லம்',
    'home.garage': 'வண்டி நிலையம்',
    'home.digAndDrive': 'தோண்டு & ஓட்டு',
    'home.coins': 'நாணயங்கள்',
    'home.stars': 'நட்சத்திரங்கள்',
    'home.playingNow': 'இப்போது விளையாடுகிறார்',
    'home.tapToPlay': 'தொடவும்',
    'common.home': 'முகப்பு',
    'common.back': 'பின்செல்',
    'common.retry': 'மீண்டும் முயற்சி',
    'common.confirm': 'உறுதிப்படுத்து',
    'common.cancel': 'ரத்து செய்',
    'common.buy': 'பெறுக',
    'common.owned': 'உங்களிடம் உள்ளது',
    'common.equip': 'பயன்படுத்து',
    'common.equipped': 'செயலில்',
    'common.undo': 'பின்வாங்கு',
    'common.reset': 'மீட்டமை',
    'common.play': 'விளையாடு',
    'common.replay': 'மீண்டும் விளையாடு',
    'common.hint': 'காட்டுக',
    'common.hear': 'கேள்',
    'common.greatJob': 'மிக நன்று!',
    'common.tryAgain': 'கவனமாகப் பார்த்து மீண்டும் முயற்சிக்கலாம்.',
    'common.restTitle': 'சிறு ஓய்வு நேரம்!',
    'common.restBody': 'உங்கள் முன்னேற்றம் பாதுகாப்பாக சேமிக்கப்பட்டது.',
    'adv.island-builders': 'தீவு சிற்பிகள்',
    'adv.wild-wonders': 'இயற்கை அதிசயங்கள்',
    'adv.town-trails': 'நகரப் பாதைகள்',
    'adv.mega-builders': 'பெரும் கட்டுமானம்',
    'adv.pirate-treasure': 'கடற்கொள்ளை புதையல்',
    'adv.chola-kingdom': 'சோழர் பேரரசு',
    'adv.robot-factory': 'ரோபோ தொழிற்சாலை',
    'adv.secret-agents': 'ரகசிய ஆய்வாளர்கள்',
    'adv.galaxy-explorers': 'விண்வெளி பயணிகள்',
    'adv.happy-farm': 'மகிழ்ச்சிப் பண்ணை',
    'adv.mini-tycoon': 'சிறு அங்காடி',
    'adv.magic-studio': 'மாயக் கலைக்கூடம்',
    'adv.turbo-racers': 'வேகப் பந்தயம்',
    'yard.title': 'கட்டுமானத் தளம்',
    'yard.modeDrive': 'ஓட்டு',
    'yard.modeFront': 'முன் மண்வெட்டி',
    'yard.modeRear': 'பின் தோண்டி',
    'yard.scoop': 'அள்ளு',
    'yard.dump': 'கொட்டு',
    'yard.horn': 'ஒலிப்பான்',
    'yard.lights': 'விளக்கு',
    'yard.cameraThird': 'வெளிப் பார்வை',
    'yard.cameraCabin': 'உள்ளே பார்வை',
    'yard.refill': 'மணல் நிரப்பு',
    'yard.resetVehicle': 'வண்டி மீட்டமை',
    'yard.playground': 'விளையாட்டுத் திடல்',
    'parent.title': 'பெற்றோர் பலகை',
    'parent.today': 'இன்று',
    'parent.week': 'கடந்த 7 நாட்கள்',
    'parent.stillLearning': 'இன்னும் கற்றுக்கொண்டிருக்கிறார்',
    'parent.activeMinutes': 'விளையாடிய நிமிடங்கள்',
    'parent.independent': 'தனியாகச் செய்தது',
    'parent.supported': 'உதவியுடன் செய்தது',
    'parent.language': 'வழிகாட்டுதல் மொழி',
    'parent.playLimit': 'அமர்வு வரம்பு',
    'parent.dailyLimit': 'தினசரி வரம்பு',
    'parent.off': 'இல்லை',
  },
};

export function t(key: string, locale: SupportedLocale = 'en'): string {
  return STRINGS[locale]?.[key] ?? STRINGS.en[key] ?? key;
}

export function getAllTranslationKeys(): string[] {
  return Object.keys(STRINGS.en);
}

export function hasCompleteTranslationParity(): { ok: boolean; missingInTa: string[] } {
  const enKeys = Object.keys(STRINGS.en);
  const missingInTa = enKeys.filter((k) => !STRINGS.ta[k]);
  return { ok: missingInTa.length === 0, missingInTa };
}
