import type { AdventureCatalogue, AdventureMissionDef, InteractionType } from '../types';

function makeMission(
  adventureId: string,
  missionId: string,
  chapterId: string,
  skillId: string,
  title: string,
  tamilTitle: string,
  interactionType: InteractionType,
  variations: AdventureMissionDef['variations'],
  isChallenge = false,
): AdventureMissionDef {
  return {
    adventureId,
    missionId,
    contentVersion: 1,
    chapterId,
    skillId,
    prerequisites: [],
    title,
    tamilTitle,
    interactionType,
    isChallenge,
    variations,
  };
}

/**
 * All 10 new standalone adventures (6 missions each = 60 new story missions).
 * Together with the 36 existing + 15 expansion missions = 111 total story missions!
 */
export const NEW_ADVENTURES: AdventureCatalogue[] = [
  // 1. Mega Builders (M3)
  {
    id: 'mega-builders',
    route: 'MegaBuilders',
    slug: 'mega-builders',
    titleKey: 'adv.mega-builders',
    title: 'Mega Builders',
    shortTitle: 'Builders',
    tamilTitle: 'பெரும் கட்டுமானம்',
    description: 'Dig & drive the Backhoe, operate 8 machines and build a playground!',
    icon: 'excavator',
    tint: '#D97706',
    tintBg: '#FEF3C7',
    darkTintBg: '#78350F',
    trophyItemId: 'trophy:mega-builders',
    trophyLabel: 'Golden Crane Model',
    worldTheme: {
      skyColor: '#BAE6FD',
      groundColor: '#D97706',
      accentColor: '#FACC15',
      landmarkKind: 'builder-tower',
    },
    missions: [
      makeMission('mega-builders', 'mb-1', 'mb-ch1', 'spatial-shapes', 'Shape Yard', 'வடிவத் தளம்', 'block-support', [
        { id: 'mb1-a', prompt: 'Build a sturdy 3-block base with no floating pieces.', tamilPrompt: '3 கற்களால் உறுதியான அடித்தளம் அமைக்கவும்.', target: '3', tokens: ['Base L', 'Base M', 'Base R', 'Top M'], hint: 'Place blocks on the ground row first!' },
        { id: 'mb1-b', prompt: 'Build a 4-block step tower.', tamilPrompt: '4 கற்களால் கோபுரம் அமைக்கவும்.', target: '4', tokens: ['Base L', 'Base M', 'Base R', 'Top M'], hint: 'Support every top block underneath!' },
        { id: 'mb1-c', prompt: 'Stack a 5-block pyramid.', tamilPrompt: '5 கற்களால் பிரமிடு அமைக்கவும்.', target: '5', tokens: ['Base L', 'Base M', 'Base R', 'Top L', 'Top M'], hint: 'Put 3 on the bottom, then 2 on top!' },
      ]),
      makeMission('mega-builders', 'mb-2', 'mb-ch1', 'symmetry', 'Mirror Walls', 'கண்ணாடி சுவர்', 'block-support', [
        { id: 'mb2-a', prompt: 'Mirror the left wall on the right (4 blocks).', tamilPrompt: 'இடது சுவரை வலதுபுறம் அமைக்கவும்.', target: '4', tokens: ['Base L', 'Base R', 'Top L', 'Top R'], hint: 'Match both sides evenly!' },
        { id: 'mb2-b', prompt: 'Build two matching gate pillars (4 blocks).', tamilPrompt: 'இரண்டு சம தூண்கள் அமைக்கவும்.', target: '4', tokens: ['Base L', 'Base R', 'Top L', 'Top R'], hint: 'Two blocks on left, two on right.' },
        { id: 'mb2-c', prompt: 'Build a wide symmetrical wall (6 blocks).', tamilPrompt: 'அகலமான சம சுவர் அமைக்கவும்.', target: '6', tokens: ['Base L', 'Base M', 'Base R', 'Top L', 'Top M', 'Top R'], hint: 'Fill bottom row then top row!' },
      ]),
      makeMission('mega-builders', 'mb-3', 'mb-ch1', 'structural-support', 'Strong Towers', 'வலுவான கோபுரம்', 'block-support', [
        { id: 'mb3-a', prompt: 'Build a strong 5-block watchtower.', tamilPrompt: '5 கற்களால் கோபுரம் கட்டவும்.', target: '5', tokens: ['Base L', 'Base M', 'Base R', 'Top L', 'Top M'], hint: 'No floating blocks allowed!' },
        { id: 'mb3-b', prompt: 'Support the roof beam with 4 blocks.', tamilPrompt: '4 கற்களால் கூரை தாங்கவும்.', target: '4', tokens: ['Base L', 'Base R', 'Top L', 'Top R'], hint: 'Place columns under each side.' },
        { id: 'mb3-c', prompt: 'Build a twin tower (6 blocks).', tamilPrompt: '6 கற்களால் இரட்டை கோபுரம் கட்டவும்.', target: '6', tokens: ['Base L', 'Base M', 'Base R', 'Top L', 'Top M', 'Top R'], hint: 'Fill all ground slots first.' },
      ]),
      makeMission('mega-builders', 'mb-4', 'mb-ch2', 'engineering-load', 'Bridge Test', 'பாலச் சோதனை', 'block-support', [
        { id: 'mb4-a', prompt: 'Reinforce the bridge piers (4 blocks).', tamilPrompt: 'பாலத் தூண்களை வலுப்படுத்தவும்.', target: '4', tokens: ['Base L', 'Base R', 'Top L', 'Top R'], hint: 'Put piers under both ends.' },
        { id: 'mb4-b', prompt: 'Add center support (5 blocks).', tamilPrompt: 'நடுத் தூண் சேர்க்கவும்.', target: '5', tokens: ['Base L', 'Base M', 'Base R', 'Top L', 'Top R'], hint: 'Add Base M in the center!' },
        { id: 'mb4-c', prompt: 'Complete the heavy truck bridge (6 blocks).', tamilPrompt: 'லாரி செல்லும் பாலம் முடிக்கவும்.', target: '6', tokens: ['Base L', 'Base M', 'Base R', 'Top L', 'Top M', 'Top R'], hint: 'Fill every support slot!' },
      ]),
      makeMission('mega-builders', 'mb-5', 'mb-ch2', 'machines', 'Wheel Workshop', 'சக்கர பட்டறை', 'order-sequence', [
        { id: 'mb5-a', prompt: 'Assemble the Backhoe: Chassis → Wheels → Shovel.', tamilPrompt: 'அடித்தளம் → சக்கரங்கள் → மண்வெட்டி.', target: 'Chassis|Wheels|Shovel', tokens: ['Shovel', 'Chassis', 'Wheels'], hint: 'Start with the Chassis!' },
        { id: 'mb5-b', prompt: 'Assemble the Crane: Base → Boom → Hook.', tamilPrompt: 'அடித்தளம் → கை → கொக்கி.', target: 'Base|Boom|Hook', tokens: ['Hook', 'Base', 'Boom'], hint: 'Start with the Base!' },
        { id: 'mb5-c', prompt: 'Assemble the Truck: Frame → Cabin → Tip Bed.', tamilPrompt: 'சட்டம் → அறை → தொட்டி.', target: 'Frame|Cabin|Tip Bed', tokens: ['Tip Bed', 'Frame', 'Cabin'], hint: 'Start with the Frame!' },
      ]),
      makeMission('mega-builders', 'mb-6', 'mb-ch2', 'town-planning', 'Build a Town', 'நகரம் கட்டுவோம்', 'block-support', [
        { id: 'mb6-a', prompt: 'Build the town hall (6 sturdy blocks).', tamilPrompt: '6 கற்களால் நகர மண்டபம் கட்டவும்.', target: '6', tokens: ['Base L', 'Base M', 'Base R', 'Top L', 'Top M', 'Top R'], hint: 'Build bottom row then top row!' },
        { id: 'mb6-b', prompt: 'Build the park pavilion (5 blocks).', tamilPrompt: '5 கற்களால் பூங்கா மண்டபம் கட்டவும்.', target: '5', tokens: ['Base L', 'Base M', 'Base R', 'Top L', 'Top R'], hint: 'Keep every top block supported!' },
        { id: 'mb6-c', prompt: 'Build the grand station (6 blocks).', tamilPrompt: '6 கற்களால் நிலையம் கட்டவும்.', target: '6', tokens: ['Base L', 'Base M', 'Base R', 'Top L', 'Top M', 'Top R'], hint: 'All 6 blocks make it complete!' },
      ], true),
    ],
  },

  // 2. Pirate's Treasure (English Phonics & Words)
  {
    id: 'pirate-treasure',
    route: 'PirateTreasure',
    slug: 'pirate-treasure',
    titleKey: 'adv.pirate-treasure',
    title: "Pirate's Treasure",
    shortTitle: 'Pirates',
    tamilTitle: 'கடற்கொள்ளை புதையல்',
    description: 'Sail coves, match letter sounds and unlock hidden treasure chests!',
    icon: 'treasure-chest',
    tint: '#0284C7',
    tintBg: '#E0F2FE',
    darkTintBg: '#0C4A6E',
    trophyItemId: 'trophy:pirate-treasure',
    trophyLabel: 'Miniature Pirate Ship',
    worldTheme: {
      skyColor: '#7DD3FC',
      groundColor: '#FDE68A',
      accentColor: '#0284C7',
      landmarkKind: 'pirate-cove',
      hasWater: true,
    },
    missions: [
      makeMission('pirate-treasure', 'pt-1', 'pt-ch1', 'phonics-sounds', 'Sound Cove', 'ஒலி வளைகுடா', 'tile-builder', [
        { id: 'pt1-a', prompt: 'Tap the letters to spell "cat".', tamilPrompt: '"cat" என்ற சொல்லை உருவாக்கவும்.', target: 'cat', tokens: ['t', 'c', 'a'], hint: 'c - a - t' },
        { id: 'pt1-b', prompt: 'Tap the letters to spell "sun".', tamilPrompt: '"sun" என்ற சொல்லை உருவாக்கவும்.', target: 'sun', tokens: ['n', 's', 'u'], hint: 's - u - n' },
        { id: 'pt1-c', prompt: 'Tap the letters to spell "hat".', tamilPrompt: '"hat" என்ற சொல்லை உருவாக்கவும்.', target: 'hat', tokens: ['a', 'h', 't'], hint: 'h - a - t' },
      ]),
      makeMission('pirate-treasure', 'pt-2', 'pt-ch1', 'word-pictures', 'Picture Pier', 'படத் துறைமுகம்', 'tile-builder', [
        { id: 'pt2-a', prompt: 'Build the word "dog".', tamilPrompt: '"dog" உருவாக்கவும்.', target: 'dog', tokens: ['g', 'd', 'o'], hint: 'd - o - g' },
        { id: 'pt2-b', prompt: 'Build the word "bus".', tamilPrompt: '"bus" உருவாக்கவும்.', target: 'bus', tokens: ['s', 'b', 'u'], hint: 'b - u - s' },
        { id: 'pt2-c', prompt: 'Build the word "cup".', tamilPrompt: '"cup" உருவாக்கவும்.', target: 'cup', tokens: ['p', 'c', 'u'], hint: 'c - u - p' },
      ]),
      makeMission('pirate-treasure', 'pt-3', 'pt-ch1', 'first-letter', 'First Letter', 'முதல் எழுத்து', 'tile-builder', [
        { id: 'pt3-a', prompt: 'Spell "map" for the pirate!', tamilPrompt: '"map" உருவாக்கவும்.', target: 'map', tokens: ['p', 'm', 'a'], hint: 'Starts with m!' },
        { id: 'pt3-b', prompt: 'Spell "net" for the boat!', tamilPrompt: '"net" உருவாக்கவும்.', target: 'net', tokens: ['t', 'n', 'e'], hint: 'Starts with n!' },
        { id: 'pt3-c', prompt: 'Spell "gem" in the cave!', tamilPrompt: '"gem" உருவாக்கவும்.', target: 'gem', tokens: ['m', 'g', 'e'], hint: 'Starts with g!' },
      ]),
      makeMission('pirate-treasure', 'pt-4', 'pt-ch2', 'duplicate-letters', 'Build a Word', 'சொல் அமைப்போம்', 'tile-builder', [
        { id: 'pt4-a', prompt: 'Spell "book" (use both "o" tiles!).', tamilPrompt: '"book" உருவாக்கவும்.', target: 'book', tokens: ['k', 'o', 'b', 'o'], hint: 'b - o - o - k' },
        { id: 'pt4-b', prompt: 'Spell "moon" (two "o" tiles!).', tamilPrompt: '"moon" உருவாக்கவும்.', target: 'moon', tokens: ['n', 'o', 'm', 'o'], hint: 'm - o - o - n' },
        { id: 'pt4-c', prompt: 'Spell "tree" (two "e" tiles!).', tamilPrompt: '"tree" உருவாக்கவும்.', target: 'tree', tokens: ['e', 'r', 't', 'e'], hint: 't - r - e - e' },
      ]),
      makeMission('pirate-treasure', 'pt-5', 'pt-ch2', 'short-sentences', 'Lost Sentence', 'தொலைந்த வாக்கியம்', 'order-sequence', [
        { id: 'pt5-a', prompt: 'Arrange: The | red | boat.', tamilPrompt: 'வரிசையில் வைக்கவும்: The | red | boat.', target: 'The|red|boat', tokens: ['boat', 'The', 'red'], hint: 'Start with "The"!' },
        { id: 'pt5-b', prompt: 'Arrange: A | big | chest.', tamilPrompt: 'வரிசையில் வைக்கவும்: A | big | chest.', target: 'A|big|chest', tokens: ['chest', 'A', 'big'], hint: 'Start with "A"!' },
        { id: 'pt5-c', prompt: 'Arrange: My | gold | star.', tamilPrompt: 'வரிசையில் வைக்கவும்: My | gold | star.', target: 'My|gold|star', tokens: ['star', 'My', 'gold'], hint: 'Start with "My"!' },
      ]),
      makeMission('pirate-treasure', 'pt-6', 'pt-ch2', 'treasure-clue', 'Treasure Map', 'புதையல் வரைபடம்', 'tile-builder', [
        { id: 'pt6-a', prompt: 'Unlock the chest: spell "ship"!', tamilPrompt: '"ship" உருவாக்கவும்!', target: 'ship', tokens: ['p', 'i', 's', 'h'], hint: 's - h - i - p' },
        { id: 'pt6-b', prompt: 'Unlock the chest: spell "gold"!', tamilPrompt: '"gold" உருவாக்கவும்!', target: 'gold', tokens: ['d', 'l', 'g', 'o'], hint: 'g - o - l - d' },
        { id: 'pt6-c', prompt: 'Unlock the chest: spell "star"!', tamilPrompt: '"star" உருவாக்கவும்!', target: 'star', tokens: ['r', 'a', 's', 't'], hint: 's - t - a - r' },
      ], true),
    ],
  },

  // 3. Chola Kingdom (Tamil Letters & Graphemes)
  {
    id: 'chola-kingdom',
    route: 'CholaKingdom',
    slug: 'chola-kingdom',
    titleKey: 'adv.chola-kingdom',
    title: 'Chola Kingdom',
    shortTitle: 'Chola',
    tamilTitle: 'சோழர் பேரரசு',
    description: 'Explore palace scrolls, Tamil uyir & uyirmei letters and royal words!',
    icon: 'crown-outline',
    tint: '#B45309',
    tintBg: '#FFEDD5',
    darkTintBg: '#7C2D12',
    trophyItemId: 'trophy:chola-kingdom',
    trophyLabel: 'Bronze-Style Elephant',
    worldTheme: {
      skyColor: '#FDE68A',
      groundColor: '#D97706',
      accentColor: '#9A3412',
      landmarkKind: 'chola-gopuram',
    },
    missions: [
      makeMission('chola-kingdom', 'ck-1', 'ck-ch1', 'tamil-uyir', 'Palace Sounds', 'அரண்மனை ஒலிகள்', 'tile-builder', [
        { id: 'ck1-a', prompt: 'Order the first 3 uyir letters: அ ஆ இ', tamilPrompt: 'முதல் 3 உயிர் எழுத்துகள்: அ ஆ இ', target: 'அஆஇ', tokens: ['இ', 'அ', 'ஆ'], hint: 'அ முதலில் வரும்!' },
        { id: 'ck1-b', prompt: 'Order uyir letters: ஈ உ ஊ', tamilPrompt: 'வரிசையில் வைக்கவும்: ஈ உ ஊ', target: 'ஈஉஊ', tokens: ['ஊ', 'ஈ', 'உ'], hint: 'ஈ - உ - ஊ' },
        { id: 'ck1-c', prompt: 'Order uyir letters: எ ஏ ஐ', tamilPrompt: 'வரிசையில் வைக்கவும்: எ ஏ ஐ', target: 'எஏஐ', tokens: ['ஐ', 'எ', 'ஏ'], hint: 'எ - ஏ - ஐ' },
      ]),
      makeMission('chola-kingdom', 'ck-2', 'ck-ch1', 'tamil-grapheme', 'Letter Garden', 'எழுத்துத் தோட்டம்', 'tile-builder', [
        { id: 'ck2-a', prompt: 'Build "பூ" (flower — one grapheme!).', tamilPrompt: '"பூ" உருவாக்கவும்.', target: 'பூ', tokens: ['பூ', 'பா', 'பி'], hint: 'Tap பூ!' },
        { id: 'ck2-b', prompt: 'Build "கை" (hand).', tamilPrompt: '"கை" உருவாக்கவும்.', target: 'கை', tokens: ['கை', 'கா', 'கி'], hint: 'Tap கை!' },
        { id: 'ck2-c', prompt: 'Build "தீ" (fire).', tamilPrompt: '"தீ" உருவாக்கவும்.', target: 'தீ', tokens: ['தீ', 'தா', 'து'], hint: 'Tap தீ!' },
      ]),
      makeMission('chola-kingdom', 'ck-3', 'ck-ch1', 'tamil-scrolls', 'Matching Scrolls', 'ஓலைச்சுவடிகள்', 'tile-builder', [
        { id: 'ck3-a', prompt: 'Build "மீன்" (fish).', tamilPrompt: '"மீன்" உருவாக்கவும்.', target: 'மீன்', tokens: ['ன்', 'மீ'], hint: 'மீ + ன் = மீன்' },
        { id: 'ck3-b', prompt: 'Build "பால்" (milk).', tamilPrompt: '"பால்" உருவாக்கவும்.', target: 'பால்', tokens: ['ல்', 'பா'], hint: 'பா + ல் = பால்' },
        { id: 'ck3-c', prompt: 'Build "கல்" (stone).', tamilPrompt: '"கல்" உருவாக்கவும்.', target: 'கல்', tokens: ['ல்', 'க'], hint: 'க + ல் = கல்' },
      ]),
      makeMission('chola-kingdom', 'ck-4', 'ck-ch2', 'tamil-words', 'Village Words', 'ஊர் சொற்கள்', 'tile-builder', [
        { id: 'ck4-a', prompt: 'Assemble "மரம்" (tree).', tamilPrompt: '"மரம்" உருவாக்கவும்.', target: 'மரம்', tokens: ['ம்', 'ம', 'ர'], hint: 'ம + ர + ம் = மரம்' },
        { id: 'ck4-b', prompt: 'Assemble "பழம்" (fruit).', tamilPrompt: '"பழம்" உருவாக்கவும்.', target: 'பழம்', tokens: ['ம்', 'ப', 'ழ'], hint: 'ப + ழ + ம் = பழம்' },
        { id: 'ck4-c', prompt: 'Assemble "நிலா" (moon).', tamilPrompt: '"நிலா" உருவாக்கவும்.', target: 'நிலா', tokens: ['லா', 'நி'], hint: 'நி + லா = நிலா' },
      ]),
      makeMission('chola-kingdom', 'ck-5', 'ck-ch2', 'tamil-messages', 'Temple Messages', 'கோவில் செய்திகள்', 'tile-builder', [
        { id: 'ck5-a', prompt: 'Build "அம்மா" (mother).', tamilPrompt: '"அம்மா" உருவாக்கவும்.', target: 'அம்மா', tokens: ['மா', 'அ', 'ம்'], hint: 'அ + ம் + மா' },
        { id: 'ck5-b', prompt: 'Build "அப்பா" (father).', tamilPrompt: '"அப்பா" உருவாக்கவும்.', target: 'அப்பா', tokens: ['பா', 'அ', 'ப்'], hint: 'அ + ப் + பா' },
        { id: 'ck5-c', prompt: 'Build "தமிழ்" (Tamil).', tamilPrompt: '"தமிழ்" உருவாக்கவும்.', target: 'தமிழ்', tokens: ['ழ்', 'த', 'மி'], hint: 'த + மி + ழ்' },
      ]),
      makeMission('chola-kingdom', 'ck-6', 'ck-ch2', 'tamil-library', 'Royal Library', 'அரச நூலகம்', 'tile-builder', [
        { id: 'ck6-a', prompt: 'Restore scroll: "யானை" (elephant).', tamilPrompt: '"யானை" உருவாக்கவும்.', target: 'யானை', tokens: ['னை', 'யா'], hint: 'யா + னை = யானை' },
        { id: 'ck6-b', prompt: 'Restore scroll: "மயில்" (peacock).', tamilPrompt: '"மயில்" உருவாக்கவும்.', target: 'மயில்', tokens: ['ல்', 'ம', 'யி'], hint: 'ம + யி + ல்' },
        { id: 'ck6-c', prompt: 'Restore scroll: "கப்பல்" (ship).', tamilPrompt: '"கப்பல்" உருவாக்கவும்.', target: 'கப்பல்', tokens: ['ல்', 'க', 'ப்', 'ப'], hint: 'க + ப் + ப + ல்' },
      ], true),
    ],
  },

  // 4. Robot Factory (Visual Coding & Logic)
  {
    id: 'robot-factory',
    route: 'RobotFactory',
    slug: 'robot-factory',
    titleKey: 'adv.robot-factory',
    title: 'Robot Factory',
    shortTitle: 'Robots',
    tamilTitle: 'ரோபோ தொழிற்சாலை',
    description: 'Guide friendly robots with visual commands, turns and repeats!',
    icon: 'robot-outline',
    tint: '#4F46E5',
    tintBg: '#E0E7FF',
    darkTintBg: '#312E81',
    trophyItemId: 'trophy:robot-factory',
    trophyLabel: 'Glowing Robot Lamp',
    worldTheme: {
      skyColor: '#C7D2FE',
      groundColor: '#475569',
      accentColor: '#38BDF8',
      landmarkKind: 'robot-arch',
    },
    missions: [
      makeMission('robot-factory', 'rf-1', 'rf-ch1', 'sequence-steps', 'Wake the Robot', 'ரோபோவை எழுப்பு', 'robot-commands', [
        { id: 'rf1-a', prompt: 'Move the robot 2 steps east to the glowing pad.', tamilPrompt: 'ரோபோவை 2 அடிகள் முன் நகர்த்தவும்.', target: '2,0', tokens: ['forward', 'left', 'right'], hint: 'Tap Forward twice!' },
        { id: 'rf1-b', prompt: 'Move the robot 3 steps east.', tamilPrompt: '3 அடிகள் முன் நகர்த்தவும்.', target: '3,0', tokens: ['forward', 'repeat2'], hint: 'Forward, Forward, Forward!' },
        { id: 'rf1-c', prompt: 'Move 2 steps using Repeat!', tamilPrompt: 'திரும்பச் செய் மூலம் 2 அடிகள் நகர்த்தவும்.', target: '2,0', tokens: ['forward', 'repeat2'], hint: 'Forward then Repeat!' },
      ]),
      makeMission('robot-factory', 'rf-2', 'rf-ch1', 'turns', 'Turn the Corner', 'மூலையில் திரும்பு', 'robot-commands', [
        { id: 'rf2-a', prompt: 'Go 1 step east, turn right, then 1 step south.', tamilPrompt: 'முன், வலது திரும்பு, முன்.', target: '1,1', tokens: ['forward', 'right', 'left'], hint: 'Forward → Right → Forward' },
        { id: 'rf2-b', prompt: 'Go 2 east, turn right, 1 south.', tamilPrompt: '2 முன், வலது, 1 முன்.', target: '2,1', tokens: ['forward', 'right', 'left'], hint: 'Forward, Forward, Right, Forward' },
        { id: 'rf2-c', prompt: 'Reach (1, 2) around the corner.', tamilPrompt: '(1,2) இலக்கை அடையவும்.', target: '1,2', tokens: ['forward', 'right', 'repeat2'], hint: 'Forward → Right → Forward → Forward' },
      ]),
      makeMission('robot-factory', 'rf-3', 'rf-ch1', 'parcel-pickup', 'Parcel Route', 'பார்சல் பாதை', 'robot-commands', [
        { id: 'rf3-a', prompt: 'Step to (1,0), Pick Up parcel, step to (2,0).', tamilPrompt: 'பார்சலை எடுத்து (2,0) சேரவும்.', target: '2,0|parcel:1,0', tokens: ['forward', 'pickup', 'right'], hint: 'Forward → Pick Up → Forward' },
        { id: 'rf3-b', prompt: 'Pick up at (1,0) and deliver to (1,1).', tamilPrompt: 'பார்சலை (1,1) இடத்தில் சேர்க்கவும்.', target: '1,1|parcel:1,0', tokens: ['forward', 'pickup', 'right'], hint: 'Forward → Pick Up → Right → Forward' },
        { id: 'rf3-c', prompt: 'Pick up at (2,0) and deliver to (3,0).', tamilPrompt: 'பார்சலை (3,0) சேர்க்கவும்.', target: '3,0|parcel:2,0', tokens: ['forward', 'pickup', 'repeat2'], hint: 'Forward → Forward → Pick Up → Forward' },
      ]),
      makeMission('robot-factory', 'rf-4', 'rf-ch2', 'loops', 'Repeat Tunnel', 'சுழல் சுரங்கம்', 'robot-commands', [
        { id: 'rf4-a', prompt: 'Cross the 3-tile tunnel using Repeat!', tamilPrompt: 'சுரங்கத்தைக் கடக்கவும்.', target: '3,0', tokens: ['forward', 'repeat2'], hint: 'Forward → Repeat → Forward' },
        { id: 'rf4-b', prompt: 'Cross the 4-tile tunnel.', tamilPrompt: '4 கட்டம் கடக்கவும்.', target: '4,0', tokens: ['forward', 'repeat2'], hint: 'Forward → Repeat → Repeat → Repeat' },
        { id: 'rf4-c', prompt: 'Turn and cross (2,2).', tamilPrompt: '(2,2) அடையவும்.', target: '2,2', tokens: ['forward', 'right', 'repeat2'], hint: 'Go 2 east, turn right, go 2 south!' },
      ]),
      makeMission('robot-factory', 'rf-5', 'rf-ch2', 'obstacles', 'Sensor Gate', 'உணரி கதவு', 'robot-commands', [
        { id: 'rf5-a', prompt: 'Go around the crate at (1,0) to reach (2,1).', tamilPrompt: 'பெட்டியைத் தவிர்த்து (2,1) அடையவும்.', target: '2,1|obs:1,0', tokens: ['forward', 'right', 'left'], hint: 'Turn Right first, go down, turn Left, go 2 east!' },
        { id: 'rf5-b', prompt: 'Avoid (1,1) and reach (2,1).', tamilPrompt: '(1,1) தவிர்த்து (2,1) சேரவும்.', target: '2,1|obs:1,1', tokens: ['forward', 'right', 'left'], hint: 'Go 2 east, turn Right, 1 south!' },
        { id: 'rf5-c', prompt: 'Avoid (2,0) and reach (2,1).', tamilPrompt: '(2,0) தவிர்த்து (2,1) சேரவும்.', target: '2,1|obs:2,0', tokens: ['forward', 'right', 'left'], hint: '1 east, Right, 1 south, Left, 1 east!' },
      ]),
      makeMission('robot-factory', 'rf-6', 'rf-ch2', 'rescue-workshop', 'Rescue Workshop', 'பட்டறை மீட்பு', 'robot-commands', [
        { id: 'rf6-a', prompt: 'Pick up gear at (1,0), avoid (2,0), reach (2,1).', tamilPrompt: 'கருவி எடுத்து (2,1) சேரவும்.', target: '2,1|parcel:1,0|obs:2,0', tokens: ['forward', 'pickup', 'right', 'left'], hint: 'Forward → Pick Up → Right → Forward → Left → Forward' },
        { id: 'rf6-b', prompt: 'Pick up battery at (1,1) and reach (2,1).', tamilPrompt: 'மின்கலம் எடுத்து (2,1) சேரவும்.', target: '2,1|parcel:1,1', tokens: ['forward', 'pickup', 'right', 'left'], hint: 'Forward → Right → Forward → Pick Up → Left → Forward' },
        { id: 'rf6-c', prompt: 'Deliver power cell from (2,0) to (2,2).', tamilPrompt: '(2,0) இருந்து (2,2) சேர்க்கவும்.', target: '2,2|parcel:2,0', tokens: ['forward', 'pickup', 'right', 'repeat2'], hint: '2 east, Pick Up, Right, 2 south!' },
      ], true),
    ],
  },

  // 5. Secret Agents (Memory & Pattern Deduction)
  {
    id: 'secret-agents',
    route: 'SecretAgents',
    slug: 'secret-agents',
    titleKey: 'adv.secret-agents',
    title: 'Secret Agents',
    shortTitle: 'Agents',
    tamilTitle: 'ரகசிய ஆய்வாளர்கள்',
    description: 'Spot clues, remember sequences and solve friendly museum mysteries!',
    icon: 'magnify-scan',
    tint: '#7C3AED',
    tintBg: '#EDE9FE',
    darkTintBg: '#4C1D95',
    trophyItemId: 'trophy:secret-agents',
    trophyLabel: 'Golden Magnifier',
    worldTheme: {
      skyColor: '#DDD6FE',
      groundColor: '#334155',
      accentColor: '#A855F7',
      landmarkKind: 'mystery-vault',
    },
    missions: [
      makeMission('secret-agents', 'sa-1', 'sa-ch1', 'visual-memory', 'Missing Object', 'காணாத பொருள்', 'clue-board', [
        { id: 'sa1-a', prompt: 'Recall the 2 items shown: Key → Hat.', tamilPrompt: 'நினைவுகூர்க: சாவி → தொப்பி.', target: 'Key|Hat', tokens: ['Hat', 'Key', 'Cup'], hint: 'Key first, then Hat!' },
        { id: 'sa1-b', prompt: 'Recall: Lantern → Compass.', tamilPrompt: 'விளக்கு → திசைகாட்டி.', target: 'Lantern|Compass', tokens: ['Compass', 'Lantern', 'Book'], hint: 'Lantern first!' },
        { id: 'sa1-c', prompt: 'Recall: Crown → Ring → Map.', tamilPrompt: 'கிரீடம் → மோதிரம் → வரைபடம்.', target: 'Crown|Ring|Map', tokens: ['Map', 'Crown', 'Ring'], hint: 'Crown, Ring, Map!' },
      ]),
      makeMission('secret-agents', 'sa-2', 'sa-ch1', 'pattern-trail', 'Colour Trail', 'வண்ணப் பாதை', 'clue-board', [
        { id: 'sa2-a', prompt: 'Follow the shape+colour code: Red Circle → Blue Square.', tamilPrompt: 'சிவப்பு வட்டம் → நீல சதுரம்.', target: 'Red Circle|Blue Square', tokens: ['Blue Square', 'Red Circle', 'Yellow Star'], hint: 'Red Circle first!' },
        { id: 'sa2-b', prompt: 'Repeat code: Green Triangle → Yellow Star → Green Triangle.', tamilPrompt: 'பச்சை முக்கோணம் → மஞ்சள் நட்சத்திரம் → பச்சை முக்கோணம்.', target: 'Green Triangle|Yellow Star|Green Triangle', tokens: ['Yellow Star', 'Green Triangle', 'Green Triangle'], hint: 'Triangle, Star, Triangle!' },
        { id: 'sa2-c', prompt: 'Code: Blue Square → Yellow Star → Red Circle.', tamilPrompt: 'நீல சதுரம் → மஞ்சள் நட்சத்திரம் → சிவப்பு வட்டம்.', target: 'Blue Square|Yellow Star|Red Circle', tokens: ['Red Circle', 'Blue Square', 'Yellow Star'], hint: 'Start with Blue Square!' },
      ]),
      makeMission('secret-agents', 'sa-3', 'sa-ch1', 'sound-sequence', 'Sound Sequence', 'ஒலி வரிசை', 'clue-board', [
        { id: 'sa3-a', prompt: 'Repeat the rhythm: Drum → Bell → Chime.', tamilPrompt: 'மேளம் → மணி → சலங்கை.', target: 'Drum|Bell|Chime', tokens: ['Chime', 'Drum', 'Bell'], hint: 'Drum starts the beat!' },
        { id: 'sa3-b', prompt: 'Repeat: Clap → Whistle → Drum.', tamilPrompt: 'கைதட்டல் → விசில் → மேளம்.', target: 'Clap|Whistle|Drum', tokens: ['Drum', 'Clap', 'Whistle'], hint: 'Clap comes first!' },
        { id: 'sa3-c', prompt: 'Repeat: Bell → Chime → Bell.', tamilPrompt: 'மணி → சலங்கை → மணி.', target: 'Bell|Chime|Bell', tokens: ['Chime', 'Bell', 'Bell'], hint: 'Bell, Chime, Bell!' },
      ]),
      makeMission('secret-agents', 'sa-4', 'sa-ch2', 'odd-one-out', 'Odd One Out', 'வேறுபட்டது எது', 'clue-board', [
        { id: 'sa4-a', prompt: 'Pick the 1 item that is NOT a fruit: Car.', tamilPrompt: 'பழம் அல்லாததைத் தேர்ந்தெடுக்கவும்: Car.', target: 'Car', tokens: ['Apple', 'Car', 'Mango'], hint: 'Apple and Mango are fruits — Car drives!' },
        { id: 'sa4-b', prompt: 'Pick the 1 item that flies: Bird.', tamilPrompt: 'பறப்பதைத் தேர்ந்தெடுக்கவும்: Bird.', target: 'Bird', tokens: ['Fish', 'Turtle', 'Bird'], hint: 'Only the Bird has wings!' },
        { id: 'sa4-c', prompt: 'Pick the 1 round shape: Ball.', tamilPrompt: 'உருண்டையானதைத் தேர்ந்தெடுக்கவும்: Ball.', target: 'Ball', tokens: ['Box', 'Ball', 'Book'], hint: 'Ball rolls!' },
      ]),
      makeMission('secret-agents', 'sa-5', 'sa-ch2', 'deduction', 'Clue Board', 'துப்புப் பலகை', 'clue-board', [
        { id: 'sa5-a', prompt: 'Clue: Small + Yellow + Has Wings → Canary.', tamilPrompt: 'சிறிய + மஞ்சள் + சிறகு → Canary.', target: 'Canary', tokens: ['Elephant', 'Canary', 'Frog'], hint: 'Canary is small, yellow, and has wings!' },
        { id: 'sa5-b', prompt: 'Clue: Lives in Water + Has Shell → Turtle.', tamilPrompt: 'நீரில் வாழும் + ஓடு உள்ளது → Turtle.', target: 'Turtle', tokens: ['Turtle', 'Cat', 'Owl'], hint: 'Turtle carries a shell!' },
        { id: 'sa5-c', prompt: 'Clue: Tall + Spots + Eats Leaves → Giraffe.', tamilPrompt: 'உயரமான + புள்ளிகள் + இலை → Giraffe.', target: 'Giraffe', tokens: ['Rabbit', 'Giraffe', 'Duck'], hint: 'Giraffe has a long neck!' },
      ]),
      makeMission('secret-agents', 'sa-6', 'sa-ch2', 'museum-mystery', 'Museum Mystery', 'அருங்காட்சியக மர்மம்', 'clue-board', [
        { id: 'sa6-a', prompt: 'Match Exhibit → Owner: Golden Flute → Musician.', tamilPrompt: 'தங்க புல்லாங்குழல் → இசைக்கலைஞர்.', target: 'Golden Flute|Musician', tokens: ['Musician', 'Golden Flute', 'Baker'], hint: 'Golden Flute belongs to the Musician!' },
        { id: 'sa6-b', prompt: 'Match Exhibit → Owner: Star Telescope → Astronomer.', tamilPrompt: 'தொலைநோக்கி → வானியலாளர்.', target: 'Star Telescope|Astronomer', tokens: ['Astronomer', 'Star Telescope', 'Driver'], hint: 'Astronomer uses the telescope!' },
        { id: 'sa6-c', prompt: 'Match Exhibit → Owner: Ancient Vase → Potter.', tamilPrompt: 'பழைய குடுவை → குயவர்.', target: 'Ancient Vase|Potter', tokens: ['Potter', 'Ancient Vase', 'Pilot'], hint: 'Potter crafts vases!' },
      ], true),
    ],
  },

  // 6. Galaxy Explorers (Space & Planets)
  {
    id: 'galaxy-explorers',
    route: 'GalaxyExplorers',
    slug: 'galaxy-explorers',
    titleKey: 'adv.galaxy-explorers',
    title: 'Galaxy Explorers',
    shortTitle: 'Galaxy',
    tamilTitle: 'விண்வெளி பயணிகள்',
    description: 'Launch into space, line up planets and dock at Star Station!',
    icon: 'rocket-launch-outline',
    tint: '#6366F1',
    tintBg: '#E0E7FF',
    darkTintBg: '#1E1B4B',
    trophyItemId: 'trophy:galaxy-explorers',
    trophyLabel: 'Glowing Planet Mobile',
    worldTheme: {
      skyColor: '#0F172A',
      groundColor: '#312E81',
      accentColor: '#38BDF8',
      landmarkKind: 'planet-orbit',
      isSpace: true,
    },
    missions: [
      makeMission('galaxy-explorers', 'ge-1', 'ge-ch1', 'launch-sequence', 'Launch Pad', 'ஏவுதளம்', 'order-sequence', [
        { id: 'ge1-a', prompt: 'Countdown: 3 → 2 → 1 → Blast Off!', tamilPrompt: '3 → 2 → 1 → புறப்படு!', target: '3|2|1|Blast Off', tokens: ['Blast Off', '1', '3', '2'], hint: 'Count down from 3!' },
        { id: 'ge1-b', prompt: 'Check rocket: Helmet → Seatbelt → Launch.', tamilPrompt: 'தலைக்கவசம் → பட்டை → புறப்படு.', target: 'Helmet|Seatbelt|Launch', tokens: ['Launch', 'Helmet', 'Seatbelt'], hint: 'Put on Helmet first!' },
        { id: 'ge1-c', prompt: 'Fuel cells: Solar → Thruster → Orbit.', tamilPrompt: 'சூரிய → உந்தி → சுற்றுப்பாதை.', target: 'Solar|Thruster|Orbit', tokens: ['Orbit', 'Solar', 'Thruster'], hint: 'Start with Solar power!' },
      ]),
      makeMission('galaxy-explorers', 'ge-2', 'ge-ch1', 'planet-order', 'Planet Line', 'கோள் வரிசை', 'order-sequence', [
        { id: 'ge2-a', prompt: 'Inner planets from Sun: Mercury → Venus → Earth.', tamilPrompt: 'புதன் → வெள்ளி → பூமி.', target: 'Mercury|Venus|Earth', tokens: ['Earth', 'Mercury', 'Venus'], hint: 'Mercury is closest to the Sun!' },
        { id: 'ge2-b', prompt: 'Next planets: Earth → Mars → Jupiter.', tamilPrompt: 'பூமி → செவ்வாய் → வியாழன்.', target: 'Earth|Mars|Jupiter', tokens: ['Jupiter', 'Earth', 'Mars'], hint: 'Mars is the red neighbour after Earth!' },
        { id: 'ge2-c', prompt: 'Outer giants: Jupiter → Saturn → Uranus.', tamilPrompt: 'வியாழன் → சனி → யுரேனஸ்.', target: 'Jupiter|Saturn|Uranus', tokens: ['Uranus', 'Jupiter', 'Saturn'], hint: 'Saturn has bright rings!' },
      ]),
      makeMission('galaxy-explorers', 'ge-3', 'ge-ch1', 'orbit-path', 'Orbit Ride', 'சுற்றுப்பாதை', 'order-sequence', [
        { id: 'ge3-a', prompt: 'Orbit path: Earth → Moon → Station.', tamilPrompt: 'பூமி → நிலா → நிலையம்.', target: 'Earth|Moon|Station', tokens: ['Station', 'Earth', 'Moon'], hint: 'Leave Earth first!' },
        { id: 'ge3-b', prompt: 'Slingshot: Moon → Mars → Belt.', tamilPrompt: 'நிலா → செவ்வாய் → வளையம்.', target: 'Moon|Mars|Belt', tokens: ['Belt', 'Moon', 'Mars'], hint: 'Start at Moon!' },
        { id: 'ge3-c', prompt: 'Return trip: Mars → Moon → Earth.', tamilPrompt: 'செவ்வாய் → நிலா → பூமி.', target: 'Mars|Moon|Earth', tokens: ['Earth', 'Mars', 'Moon'], hint: 'Come home to Earth last!' },
      ]),
      makeMission('galaxy-explorers', 'ge-4', 'ge-ch2', 'gravity-compare', 'Gravity Playground', 'ஈர்ப்பு விளையாட்டு', 'order-sequence', [
        { id: 'ge4-a', prompt: 'Order hop height (highest first): Moon → Mars → Earth.', tamilPrompt: 'உயரமான குதிப்பு முதலில்: நிலா → செவ்வாய் → பூமி.', target: 'Moon|Mars|Earth', tokens: ['Earth', 'Moon', 'Mars'], hint: 'You bounce highest on the Moon!' },
        { id: 'ge4-b', prompt: 'Drop path: Release → Float Down → Land Softly.', tamilPrompt: 'விடு → மித → மெதுவாக இறங்கு.', target: 'Release|Float Down|Land Softly', tokens: ['Land Softly', 'Release', 'Float Down'], hint: 'Release first!' },
        { id: 'ge4-c', prompt: 'Lightest pull to strongest: Moon → Earth → Jupiter.', tamilPrompt: 'நிலா → பூமி → வியாழன்.', target: 'Moon|Earth|Jupiter', tokens: ['Jupiter', 'Moon', 'Earth'], hint: 'Moon has the gentlest pull!' },
      ]),
      makeMission('galaxy-explorers', 'ge-5', 'ge-ch2', 'moon-delivery', 'Moon Delivery', 'நிலா விநியோகம்', 'order-sequence', [
        { id: 'ge5-a', prompt: 'Dock safely: Slow Down → Align Hatch → Lock.', tamilPrompt: 'மெதுவாக்கு → இணை → பூட்டு.', target: 'Slow Down|Align Hatch|Lock', tokens: ['Lock', 'Slow Down', 'Align Hatch'], hint: 'Slow down first!' },
        { id: 'ge5-b', prompt: 'Unload crates: Open Door → Roll Rover → Deliver.', tamilPrompt: 'திற → ரோவர் → சேர்.', target: 'Open Door|Roll Rover|Deliver', tokens: ['Deliver', 'Open Door', 'Roll Rover'], hint: 'Open Door first!' },
        { id: 'ge5-c', prompt: 'Signal Earth: Aim Dish → Send Beep → Wave.', tamilPrompt: 'குறிவை → சமிக்ஞை → கையசை.', target: 'Aim Dish|Send Beep|Wave', tokens: ['Wave', 'Aim Dish', 'Send Beep'], hint: 'Aim the dish first!' },
      ]),
      makeMission('galaxy-explorers', 'ge-6', 'ge-ch2', 'star-station', 'Star Station', 'நட்சத்திர நிலையம்', 'order-sequence', [
        { id: 'ge6-a', prompt: 'Build Star Station: Core → Solar Wings → Beacon.', tamilPrompt: 'மையம் → சூரிய இறக்கை → ஒளி.', target: 'Core|Solar Wings|Beacon', tokens: ['Beacon', 'Core', 'Solar Wings'], hint: 'Start with the Core!' },
        { id: 'ge6-b', prompt: 'Light the dome: Power → Glow → Celebrate.', tamilPrompt: 'மின்சாரம் → ஒளி → கொண்டாடு.', target: 'Power|Glow|Celebrate', tokens: ['Celebrate', 'Power', 'Glow'], hint: 'Turn on Power first!' },
        { id: 'ge6-c', prompt: 'Welcome crew: Dock → Open → Cheer.', tamilPrompt: 'இணை → திற → மகிழ்.', target: 'Dock|Open|Cheer', tokens: ['Cheer', 'Dock', 'Open'], hint: 'Dock first!' },
      ], true),
    ],
  },

  // 7. Happy Farm (Irrigation, Nature & Tractor)
  {
    id: 'happy-farm',
    route: 'HappyFarm',
    slug: 'happy-farm',
    titleKey: 'adv.happy-farm',
    title: 'Happy Farm',
    shortTitle: 'Farm',
    tamilTitle: 'மகிழ்ச்சிப் பண்ணை',
    description: 'Plant seeds, connect water channels, care for animals and drive the tractor!',
    icon: 'tractor',
    tint: '#16A34A',
    tintBg: '#DCFCE7',
    darkTintBg: '#14532D',
    trophyItemId: 'trophy:happy-farm',
    trophyLabel: 'Sunlit Garden Planter',
    worldTheme: {
      skyColor: '#BAE6FD',
      groundColor: '#4ADE80',
      accentColor: '#16A34A',
      landmarkKind: 'farm-barn',
    },
    missions: [
      makeMission('happy-farm', 'hf-1', 'hf-ch1', 'plant-growth', 'Seed Beds', 'விதைப் பாத்திகள்', 'order-sequence', [
        { id: 'hf1-a', prompt: 'Grow carrots: Soil → Seed → Water → Sprout.', tamilPrompt: 'மண் → விதை → நீர் → முளை.', target: 'Soil|Seed|Water|Sprout', tokens: ['Sprout', 'Water', 'Soil', 'Seed'], hint: 'Prepare Soil first!' },
        { id: 'hf1-b', prompt: 'Grow sunflowers: Dig → Drop Seed → Sun.', tamilPrompt: 'தோண்டு → விதை → வெயில்.', target: 'Dig|Drop Seed|Sun', tokens: ['Sun', 'Dig', 'Drop Seed'], hint: 'Dig a small hole first!' },
        { id: 'hf1-c', prompt: 'Grow tomatoes: Pot → Seed → Rain.', tamilPrompt: 'தொட்டி → விதை → மழை.', target: 'Pot|Seed|Rain', tokens: ['Rain', 'Pot', 'Seed'], hint: 'Start with the Pot!' },
      ]),
      makeMission('happy-farm', 'hf-2', 'hf-ch1', 'irrigation', 'Water Channels', 'நீர் வாய்க்கால்', 'farm-irrigation', [
        { id: 'hf2-a', prompt: 'Connect 3 water channels in a row from the well.', tamilPrompt: 'கிணற்றிலிருந்து 3 வாய்க்கால் இணைக்கவும்.', target: '3', tokens: ['Bed 1', 'Bed 2', 'Bed 3', 'Bed 4'], hint: 'Connect Bed 1, Bed 2, Bed 3 with no gap!' },
        { id: 'hf2-b', prompt: 'Connect all 4 water channels within budget!', tamilPrompt: '4 வாய்க்கால்களையும் இணைக்கவும்.', target: '4', tokens: ['Bed 1', 'Bed 2', 'Bed 3', 'Bed 4'], hint: 'Connect every bed starting from Bed 1!' },
        { id: 'hf2-c', prompt: 'Water the first 2 thirsty beds.', tamilPrompt: 'முதல் 2 பாத்திகளுக்கு நீர் பாய்ச்சவும்.', target: '2', tokens: ['Bed 1', 'Bed 2', 'Bed 3', 'Bed 4'], hint: 'Tap Bed 1 and Bed 2!' },
      ]),
      makeMission('happy-farm', 'hf-3', 'hf-ch1', 'sunshine-plot', 'Sunshine Plot', 'வெயில் தோட்டம்', 'farm-irrigation', [
        { id: 'hf3-a', prompt: 'Irrigate 3 sunny melon beds.', tamilPrompt: '3 முலாம்பழப் பாத்திகளுக்கு நீர் பாய்ச்சவும்.', target: '3', tokens: ['Bed 1', 'Bed 2', 'Bed 3', 'Bed 4'], hint: 'Connect 1, 2, 3 without gaps!' },
        { id: 'hf3-b', prompt: 'Irrigate 4 pumpkin beds.', tamilPrompt: '4 பூசணிப் பாத்திகளுக்கு நீர் பாய்ச்சவும்.', target: '4', tokens: ['Bed 1', 'Bed 2', 'Bed 3', 'Bed 4'], hint: 'Connect all 4 beds!' },
        { id: 'hf3-c', prompt: 'Irrigate 2 strawberry rows.', tamilPrompt: '2 ஸ்ட்ராபெரி வரிசைகளுக்கு நீர் பாய்ச்சவும்.', target: '2', tokens: ['Bed 1', 'Bed 2', 'Bed 3', 'Bed 4'], hint: 'Connect Bed 1 and Bed 2!' },
      ]),
      makeMission('happy-farm', 'hf-4', 'hf-ch2', 'animal-care', 'Animal Care', 'விலங்கு பராமரிப்பு', 'interactive-sort', [
        { id: 'hf4-a', prompt: 'Care for cow: Hay → Fresh Water → Brush.', tamilPrompt: 'வைக்கோல் → நீர் → துடை.', target: 'Hay|Fresh Water|Brush', tokens: ['Brush', 'Hay', 'Fresh Water'], hint: 'Feed Hay first!' },
        { id: 'hf4-b', prompt: 'Care for hens: Grain → Cozy Nest → Collect Eggs.', tamilPrompt: 'தானியம் → கூடு → முட்டை.', target: 'Grain|Cozy Nest|Collect Eggs', tokens: ['Collect Eggs', 'Grain', 'Cozy Nest'], hint: 'Offer Grain first!' },
        { id: 'hf4-c', prompt: 'Care for goat: Leaves → Shade → Pet.', tamilPrompt: 'இலை → நிழல் → தடவு.', target: 'Leaves|Shade|Pet', tokens: ['Pet', 'Leaves', 'Shade'], hint: 'Leaves first!' },
      ]),
      makeMission('happy-farm', 'hf-5', 'hf-ch2', 'compost', 'Compost Corner', 'உர மூலை', 'order-sequence', [
        { id: 'hf5-a', prompt: 'Make compost: Dry Leaves → Fruit Peels → Rich Soil.', tamilPrompt: 'காய்ந்த இலை → பழத்தோல் → உரம்.', target: 'Dry Leaves|Fruit Peels|Rich Soil', tokens: ['Rich Soil', 'Dry Leaves', 'Fruit Peels'], hint: 'Start with Dry Leaves!' },
        { id: 'hf5-b', prompt: 'Garden cycle: Peels → Worms → Happy Plants.', tamilPrompt: 'தோல் → மண்புழு → செடி.', target: 'Peels|Worms|Happy Plants', tokens: ['Happy Plants', 'Peels', 'Worms'], hint: 'Peels feed the worms!' },
        { id: 'hf5-c', prompt: 'Watering: Mulch → Water → Bloom.', tamilPrompt: 'மூடாக்கு → நீர் → பூ.', target: 'Mulch|Water|Bloom', tokens: ['Bloom', 'Mulch', 'Water'], hint: 'Add Mulch first!' },
      ]),
      makeMission('happy-farm', 'hf-6', 'hf-ch2', 'harvest', 'Harvest Festival', 'அறுவடைத் திருவிழா', 'order-sequence', [
        { id: 'hf6-a', prompt: 'Tractor harvest: Pick → Load Trailer → Share Basket.', tamilPrompt: 'பறி → வண்டியில் ஏற்று → பகிர்.', target: 'Pick|Load Trailer|Share Basket', tokens: ['Share Basket', 'Pick', 'Load Trailer'], hint: 'Pick ripe veggies first!' },
        { id: 'hf6-b', prompt: 'Fruit stand: Wash → Sort → Display.', tamilPrompt: 'கழுவு → பிரி → அடுக்கு.', target: 'Wash|Sort|Display', tokens: ['Display', 'Wash', 'Sort'], hint: 'Wash fruit first!' },
        { id: 'hf6-c', prompt: 'Feast: Cook → Serve → Thank Farmers.', tamilPrompt: 'சமை → பரிமாறு → நன்றி.', target: 'Cook|Serve|Thank Farmers', tokens: ['Thank Farmers', 'Cook', 'Serve'], hint: 'Cook first!' },
      ], true),
    ],
  },

  // 8. Mini Tycoon (Whole-Rupee Shop Play — separate from reward coins!)
  {
    id: 'mini-tycoon',
    route: 'MiniTycoon',
    slug: 'mini-tycoon',
    titleKey: 'adv.mini-tycoon',
    title: 'Mini Tycoon',
    shortTitle: 'Shop',
    tamilTitle: 'சிறு அங்காடி',
    description: 'Run a cheerful little shop, count whole rupees and give fair change!',
    icon: 'storefront-outline',
    tint: '#EA580C',
    tintBg: '#FFEDD5',
    darkTintBg: '#7C2D12',
    trophyItemId: 'trophy:mini-tycoon',
    trophyLabel: 'Miniature Storefront',
    worldTheme: {
      skyColor: '#FED7AA',
      groundColor: '#FDE68A',
      accentColor: '#EA580C',
      landmarkKind: 'market-stall',
    },
    missions: [
      makeMission('mini-tycoon', 'mt-1', 'mt-ch1', 'stock-shelf', 'Stock the Shelf', 'அலமாரி அடுக்கு', 'rupee-till', [
        { id: 'mt1-a', prompt: 'Put ₹4 in the starter play till.', tamilPrompt: '₹4 நாணயம் வைக்கவும்.', target: '4', tokens: ['1', '2', '5'], hint: '₹2 + ₹2 = ₹4 (or four ₹1 coins!)' },
        { id: 'mt1-b', prompt: 'Put ₹5 in the starter play till.', tamilPrompt: '₹5 நாணயம் வைக்கவும்.', target: '5', tokens: ['1', '2', '5'], hint: 'One ₹5 coin or ₹2 + ₹2 + ₹1!' },
        { id: 'mt1-c', prompt: 'Put ₹6 in the starter play till.', tamilPrompt: '₹6 நாணயம் வைக்கவும்.', target: '6', tokens: ['1', '2', '5'], hint: '₹5 + ₹1 = ₹6' },
      ]),
      makeMission('mini-tycoon', 'mt-2', 'mt-ch1', 'price-tags', 'Price Tags', 'விலைப் பட்டியல்', 'rupee-till', [
        { id: 'mt2-a', prompt: 'A toy car costs ₹8. Match ₹8 with play coins.', tamilPrompt: '₹8 பொம்மை காருக்கு நாணயம் சேர்.', target: '8', tokens: ['1', '2', '5'], hint: '₹5 + ₹2 + ₹1 = ₹8' },
        { id: 'mt2-b', prompt: 'A storybook costs ₹9. Match ₹9.', tamilPrompt: '₹9 புத்தகத்திற்கு நாணயம் சேர்.', target: '9', tokens: ['1', '2', '5'], hint: '₹5 + ₹2 + ₹2 = ₹9' },
        { id: 'mt2-c', prompt: 'A kite costs ₹10. Match ₹10.', tamilPrompt: '₹10 பட்டத்திற்கு நாணயம் சேர்.', target: '10', tokens: ['1', '2', '5', '10'], hint: 'One ₹10 coin or two ₹5 coins!' },
      ]),
      makeMission('mini-tycoon', 'mt-3', 'mt-ch1', 'fill-order', 'Fill the Order', 'ஆர்டர் நிரப்பு', 'rupee-till', [
        { id: 'mt3-a', prompt: 'Apple ₹3 + Banana ₹4 = ₹7. Make ₹7!', tamilPrompt: '₹3 + ₹4 = ₹7 உருவாக்கவும்.', target: '7', tokens: ['1', '2', '5'], hint: '₹5 + ₹2 = ₹7' },
        { id: 'mt3-b', prompt: 'Juice ₹5 + Bun ₹6 = ₹11. Make ₹11!', tamilPrompt: '₹5 + ₹6 = ₹11 உருவாக்கவும்.', target: '11', tokens: ['1', '2', '5', '10'], hint: '₹10 + ₹1 = ₹11' },
        { id: 'mt3-c', prompt: 'Ball ₹7 + Chalk ₹5 = ₹12. Make ₹12!', tamilPrompt: '₹7 + ₹5 = ₹12 உருவாக்கவும்.', target: '12', tokens: ['1', '2', '5', '10'], hint: '₹10 + ₹2 = ₹12' },
      ]),
      makeMission('mini-tycoon', 'mt-4', 'mt-ch2', 'exact-payment', 'Exact Payment', 'சரியான தொகை', 'rupee-till', [
        { id: 'mt4-a', prompt: 'Pay exact ₹14 using play coins.', tamilPrompt: 'சரியாக ₹14 செலுத்தவும்.', target: '14', tokens: ['1', '2', '5', '10'], hint: '₹10 + ₹2 + ₹2 = ₹14' },
        { id: 'mt4-b', prompt: 'Pay exact ₹16 using play coins.', tamilPrompt: 'சரியாக ₹16 செலுத்தவும்.', target: '16', tokens: ['1', '2', '5', '10'], hint: '₹10 + ₹5 + ₹1 = ₹16' },
        { id: 'mt4-c', prompt: 'Pay exact ₹18 using play coins.', tamilPrompt: 'சரியாக ₹18 செலுத்தவும்.', target: '18', tokens: ['1', '2', '5', '10'], hint: '₹10 + ₹5 + ₹2 + ₹1 = ₹18' },
      ]),
      makeMission('mini-tycoon', 'mt-5', 'mt-ch2', 'give-change', 'Give Change', 'மீதிப் பணம்', 'rupee-till', [
        { id: 'mt5-a', prompt: 'Bill ₹7, paid ₹10. Give ₹3 change!', tamilPrompt: '₹7 பில், ₹10 தந்தார். ₹3 மீதி கொடு!', target: '3', tokens: ['1', '2', '5'], hint: '₹2 + ₹1 = ₹3 (or three ₹1 coins!)' },
        { id: 'mt5-b', prompt: 'Bill ₹6, paid ₹10. Give ₹4 change!', tamilPrompt: '₹6 பில், ₹10 தந்தார். ₹4 மீதி கொடு!', target: '4', tokens: ['1', '2', '5'], hint: '₹2 + ₹2 = ₹4' },
        { id: 'mt5-c', prompt: 'Bill ₹13, paid ₹20. Give ₹7 change!', tamilPrompt: '₹13 பில், ₹20 தந்தார். ₹7 மீதி கொடு!', target: '7', tokens: ['1', '2', '5'], hint: '₹5 + ₹2 = ₹7' },
      ]),
      makeMission('mini-tycoon', 'mt-6', 'mt-ch2', 'market-day', 'Market Day', 'சந்தை நாள்', 'rupee-till', [
        { id: 'mt6-a', prompt: 'Festival basket totals ₹15. Make ₹15!', tamilPrompt: '₹15 கூடைக்கு நாணயம் சேர்.', target: '15', tokens: ['1', '2', '5', '10'], hint: '₹10 + ₹5 = ₹15' },
        { id: 'mt6-b', prompt: 'Grand order totals ₹19. Make ₹19!', tamilPrompt: '₹19 ஆர்டருக்கு நாணயம் சேர்.', target: '19', tokens: ['1', '2', '5', '10'], hint: '₹10 + ₹5 + ₹2 + ₹2 = ₹19' },
        { id: 'mt6-c', prompt: 'Final box totals ₹20. Make ₹20!', tamilPrompt: '₹20 உருவாக்கவும்.', target: '20', tokens: ['2', '5', '10'], hint: '₹10 + ₹10 = ₹20' },
      ], true),
    ],
  },

  // 9. Magic Studio (Creative Drawing, Stamps, Mirror Art & Gallery)
  {
    id: 'magic-studio',
    route: 'MagicStudio',
    slug: 'magic-studio',
    titleKey: 'adv.magic-studio',
    title: 'Magic Studio',
    shortTitle: 'Studio',
    tamilTitle: 'மாயக் கலைக்கூடம்',
    description: 'Paint with colours, stamp shapes, mirror art and frame pictures at home!',
    icon: 'palette-outline',
    tint: '#EC4899',
    tintBg: '#FCE7F3',
    darkTintBg: '#831843',
    trophyItemId: 'trophy:magic-studio',
    trophyLabel: 'Rainbow Easel Trophy',
    worldTheme: {
      skyColor: '#FBCFE8',
      groundColor: '#A7F3D0',
      accentColor: '#EC4899',
      landmarkKind: 'art-gazebo',
    },
    missions: [
      makeMission('magic-studio', 'ms-1', 'ms-ch1', 'creative-art', 'Colour Garden', 'வண்ணத் தோட்டம்', 'creative-studio', [
        { id: 'ms1-a', prompt: 'Paint at least 3 bright garden strokes and save!', tamilPrompt: 'குறைந்தது 3 வண்ணக் கோடுகள் வரைந்து சேமிக்கவும்!', target: '3', tokens: ['#EC4899', '#FACC15', '#22C55E', '#38BDF8'], hint: 'Tap any colour and paint freely!' },
        { id: 'ms1-b', prompt: 'Paint a sunny meadow with 3 colours.', tamilPrompt: '3 வண்ணங்களில் பூங்கா வரையவும்.', target: '3', tokens: ['#F97316', '#22C55E', '#38BDF8', '#A855F7'], hint: 'Every drawing is wonderful!' },
        { id: 'ms1-c', prompt: 'Paint a rainbow sky and save it!', tamilPrompt: 'வானவில் வானம் வரையவும்.', target: '3', tokens: ['#EF4444', '#FACC15', '#38BDF8', '#EC4899'], hint: 'Tap Save & Frame when happy!' },
      ]),
      makeMission('magic-studio', 'ms-2', 'ms-ch1', 'shape-stamps', 'Shape Stamps', 'வடிவ முத்திரை', 'creative-studio', [
        { id: 'ms2-a', prompt: 'Stamp 3 fun shapes onto your canvas!', tamilPrompt: '3 வடிவங்களை முத்திரை இடவும்.', target: '3', tokens: ['circle', 'square', 'star'], hint: 'Tap a shape stamp!' },
        { id: 'ms2-b', prompt: 'Build a shape castle with 3 stamps.', tamilPrompt: 'வடிவ கோட்டை உருவாக்கவும்.', target: '3', tokens: ['square', 'star', 'circle'], hint: 'Mix squares and stars!' },
        { id: 'ms2-c', prompt: 'Stamp a starry night sky.', tamilPrompt: 'நட்சத்திர வானம் உருவாக்கவும்.', target: '3', tokens: ['star', 'circle', 'dot'], hint: 'Add bright yellow stars!' },
      ]),
      makeMission('magic-studio', 'ms-3', 'ms-ch1', 'mirror-art', 'Mirror Paint', 'கண்ணாடி ஓவியம்', 'creative-studio', [
        { id: 'ms3-a', prompt: 'Draw a butterfly with Mirror Paint!', tamilPrompt: 'வண்ணத்துப்பூச்சி வரையவும்!', target: '3', tokens: ['#EC4899', '#A855F7', '#FACC15'], hint: 'Every mark mirrors across the center!' },
        { id: 'ms3-b', prompt: 'Draw a symmetrical flower.', tamilPrompt: 'சமச்சீர் பூ வரையவும்.', target: '3', tokens: ['#F97316', '#22C55E', '#38BDF8'], hint: 'Try Mirror mode!' },
        { id: 'ms3-c', prompt: 'Design a royal crown!', tamilPrompt: 'அரச கிரீடம் வரையவும்!', target: '3', tokens: ['#FACC15', '#EF4444', '#6366F1'], hint: 'Save when ready!' },
      ]),
      makeMission('magic-studio', 'ms-4', 'ms-ch2', 'patterns', 'Pattern Parade', 'அமைப்பு அணிவகுப்பு', 'creative-studio', [
        { id: 'ms4-a', prompt: 'Create a repeating colour pattern (3+ marks).', tamilPrompt: 'வண்ண அமைப்பு உருவாக்கவும்.', target: '3', tokens: ['#EF4444', '#38BDF8', '#FACC15'], hint: 'Alternate two colours!' },
        { id: 'ms4-b', prompt: 'Create a star-and-circle border.', tamilPrompt: 'நட்சத்திர வட்ட விளிம்பு வரையவும்.', target: '3', tokens: ['star', 'circle', 'square'], hint: 'Stamp Star, Circle, Star!' },
        { id: 'ms4-c', prompt: 'Design a festive kolam pattern!', tamilPrompt: 'கோலம் வரையவும்!', target: '3', tokens: ['#EC4899', '#FACC15', '#10B981'], hint: 'Use Mirror Paint for symmetry!' },
      ]),
      makeMission('magic-studio', 'ms-5', 'ms-ch2', 'clay-friends', 'Clay Friends', 'களிமண் நண்பர்கள்', 'creative-studio', [
        { id: 'ms5-a', prompt: 'Sculpt a cheerful clay buddy (3+ shapes).', tamilPrompt: 'களிமண் நண்பர் உருவாக்கவும்.', target: '3', tokens: ['circle', 'square', 'star'], hint: 'Place a head, body, and star!' },
        { id: 'ms5-b', prompt: 'Sculpt a friendly puppy!', tamilPrompt: 'நாய்க்குட்டி உருவாக்கவும்.', target: '3', tokens: ['#D97706', '#FDE047', '#0F172A'], hint: 'Be creative — no wrong answers!' },
        { id: 'ms5-c', prompt: 'Sculpt a funny robot friend!', tamilPrompt: 'ரோபோ நண்பர் உருவாக்கவும்.', target: '3', tokens: ['#38BDF8', '#6366F1', '#FACC15'], hint: 'Save to your gallery!' },
      ]),
      makeMission('magic-studio', 'ms-6', 'ms-ch2', 'gallery-frame', 'My Gallery', 'என் ஓவியக் கூடம்', 'creative-studio', [
        { id: 'ms6-a', prompt: 'Create a masterpiece and frame it in your Dream House!', tamilPrompt: 'ஓவியம் வரைந்து கனவு இல்லத்தில் மாட்டவும்!', target: '3', tokens: ['#EC4899', '#38BDF8', '#FACC15', '#22C55E'], hint: 'Tap Save & Frame in House!' },
        { id: 'ms6-b', prompt: 'Paint a family island postcard.', tamilPrompt: 'தீவு அஞ்சல் அட்டை வரையவும்.', target: '3', tokens: ['#0EA5E9', '#22C55E', '#F97316'], hint: 'Save to frame!' },
        { id: 'ms6-c', prompt: 'Paint a starry train banner!', tamilPrompt: 'ரயில் கொடி வரையவும்!', target: '3', tokens: ['#EF4444', '#FACC15', '#6366F1'], hint: 'Save & Frame to finish!' },
      ], true),
    ],
  },

  // 10. Turbo Racers (Paths, Distance, Speed & Cooperative Relay)
  {
    id: 'turbo-racers',
    route: 'TurboRacers',
    slug: 'turbo-racers',
    titleKey: 'adv.turbo-racers',
    title: 'Turbo Racers',
    shortTitle: 'Racers',
    tamilTitle: 'வேகப் பந்தயம்',
    description: 'Pick smart routes, compare distances and win a friendly team relay!',
    icon: 'flag-checkered',
    tint: '#DC2626',
    tintBg: '#FEE2E2',
    darkTintBg: '#7F1D1D',
    trophyItemId: 'trophy:turbo-racers',
    trophyLabel: 'Checkered Relay Cup',
    worldTheme: {
      skyColor: '#BAE6FD',
      groundColor: '#334155',
      accentColor: '#EF4444',
      landmarkKind: 'race-track',
    },
    missions: [
      makeMission('turbo-racers', 'tr-1', 'tr-ch1', 'checkpoints', 'Practice Loop', 'பயிற்சி சுற்று', 'order-sequence', [
        { id: 'tr1-a', prompt: 'Pass checkpoints in order: Gate 1 → Gate 2 → Finish.', tamilPrompt: 'வாயில் 1 → வாயில் 2 → முடிவு.', target: 'Gate 1|Gate 2|Finish', tokens: ['Finish', 'Gate 1', 'Gate 2'], hint: 'Start at Gate 1!' },
        { id: 'tr1-b', prompt: 'Warm up: Start → Curve → Finish.', tamilPrompt: 'தொடக்கம் → வளைவு → முடிவு.', target: 'Start|Curve|Finish', tokens: ['Finish', 'Start', 'Curve'], hint: 'Start first!' },
        { id: 'tr1-c', prompt: 'Loop order: Blue → Yellow → Red.', tamilPrompt: 'நீலம் → மஞ்சள் → சிவப்பு.', target: 'Blue|Yellow|Red', tokens: ['Red', 'Blue', 'Yellow'], hint: 'Blue first!' },
      ]),
      makeMission('turbo-racers', 'tr-2', 'tr-ch1', 'short-path', 'Short Route', 'குறுகிய பாதை', 'clue-board', [
        { id: 'tr2-a', prompt: 'Which track is shorter? 4-unit Bridge or 7-unit Loop?', tamilPrompt: 'குறுகிய பாதை எது? 4-unit Bridge.', target: '4-unit Bridge', tokens: ['4-unit Bridge', '7-unit Loop', '9-unit Hill'], hint: '4 is shorter than 7 and 9!' },
        { id: 'tr2-b', prompt: 'Pick the shortest path: 3-unit Tunnel.', tamilPrompt: 'குறுகிய பாதை: 3-unit Tunnel.', target: '3-unit Tunnel', tokens: ['6-unit Curve', '3-unit Tunnel', '8-unit Bridge'], hint: '3 units is the shortest!' },
        { id: 'tr2-c', prompt: 'Pick the shorter road: 5-unit Straight.', tamilPrompt: '5-unit Straight.', target: '5-unit Straight', tokens: ['5-unit Straight', '8-unit Zigzag', '10-unit Loop'], hint: 'A straight line is shorter!' },
      ]),
      makeMission('turbo-racers', 'tr-3', 'tr-ch1', 'speed-signs', 'Speed Signs', 'வேகப் பலகை', 'order-sequence', [
        { id: 'tr3-a', prompt: 'Order slowest to fastest: Walk → Bicycle → Train.', tamilPrompt: 'மெதுவிலிருந்து வேகம்: நட → மிதிவண்டி → ரயில்.', target: 'Walk|Bicycle|Train', tokens: ['Train', 'Walk', 'Bicycle'], hint: 'Walking is slowest, Train is fastest!' },
        { id: 'tr3-b', prompt: 'Order slowest to fastest: Snail → Puppy → Cheetah.', tamilPrompt: 'நத்தை → நாய்க்குட்டி → சிறுத்தை.', target: 'Snail|Puppy|Cheetah', tokens: ['Cheetah', 'Snail', 'Puppy'], hint: 'Snail goes first!' },
        { id: 'tr3-c', prompt: 'Order slowest to fastest: Roller → Tractor → Car.', tamilPrompt: 'உருளை → டிராக்டர் → கார்.', target: 'Roller|Tractor|Car', tokens: ['Car', 'Roller', 'Tractor'], hint: 'Road Roller is slow and steady!' },
      ]),
      makeMission('turbo-racers', 'tr-4', 'tr-ch2', 'estimate-distance', 'Estimate the Distance', 'தூரம் கணி', 'unit-measure', [
        { id: 'tr4-a', prompt: 'Measure the 4-unit pit lane.', tamilPrompt: '4 அலகு பாதையை அளக்கவும்.', target: '4', tokens: ['1', '2', '3', '4'], hint: 'Tap 4 track units!' },
        { id: 'tr4-b', prompt: 'Measure the 5-unit straightaway.', tamilPrompt: '5 அலகு பாதையை அளக்கவும்.', target: '5', tokens: ['1', '2', '3', '4', '5'], hint: 'Tap 5 track units!' },
        { id: 'tr4-c', prompt: 'Measure the 6-unit finish stretch.', tamilPrompt: '6 அலகு பாதையை அளக்கவும்.', target: '6', tokens: ['1', '2', '3', '4', '5', '6'], hint: 'Tap 6 track units!' },
      ]),
      makeMission('turbo-racers', 'tr-5', 'tr-ch2', 'pit-stop', 'Pit Stop', 'பழுதுபார்ப்பு நிறுத்தம்', 'order-sequence', [
        { id: 'tr5-a', prompt: 'Pit crew steps: Park → Check Tyres → Wave Flag.', tamilPrompt: 'நிறுத்து → டயர் பார் → கொடி அசை.', target: 'Park|Check Tyres|Wave Flag', tokens: ['Wave Flag', 'Park', 'Check Tyres'], hint: 'Park safely first!' },
        { id: 'tr5-b', prompt: 'Pack 3 supplies: Water → Helmet → Wrench.', tamilPrompt: 'நீர் → தலைக்கவசம் → கருவி.', target: 'Water|Helmet|Wrench', tokens: ['Wrench', 'Water', 'Helmet'], hint: 'Water first!' },
        { id: 'tr5-c', prompt: 'Charge racer: Plug In → Full Green → Go.', tamilPrompt: 'இணை → பச்சை → செல்.', target: 'Plug In|Full Green|Go', tokens: ['Go', 'Plug In', 'Full Green'], hint: 'Plug In first!' },
      ]),
      makeMission('turbo-racers', 'tr-6', 'tr-ch2', 'team-relay', 'Team Relay', 'குழு தொடர் ஓட்டம்', 'order-sequence', [
        { id: 'tr6-a', prompt: 'Pass baton: Lap 1 → Handoff → Lap 2 → Cup!', tamilPrompt: 'சுற்று 1 → கைமாற்று → சுற்று 2 → கோப்பை!', target: 'Lap 1|Handoff|Lap 2|Cup', tokens: ['Cup', 'Lap 2', 'Lap 1', 'Handoff'], hint: 'Start with Lap 1!' },
        { id: 'tr6-b', prompt: 'Team order: Blue Racer → Green Racer → Cheer!', tamilPrompt: 'நீல வண்டி → பச்சை வண்டி → மகிழ்!', target: 'Blue Racer|Green Racer|Cheer', tokens: ['Cheer', 'Blue Racer', 'Green Racer'], hint: 'Blue Racer starts!' },
        { id: 'tr6-c', prompt: 'Finish line: Cross → High Five → Trophy!', tamilPrompt: 'கட → கைதட்டு → கோப்பை!', target: 'Cross|High Five|Trophy', tokens: ['Trophy', 'Cross', 'High Five'], hint: 'Cross the finish line first!' },
      ], true),
    ],
  },
];

export const NEW_ADVENTURE_BY_ID: Record<string, AdventureCatalogue> = NEW_ADVENTURES.reduce(
  (acc, adv) => {
    acc[adv.id] = adv;
    return acc;
  },
  {} as Record<string, AdventureCatalogue>,
);

export const NEW_ADVENTURE_BY_ROUTE: Record<string, AdventureCatalogue> = NEW_ADVENTURES.reduce(
  (acc, adv) => {
    acc[adv.route] = adv;
    return acc;
  },
  {} as Record<string, AdventureCatalogue>,
);
