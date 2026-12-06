import { AppShell } from './AppShell';
import { Topbar } from '../components/Topbar';
import { Sidebar } from '../components/Sidebar';
import { WorkflowToolbar } from '../components/WorkflowToolbar';
import { BottomPanel, ScenePicker } from '../components/BottomPanel';
import { RightInspector } from '../components/RightInspector';
import { Projects } from '../pages/Projects';
import { Dashboard } from '../pages/Dashboard';
import { Media } from '../pages/Media';
import { HistoryPage } from '../pages/History';
import { Subscription } from '../pages/Subscription';
import { SettingsPage } from '../pages/Settings';
import { Profile } from '../pages/Profile';
import { StageWorkspace } from '../stages/StageWorkspace';
import { PromptModal } from '../dialogs/PromptModal';
import { GenerationProgressDialog } from '../dialogs/GenerationProgressDialog';
import { NewProjectModal } from '../dialogs/NewProjectModal';
import { AuthModal } from '../dialogs/AuthModal';
import { ConfirmationDialog } from '../dialogs/ConfirmationDialog';
import { Toast } from '../dialogs/Toast';
import { useStudioState } from '../hooks/useStudioState';
import { Button } from '../components/Button';
import { FolderKanban, Plus } from 'lucide-react';

export default function App() {
  const studio = useStudioState();
  const { navSection, projects, projectLoadState, reloadProjects, setNewProjectModal } = studio;

  return (
    <AppShell>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-[#0A84FF] focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-white shadow-lg"
      >
        ข้ามไปยังเนื้อหาหลัก
      </a>
      <Topbar studio={studio} />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar studio={studio} />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <WorkflowToolbar studio={studio} />
          <main id="main-content" className="flex-1 overflow-x-hidden overflow-y-auto bg-[#0D0D0F]">
            {navSection === 'workspace' && projects.length > 0 && <ScenePicker studio={studio} />}
            {navSection === 'dashboard' && <Dashboard studio={studio} />}
            {navSection === 'projects' && <Projects studio={studio} isMyProjectsOnly />}
            {navSection === 'workspace' && (projects.length > 0 ? (
              <StageWorkspace studio={studio} />
            ) : (
              <section className="flex min-h-full flex-col items-center justify-center px-6 py-12 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.10] bg-white/[0.04] text-[#64D2FF]">
                  <FolderKanban className="h-5 w-5" />
                </span>
                <h1 className="mt-4 text-base font-semibold text-[#F5F5F7]">
                  {projectLoadState === 'loading' ? 'กำลังโหลดโปรเจกต์…' : projectLoadState === 'error' ? 'เชื่อมต่อฐานข้อมูลไม่ได้' : 'ยังไม่มีโปรเจกต์'}
                </h1>
                <p className="mt-2 max-w-sm text-xs leading-5 text-[#A1A1A6]">
                  {projectLoadState === 'error'
                    ? 'ตรวจการเชื่อมต่อ Backend แล้วลองโหลดรายการใหม่'
                    : projectLoadState === 'loading'
                      ? 'กำลังตรวจสอบรายการโปรเจกต์ที่บันทึกไว้'
                      : 'สร้างโปรเจกต์ก่อน แล้วจึงเริ่มทำงานในสตูดิโอได้'}
                </p>
                {projectLoadState === 'error' ? (
                  <Button variant="secondary" className="mt-4" onClick={reloadProjects}>ลองโหลดอีกครั้ง</Button>
                ) : projectLoadState === 'ready' ? (
                  <Button variant="primary" className="mt-4" onClick={() => setNewProjectModal(true)}>
                    <Plus className="h-3.5 w-3.5" /> สร้างโปรเจกต์ใหม่
                  </Button>
                ) : null}
              </section>
            ))}
            {navSection === 'subscription' && <Subscription studio={studio} />}
            {navSection === 'profile' && <Profile studio={studio} />}
            <Media studio={studio} />
            <HistoryPage studio={studio} />
            <SettingsPage studio={studio} />
          </main>
          {navSection === 'workspace' && projects.length > 0 && <BottomPanel studio={studio} />}
        </div>
        {navSection === 'workspace' && projects.length > 0 && <RightInspector studio={studio} />}
      </div>
      <PromptModal studio={studio} />
      <GenerationProgressDialog studio={studio} />
      <NewProjectModal studio={studio} />
      <AuthModal studio={studio} />
      <ConfirmationDialog studio={studio} />
      <Toast studio={studio} />
    </AppShell>
  );
}
