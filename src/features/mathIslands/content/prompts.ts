/**
 * Localized strings and audio clip IDs.
 * English ('en') is complete. Tamil ('ta') keys are intentionally documented
 * as future localization slots — the language selector stays hidden until a
 * complete second translation ships.
 */
export type PromptEntry = {
  text: string;
  clipId: string;
};

const EN_PROMPTS: Record<string, PromptEntry> = {
  // Generic instruction clips
  'generic.count_all': { text: 'Count them all.', clipId: 'en_count_all' },
  'generic.tap_to_place': { text: 'Tap to place.', clipId: 'en_tap_to_place' },
  'generic.try_again': { text: 'Let us count again.', clipId: 'en_recount' },
  'generic.great_job': { text: 'Great job!', clipId: 'en_great_job' },
  'generic.show_me': { text: 'Watch this step.', clipId: 'en_show_me' },

  // Bridge Bay (+)
  'bb1.count_total': { text: 'How many planks now?', clipId: 'en_bb1_count_total' },
  'bb1.predict': { text: 'Predict how many planks in total!', clipId: 'en_bb1_predict' },
  'bb2.combine_riders': { text: 'How many riders together?', clipId: 'en_bb2_combine' },
  'bb3.complete_ten': { text: 'How many more tracks fill ten?', clipId: 'en_bb3_ten' },

  // Orchard Hill (−)
  'oh1.apples_left': { text: 'Pick {b} of {a} apples. How many are left?', clipId: 'en_oh1_left' },
  'oh2.crates_left': { text: 'Unload {b} of {a} crates. How many stay?', clipId: 'en_oh2_left' },
  'oh3.how_many_more': { text: 'Compare {a} and {b} trees. How many more?', clipId: 'en_oh3_diff' },

  // Garden Grove (×)
  'gg1.plant_groups': { text: 'Plant {b} flowers in each of {a} beds.', clipId: 'en_gg1_groups' },
  'gg2.fence_rows': { text: 'Build {a} equal rows of {b} fence blocks.', clipId: 'en_gg2_rows' },
  'gg3.pick_layout': { text: 'Which picture shows {a} groups of {b}?', clipId: 'en_gg3_layout' },

  // Picnic Port (÷)
  'pp1.share_berries': { text: 'Give {total} berries equally to {a} birds. How many each?', clipId: 'en_pp1_share' },
  'pp2.share_biscuits': { text: 'Share {total} biscuits among {a} tables. How many each?', clipId: 'en_pp2_share' },
  'pp3.pack_shells': { text: 'Pack {total} shells into bags of {b}. How many bags?', clipId: 'en_pp3_bags' },

  // Train Festival
  'festival.tickets': { text: 'Collect {redTickets} red and {blueTickets} blue tickets. How many tickets?', clipId: 'en_fest_tickets' },
  'festival.depart': { text: '{b} of the {a} riders hop off. How many stay?', clipId: 'en_fest_depart' },
  'festival.carriages': { text: 'Make {a} carriages of {b} riders. How many riders?', clipId: 'en_fest_cars' },
  'festival.snacks': { text: 'Share {total} snacks between {a} riders. How many each?', clipId: 'en_fest_snacks' },

  // Feedback
  'feedback.recount': { text: 'Count each piece one by one and try again.', clipId: 'en_fb_recount' },
  'feedback.demo': { text: 'Watch how this one lights up. Now try the next!', clipId: 'en_fb_demo' },
  'feedback.guided': { text: 'Let us count together. Tap the glowing answer.', clipId: 'en_fb_guided' },
  'feedback.unequal_share': { text: 'Can we make both plates the same?', clipId: 'en_fb_unequal_share' },
  'feedback.wrong_group_order': { text: 'Close! Look carefully at how many groups and how many in each.', clipId: 'en_fb_group_order' },
  'feedback.leftover': { text: 'Keep placing until none are left in the tray.', clipId: 'en_fb_leftover' },
  'feedback.correct': { text: 'Awesome! You counted it right!', clipId: 'en_fb_correct' },
};

export function formatPrompt(
  key: string,
  params: Record<string, string | number> = {},
): PromptEntry {
  const entry = EN_PROMPTS[key] ?? { text: 'Count them all.', clipId: 'en_count_all' };
  const text = Object.entries(params).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    entry.text,
  );
  return { text, clipId: entry.clipId };
}

/**
 * List of bundled audio clips expected in future voice recording sessions.
 * In this build, the app uses offline `expo-speech` fallback + full visual prompts.
 */
export const MISSING_RECORDING_CLIP_IDS: string[] = Object.values(EN_PROMPTS).map(
  (entry) => entry.clipId,
);
