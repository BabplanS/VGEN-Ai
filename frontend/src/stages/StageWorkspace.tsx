import type { StudioState } from '../hooks/useStudioState';
import { SetupStage } from './SetupStage';
import { StoryStage } from './StoryStage';
import { CharactersStage } from './CharactersStage';
import { StoryboardStage } from './StoryboardStage';
import { VideoStage } from './VideoStage';
import { AudioStage } from './AudioStage';
import { CompositionStage } from './CompositionStage';
import { ExportStage } from './ExportStage';
export function StageWorkspace({ studio }: { studio: StudioState }) {
  switch (studio.activeStage) {
    case 'setup': return <SetupStage studio={studio} />;
    case 'story': return <StoryStage studio={studio} />;
    case 'characters': return <CharactersStage studio={studio} />;
    case 'storyboard': return <StoryboardStage studio={studio} />;
    case 'video': return <VideoStage studio={studio} />;
    case 'audio': return <AudioStage studio={studio} />;
    case 'composition': return <CompositionStage studio={studio} />;
    case 'export': return <ExportStage studio={studio} />;
  }
}
