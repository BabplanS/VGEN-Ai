import React, { useState, useEffect, useMemo, useRef } from 'react';
import type { NavSection, WorkflowStage, StageStatus, AssetStatus, VisualStyle, AspectRatio, InputMethod, StoryAct, StoryVersion, CharacterVersion, SceneVideoVersion, CharacterAsset, SceneAsset, ProjectData, HistoryEntry, PaymentEntry } from '../types/domain';
import { INITIAL_DEMO_PROJECT, INITIAL_HISTORY, INITIAL_PAYMENTS } from '../data/demoData';
import {
  createProject as createProjectRequest,
  deleteProject as deleteProjectRequest,
  listProjects as listProjectsRequest,
  startCharacterGeneration,
  startCharacterRefinement,
  startCharacterImageGeneration,
  characterImageUrl,
  approveCharacter as approveCharacterRequest,
  saveStory,
  startStoryGeneration,
  waitForStoryGeneration,
  waitForCharacterGeneration,
  type CharacterAssetDto,
  type ProjectDto,
  type ProjectPayload,
  type StoryDto,
} from '../api/client';

function toCharacterAsset(dto: CharacterAssetDto): CharacterAsset {
  const data = dto.data;
  return {
    id: dto.id,
    code: dto.code,
    name: dto.name,
    thaiName: data.thai_name,
    role: data.role,
    personality: data.personality,
    appearance: data.appearance,
    costume: data.costume,
    prompt: data.prompt,
    status: dto.status === 'approved' ? 'Approved' : 'Awaiting Approval',
    seed: dto.seed,
    archetype: data.archetype,
    primaryColor: data.primary_color,
    accentColor: data.accent_color,
    voiceId: data.voice_id,
    imageUrl: characterImageUrl(dto.image_url),
    narrativeFunction: data.narrative_function,
    traits: data.traits,
    goal: data.goal,
    flaw: data.flaw,
    characterArc: data.character_arc,
    relationshipToProtagonist: data.relationship_to_protagonist,
    continuityNotes: data.continuity_notes,
    versions: dto.versions.map((version, index) => ({
      id: `${dto.id}-v${index + 1}`,
      label: version.label,
      timestamp: new Date(version.timestamp).toLocaleString('th-TH'),
      seed: version.seed,
      prompt: version.prompt,
    })),
  };
}

function toCharacterSnapshot(character: CharacterAsset): Record<string, unknown> {
  return {
    name: character.name,
    thai_name: character.thaiName,
    role: character.role,
    narrative_function: character.narrativeFunction || '',
    personality: character.personality,
    traits: character.traits || [],
    goal: character.goal || '',
    flaw: character.flaw || '',
    character_arc: character.characterArc || '',
    relationship_to_protagonist: character.relationshipToProtagonist || '',
    appearance: character.appearance,
    costume: character.costume,
    continuity_notes: character.continuityNotes || '',
    primary_color: character.primaryColor,
    accent_color: character.accentColor,
    archetype: character.archetype,
    prompt: character.prompt,
    seed: character.seed,
    voice_id: character.voiceId,
  };
}

function toProjectData(project: ProjectDto): ProjectData {
  const savedStory = project.latest_story;
  const story = savedStory
    ? {
        title: savedStory.title,
        synopsis: savedStory.synopsis,
        genre: savedStory.genre,
        structure: savedStory.structure,
        conflict: savedStory.conflict,
        similarityScore: savedStory.similarity_score ?? 0,
        similarityNote: savedStory.similarity_note,
        prompt: savedStory.prompt,
        acts: savedStory.acts.map((act, index) => ({
          id: act.id || `${savedStory.id}-act-${index + 1}`,
          actNumber: act.actNumber ?? act.act_number ?? index + 1,
          title: act.title,
          summary: act.summary,
          content: act.content,
        })),
        versions: [{
          id: savedStory.id,
          label: `v1.${Math.max(0, savedStory.version_number - 1)} (ปัจจุบัน)`,
          timestamp: new Date(savedStory.created_at).toLocaleString('th-TH'),
          title: savedStory.title,
          synopsis: savedStory.synopsis,
          conflict: savedStory.conflict,
          note: 'สร้างด้วย Gemini API',
        }],
      }
    : {
        title: '',
        synopsis: '',
        genre: project.genre,
        structure: '',
        conflict: '',
        similarityScore: 0,
        similarityNote: null,
        prompt: project.initial_prompt,
        acts: [],
        versions: [],
      };

  const stageStatuses = { ...INITIAL_DEMO_PROJECT.stageStatuses };
  stageStatuses.setup = savedStory ? 'Approved' : 'In Progress';
  stageStatuses.story = savedStory ? (savedStory.status === 'approved' ? 'Approved' : 'Awaiting Approval') : 'Not Started';
  for (const stage of ['characters', 'storyboard', 'video', 'audio', 'composition', 'export'] as const) {
    stageStatuses[stage] = 'Not Started';
  }

  return {
    ...INITIAL_DEMO_PROJECT,
    id: project.id,
    name: project.name,
    genre: project.genre,
    autoGenre: project.auto_genre,
    visualStyle: project.visual_style,
    language: project.language,
    aspectRatio: project.aspect_ratio,
    durationMinutes: project.duration_minutes,
    inputMethod: project.input_method,
    initialPrompt: project.initial_prompt,
    lastEdited: new Date(project.updated_at).toLocaleString('th-TH'),
    progress: savedStory ? 18 : 8,
    stageStatuses,
    story: { ...INITIAL_DEMO_PROJECT.story, ...story },
    // Story generation is connected to the API first. Keep the remaining
    // production stages usable as local mock UI until their APIs are built.
    // Clone the demo assets so edits in one API-backed project cannot mutate
    // the shared demo fixture or another project.
    characters: project.characters.map(toCharacterAsset),
    scenes: INITIAL_DEMO_PROJECT.scenes.map((scene) => ({
      ...scene,
      characterIds: [...scene.characterIds],
      videoVersions: scene.videoVersions.map((version) => ({ ...version })),
    })),
  };
}

function toStoryPayload(story: StoryDto) {
  return {
    title: story.title,
    synopsis: story.synopsis,
    genre: story.genre,
    structure: story.structure,
    conflict: story.conflict,
    similarityScore: story.similarity_score ?? 0,
    similarityNote: story.similarity_note,
    prompt: story.prompt,
    acts: story.acts.map((act, index) => ({
      id: act.id || `${story.id}-act-${index + 1}`,
      actNumber: act.actNumber ?? act.act_number ?? index + 1,
      title: act.title,
      summary: act.summary,
      content: act.content,
    })),
    versions: [{
      id: story.id,
      label: `v1.${Math.max(0, story.version_number - 1)} (ปัจจุบัน)`,
      timestamp: new Date(story.created_at).toLocaleString('th-TH'),
      title: story.title,
      synopsis: story.synopsis,
      conflict: story.conflict,
      note: 'สร้างด้วย Gemini API',
    }],
  };
}

