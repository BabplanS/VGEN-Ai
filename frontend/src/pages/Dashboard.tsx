import type { StudioState } from '../hooks/useStudioState';
import { Projects } from './Projects';

export function Dashboard({ studio }: { studio: StudioState }) {
  return <Projects studio={studio} />;
}
