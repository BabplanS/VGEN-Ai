# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + TypeScript + Vite for the frontend, with a planned FastAPI backend, PostgreSQL, Redis, object storage, and FFmpeg. VGEN is a new project; demoui is reference-only.

## Users

The primary user is an independent filmmaker or content creator who needs to move from a small story idea to a coherent AI-assisted video without a full production team.

## Product Purpose

VGEN coordinates story, character, scene, image, video, audio, subtitle, and composition steps in one production workspace. Success means a user can create a distinctive story and carry its characters and creative decisions consistently through a finished video workflow.

## Positioning

VGEN combines originality checking with character continuity. It does not only generate a story; it remembers prior concepts, identifies repeated tropes, proposes divergent concepts, and keeps a shared character bible across scenes.

## Operating Context

The user works through a staged production flow: project setup, story, characters, storyboard, video, audio, composition, and export. Long-running AI work is represented by queued jobs, progress, retry, quota, and history states.

## Capabilities and Constraints

- The first implementation uses mock data and provider interfaces before live AI APIs.
- Story originality uses Story DNA, multiple concepts, similarity search, novelty evaluation, and regeneration.
- Character continuity uses a shared character bible and reference assets.
- The UI must preserve the dark cinematic direction established in demoui while remaining a separate codebase.
- All important controls need working destinations or states; no dead-end buttons.
- Future platform requirements include user management, projects, history, subscriptions, payments, quota, processing status, error handling, access control, API documentation, Docker, CI/CD, and security testing.

## Brand Commitments

The product name is VGEN AI. The working identity is a dark, cinematic production workspace with blue/cyan accents and clear, professional Thai product copy.

## Evidence on Hand

The requirement document, week-one feasibility material, course rubric, existing demoui frontend, and connected Figma screens are available as reference. No user testimonials or production metrics should be invented.

## Product Principles

1. Originality is a system capability, not a longer prompt.
2. Character continuity is a first-class production constraint.
3. Every long-running action explains its state and recovery path.
4. A creator should be able to inspect and edit AI output before committing it.
5. The workflow should feel like one studio, not a collection of disconnected generators.
