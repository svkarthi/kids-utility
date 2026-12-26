import type { MissionId } from '../types';

export type MathIslandsStackParamList = {
  Village: { resumeCheckpoint?: boolean; openMissionId?: MissionId } | undefined;
  Mission: {
    missionId: MissionId;
    mode?: 'story' | 'guided-preview' | 'festival';
    resume?: boolean;
  };
  Build: undefined;
};
