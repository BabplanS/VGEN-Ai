# VGEN AI — Project Scope and Progress

Updated: 2026-12-03

## Current project state

**Phase:** MVP vertical slice. The frontend has the main production workflow and supporting screens. Story generation is connected to the FastAPI/Gemini backend; downstream production stages remain frontend mock UI.

**Latest check:** `cd frontend && npm run build` passed on 2026-12-04. The project currently has no automated test script.

## 1. Product definition and planning

- [x] Product direction: an AI-assisted film production workspace, from story idea through export
- [x] Target users and primary production workflow documented in `PRODUCT.md`
- [x] VGEN AI brand applied to the app and product documentation
- [x] MVP direction uses provider APIs and a story originality workflow; custom model training is not an MVP requirement
- [ ] Consolidate detailed functional requirements, acceptance criteria, and priority into a versioned MVP spec
- [ ] Define roles, permissions, supported languages, usage limits, and non-functional targets
- [ ] Confirm provider choices, cost limits, retention rules, and data ownership

## 2. UX, visual design, and motion

- [x] Dark/light theme and core visual direction
- [x] Responsive app shell, navigation, inspector, workflow toolbar, and timeline structure
- [x] Shared selection patterns for characters and scenes; storyboard scene reorder; story act navigation
- [x] Base `prefers-reduced-motion` support
- [ ] Finish responsive review at desktop, tablet, and mobile sizes
- [ ] Define motion rules for navigation, modals, selection, drag/reorder, loading, success, and errors
- [ ] Implement and review motion across the full workflow
- [ ] Review accessibility: keyboard use, focus order, contrast, labels, zoom, and reduced motion
- [ ] Create a consistent empty, loading, retry, error, and offline state for every screen

## 3. Frontend application

### Implemented prototype screens

- [x] App shell, top bar, collapsible sidebar, workflow navigation, right inspector, and bottom timeline
- [x] Dashboard and project list
- [x] Project setup and visual-style selection
- [x] Story editor and act-level refinement
- [x] Character studio and reference sheets
- [x] Storyboard editor, scene selection, and ordering
- [x] Video generation controls and comparison view
- [x] Voice, music, sound effects, and subtitle controls
- [x] Composition/timeline and export configuration
- [x] Media library, generation history, subscription, settings, and profile
- [x] New-project, auth, prompt, generation-progress, confirmation, and toast dialogs

### Frontend work remaining

- [ ] Replace mock state with typed API clients and real persistence
- [ ] Add route/deep-link behavior and restore the user’s current project/work stage
- [ ] Add form validation, unsaved-change handling, error recovery, and upload states
- [ ] Review all controls and flows end to end; ensure no dead ends or misleading demo actions
- [ ] Add frontend unit/component and end-to-end coverage

## 4. Backend foundation and data

- [ ] Create FastAPI service and versioned API conventions
- [ ] Define PostgreSQL schema and migrations for users, projects, stories, characters, scenes, assets, jobs, credits, subscriptions, and history
- [ ] Add authentication, session/token lifecycle, password reset, and account management
- [ ] Add authorization and ownership checks for every project and asset
- [ ] Implement project/story/character/scene CRUD and version history
- [ ] Add object storage for references, generated media, and exported files
- [ ] Add validation, pagination, rate limits, structured errors, and API documentation

## 5. Story generation and originality

- [ ] Define Story DNA fields and how they persist between projects
- [ ] Generate multiple genuinely different story concepts from one brief
- [ ] Build trope/repetition detection and similarity search over prior concepts
- [ ] Score novelty and explain why a concept is similar or distinct
- [ ] Generate alternatives that deliberately change premise, conflict, character goals, or world rules
- [ ] Expand a selected concept into synopsis, acts, scenes, and dialogue
- [ ] Support targeted edits, regeneration, approval, and version comparison
- [ ] Evaluate originality and Thai-language quality against a reviewed sample set
- [ ] Reassess custom model training only if provider-based generation plus retrieval fails measured quality goals

## 6. Character continuity

- [ ] Define a canonical character bible and structured attributes
- [ ] Generate/edit character descriptions and reference sheets through a provider
- [ ] Store user-uploaded references and generated versions
- [ ] Reuse character identity and references consistently in scene prompts
- [ ] Detect character drift and let users review/fix affected scenes

## 7. Storyboard, image, and video generation

- [ ] Convert approved story structure into editable scenes and shot plans
- [ ] Generate storyboard images with prompt, camera, lighting, palette, and reference controls
- [ ] Implement image provider adapters, job status, retry, cancellation, and provider errors
- [ ] Generate video per scene and store multiple versions for comparison
- [ ] Preserve character, location, and visual-style continuity across shots
- [ ] Track provider, model, prompt, seed, cost, and output metadata for each generation

## 8. Audio and subtitles

- [ ] Integrate text-to-speech voices, language, emotion, and speed controls
- [ ] Generate or upload music and sound effects per scene
- [ ] Edit and persist Thai/English dialogue and subtitles
- [ ] Synchronize audio/subtitles to scene duration and timeline position
- [ ] Support preview, retry, replacement, and per-track volume/mute

## 9. Composition and export

- [ ] Persist timeline clips, order, trims, transitions, and audio levels
- [ ] Implement reliable preview playback and playhead synchronization
- [ ] Build server-side rendering/export pipeline with FFmpeg
- [ ] Support MP4/MOV/WebM, target resolutions/aspect ratios, and subtitles
- [ ] Report real render progress, cancellation, failure, retry, and download readiness
- [ ] Verify audio/video sync, output integrity, and large-project behavior

## 10. Jobs, credits, subscriptions, and payments

- [ ] Add durable job queue for long-running AI and render tasks
- [ ] Track progress, retries, cancellation, and failure recovery across sessions
- [ ] Calculate and reserve credits from real provider costs
- [ ] Add plans, entitlements, billing history, and usage history
- [ ] Integrate payment provider, webhooks, refunds, and reconciliation
- [ ] Protect against duplicate jobs, duplicate charges, and quota race conditions

## 11. Media, history, and collaboration

- [ ] Connect media library to stored assets and project permissions
- [ ] Build searchable, filterable generation history with rerun/open actions
- [ ] Add autosave with conflict handling and visible save/error states
- [ ] Decide whether MVP includes multiple collaborators; if so, add invites, roles, and concurrent-edit handling

## 12. Security, privacy, and reliability

- [ ] Protect secrets and configure separate development/staging/production environments
- [ ] Secure file uploads, signed URLs, access control, and deletion/retention policies
- [ ] Add input validation, abuse controls, rate limiting, and audit logging
- [ ] Define backup, restore, incident, and provider-outage procedures
- [ ] Review privacy, consent, and handling of user prompts and generated media

## 13. QA, deployment, and operations

- [ ] Add automated unit, integration, API-contract, and end-to-end checks
- [ ] Test the full production workflow with real provider responses and failure cases
- [ ] Run accessibility, responsive, browser, performance, and security reviews
- [ ] Add Docker configuration, CI/CD, migrations, and release process
- [ ] Add logs, metrics, alerts, job monitoring, and cost monitoring
- [ ] Deploy staging, run acceptance review, then deploy production
- [ ] Write setup, API, operations, and user help documentation

## Current next milestone

Complete the motion design review before implementing new UI animations. Then finish the frontend flow review and define the MVP backend/API boundary before starting integrations.
