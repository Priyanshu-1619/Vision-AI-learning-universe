# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React 19, Vite, Tailwind/CSS modules, Framer Motion, D3.js, Plotly, Lucide Icons; FastAPI Python backend with NumPy, pandas, scikit-learn.

## Users

Primary users are software developers, students, researchers, and self-taught learners building algorithmic competence in Data Science, Machine Learning, and Deep Learning from first principles. They study on desktop and laptop workspaces, often alongside coding terminals or study notes.

## Product Purpose

AI Learning Universe provides a zero-external-dependency, visually rich, and mathematically rigorous educational platform. It demystifies AI algorithms by allowing learners to interactively manipulate mathematical curves, step through backpropagation weights, inspect decision boundaries, and explore concept relationships in a unified, cinematic space environment.

## Positioning

Unlike conventional video tutorial platforms or cloud API wrappers, AI Learning Universe runs 100% locally with zero paid API keys, provides live local scikit-learn computation, recursive descent mathematical graph plotting, and contextual bilingual (English + Hinglish) concept explanations integrated with an interactive three-column workspace.

## Operating Context

Focused study sessions, algorithm review, technical interview preparation, and hands-on laboratory experimentation. Users navigate structured roadmaps across three distinct domains (Data Science, Machine Learning, Deep Learning) and explore individual topic sub-landing pages.

## Capabilities and Constraints

- 100% Local ML execution (scikit-learn, NumPy, pure Python math).
- Three independent domains: Data Science, Machine Learning, Deep Learning with Basic, Intermediate, and Advanced tiers.
- 316 nodes and 682 edges in Concept Universe constellation.
- Strict requirement: No external LLM or AI API keys; all explanations, simulations, and feedback are locally computed and deterministic.
- Full responsive support from desktop (3-column workspace) to mobile/tablet (adaptive drawers and tabs).

## Brand Commitments

- Visual Identity: Cinematic Deep Space Astrophotography. Realistic Earth horizon curvature with electric-blue atmospheric glow, deep black space, distant stars and nebulae.
- Color Palette: Deep Space Black (`#03040A`), Void Black (`#000000`), Deep Navy (`#071329`), Royal Navy (`#0B1F42`), Electric Cobalt (`#2563EB`), Bright Electric Blue (`#38BDF8`), Cyan (`#22D3EE`), Canary Yellow (`#FACC15`), Slate (`#94A3B8`), Border (`#1E293B`).
- Tone: Rigorous, focused, cinematic, educational, empowering.

## Evidence on Hand

- Complete 316-concept database in `backend/data/concepts.json`.
- 13 live local models in `backend/services/` and `frontend/src/utils/labEngine.js`.
- Mathematics graph notes and AST evaluation engine in `frontend/src/utils/safeMathParser.js` and `graphNotesData.js`.
- Progress persistence engine with SQLite backend and localStorage syncing.

## Product Principles

1. **Intuition Before Rigor**: Every concept begins with an ELI5 analogy before introducing formulas and code.
2. **Interactive Proof over Passive Reading**: Concepts must provide parameter sliders, live decision surfaces, or animated steps.
3. **Study Workspace Over BI Dashboard**: Interfaces are built for active learning, personal note-taking, and progress tracking, not vanity analytics.
4. **Architectural Consistency**: Every topic shares a single, robust, reusable learning engine.
5. **Zero External Friction**: No external accounts, no cloud credits, no paid API keys required.
