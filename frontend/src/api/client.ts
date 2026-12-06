import type { AspectRatio, InputMethod, VisualStyle } from '../types/domain';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export interface ProjectPayload {
  name: string;
  genre: string;
  auto_genre: boolean;
  visual_style: VisualStyle;
  language: 'Thai' | 'English';
  aspect_ratio: AspectRatio;
  duration_minutes: number;
  input_method: InputMethod;
  initial_prompt: string;
}

export interface StoryActDto {
  id?: string;
  act_number?: number;
  actNumber?: number;
  title: string;
  summary: string;
  content: string;
}

export interface StoryDto {
  id: string;
  version_number: number;
  status: string;
  title: string;
  synopsis: string;
  genre: string;
  structure: string;
  conflict: string;
  prompt: string;
  acts: StoryActDto[];
  similarity_score: number | null;
  similarity_note: string | null;
  created_at: string;
}

export interface ProjectDto extends ProjectPayload {
  id: string;
  created_at: string;
  updated_at: string;
  latest_story: StoryDto | null;
  characters: CharacterAssetDto[];
}

export interface CharacterAssetDto {
  id: string;
  project_id: string;
  code: string;
  name: string;
  status: string;
  data: {
    thai_name: string;
    role: string;
    narrative_function: string;
    personality: string;
    traits: string[];
    goal: string;
    flaw: string;
    character_arc: string;
    relationship_to_protagonist: string;
    appearance: string;
    costume: string;
    continuity_notes: string;
    primary_color: string;
    accent_color: string;
    archetype: 'wukong' | 'jade' | 'erlang' | 'tang' | 'custom';
    prompt: string;
    seed: number;
    voice_id: string;
  };
  versions: Array<{ label: string; timestamp: string; seed: number; prompt: string }>;
  seed: number;
  created_at: string;
  image_url?: string | null;
}

export interface GenerationJobDto {
  id: string;
  status: 'queued' | 'running' | 'succeeded' | 'failed';
  error_message?: string | null;
  story?: StoryDto | null;
  characters?: CharacterAssetDto[];
}

export function startCharacterGeneration(projectId: string, payload: { mode: 'cast' | 'single'; count?: number; name?: string; prompt: string }) {
  return request<{ id: string; status: string }>(`/projects/${encodeURIComponent(projectId)}/character-generations`, {
    method: 'POST', body: JSON.stringify(payload),
  });
}

export function startCharacterRefinement(projectId: string, characterId: string, prompt: string, currentCharacter: Record<string, unknown>) {
  return request<{ id: string; status: string }>(
    `/projects/${encodeURIComponent(projectId)}/characters/${encodeURIComponent(characterId)}/refinements`,
    { method: 'POST', body: JSON.stringify({ prompt, character_id: characterId, current_character: currentCharacter }) }
  );
}

export function approveCharacter(projectId: string, characterId: string) {
  return request<CharacterAssetDto>(
    `/projects/${encodeURIComponent(projectId)}/characters/${encodeURIComponent(characterId)}/approve`,
    { method: 'POST' }
  );
}

export function startCharacterImageGeneration(projectId: string, characterId: string) {
  return request<{ id: string; status: string }>(
    `/projects/${encodeURIComponent(projectId)}/characters/${encodeURIComponent(characterId)}/image-generations`,
    { method: 'POST' }
  );
}

export function characterImageUrl(path: string | null | undefined) {
  return path ? `${API_BASE}${path.replace('/api/v1', '')}` : undefined;
}

export async function waitForCharacterGeneration(
  jobId: string,
  onProgress: (attempt: number) => void
): Promise<CharacterAssetDto[]> {
  const maxAttempts = 180;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const job = await getGenerationJob(jobId);
    if (job.status === 'succeeded' && job.characters?.length) return job.characters;
    if (job.status === 'failed') throw new Error(job.error_message || 'AI สร้างตัวละครไม่สำเร็จ');
    onProgress(attempt);
    await new Promise((resolve) => window.setTimeout(resolve, 1200));
  }
  throw new Error('ใช้เวลาสร้างตัวละครนานเกินกำหนด ลองตรวจสถานะ Backend แล้วกดสร้างใหม่');
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
  } catch {
    throw new Error('เชื่อมต่อ VGEN API ไม่ได้ ตรวจว่า Backend กำลังทำงานอยู่');
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail = body?.detail;
    throw new Error(typeof detail === 'string' ? detail : `API ตอบกลับด้วยสถานะ ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export function listProjects() {
  return request<ProjectDto[]>('/projects');
}

export function createProject(payload: ProjectPayload) {
  return request<ProjectDto>('/projects', { method: 'POST', body: JSON.stringify(payload) });
}

export function deleteProject(projectId: string) {
  return request<{ id: string; deleted: boolean }>(`/projects/${encodeURIComponent(projectId)}`, { method: 'DELETE' });
}

export function startStoryGeneration(projectId: string, payload: ProjectPayload & { revision_context?: string }) {
  return request<{ id: string; status: string }>(`/projects/${encodeURIComponent(projectId)}/story-generations`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getGenerationJob(jobId: string) {
  return request<GenerationJobDto>(`/generation-jobs/${encodeURIComponent(jobId)}`);
}

export function saveStory(
  projectId: string,
  versionId: string,
  payload: Pick<StoryDto, 'title' | 'synopsis' | 'conflict' | 'acts'>,
  approve = false
) {
  const action = approve ? 'approve' : '';
  const suffix = action ? `/${action}` : '';
  return request<StoryDto>(
    `/projects/${encodeURIComponent(projectId)}/story-versions/${encodeURIComponent(versionId)}${suffix}`,
    { method: approve ? 'POST' : 'PUT', body: JSON.stringify(payload) }
  );
}

export async function waitForStoryGeneration(
  jobId: string,
  onProgress: (attempt: number) => void
): Promise<StoryDto> {
  const maxAttempts = 180;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const job = await getGenerationJob(jobId);
    if (job.status === 'succeeded' && job.story) return job.story;
    if (job.status === 'failed') throw new Error(job.error_message || 'AI สร้างเรื่องไม่สำเร็จ');
    onProgress(attempt);
    await new Promise((resolve) => window.setTimeout(resolve, 1200));
  }
  throw new Error('ใช้เวลาสร้างนานเกินกำหนด ลองตรวจสถานะ Backend แล้วกดสร้างใหม่');
}

