export type IslandId = 'bridge-bay' | 'orchard-hill' | 'garden-grove' | 'picnic-port';

export type MathSkill = 'addition' | 'subtraction' | 'multiplication' | 'division';

export type MissionSceneId =
  | 'bridge-planks'
  | 'train-carriages'
  | 'ten-slot-track'
  | 'orchard-apples'
  | 'wagon-crates'
  | 'compare-trees'
  | 'flower-beds'
  | 'fence-rows'
  | 'group-layouts'
  | 'bird-berries'
  | 'table-biscuits'
  | 'shell-bags'
  | 'festival-tickets'
  | 'festival-depart'
  | 'festival-carriages'
  | 'festival-snacks';

export type AssistanceLevel = 'none' | 'hint' | 'demo' | 'guided';

export type HelpState = 'none' | 'recount' | 'demo' | 'guided';

export type PuzzlePhase =
  | 'intro'
  | 'interact'
  | 'predict'
  | 'answer'
  | 'feedback'
  | 'crossing'
  | 'roof-choice'
  | 'complete';

export type MissionId =
  | 'bb-1'
  | 'bb-2'
  | 'bb-3'
  | 'oh-1'
  | 'oh-2'
  | 'oh-3'
  | 'gg-1'
  | 'gg-2'
  | 'gg-3'
  | 'pp-1'
  | 'pp-2'
  | 'pp-3'
  | 'festival';

export type RewardKind = 'roof' | 'lamp' | 'tree' | 'bench' | 'banner' | 'train-car';

export type ScarfColor = 'coral' | 'sky' | 'sun' | 'berry' | 'mint';
export type ExplorerStyle = 'cub' | 'sprout' | 'star';
export type RoofColor = 'coral' | 'sky' | 'sun' | 'berry';

export type AvatarConfig = {
  style: ExplorerStyle;
  scarfColor: ScarfColor;
  /** Optional local on-device photo URI rendered on the 3D explorer head (family use only). */
  photoUri?: string | null;
};

export type MissionDefinition = {
  id: MissionId;
  islandId: IslandId;
  order: number;
  title: string;
  shortTitle: string;
  skill: MathSkill;
  scene: MissionSceneId;
  puzzleCount: number;
  minRange: number;
  maxRange: number;
  requiredAction: 'join' | 'missing-addend' | 'take-away' | 'compare' | 'make-groups' | 'pick-layout' | 'share-equal' | 'pack-bags' | 'festival';
  promptKey: string;
  rewardId: string;
  rewardKind: RewardKind;
  rewardLabel: string;
  landmarkRepair?: boolean;
  worldPosition: [number, number, number];
  parentActivity: string;
};

export type GroupLayoutOption = {
  id: string;
  groups: number;
  perGroup: number;
  label: string;
};

export type ArrangementExpectation =
  | {
      kind: 'equal-groups';
      groups: number;
      perGroup: number;
      total: number;
    }
  | {
      kind: 'equal-share';
      recipients: number;
      perRecipient: number;
      total: number;
    }
  | {
      kind: 'pack-bags';
      bagSize: number;
      bagCount: number;
      total: number;
    };

export type PuzzleSpec = {
  id: string;
  missionId: MissionId;
  stageIndex: number;
  skill: MathSkill;
  scene: MissionSceneId;
  maxRange: number;
  seed: number;
  /** Semantic operands for this puzzle (persisted so resumed tasks never change). */
  operands: {
    a: number;
    b: number;
    /** Optional third operand for festival or comparison prompts. */
    c?: number;
    /** Optional red/blue ticket split for festival stage 1. */
    redTickets?: number;
    blueTickets?: number;
    carriages?: number;
    ridersPerCarriage?: number;
    departingRiders?: number;
    snacksPerRider?: number;
  };
  correctAnswer: number;
  choices: number[];
  equationText: string;
  promptKey: string;
  promptParams: Record<string, string | number>;
  /** Number of loose/interactive items that must be placed or tapped before answering. */
  interactiveTargetCount: number;
  /** True when the child should predict the total before placing objects. */
  predictFirst: boolean;
  /** Expected arrangement for multiplication/division tasks. */
  arrangement?: ArrangementExpectation;
  /** Layout choices for gg-3. */
  layoutOptions?: GroupLayoutOption[];
  correctLayoutId?: string;
  /** Visual unit label ("planks", "apples", "flowers", etc.). */
  unitLabel: string;
  unitSingular: string;
  /** Distinguishes "how many each?" from "how many bags?" */
  questionUnit: 'total' | 'missing' | 'left' | 'difference' | 'each' | 'bags';
};

export type InputValidity = 'valid' | 'invalid-touch' | 'cancelled-drag';

export type ArrangementEvaluation = {
  ok: boolean;
  feedbackKey: string;
  moveFromIndex?: number;
  moveToIndex?: number;
  message: string;
};

export type NumericEvaluation = {
  validity: InputValidity;
  correct: boolean;
  wrongAttempts: number;
  helpState: HelpState;
  assistance: AssistanceLevel;
  highlightIndex?: number;
  demoStep?: string;
  feedbackKey: string;
  feedbackText: string;
};

export type PuzzleResultRecord = {
  puzzleId: string;
  missionId: MissionId;
  skill: MathSkill;
  maxRange: number;
  visitId: string;
  firstTryCorrect: boolean;
  assistance: AssistanceLevel;
  completedAt: string;
};

export type SkillPracticeState = {
  skill: MathSkill;
  level: 1 | 2 | 3;
  maxRange: number;
  useObjects: boolean;
  consecutiveSupported: number;
};

export type RewardUnlock = {
  rewardId: string;
  kind: RewardKind;
  color?: string;
  unlockedAt: string;
};

export type PlotPlacement = {
  slotId: string;
  rewardId: string;
  updatedAt: string;
};

export type ActiveCheckpoint = {
  schemaVersion: number;
  visitId: string;
  mode: 'story' | 'guided-preview' | 'festival';
  missionId: MissionId;
  stageIndex: number;
  puzzle: PuzzleSpec;
  placedCount: number;
  /** Bucket counts for arrangement tasks (e.g., flowers per bed or berries per bird). */
  bins: number[];
  /** Number of items still in the tray for arrangement tasks. */
  trayRemaining: number;
  selectedLayoutId: string | null;
  attempts: number;
  wrongAttempts: number;
  helpState: HelpState;
  assistance: AssistanceLevel;
  phase: PuzzlePhase;
  chosenRoofColor: RoofColor | null;
  safeSpawnId: string;
  cameraHeading: number;
  updatedAt: string;
};

export type MathIslandsSnapshot = {
  schemaVersion: number;
  avatar: AvatarConfig;
  hasChosenAvatar: boolean;
  activeVisitId: string;
  visitCount: number;
  completedMissions: MissionId[];
  repairedLandmarks: IslandId[];
  festivalCompletedCount: number;
  rewards: RewardUnlock[];
  plotPlacements: PlotPlacement[];
  results: PuzzleResultRecord[];
  skillPractice: Record<MathSkill, SkillPracticeState>;
  checkpoint: ActiveCheckpoint | null;
  chosenRoofColor: RoofColor;
  lastPlayedAt: string | null;
  lastCompletedLandmark: IslandId | null;
};

export type BridgeGapVisualState = {
  gapIndex: number;
  laidCount: number;
  totalNeeded: number;
  repaired: boolean;
};

export type GraphicsPreset = 'balanced' | 'low' | 'high';

export type FrameTimingStats = {
  preset: GraphicsPreset;
  samples: number;
  avgFps: number;
  p95FrameMs: number;
  maxFrameMs: number;
};