export function useStudioState() {

  const persistedProjectIds = useRef(new Set<string>());
  const storyApprovalInFlight = useRef(false);
  const [projectLoadState, setProjectLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [projectLoadAttempt, setProjectLoadAttempt] = useState(0);

  // Navigation & Theme State
  const [navSection, setNavSection] = useState<NavSection>('dashboard');
  const [activeStage, setActiveStage] = useState<WorkflowStage>('storyboard');
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('vgen-theme-mode');
      if (saved === 'light' || saved === 'dark') return saved;
    }
    return 'dark';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode;
    document.documentElement.style.colorScheme = themeMode;
    try {
      window.localStorage.setItem('vgen-theme-mode', themeMode);
    } catch {
      // ignore storage quota errors
    }
  }, [themeMode]);

  useEffect(() => {
    let cancelled = false;
    setProjectLoadState('loading');
    listProjectsRequest()
      .then((savedProjects) => {
        if (cancelled) return;
        persistedProjectIds.current.clear();
        savedProjects.forEach((project) => persistedProjectIds.current.add(project.id));
        const fromServer = savedProjects.map(toProjectData);
        setProjects(fromServer);
        setProjectLoadState('ready');
      })
      .catch(() => {
        if (!cancelled) setProjectLoadState('error');
      });
    return () => {
      cancelled = true;
    };
  }, [projectLoadAttempt]);
  const [inspectorOpen, setInspectorOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Core Projects & Active Project State
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string>(INITIAL_DEMO_PROJECT.id);
  const [quota, setQuota] = useState({ remaining: 184, total: 250, plan: 'Plus' as 'Free' | 'Plus' | 'Premium' });
  const [history, setHistory] = useState<HistoryEntry[]>(INITIAL_HISTORY);
  const [payments, setPayments] = useState<PaymentEntry[]>(INITIAL_PAYMENTS);
  const [autosaveStatus, setAutosaveStatus] = useState<'บันทึกอัตโนมัติแล้ว' | 'กำลังบันทึก...'>('บันทึกอัตโนมัติแล้ว');

  // Dashboard filters
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Active Asset Selections
  const [selectedCharId, setSelectedCharId] = useState<string>('char-wukong');
  const [selectedSceneId, setSelectedSceneId] = useState<string>('sc-01');
  const [draggedSceneId, setDraggedSceneId] = useState<string | null>(null);

  // Studio Interactive States
  const [generatingTask, setGeneratingTask] = useState<{ label: string; progress: number } | null>(null);
  const [videoCompareMode, setVideoCompareMode] = useState<'video' | 'split' | 'still'>('video');
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [audioLanguage, setAudioLanguage] = useState<'th' | 'en'>('th');
  const [audioPartStatuses, setAudioPartStatuses] = useState<
    Record<string, { voice: AssetStatus; bgm: AssetStatus; sfx: AssetStatus; subtitle: AssetStatus }>
  >({
    'sc-01': { voice: 'Approved', bgm: 'Approved', sfx: 'Approved', subtitle: 'Approved' },
    'sc-02': { voice: 'Approved', bgm: 'Approved', sfx: 'Awaiting Approval', subtitle: 'Approved' },
  });
  const [compPlayhead, setCompPlayhead] = useState(12); // seconds
  const [compPlaying, setCompPlaying] = useState(false);
  const [compSubtitleLang, setCompSubtitleLang] = useState<'th' | 'en' | 'off'>('th');
  const [timelineZoom, setTimelineZoom] = useState(100);
  const [trackVolumes, setTrackVolumes] = useState({ dialogue: 90, bgm: 55, sfx: 78 });
  const [trackMuted, setTrackMuted] = useState({ dialogue: false, bgm: false, sfx: false, subtitles: false });
  const [dragOverSceneId, setDragOverSceneId] = useState<string | null>(null);

  // Modals, Export & Toast States
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'warning' | 'error' } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);
  const [currentUser, setCurrentUser] = useState<{
    name: string;
    email: string;
    initials: string;
  } | null>(null);
  const [authModal, setAuthModal] = useState<'login' | 'signup' | null>(null);
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [newProjectModal, setNewProjectModal] = useState(false);
  const [newPrjForm, setNewPrjForm] = useState<{
    name: string;
    genre: string;
    autoGenre: boolean;
    visualStyle: VisualStyle;
    language: 'Thai' | 'English';
    aspectRatio: AspectRatio;
    durationMinutes: number;
    inputMethod: InputMethod;
  }>({
    name: '',
    genre: 'Fantasy / Action',
    autoGenre: false,
    visualStyle: 'Cinematic Realistic',
    language: 'Thai',
    aspectRatio: '2.39:1',
    durationMinutes: 10,
    inputMethod: 'prompt',
  });
  const [promptModal, setPromptModal] = useState<{
    title: string;
    subtitle: string;
    creditCost: number;
    creditCostNote?: string;
    confirmLabel: string;
    promptLabel: string;
    promptPlaceholder: string;
    requirePrompt?: boolean;
    nameLabel?: string;
    namePlaceholder?: string;
    showInsertPosition?: boolean;
    onConfirm: (data: { prompt: string; name: string; insertIndex: number }) => void;
  } | null>(null);
  const [modalPromptText, setModalPromptText] = useState('');
  const [modalNameText, setModalNameText] = useState('');
  const [modalInsertIndex, setModalInsertIndex] = useState(0);
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const [exportConfig, setExportConfig] = useState<{
    resolution: string;
    aspectRatio: AspectRatio;
    format: string;
    subtitles: string;
  }>({
    resolution: '1080p Full HD (1920×804)',
    aspectRatio: '2.39:1',
    format: 'MP4 (H.264 High)',
    subtitles: 'Burn-in Thai + SRT Sidecar',
  });

  const openPromptModal = (config: {
    title: string;
    subtitle: string;
    creditCost: number;
    creditCostNote?: string;
    confirmLabel: string;
    promptLabel: string;
    promptPlaceholder: string;
    requirePrompt?: boolean;
    initialPrompt?: string;
    nameLabel?: string;
    namePlaceholder?: string;
    initialName?: string;
    showInsertPosition?: boolean;
    initialInsertIndex?: number;
    onConfirm: (data: { prompt: string; name: string; insertIndex: number }) => void;
  }) => {
    setModalPromptText(config.initialPrompt || '');
    setModalNameText(config.initialName || '');
    setModalInsertIndex(config.initialInsertIndex ?? 0);
    setPromptModal({
      title: config.title,
      subtitle: config.subtitle,
      creditCost: config.creditCost,
      creditCostNote: config.creditCostNote,
      confirmLabel: config.confirmLabel,
      promptLabel: config.promptLabel,
      promptPlaceholder: config.promptPlaceholder,
      requirePrompt: config.requirePrompt,
      nameLabel: config.nameLabel,
      namePlaceholder: config.namePlaceholder,
      showInsertPosition: config.showInsertPosition,
      onConfirm: config.onConfirm,
    });
  };

  // Deterministic visual-capture states for HTML-to-Figma imports.
  // This only activates when an explicit `capture` query parameter is present.
  useEffect(() => {
    const captureMode = new URLSearchParams(window.location.search).get('capture');
    if (!captureMode) return;

    const stageModes: WorkflowStage[] = ['setup', 'story', 'characters', 'storyboard', 'video', 'audio', 'composition', 'export'];
    if (stageModes.includes(captureMode as WorkflowStage)) {
      setNavSection('workspace');
      setActiveStage(captureMode as WorkflowStage);
      return;
    }

    if (captureMode === 'workspace') {
      setNavSection('workspace');
      setActiveStage('storyboard');
    } else if (captureMode === 'dashboard' || captureMode === 'projects' || captureMode === 'media' || captureMode === 'history' || captureMode === 'subscription' || captureMode === 'settings') {
      setNavSection(captureMode as NavSection);
    } else if (captureMode === 'new-project') {
      setNavSection('dashboard');
      setNewProjectModal(true);
    } else if (captureMode === 'prompt') {
      setNavSection('workspace');
      setActiveStage('story');
      openPromptModal({
        title: 'สร้างโครงเรื่องใหม่ด้วย AI',
        subtitle: 'กำหนดแนวทางและรายละเอียดเรื่องราวสำหรับการสร้าง draft แรก',
        creditCost: 8,
        confirmLabel: 'สร้างโครงเรื่องใหม่',
        promptLabel: 'รายละเอียดเรื่องราว',
        promptPlaceholder: 'อธิบายเรื่องราว ตัวละคร และโทนภาพยนตร์...',
        onConfirm: () => setPromptModal(null),
      });
    } else if (captureMode === 'auth') {
      setAuthModal('login');
    } else if (captureMode === 'confirmation') {
      setNavSection('projects');
      setConfirmDialog({
        title: 'ลบโปรเจกต์',
        message: 'คุณแน่ใจหรือไม่ว่าต้องการลบโปรเจกต์นี้ การดำเนินการนี้ไม่สามารถย้อนกลับได้',
        confirmLabel: 'ลบโปรเจกต์',
        onConfirm: () => setConfirmDialog(null),
      });
    }
  }, []);

  const getSceneAudioParts = (scene: SceneAsset) =>
    audioPartStatuses[scene.id] || {
      voice: scene.audioStatus,
      bgm: scene.audioStatus,
      sfx: scene.audioStatus,
      subtitle: scene.audioStatus,
    };

  const updateSceneAudioPart = (
    scene: SceneAsset,
    part: 'voice' | 'bgm' | 'sfx' | 'subtitle',
    status: AssetStatus
  ) => {
    const current = getSceneAudioParts(scene);
    const updated = { ...current, [part]: status };
    setAudioPartStatuses((prev) => ({ ...prev, [scene.id]: updated }));
    const allApproved =
      updated.voice === 'Approved' &&
      updated.bgm === 'Approved' &&
      updated.sfx === 'Approved' &&
      updated.subtitle === 'Approved';
    updateActiveProject((p) => ({
      ...p,
      scenes: p.scenes.map((sc) =>
        sc.id === scene.id ? { ...sc, audioStatus: allApproved ? 'Approved' : 'In Progress' } : sc
      ),
    }));
  };

  const showToast = (message: string, type: 'success' | 'warning' | 'error' = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Derived active project
  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0] || INITIAL_DEMO_PROJECT,
    [projects, activeProjectId]
  );

  const selectedChar = useMemo(
    () => activeProject.characters.find((c) => c.id === selectedCharId) || activeProject.characters[0],
    [activeProject, selectedCharId]
  );

  const selectedScene = useMemo(
    () => activeProject.scenes.find((s) => s.id === selectedSceneId) || activeProject.scenes[0],
    [activeProject, selectedSceneId]
  );

  const totalSequenceDuration = useMemo(
    () => activeProject.scenes.reduce((acc, s) => acc + s.duration, 0),
    [activeProject.scenes]
  );

  // Composition playback loop
  useEffect(() => {
    if (!compPlaying) return;
    const interval = setInterval(() => {
      setCompPlayhead((t) => (t >= totalSequenceDuration ? 0 : +(t + 0.25).toFixed(2)));
    }, 250);
    return () => clearInterval(interval);
  }, [compPlaying, totalSequenceDuration]);

  // Helper to update active project with autosave indicator
  const updateActiveProject = (updater: (p: ProjectData) => ProjectData) => {
    setAutosaveStatus('กำลังบันทึก...');
    setProjects((prev) =>
      prev.map((p) => (p.id === activeProject.id ? { ...updater(p), lastEdited: 'เมื่อสักครู่' } : p))
    );
    setTimeout(() => setAutosaveStatus('บันทึกอัตโนมัติแล้ว'), 500);
  };

  // Simulated AI Generation Pipeline with Quota Deduction & History Logging
  const runAIGeneration = (
    label: string,
    creditCost: number,
    stageLabel: string,
    onComplete: () => void
  ) => {
    if (quota.remaining < creditCost) {
      showToast(`โควต้าไม่เพียงพอ (ต้องการ ${creditCost} Credits)`, 'error');
      return;
    }
    setGeneratingTask({ label, progress: 12 });
    let prog = 12;
    const timer = setInterval(() => {
      prog += 22;
      if (prog >= 100) {
        clearInterval(timer);
        setGeneratingTask(null);
        setQuota((q) => ({ ...q, remaining: Math.max(0, q.remaining - creditCost) }));
        setHistory((h) => [
          {
            id: `GEN-${Math.floor(8850 + Math.random() * 900)}`,
            projectId: activeProject.id,
            projectName: activeProject.name,
            stage: stageLabel,
            action: label,
            credits: creditCost,
            status: 'Success',
            timestamp: 'เมื่อสักครู่',
          },
          ...h,
        ]);
        onComplete();
      } else {
        setGeneratingTask({ label, progress: prog });
      }
    }, 240);
  };

  // ============================================================================
  // 6. WORKFLOW HANDLERS (HUMAN-IN-THE-LOOP + SIMPLE BACK / NEXT)
  // ============================================================================

  const STAGE_ORDER: WorkflowStage[] = [
    'setup',
    'story',
    'characters',
    'storyboard',
    'video',
    'audio',
    'composition',
    'export',
  ];

  const STAGE_LABEL_MAP: Record<WorkflowStage, string> = {
    setup: 'ตั้งค่าโปรเจกต์',
    story: 'สตูดิโอโครงเรื่อง',
    characters: 'สตูดิโอตัวละคร',
    storyboard: 'ฉากและสตอรีบอร์ด',
    video: 'สตูดิโอวิดีโอ',
    audio: 'สตูดิโอเสียงพากย์และดนตรี',
    composition: 'ตัดต่อและรวมฉาก',
    export: 'ส่งออกวิดีโอ',
  };

  const currentStageIndex = STAGE_ORDER.indexOf(activeStage);

  const goPrevStage = () => {
    if (currentStageIndex > 0) {
      setActiveStage(STAGE_ORDER[currentStageIndex - 1]);
    }
  };

  const goNextStage = () => {
    if (currentStageIndex < STAGE_ORDER.length - 1) {
      if (activeStage === 'setup' && activeProject.story.acts.length === 0) {
        showToast('ใส่ Prompt และสร้างโครงเรื่องก่อนเข้าหน้า AI Story Director', 'warning');
        return;
      }
      const next = STAGE_ORDER[currentStageIndex + 1];
      updateActiveProject((p) => ({
        ...p,
        progress: Math.max(p.progress, Math.round(((currentStageIndex + 2) / STAGE_ORDER.length) * 100)),
        stageStatuses: {
          ...p.stageStatuses,
          [activeStage]: 'Approved',
          [next]: p.stageStatuses[next] === 'Not Started' ? 'In Progress' : p.stageStatuses[next],
        },
      }));
      setActiveStage(next);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const projectName = newPrjForm.name.trim() || 'Untitled Cinematic Film';
    const payload: ProjectPayload = {
      name: projectName,
      genre: newPrjForm.genre.trim() || 'Fantasy / Action',
      auto_genre: newPrjForm.autoGenre,
      visual_style: newPrjForm.visualStyle,
      language: newPrjForm.language,
      aspect_ratio: newPrjForm.aspectRatio,
      duration_minutes: newPrjForm.durationMinutes,
      input_method: newPrjForm.inputMethod,
      initial_prompt: '',
    };

    setGeneratingTask({ label: 'กำลังบันทึกโปรเจกต์', progress: 35 });
    try {
      const savedProject = await createProjectRequest(payload);
      const created = toProjectData(savedProject);
      persistedProjectIds.current.add(created.id);
      setProjects((prev) => [created, ...prev.filter((project) => project.id !== created.id)]);
      setActiveProjectId(created.id);
      setNewProjectModal(false);
      setNavSection('workspace');
      setActiveStage('setup');
      showToast(`สร้างโปรเจกต์ "${projectName}" แล้ว — ตั้งค่าเรื่องก่อนเริ่มสร้างได้เลย`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'บันทึกโปรเจกต์ไม่สำเร็จ', 'error');
    } finally {
      setGeneratingTask(null);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    const isPersisted = persistedProjectIds.current.has(projectId);
    try {
      if (isPersisted) await deleteProjectRequest(projectId);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'ลบโปรเจกต์จากฐานข้อมูลไม่สำเร็จ', 'error');
      return;
    }

    persistedProjectIds.current.delete(projectId);
    const remaining = projects.filter((project) => project.id !== projectId);
    setProjects(remaining);
    if (activeProjectId === projectId && remaining[0]) setActiveProjectId(remaining[0].id);
    setConfirmDialog(null);
    showToast('ลบโปรเจกต์และข้อมูลที่เกี่ยวข้องเรียบร้อยแล้ว');
  };

  const handleGenerateStory = async (storyPrompt: string, revisionContext?: string) => {
    if (storyPrompt.trim().length < 8) {
      showToast('กรุณาใส่ Prompt อย่างน้อย 8 ตัวอักษร', 'warning');
      return;
    }

    const payload: ProjectPayload = {
      name: activeProject.name,
      genre: activeProject.genre.trim() || 'Drama',
      auto_genre: activeProject.autoGenre,
      visual_style: activeProject.visualStyle,
      language: activeProject.language,
      aspect_ratio: activeProject.aspectRatio,
      duration_minutes: activeProject.durationMinutes,
      input_method: activeProject.inputMethod,
      initial_prompt: storyPrompt.trim(),
    };

    setGeneratingTask({ label: 'กำลังส่งโจทย์ให้ Gemini', progress: 8 });
    try {
      const job = await startStoryGeneration(activeProject.id, { ...payload, revision_context: revisionContext });
      // The API creates or updates this project as part of story generation.
      persistedProjectIds.current.add(activeProject.id);
      const generated = await waitForStoryGeneration(job.id, (attempt) => {
        setGeneratingTask({
          label: attempt < 8 ? 'กำลังวางแกนเรื่องและตัวละคร' : 'กำลังเขียนและตรวจโครงเรื่อง',
          progress: Math.min(92, 14 + Math.floor((attempt / 180) * 78)),
        });
      });
      const story = toStoryPayload(generated);
      setProjects((prev) =>
        prev.map((project) =>
          project.id === activeProject.id
            ? {
                ...project,
                genre: payload.genre,
                initialPrompt: payload.initial_prompt,
                stageStatuses: { ...project.stageStatuses, setup: 'Approved', story: 'Awaiting Approval' },
                progress: Math.max(project.progress, 18),
                story: {
                  ...project.story,
                  ...story,
                  versions: [
                    ...story.versions,
                    ...project.story.versions.map((version) => ({
                      ...version,
                      label: version.label.replace(' (ปัจจุบัน)', '').replace(' (Current)', ''),
                    })),
                  ],
                },
                lastEdited: 'เมื่อสักครู่',
              }
            : project
        )
      );
      setGeneratingTask({ label: 'กำลังเปิดสตูดิโอโครงเรื่อง', progress: 100 });
      setNavSection('workspace');
      setActiveStage('story');
      window.setTimeout(() => setGeneratingTask(null), 350);
      showToast('สร้างเรื่องย่อและบันทึกเวอร์ชันแล้ว — ตรวจเรื่องก่อนอนุมัติ');
    } catch (error) {
      setGeneratingTask(null);
      showToast(error instanceof Error ? error.message : 'สร้างเรื่องไม่สำเร็จ', 'error');
    }
  };

  const handleRegenerateStory = (isRefine = false) => {
    openPromptModal({
      title: isRefine ? 'ปรับทั้งเรื่องด้วย AI' : 'สร้างเรื่องด้วย AI',
      subtitle: isRefine
        ? 'บอกสิ่งที่ต้องการเปลี่ยน แล้ว AI จะเขียนใหม่ทั้งเรื่องทุก Chapter พร้อมตรวจความต่อเนื่อง'
        : 'ใส่แนวคิดเรื่องที่ต้องการ แล้ว AI จะสร้างเรื่องฉบับเต็ม แบ่งเป็น Chapter ตามความยาว',
      creditCost: 4,
      confirmLabel: isRefine ? 'ปรับทั้งเรื่อง' : 'สร้างเรื่องและเปิดหน้าแก้ไข',
      promptLabel: isRefine ? 'คำสั่งปรับเรื่องทั้งฉบับ' : 'Prompt เรื่องที่ต้องการสร้าง',
      promptPlaceholder: isRefine
        ? 'เช่น เปลี่ยนแรงจูงใจของตัวเอกให้ผูกกับครอบครัว เพิ่มความลึกลับตั้งแต่ต้น และเขียนทุก Chapter ให้รองรับตอนจบใหม่...'
        : 'บอกหัวข้อ แนวเรื่อง โทน และสิ่งที่อยากให้เกิดขึ้นในเรื่อง...',
      initialPrompt: '',
      requirePrompt: true,
      onConfirm: ({ prompt }) => {
        const cleanPrompt = prompt.trim();
        if (cleanPrompt.length < 8) {
          showToast('กรุณาใส่ Prompt อย่างน้อย 8 ตัวอักษร', 'warning');
          return;
        }
        const revisionContext = [
          isRefine ? 'ปรับปรุงเรื่องฉบับปัจจุบันทั้งเรื่องตามคำขอ เขียนทุก Chapter ใหม่ให้สอดคล้องกัน รักษาข้อเท็จจริงและความต่อเนื่องเดิม เว้นแต่ผู้ใช้สั่งให้เปลี่ยน' : 'สร้างเรื่องฉบับเต็มจาก Prompt นี้ แบ่งเป็น Chapter ตามจำนวนที่กำหนด',
          `คำขอของผู้ใช้: ${cleanPrompt}`,
          ...(isRefine ? [`เรื่องฉบับปัจจุบัน: ${JSON.stringify({ title: activeProject.story.title, synopsis: activeProject.story.synopsis, conflict: activeProject.story.conflict, acts: activeProject.story.acts })}`] : []),
        ].join('\n\n');
        const storyPrompt = isRefine ? activeProject.initialPrompt.trim() || cleanPrompt : cleanPrompt;
        void handleGenerateStory(storyPrompt, revisionContext);
      },
    });
  };

  const handleApproveStory = async () => {
    if (storyApprovalInFlight.current) return;
    if (!activeProject.story.acts.length) {
      showToast('ยังไม่มีโครงเรื่องให้อนุมัติ กรุณาสร้างเรื่องก่อน', 'warning');
      return;
    }
    storyApprovalInFlight.current = true;
    try {
    const storyVersionId = activeProject.story.versions[0]?.id;
    const isApiVersion = Boolean(storyVersionId && /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(storyVersionId));
    if (isApiVersion && storyVersionId) {
      try {
        await saveStory(
          activeProject.id,
          storyVersionId,
          {
            title: activeProject.story.title,
            synopsis: activeProject.story.synopsis,
            conflict: activeProject.story.conflict,
            acts: activeProject.story.acts,
          },
          true
        );
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'บันทึกการอนุมัติไม่สำเร็จ', 'error');
        return;
      }
    }
    updateActiveProject((project) => ({
      ...project,
      stageStatuses: { ...project.stageStatuses, story: 'Approved', characters: 'In Progress' },
    }));
    showToast('อนุมัติโครงเรื่องแล้ว กำลังส่งทุก Chapter ให้ Gemini วิเคราะห์ตัวละคร');
    const generated = await runCharacterRequest('cast', '');
    setActiveStage('characters');
    if (!generated) {
      showToast('อนุมัติโครงเรื่องแล้ว แต่สร้างตัวละครไม่สำเร็จ ไปที่หน้าตัวละครแล้วลองวิเคราะห์ใหม่ได้', 'error');
    }
    } finally {
      storyApprovalInFlight.current = false;
    }
  };

  const runCharacterRequest = async (mode: 'cast' | 'single', prompt: string, name = ''): Promise<boolean> => {
    const estimatedCreditCost = mode === 'cast'
      ? Math.max(3, Math.ceil(activeProject.story.acts.length / 2)) * 6
      : 6;
    if (!activeProject.story.acts.length) {
      showToast('สร้างโครงเรื่องด้วย AI ก่อน เพื่อให้ตัวละครอ้างอิงจากเหตุการณ์และโลกของเรื่อง', 'warning');
      return false;
    }
    if (quota.remaining < estimatedCreditCost) {
      showToast(`โควต้าไม่เพียงพอ (ชุดตัวละครนี้ประเมินไว้ประมาณ ${estimatedCreditCost} เครดิต)`, 'error');
      return false;
    }
    setGeneratingTask({ label: mode === 'cast' ? 'กำลังอ่านเรื่องและออกแบบชุดตัวละครด้วย Gemini' : `กำลังสร้างตัวละคร ${name}`, progress: 8 });
    try {
      const job = await startCharacterGeneration(activeProject.id, { mode, count: mode === 'single' ? 1 : undefined, name: name.trim() || undefined, prompt: prompt.trim() });
      const result = await waitForCharacterGeneration(job.id, (attempt) => {
        setGeneratingTask({
          label: attempt < 8 ? 'Gemini กำลังอ่านโครงเรื่องและบทต่าง ๆ' : mode === 'cast' ? 'Gemini กำลังสร้างตัวละครและตรวจความสัมพันธ์' : 'Gemini กำลังออกแบบบุคลิกและรูปลักษณ์',
          progress: Math.min(92, 14 + Math.floor((attempt / 180) * 78)),
        });
      });
      const generated = result.map(toCharacterAsset);
      const creditCost = mode === 'cast' ? generated.length * 6 : 6;
      setProjects((current) => current.map((project) => project.id === activeProject.id ? {
        ...project,
        stageStatuses: { ...project.stageStatuses, characters: 'Awaiting Approval' },
        characters: mode === 'cast' ? generated : [...project.characters, ...generated],
        lastEdited: 'เมื่อสักครู่',
      } : project));
      setSelectedCharId(generated[0].id);
      setQuota((current) => ({ ...current, remaining: Math.max(0, current.remaining - creditCost) }));
      setHistory((items) => [{
        id: `GEN-${Math.floor(8850 + Math.random() * 900)}`, projectId: activeProject.id,
        projectName: activeProject.name, stage: 'ตัวละคร', action: mode === 'cast' ? `สร้างชุดตัวละคร ${generated.length} ตัวด้วย Gemini` : `สร้างตัวละคร ${generated[0].name} ด้วย Gemini`,
        credits: creditCost, status: 'Success', timestamp: 'เมื่อสักครู่',
      }, ...items]);
      setGeneratingTask({ label: 'บันทึกชุดตัวละครในฐานข้อมูลแล้ว', progress: 100 });
      window.setTimeout(() => setGeneratingTask(null), 400);
      showToast(mode === 'cast' ? `Gemini อ่านเรื่องและสร้างชุดตัวละคร ${generated.length} ตัวแล้ว ตรวจบทบาทและความต่อเนื่องก่อนอนุมัติ` : `Gemini สร้างตัวละคร "${generated[0].name}" และบันทึกแล้ว`);
      return true;
    } catch (error) {
      setGeneratingTask(null);
      showToast(error instanceof Error ? error.message : 'Gemini สร้างตัวละครไม่สำเร็จ', 'error');
      return false;
    }
  };

  const handleGenerateCharacterCast = () => openPromptModal({
    title: 'สร้างชุดตัวละครจากโครงเรื่อง',
    subtitle: 'Gemini จะไล่อ่านทุกบทเพื่อรวบรวมตัวละครที่มีชื่อและมีบทบาทในเรื่องให้ครบ พร้อมบุคลิก ลักษณะกายภาพ และเครื่องแต่งกาย โดยไม่สร้างภาพ',
    creditCost: Math.max(3, Math.ceil(activeProject.story.acts.length / 2)) * 6,
    creditCostNote: 'ประมาณ · คิดจริงตามจำนวนตัวละครที่พบ',
    confirmLabel: 'วิเคราะห์เรื่องและสร้างชุดตัวละคร',
    promptLabel: 'แนวทางเพิ่มเติม (ไม่ใส่ก็ได้)',
    promptPlaceholder: 'เช่น เน้นรายละเอียดเครื่องแต่งกายตามยุคสมัย และแยกบุคลิกของตัวละครให้ชัดเจน...',
    initialPrompt: '',
    onConfirm: ({ prompt }) => { void runCharacterRequest('cast', prompt); },
  });

  const handleAddCharacterWithPrompt = () => openPromptModal({
    title: 'เพิ่มตัวละครใหม่',
    subtitle: 'Gemini จะอ้างอิงโครงเรื่องและตัวละครเดิม เพื่อสร้างตัวละครที่ไม่ซ้ำและเข้ากับเรื่อง',
    creditCost: 6,
    confirmLabel: 'สร้างตัวละครใหม่ด้วย Gemini',
    nameLabel: 'ชื่อตัวละคร',
    namePlaceholder: 'เช่น ปีศาจกระทิง, เจ้าแม่กวนอิม...',
    initialName: '',
    promptLabel: 'บทบาท บุคลิก หรือรายละเอียดที่ต้องการ',
    promptPlaceholder: 'อธิบายตัวละครที่อยากเพิ่ม หรือเว้นว่างให้ AI ช่วยออกแบบ...',
    initialPrompt: '',
    onConfirm: ({ name, prompt }) => { void runCharacterRequest('single', prompt, name); },
  });

  const handleRegenerateCharacter = (char: CharacterAsset) => openPromptModal({
    title: `ปรับปรุงตัวละคร: ${char.name}`,
    subtitle: 'Gemini จะปรับข้อมูลตัวละครตามคำขอ โดยรักษาบทบาทและข้อเท็จจริงในเรื่อง พร้อมบันทึกเป็นเวอร์ชันใหม่',
    creditCost: 6,
    confirmLabel: 'ปรับปรุงด้วย Gemini',
    promptLabel: 'สิ่งที่ต้องการปรับ',
    promptPlaceholder: 'เช่น ทำให้มีแรงจูงใจขัดแย้งกับตัวเอกมากขึ้น แต่ยังมีเหตุผลที่เห็นใจได้...',
    initialPrompt: '',
    onConfirm: async ({ prompt }) => {
      const cleanPrompt = prompt.trim();
      if (!cleanPrompt) { showToast('กรุณาระบุสิ่งที่ต้องการปรับ', 'warning'); return; }
      if (quota.remaining < 6) { showToast('โควต้าไม่เพียงพอ (ต้องการ 6 เครดิต)', 'error'); return; }
      setGeneratingTask({ label: `กำลังให้ Gemini ปรับตัวละคร ${char.name}`, progress: 8 });
      try {
        const job = await startCharacterRefinement(activeProject.id, char.id, cleanPrompt, toCharacterSnapshot(char));
        const result = await waitForCharacterGeneration(job.id, (attempt) => setGeneratingTask({
          label: attempt < 8 ? 'Gemini กำลังทบทวนตัวละครและเรื่อง' : `Gemini กำลังปรับ ${char.name} และตรวจความต่อเนื่อง`,
          progress: Math.min(92, 14 + Math.floor((attempt / 180) * 78)),
        }));
        const updated = result.map(toCharacterAsset)[0];
        setProjects((current) => current.map((project) => project.id === activeProject.id ? {
          ...project,
          stageStatuses: { ...project.stageStatuses, characters: 'Awaiting Approval', storyboard: project.stageStatuses.storyboard === 'Approved' ? 'Needs Update' : project.stageStatuses.storyboard },
          characters: project.characters.map((character) => character.id === char.id ? updated : character),
          lastEdited: 'เมื่อสักครู่',
        } : project));
        setSelectedCharId(updated.id);
        setQuota((current) => ({ ...current, remaining: Math.max(0, current.remaining - 6) }));
        setGeneratingTask({ label: 'บันทึกเวอร์ชันตัวละครแล้ว', progress: 100 });
        window.setTimeout(() => setGeneratingTask(null), 400);
        showToast(`Gemini ปรับตัวละคร "${updated.name}" แล้ว ตรวจเวอร์ชันใหม่ก่อนอนุมัติ`);
      } catch (error) {
        setGeneratingTask(null);
        showToast(error instanceof Error ? error.message : 'Gemini ปรับตัวละครไม่สำเร็จ', 'error');
      }
    },
  });

  const handleApproveCharacter = async (char: CharacterAsset) => {
    if (/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(char.id)) {
      try { await approveCharacterRequest(activeProject.id, char.id); }
      catch (error) { showToast(error instanceof Error ? error.message : 'บันทึกการอนุมัติไม่สำเร็จ', 'error'); return; }
    }
    updateActiveProject((project) => ({
      ...project,
      characters: project.characters.map((item) => item.id === char.id ? { ...item, status: 'Approved' } : item),
    }));
    showToast(`อนุมัติตัวละคร "${char.name}" แล้ว`);
  };

  const handleApproveAllCharacters = async () => {
    const persisted = activeProject.characters.filter((char) => /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(char.id));
    try {
      await Promise.all(persisted.map((char) => approveCharacterRequest(activeProject.id, char.id)));
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'บันทึกการอนุมัติไม่สำเร็จ', 'error');
      return;
    }
    updateActiveProject((project) => ({
      ...project,
      progress: Math.max(project.progress, 50),
      stageStatuses: { ...project.stageStatuses, characters: 'Approved' },
      characters: project.characters.map((char) => ({ ...char, status: 'Approved' })),
    }));
    setActiveStage('storyboard');
    showToast('อนุมัติตัวละครทั้งหมดแล้ว เข้าสู่หน้าฉากและสตอรีบอร์ด');
  };

  const handleGenerateCharacterImage = async (char: CharacterAsset) => {
    if (!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(char.id)) {
      showToast('สร้างหรือปรับข้อมูลตัวละครด้วย Gemini ก่อน จึงจะสร้างภาพอ้างอิงได้', 'warning');
      return;
    }
    const creditCost = 6;
    if (quota.remaining < creditCost) {
      showToast(`โควต้าไม่เพียงพอ (ต้องการ ${creditCost} เครดิต)`, 'error');
      return;
    }
    setGeneratingTask({ label: `กำลังสร้างภาพ 4 มุมของ ${char.name} ด้วย Gemini Image`, progress: 10 });
    try {
      const job = await startCharacterImageGeneration(activeProject.id, char.id);
      const result = await waitForCharacterGeneration(job.id, (attempt) => setGeneratingTask({
        label: attempt < 8 ? `Gemini กำลังออกแบบภาพของ ${char.name}` : 'กำลังจัดภาพด้านหน้า ด้านข้าง ด้านหลัง และภาพใบหน้า',
        progress: Math.min(92, 15 + Math.floor((attempt / 180) * 76)),
      }));
      const updated = result.map(toCharacterAsset)[0];
      setProjects((current) => current.map((project) => project.id === activeProject.id ? {
        ...project,
        characters: project.characters.map((character) => character.id === char.id ? updated : character),
        lastEdited: 'เมื่อสักครู่',
      } : project));
      setQuota((current) => ({ ...current, remaining: Math.max(0, current.remaining - creditCost) }));
      setGeneratingTask({ label: 'บันทึกภาพอ้างอิงในฐานข้อมูลแล้ว', progress: 100 });
      window.setTimeout(() => setGeneratingTask(null), 400);
      showToast(`สร้างและบันทึกภาพอ้างอิงของ "${char.name}" แล้ว`);
    } catch (error) {
      setGeneratingTask(null);
      showToast(error instanceof Error ? error.message : 'สร้างภาพตัวละครไม่สำเร็จ', 'error');
    }
  };

  const handleAddSceneWithPrompt = () => {
    const nextNum = activeProject.scenes.length + 1;
    openPromptModal({
      title: 'เพิ่มฉากใหม่ในสตอรีบอร์ด',
      subtitle: 'บอก AI ว่าต้องการเหตุการณ์ มุมกล้อง และบรรยากาศแบบไหน พร้อมเลือกตำแหน่งที่จะแทรกฉากได้ทันที',
      creditCost: 4,
      confirmLabel: 'สร้างและแทรกฉากใหม่',
      nameLabel: 'ชื่อฉาก',
      namePlaceholder: 'เช่น เห้งเจียทะยานฝ่าสายฟ้า, พบอาจารย์ผูถี...',
      initialName: `ฉากใหม่ที่ ${nextNum}`,
      showInsertPosition: true,
      initialInsertIndex: activeProject.scenes.length,
      promptLabel: 'คำอธิบายเหตุการณ์และภาพที่ต้องการ (Scene Prompt)',
      promptPlaceholder: 'เช่น ซุนหงอคงยืนบนก้อนเมฆสีทองกลางพายุ มุมกล้องต่ำ แสงสายฟ้าฟาดด้านหลัง...',
      initialPrompt: '',
      onConfirm: ({ name, prompt, insertIndex }) => {
        const sceneTitle = name.trim() || `ฉากใหม่ที่ ${nextNum}`;
        const finalPrompt = prompt.trim() || `Cinematic 2.39:1 film still of ${sceneTitle}, dramatic lighting, photorealistic`;
        runAIGeneration(`กำลังสร้างฉาก "${sceneTitle}"`, 4, 'สตอรีบอร์ด', () => {
          const newScene: SceneAsset = {
            ...activeProject.scenes[0],
            id: `sc-${Date.now()}`,
            sceneNumber: insertIndex + 1,
            title: sceneTitle,
            thaiTitle: sceneTitle,
            description: finalPrompt,
            dialogue: 'บทพูดร่างอัตโนมัติสำหรับฉากใหม่...',
            imagePrompt: finalPrompt,
            videoPrompt: `Cinematic camera motion for ${sceneTitle}`,
            imageStatus: 'Awaiting Approval',
            videoStatus: 'Draft',
            audioStatus: 'Draft',
            imageSeed: Math.floor(100 + Math.random() * 899),
            artKey: 'generic',
            videoVersions: [],
          };
          updateActiveProject((p) => {
            const list = [...p.scenes];
            const safeIdx = Math.max(0, Math.min(list.length, insertIndex));
            list.splice(safeIdx, 0, newScene);
            const renumbered = list.map((sc, idx) => ({ ...sc, sceneNumber: idx + 1 }));
            return {
              ...p,
              stageStatuses: { ...p.stageStatuses, storyboard: 'Awaiting Approval' },
              scenes: renumbered,
            };
          });
          setSelectedSceneId(newScene.id);
          showToast(`แทรกฉาก "${sceneTitle}" ที่ลำดับฉากที่ ${insertIndex + 1} แล้ว`);
        });
      },
    });
  };

  const handleRegenerateSceneImage = (scene: SceneAsset) => {
    openPromptModal({
      title: `แก้ไข / สร้างภาพใหม่: ฉากที่ ${scene.sceneNumber}`,
      subtitle: 'ปรับแก้คำสั่งภาพ (Image Prompt) มุมกล้อง หรือบรรยากาศก่อนให้ AI สร้างภาพสตอรีบอร์ดใหม่',
      creditCost: 4,
      confirmLabel: 'สร้างภาพฉากใหม่',
      promptLabel: 'คำสั่งสร้างภาพสตอรีบอร์ด (Image Prompt)',
      promptPlaceholder: 'เช่น เพิ่มหมอกควันสีทองและแสงย้อนจากด้านหลังให้ดูอลังการยิ่งขึ้น...',
      initialPrompt: scene.imagePrompt,
      onConfirm: ({ prompt }) => {
        const finalPrompt = prompt.trim() || scene.imagePrompt;
        runAIGeneration(`กำลังสร้างภาพใหม่ ฉากที่ ${scene.sceneNumber}`, 4, 'สตอรีบอร์ด', () => {
          updateActiveProject((p) => ({
            ...p,
            stageStatuses: {
              ...p.stageStatuses,
              storyboard: 'Awaiting Approval',
              video: p.stageStatuses.video === 'Approved' ? 'Needs Update' : p.stageStatuses.video,
            },
            scenes: p.scenes.map((sc) =>
              sc.id === scene.id
                ? {
                    ...sc,
                    imagePrompt: finalPrompt,
                    imageSeed: sc.imageSeed + 17,
                    imageStatus: 'Awaiting Approval',
                    videoStatus: sc.videoStatus === 'Approved' ? 'Needs Update' : sc.videoStatus,
                  }
                : sc
            ),
          }));
          showToast(`สร้างภาพสตอรีบอร์ดฉากที่ ${scene.sceneNumber} ใหม่แล้ว`);
        });
      },
    });
  };

  const handleReorderScenes = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    updateActiveProject((p) => {
      const list = [...p.scenes];
      const fromIdx = list.findIndex((s) => s.id === sourceId);
      const toIdx = list.findIndex((s) => s.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return p;
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      const renumbered = list.map((sc, idx) => ({ ...sc, sceneNumber: idx + 1 }));
      return { ...p, scenes: renumbered };
    });
    showToast('สลับลำดับและจัดเลขฉากใหม่เรียบร้อยแล้ว');
  };

  const handleGenerateSceneVideo = (scene: SceneAsset) => {
    openPromptModal({
      title: `สร้าง / ปรับแก้วิดีโอฉากที่ ${scene.sceneNumber}`,
      subtitle: 'ระบุการเคลื่อนไหวของกล้อง ตัวละคร หรือเอฟเฟกต์ที่ต้องการในคลิปวิดีโอฉากนี้',
      creditCost: 12,
      confirmLabel: 'เริ่มสร้างวิดีโอฉากนี้',
      promptLabel: 'Prompt การเคลื่อนไหวและมุมกล้อง (Video Prompt)',
      promptPlaceholder: 'เช่น กล้องค่อยๆ ซูมเข้าช้าๆ ผ้าคลุมปลิวไสวตามแรงลม มีประกายไฟลอยแบบสโลว์โมชัน...',
      initialPrompt: scene.videoPrompt,
      onConfirm: ({ prompt }) => {
        const finalPrompt = prompt.trim() || scene.videoPrompt;
        runAIGeneration(
          `กำลังสร้างคลิปวิดีโอ ฉากที่ ${scene.sceneNumber}`,
          12,
          'วิดีโอ',
          () => {
            updateActiveProject((p) => ({
              ...p,
              stageStatuses: {
                ...p.stageStatuses,
                video: 'Awaiting Approval',
                composition: 'Needs Update',
              },
              scenes: p.scenes.map((sc) =>
                sc.id === scene.id
                  ? {
                      ...sc,
                      videoPrompt: finalPrompt,
                      videoStatus: 'Awaiting Approval',
                      videoVersions: [
                        {
                          id: `vv-${Date.now()}`,
                          label: `v1.${sc.videoVersions.length + 1}`,
                          timestamp: 'เมื่อสักครู่',
                          motionIntensity: sc.motionIntensity,
                          cameraMovement: sc.cameraMovement,
                        },
                        ...sc.videoVersions,
                      ],
                    }
                  : sc
              ),
            }));
            showToast(`สร้างวิดีโอฉากที่ ${scene.sceneNumber} ตามคำสั่งเรียบร้อยแล้ว`);
          }
        );
      },
    });
  };

  const handleGenerateAudio = (scene: SceneAsset, mode: 'voice' | 'bgm' | 'sfx') => {
    const langText = audioLanguage === 'th' ? 'ภาษาไทย' : 'ภาษาอังกฤษ';
    const titleMap = {
      voice: `แก้ไข / สร้างเสียงพากย์ (${langText}): ฉากที่ ${scene.sceneNumber}`,
      bgm: `แก้ไข / สร้างดนตรีพื้นหลัง (BGM): ฉากที่ ${scene.sceneNumber}`,
      sfx: `แก้ไข / สร้างเสียงประกอบ (SFX): ฉากที่ ${scene.sceneNumber}`,
    };
    const subtitleMap = {
      voice: `ปรับแก้บทพูดหรืออารมณ์น้ำเสียง (${langText}) ก่อนให้ AI สังเคราะห์เสียงพากย์`,
      bgm: 'ระบุแนวดนตรี อารมณ์ และเครื่องดนตรีที่ต้องการสำหรับดนตรีประกอบฉากนี้',
      sfx: 'ระบุเสียงประกอบและบรรยากาศที่ต้องการให้ AI สร้างสำหรับฉากนี้',
    };
    const initialMap = {
      voice: audioLanguage === 'th' ? scene.dialogue : scene.subtitleEn,
      bgm: scene.bgm,
      sfx: scene.sfx,
    };

    openPromptModal({
      title: titleMap[mode],
      subtitle: subtitleMap[mode],
      creditCost: 3,
      confirmLabel: mode === 'voice' ? 'สร้างเสียงพากย์' : mode === 'bgm' ? 'สร้างดนตรี BGM' : 'สร้างเสียงประกอบ SFX',
      promptLabel:
        mode === 'voice'
          ? `บทพูดและอารมณ์เสียงพากย์ (${langText})`
          : mode === 'bgm'
          ? 'คำอธิบายดนตรีพื้นหลัง (BGM Prompt)'
          : 'คำอธิบายเสียงประกอบ (SFX Prompt)',
      promptPlaceholder:
        mode === 'voice'
          ? 'เช่น พูดด้วยน้ำเสียงดุดัน ก้องกังวาน และเน้นคำท้ายประโยค...'
          : mode === 'bgm'
          ? 'เช่น ดนตรีออเคสตราผสมซอเอ้อร์หูและกลองไทโกะ อารมณ์ยิ่งใหญ่...'
          : 'เช่น เสียงฟ้าร้องดังสนั่นตามด้วยเสียงหินแตกกระจายและลมภูเขา...',
      initialPrompt: initialMap[mode],
      onConfirm: ({ prompt }) => {
        const finalPrompt = prompt.trim();
        runAIGeneration(
          mode === 'voice'
            ? `กำลังสร้างเสียงพากย์ (${langText}) ฉากที่ ${scene.sceneNumber}`
            : mode === 'bgm'
            ? `กำลังสร้างดนตรี BGM ฉากที่ ${scene.sceneNumber}`
            : `กำลังสร้างเสียงประกอบ SFX ฉากที่ ${scene.sceneNumber}`,
          3,
          'เสียงพากย์และดนตรี',
          () => {
            updateActiveProject((p) => ({
              ...p,
              stageStatuses: {
                ...p.stageStatuses,
                audio: 'Awaiting Approval',
              },
              scenes: p.scenes.map((sc) =>
                sc.id === scene.id
                  ? {
                      ...sc,
                      dialogue: mode === 'voice' && audioLanguage === 'th' && finalPrompt ? finalPrompt : sc.dialogue,
                      subtitleTh: mode === 'voice' && audioLanguage === 'th' && finalPrompt ? finalPrompt : sc.subtitleTh,
                      subtitleEn: mode === 'voice' && audioLanguage === 'en' && finalPrompt ? finalPrompt : sc.subtitleEn,
                      bgm: mode === 'bgm' && finalPrompt ? finalPrompt : sc.bgm,
                      sfx: mode === 'sfx' && finalPrompt ? finalPrompt : sc.sfx,
                      audioStatus: 'Awaiting Approval',
                    }
                  : sc
              ),
            }));
            updateSceneAudioPart(scene, mode, 'Awaiting Approval');
            showToast(
              mode === 'voice'
                ? `สร้างเสียงพากย์ (${langText}) เรียบร้อยแล้ว`
                : mode === 'bgm'
                ? 'สร้างดนตรีพื้นหลัง BGM เรียบร้อยแล้ว'
                : 'สร้างเสียงประกอบ SFX เรียบร้อยแล้ว'
            );
          }
        );
      },
    });
  };

  const handleStartExport = () => {
    setExportProgress(10);
    let p = 10;
    const t = setInterval(() => {
      p += 18;
      if (p >= 100) {
        clearInterval(t);
        setExportProgress(100);
        updateActiveProject((prj) => ({
          ...prj,
          progress: 100,
          stageStatuses: { ...prj.stageStatuses, export: 'Approved' },
        }));
        showToast('เรนเดอร์ไฟล์วิดีโอเสร็จสมบูรณ์ พร้อมดาวน์โหลดแล้ว');
      } else {
        setExportProgress(p);
      }
    }, 300);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authForm.email.trim() || !authForm.password.trim()) {
      showToast('กรุณากรอกอีเมลและรหัสผ่านให้ครบถ้วน', 'warning');
      return;
    }
    if (authModal === 'signup') {
      if (!authForm.name.trim()) {
        showToast('กรุณากรอกชื่อผู้ใช้งาน', 'warning');
        return;
      }
      if (authForm.password !== authForm.confirmPassword) {
        showToast('รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน', 'error');
        return;
      }
    }
    const rawName = authModal === 'signup' ? authForm.name.trim() : authForm.email.split('@')[0];
    const firstName = rawName.split(/\s+/)[0] || rawName;
    const initials = firstName.slice(0, 2).toUpperCase();
    setCurrentUser({
      name: firstName,
      email: authForm.email.trim(),
      initials,
    });
    const mode = authModal;
    setAuthModal(null);
    setAuthForm({ name: '', email: '', password: '', confirmPassword: '' });
    setNavSection('dashboard');
    showToast(mode === 'signup' ? `สมัครสมาชิกสำเร็จ ยินดีต้อนรับคุณ ${firstName}` : `เข้าสู่ระบบสำเร็จ ยินดีต้อนรับคุณ ${firstName}`);
  };
