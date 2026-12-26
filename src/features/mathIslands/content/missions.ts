import type { IslandId, MissionDefinition, MissionId, RoofColor, ScarfColor } from '../types';

export type IslandMeta = {
  id: IslandId;
  title: string;
  shortTitle: string;
  skillLabel: string;
  symbol: string;
  tint: string;
  tintBg: string;
  darkTintBg: string;
  landmarkName: string;
  position: [number, number, number];
  missionIds: [MissionId, MissionId, MissionId];
};

export const ISLANDS: IslandMeta[] = [
  {
    id: 'bridge-bay',
    title: 'Bridge Bay',
    shortTitle: 'Bridge',
    skillLabel: 'Bridge crew',
    symbol: '+',
    tint: '#0EA5E9',
    tintBg: '#E0F2FE',
    darkTintBg: '#0C4A6E',
    landmarkName: 'Station Bridge',
    position: [0, 0, 0],
    missionIds: ['bb-1', 'bb-2', 'bb-3'],
  },
  {
    id: 'orchard-hill',
    title: 'Orchard Hill',
    shortTitle: 'Orchard',
    skillLabel: 'Harvest time',
    symbol: '−',
    tint: '#EA580C',
    tintBg: '#FFEDD5',
    darkTintBg: '#7C2D12',
    landmarkName: 'Apple Barn',
    position: [18, 0.8, -6],
    missionIds: ['oh-1', 'oh-2', 'oh-3'],
  },
  {
    id: 'garden-grove',
    title: 'Garden Grove',
    shortTitle: 'Garden',
    skillLabel: 'Garden crew',
    symbol: '×',
    tint: '#16A34A',
    tintBg: '#DCFCE7',
    darkTintBg: '#14532D',
    landmarkName: 'Sun Gate',
    position: [16, 0.5, 16],
    missionIds: ['gg-1', 'gg-2', 'gg-3'],
  },
  {
    id: 'picnic-port',
    title: 'Picnic Port',
    shortTitle: 'Picnic',
    skillLabel: 'Sharing',
    symbol: '÷',
    tint: '#9333EA',
    tintBg: '#F3E8FF',
    darkTintBg: '#581C87',
    landmarkName: 'Harbor Arch',
    position: [-2, 0.2, 18],
    missionIds: ['pp-1', 'pp-2', 'pp-3'],
  },
];

export const ISLAND_BY_ID: Record<IslandId, IslandMeta> = ISLANDS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<IslandId, IslandMeta>,
);

