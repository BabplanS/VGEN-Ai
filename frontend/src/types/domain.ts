export type NavSection =
  | 'dashboard'
  | 'projects'
  | 'workspace'
  | 'media'
  | 'history'
  | 'subscription'
  | 'settings'
  | 'profile';

export type WorkflowStage =
  | 'setup'
  | 'story'
  | 'characters'
  | 'storyboard'
  | 'video'
  | 'audio'
  | 'composition'
  | 'export';

export type StageStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Awaiting Approval'
  | 'Approved'
  | 'Needs Update'
  | 'Failed';

export type AssetStatus = 'Draft' | 'Generating' | 'In Progress' | 'Awaiting Approval' | 'Approved' | 'Needs Update' | 'Failed';

export type VisualStyle = 'Cinematic Realistic' | 'Anime' | '3D Animation' | 'Fantasy' | 'Illustration';
export type AspectRatio = '16:9' | '2.39:1' | '9:16' | '1:1';
export type InputMethod = 'prompt' | 'character_genre';

export interface StoryAct {
  id: string;
  actNumber: number;
  title: string;
  summary: string;
  content: string;
}

export interface StoryVersion {
  id: string;
  label: string;
  timestamp: string;
  title: string;
  synopsis: string;
  conflict: string;
  note: string;
}

export interface CharacterVersion {
  id: string;
  label: string;
  timestamp: string;
  seed: number;
  prompt: string;
}

export interface CharacterAsset {
  id: string;
  code: string;
  name: string;
  thaiName: string;
  role: string;
  personality: string;
  appearance: string;
  costume: string;
  prompt: string;
  status: AssetStatus;
  seed: number;
  archetype: 'wukong' | 'jade' | 'erlang' | 'tang' | 'custom';
  primaryColor: string;
  accentColor: string;
  voiceId: string;
  narrativeFunction?: string;
  traits?: string[];
  goal?: string;
  flaw?: string;
  characterArc?: string;
  relationshipToProtagonist?: string;
  continuityNotes?: string;
  refImageName?: string;
  imageUrl?: string;
  versions: CharacterVersion[];
}

export interface SceneVideoVersion {
  id: string;
  label: string;
  timestamp: string;
  motionIntensity: number;
  cameraMovement: string;
}

export interface SceneAsset {
  id: string;
  sceneNumber: number;
  title: string;
  thaiTitle: string;
  description: string;
  characterIds: string[];
  dialogue: string;
  speakerId: string;
  duration: number; // seconds
  location: string;
  cameraAngle: string;
  shotType: string;
  cameraMovement: string;
  lighting: string;
  colorPalette: string;
  atmosphere: string;
  imagePrompt: string;
  videoPrompt: string;
  motionIntensity: number;
  imageStatus: AssetStatus;
  videoStatus: AssetStatus;
  audioStatus: AssetStatus;
  imageSeed: number;
  artKey: 'birth' | 'training' | 'staff' | 'rebellion' | 'erlang' | 'journey' | 'generic';
  transition: 'Cut' | 'Cross Dissolve' | 'Fade to Black' | 'Whip Pan';
  sfx: string;
  bgm: string;
  ttsSpeed: number;
  ttsPitch: number;
  ttsEmotion: string;
  subtitleTh: string;
  subtitleEn: string;
  videoVersions: SceneVideoVersion[];
}

export interface ProjectData {
  id: string;
  name: string;
  genre: string;
  autoGenre: boolean;
  visualStyle: VisualStyle;
  language: 'Thai' | 'English';
  aspectRatio: AspectRatio;
  durationMinutes: number;
  inputMethod: InputMethod;
  initialPrompt: string;
  lastEdited: string;
  progress: number;
  stageStatuses: Record<WorkflowStage, StageStatus>;
  story: {
    title: string;
    synopsis: string;
    genre: string;
    structure: string;
    conflict: string;
    similarityScore: number;
    similarityNote?: string | null;
    prompt: string;
    acts: StoryAct[];
    versions: StoryVersion[];
  };
  characters: CharacterAsset[];
  scenes: SceneAsset[];
}

export interface HistoryEntry {
  id: string;
  projectId: string;
  projectName: string;
  stage: string;
  action: string;
  credits: number;
  status: 'Success' | 'Failed' | 'Running';
  timestamp: string;
}

export interface PaymentEntry {
  id: string;
  date: string;
  plan: string;
  amount: string;
  method: string;
  status: 'Paid';
}

// ============================================================================
// 2. INITIAL DEMO DATA (มหาเทพเห้งเจีย — THE LEGEND OF SUN WUKONG)
// ============================================================================