return { navSection, setNavSection, activeStage, setActiveStage, themeMode, setThemeMode, inspectorOpen, setInspectorOpen, mobileNavOpen, setMobileNavOpen, sidebarCollapsed, setSidebarCollapsed, projects, setProjects, projectLoadState, reloadProjects: () => setProjectLoadAttempt((attempt) => attempt + 1), activeProjectId, setActiveProjectId, quota, setQuota, history, setHistory, payments, setPayments, autosaveStatus, setAutosaveStatus, searchQuery, setSearchQuery, viewMode, setViewMode, selectedCharId, setSelectedCharId, selectedSceneId, setSelectedSceneId, draggedSceneId, setDraggedSceneId, generatingTask, setGeneratingTask, videoCompareMode, setVideoCompareMode, isPlayingVideo, setIsPlayingVideo, isPlayingVoice, setIsPlayingVoice, audioLanguage, setAudioLanguage, audioPartStatuses, setAudioPartStatuses, compPlayhead, setCompPlayhead, compPlaying, setCompPlaying, compSubtitleLang, setCompSubtitleLang, timelineZoom, setTimelineZoom, trackVolumes, setTrackVolumes, trackMuted, setTrackMuted, dragOverSceneId, setDragOverSceneId, toast, setToast, confirmDialog, setConfirmDialog, currentUser, setCurrentUser, authModal, setAuthModal, authForm, setAuthForm, newProjectModal, setNewProjectModal, newPrjForm, setNewPrjForm, promptModal, setPromptModal, modalPromptText, setModalPromptText, modalNameText, setModalNameText, modalInsertIndex, setModalInsertIndex, exportProgress, setExportProgress, exportConfig, setExportConfig, openPromptModal, getSceneAudioParts, updateSceneAudioPart, showToast, activeProject, selectedChar, selectedScene, totalSequenceDuration, updateActiveProject, runAIGeneration, STAGE_ORDER, STAGE_LABEL_MAP, currentStageIndex, goPrevStage, goNextStage, handleCreateProject, handleDeleteProject, handleGenerateStory, handleRegenerateStory, handleApproveStory, handleGenerateCharacterCast, handleAddCharacterWithPrompt, handleRegenerateCharacter, handleApproveCharacter, handleApproveAllCharacters, handleGenerateCharacterImage, handleAddSceneWithPrompt, handleRegenerateSceneImage, handleReorderScenes, handleGenerateSceneVideo, handleGenerateAudio, handleStartExport, handleAuthSubmit };
}
export type StudioState = ReturnType<typeof useStudioState>;