export const MISSIONS: MissionDefinition[] = [
  // Bridge Bay (+)
  {
    id: 'bb-1',
    islandId: 'bridge-bay',
    order: 1,
    title: 'Repair the Bridge',
    shortTitle: 'Bridge Planks',
    skill: 'addition',
    scene: 'bridge-planks',
    puzzleCount: 3,
    minRange: 0,
    maxRange: 5,
    requiredAction: 'join',
    promptKey: 'bb1.count_total',
    rewardId: 'reward-roof-station',
    rewardKind: 'roof',
    rewardLabel: 'Station Roof',
    worldPosition: [0, 0, -4.2],
    parentActivity: 'Put 3 spoons on the table, then add 2 more. Ask how many spoons there are now.',
  },
  {
    id: 'bb-2',
    islandId: 'bridge-bay',
    order: 2,
    title: 'Train Carriages',
    shortTitle: 'Carriages',
    skill: 'addition',
    scene: 'train-carriages',
    puzzleCount: 3,
    minRange: 0,
    maxRange: 10,
    requiredAction: 'join',
    promptKey: 'bb2.combine_riders',
    rewardId: 'reward-lamp-bay',
    rewardKind: 'lamp',
    rewardLabel: 'Station Lamp',
    worldPosition: [3.6, 0, -1.8],
    parentActivity: 'Line up 4 toy blocks and 3 more. Count them all together without starting over.',
  },
  {
    id: 'bb-3',
    islandId: 'bridge-bay',
    order: 3,
    title: 'Ten-Slot Track',
    shortTitle: 'Ten Track',
    skill: 'addition',
    scene: 'ten-slot-track',
    puzzleCount: 3,
    minRange: 0,
    maxRange: 10,
    requiredAction: 'missing-addend',
    promptKey: 'bb3.complete_ten',
    rewardId: 'reward-bench-bay',
    rewardKind: 'bench',
    rewardLabel: 'Bay Bench',
    landmarkRepair: true,
    worldPosition: [6.4, 0, 1.5],
    parentActivity: 'Use an empty egg carton cut to 10 cups. Put 6 beans in and ask how many more fill it.',
  },

  // Orchard Hill (−)
  {
    id: 'oh-1',
    islandId: 'orchard-hill',
    order: 4,
    title: 'Pick the Apples',
    shortTitle: 'Pick Apples',
    skill: 'subtraction',
    scene: 'orchard-apples',
    puzzleCount: 3,
    minRange: 0,
    maxRange: 5,
    requiredAction: 'take-away',
    promptKey: 'oh1.apples_left',
    rewardId: 'reward-tree-apple',
    rewardKind: 'tree',
    rewardLabel: 'Apple Tree',
    worldPosition: [16, 0.8, -5],
    parentActivity: 'Place 5 grapes in a bowl, eat 2 together, and count how many are left.',
  },
  {
    id: 'oh-2',
    islandId: 'orchard-hill',
    order: 5,
    title: 'Unload the Wagon',
    shortTitle: 'Crates',
    skill: 'subtraction',
    scene: 'wagon-crates',
    puzzleCount: 3,
    minRange: 0,
    maxRange: 10,
    requiredAction: 'take-away',
    promptKey: 'oh2.crates_left',
    rewardId: 'reward-lamp-orchard',
    rewardKind: 'lamp',
    rewardLabel: 'Orchard Lantern',
    worldPosition: [18.5, 0.8, -8],
    parentActivity: 'Stack 8 cups, take 3 away, and count the cups still standing.',
  },
  {
    id: 'oh-3',
    islandId: 'orchard-hill',
    order: 6,
    title: 'Compare Tree Rows',
    shortTitle: 'Tree Rows',
    skill: 'subtraction',
    scene: 'compare-trees',
    puzzleCount: 3,
    minRange: 0,
    maxRange: 10,
    requiredAction: 'compare',
    promptKey: 'oh3.how_many_more',
    rewardId: 'reward-bench-orchard',
    rewardKind: 'bench',
    rewardLabel: 'Orchard Bench',
    landmarkRepair: true,
    worldPosition: [21, 0.8, -4.5],
    parentActivity: 'Make a row of 7 crayons and a row of 5 coins. Pair them up to spot how many extras there are.',
  },

  // Garden Grove (×)
  {
    id: 'gg-1',
    islandId: 'garden-grove',
    order: 7,
    title: 'Plant Flower Beds',
    shortTitle: 'Flowers',
    skill: 'multiplication',
    scene: 'flower-beds',
    puzzleCount: 3,
    minRange: 1,
    maxRange: 20,
    requiredAction: 'make-groups',
    promptKey: 'gg1.plant_groups',
    rewardId: 'reward-tree-blossom',
    rewardKind: 'tree',
    rewardLabel: 'Blossom Tree',
    worldPosition: [14, 0.5, 14],
    parentActivity: 'Put 2 raisins on each of 3 plates. Say “3 groups of 2” and count them all.',
  },
  {
    id: 'gg-2',
    islandId: 'garden-grove',
    order: 8,
    title: 'Build Fence Rows',
    shortTitle: 'Fence Rows',
    skill: 'multiplication',
    scene: 'fence-rows',
    puzzleCount: 3,
    minRange: 1,
    maxRange: 20,
    requiredAction: 'make-groups',
    promptKey: 'gg2.fence_rows',
    rewardId: 'reward-lamp-garden',
    rewardKind: 'lamp',
    rewardLabel: 'Garden Lamp',
    worldPosition: [17, 0.5, 16.5],
    parentActivity: 'Arrange 4 equal rows of 2 Lego bricks. Count by twos: 2, 4, 6, 8.',
  },
  {
    id: 'gg-3',
    islandId: 'garden-grove',
    order: 9,
    title: 'Spot the Groups',
    shortTitle: 'Group Match',
    skill: 'multiplication',
    scene: 'group-layouts',
    puzzleCount: 3,
    minRange: 1,
    maxRange: 20,
    requiredAction: 'pick-layout',
    promptKey: 'gg3.pick_layout',
    rewardId: 'reward-banner-garden',
    rewardKind: 'banner',
    rewardLabel: 'Garden Banner',
    landmarkRepair: true,
    worldPosition: [15.5, 0.5, 19.5],
    parentActivity: 'Make 3 piles of 5 buttons and also 5 piles of 3 buttons. Talk about which is “3 groups of 5.”',
  },

  // Picnic Port (÷)
  {
    id: 'pp-1',
    islandId: 'picnic-port',
    order: 10,
    title: 'Feed the Birds',
    shortTitle: 'Bird Berries',
    skill: 'division',
    scene: 'bird-berries',
    puzzleCount: 3,
    minRange: 1,
    maxRange: 12,
    requiredAction: 'share-equal',
    promptKey: 'pp1.share_berries',
    rewardId: 'reward-bench-picnic',
    rewardKind: 'bench',
    rewardLabel: 'Picnic Bench',
    worldPosition: [-1, 0.2, 16],
    parentActivity: 'Share 6 spoons equally between 2 plates, giving one to each plate at a time.',
  },
  {
    id: 'pp-2',
    islandId: 'picnic-port',
    order: 11,
    title: 'Picnic Biscuits',
    shortTitle: 'Biscuits',
    skill: 'division',
    scene: 'table-biscuits',
    puzzleCount: 3,
    minRange: 1,
    maxRange: 12,
    requiredAction: 'share-equal',
    promptKey: 'pp2.share_biscuits',
    rewardId: 'reward-lamp-picnic',
    rewardKind: 'lamp',
    rewardLabel: 'Harbor Lamp',
    worldPosition: [-3.5, 0.2, 19],
    parentActivity: 'Deal 12 crackers equally onto 3 napkins. Ask how many crackers each napkin gets.',
  },
  {
    id: 'pp-3',
    islandId: 'picnic-port',
    order: 12,
    title: 'Pack the Shells',
    shortTitle: 'Shell Bags',
    skill: 'division',
    scene: 'shell-bags',
    puzzleCount: 3,
    minRange: 1,
    maxRange: 12,
    requiredAction: 'pack-bags',
    promptKey: 'pp3.pack_shells',
    rewardId: 'reward-banner-picnic',
    rewardKind: 'banner',
    rewardLabel: 'Harbor Banner',
    landmarkRepair: true,
    worldPosition: [0.5, 0.2, 20.5],
    parentActivity: 'Put 12 buttons into cups of 3. Ask how many full cups you made.',
  },
];

export const FESTIVAL_DEFINITION: MissionDefinition = {
  id: 'festival',
  islandId: 'bridge-bay',
  order: 13,
  title: 'Train Festival',
  shortTitle: 'Festival',
  skill: 'addition',
  scene: 'festival-tickets',
  puzzleCount: 4,
  minRange: 1,
  maxRange: 20,
  requiredAction: 'festival',
  promptKey: 'festival.tickets',
  rewardId: 'reward-train-festival',
  rewardKind: 'train-car',
  rewardLabel: 'Festival Train Car',
  worldPosition: [0, 0, -9],
  parentActivity: 'Play pretend train with 6 toys: sort tickets, let 2 hop off, group into cars of 2, and share snacks!',
};

export const MISSION_BY_ID: Record<MissionId, MissionDefinition> = [
  ...MISSIONS,
  FESTIVAL_DEFINITION,
].reduce(
  (acc, mission) => {
    acc[mission.id] = mission;
    return acc;
  },
  {} as Record<MissionId, MissionDefinition>,
);

export const STORY_MISSION_IDS: MissionId[] = MISSIONS.map((m) => m.id);

export const SCARF_COLOR_HEX: Record<ScarfColor, { hex: string; label: string }> = {
  coral: { hex: '#F97316', label: 'Coral' },
  sky: { hex: '#0EA5E9', label: 'Sky' },
  sun: { hex: '#EAB308', label: 'Sun' },
  berry: { hex: '#EC4899', label: 'Berry' },
  mint: { hex: '#10B981', label: 'Mint' },
};

export const ROOF_COLOR_HEX: Record<RoofColor, { hex: string; label: string }> = {
  coral: { hex: '#F97316', label: 'Coral' },
  sky: { hex: '#0284C7', label: 'Blue' },
  sun: { hex: '#EAB308', label: 'Gold' },
  berry: { hex: '#DB2777', label: 'Berry' },
};

export type PlotSlotDefinition = {
  id: string;
  label: string;
  position: [number, number, number];
};

export const FREE_BUILD_SLOTS: PlotSlotDefinition[] = [
  { id: 'slot-1', label: 'North Spot', position: [-5.5, 0, 2] },
  { id: 'slot-2', label: 'Center Spot', position: [-4.2, 0, 4.2] },
  { id: 'slot-3', label: 'South Spot', position: [-2.2, 0, 5.4] },
  { id: 'slot-4', label: 'East Spot', position: [3.4, 0, 4.6] },
  { id: 'slot-5', label: 'West Spot', position: [-6.8, 0, 4.8] },
  { id: 'slot-6', label: 'Gate Spot', position: [4.8, 0, 2.2] },
];
