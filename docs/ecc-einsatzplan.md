# ECC-Einsatzplan für vlori

*Stand: 29.11.2026 · ECC 2.2.3 · aus dem installierten Plugin erzeugt. Die Liste „Ja“ ist von Hand kuratiert. Alle anderen Zuordnungen folgen Namensregeln und werden nach dem Stack-ADR (Phase 3) nachgeschärft.*

## Zusammenfassung

| Art | Ja | Je nach Stack | Optional | Prüfen | Nein | Gesamt |
|---|--:|--:|--:|--:|--:|--:|
| Agent | 23 | 8 | 9 | 0 | 32 | 72 |
| Command | 27 | 6 | 39 | 0 | 27 | 99 |
| Skill | 82 | 27 | 74 | 1 | 144 | 328 |

**Bedeutung:** *Ja*: in einer Phase fest eingeplant. *Je nach Stack*: hängt an der Technikentscheidung. *Optional*: Werkzeuge für die Arbeitsweise des Agenten (Sessions, Hooks, Lernen), kein direkter Produktbeitrag. *Prüfen*: unklar, vor Gebrauch ansehen. *Nein*: fachfremd oder andere Programmiersprache.

## Eingeplant nach Phase

### Phase 1 Recherche

| Art | Name | Wofür |
|---|---|---|
| Skill | `competitive-platform-analysis` | Vergleich Recruiting-Plattformen |
| Skill | `competitive-report-structure` | Aufbau des Wettbewerbsberichts |
| Skill | `deep-research` | Recherche mit Quellen (in Phase 1 genutzt) |
| Skill | `exa-search` | Websuche, sobald Exa autorisiert ist |
| Skill | `market-research` | Marktgröße, Wettbewerb SAP-Vermittlung |
| Skill | `research-ops` | Recherche-Ablage und -Pflege |
| Skill | `search-first` | Erst suchen, dann bauen |

### Phase 2 Produkt

| Art | Name | Wofür |
|---|---|---|
| Command | `plan-prd` | PRD schreiben |
| Command | `prp-prd` | PRD im PRP-Format |
| Skill | `brand-discovery` | Markenkern vlori: seriös, vertraut |
| Skill | `brand-voice` | Tonalität der Texte |
| Skill | `context-and-decisions` | Entscheidungen festhalten |
| Skill | `council` | Strittige Entscheidungen aus mehreren Blickwinkeln |
| Skill | `council-multi-model` | wie council, mit mehreren Modellen |
| Skill | `intent-driven-development` | Ziele vor Lösungen festhalten |
| Skill | `product-capability` | Fähigkeiten der Plattform schneiden |
| Skill | `product-lens` | Produktsicht: Nutzen für Fachkraft und Projektgeber |
| Skill | `recursive-decision-ledger` | Entscheidungsprotokoll |

### Phase 3 Architektur

| Art | Name | Wofür |
|---|---|---|
| Agent | `architect` | Systemarchitektur, Stack-ADR |
| Agent | `code-architect` | Bauplan aus Architektur ableiten |
| Skill | `api-design` | APIs für Profile, Projekte, Matching |
| Skill | `architecture-decision-records` | ADR zur Stack-Wahl |
| Skill | `backend-patterns` | Backend-Muster |
| Skill | `blueprint` | Gesamt-Blaupause |
| Skill | `contract-first` | Schnittstellen zuerst festlegen |
| Skill | `cost-aware-llm-pipeline` | KI-Assistent wirtschaftlich bauen |
| Skill | `hexagonal-architecture` | Matching-Kern unabhängig von Adaptern (Credly, KI) |
| Skill | `prompt-caching-strategy` | KI-Kosten senken |
| Skill | `recsys-pipeline-architect` | Matching/Empfehlung als Pipeline |
| Skill | `regex-vs-llm-structured-text` | Projektbeschreibung strukturiert auslesen |

### Phase 4 Design

| Art | Name | Wofür |
|---|---|---|
| Agent | `a11y-architect` | Barrierefreiheit von Anfang an (BFSG, WCAG 2.2) |
| Command | `ui-canvas` | Seitenentwürfe |
| Skill | `dashboard-builder` | Projektgeber-Cockpit |
| Skill | `design-system` | Design-System vlori |
| Skill | `frontend-design-direction` | Gestaltungsrichtung festlegen |
| Skill | `make-interfaces-feel-better` | Feinschliff Interaktion |
| Skill | `motion-foundations` | Nur sparsame, erklärende Bewegung |
| Skill | `taste` | Qualitätsmaßstab Gestaltung |
| Skill | `taste-application` | Maßstab anwenden |
| Skill | `taste-distillation` | Maßstab aus Vorbildern (sap.com, LinkedIn) ableiten |
| Skill | `ui-canvas` | Seitenentwürfe |

### Phase 5 Planung

| Art | Name | Wofür |
|---|---|---|
| Agent | `planner` | Umsetzungsplan |
| Command | `orch-build-mvp` | MVP-Schnitt |
| Command | `plan` | Plan je Feature |
| Command | `plan-canvas` | Plan visuell |
| Command | `prp-plan` | Plan im PRP-Format |
| Skill | `orch-build-mvp` | MVP-Schnitt |
| Skill | `plan-canvas` | Plan visuell |
| Skill | `plan-orchestrate` | Mehrere Pläne koordinieren |

### Phase 5 Umsetzung

| Art | Name | Wofür |
|---|---|---|
| Agent | `build-error-resolver` | Build-Fehler |
| Agent | `code-simplifier` | Code vereinfachen |
| Agent | `docs-lookup` | Aktuelle Doku zu UI5, Framework, Credly |
| Agent | `refactor-cleaner` | Altlasten der v2 entfernen |
| Agent | `tdd-guide` | Tests zuerst |
| Command | `build-fix` | Build-Fehler |
| Command | `feature-dev` | Geführte Feature-Entwicklung |
| Command | `orch-add-feature` | Feature hinzufügen |
| Command | `orch-change-feature` | Feature ändern |
| Command | `orch-fix-defect` | Fehler beheben |
| Command | `orch-refine-code` | Code verfeinern |
| Command | `project-init` | Neues Projekt aufsetzen |
| Command | `prp-implement` | Plan umsetzen |
| Command | `refactor-clean` | Altlasten der v2 entfernen |
| Skill | `coding-standards` | Code-Regeln |
| Skill | `database-migrations` | Schema-Änderungen sicher |
| Skill | `deployment-patterns` | Auslieferung |
| Skill | `docker-patterns` | falls Container-Hosting in der EU |
| Skill | `documentation-lookup` | Aktuelle Doku zu UI5, Framework, Credly |
| Skill | `error-handling` | Fehlerbehandlung |
| Skill | `frontend-a11y` | Barrierefreie Komponenten |
| Skill | `frontend-patterns` | Frontend-Muster |
| Skill | `git-workflow` | Branches, Commits |
| Skill | `github-ops` | GitHub (gh CLI installiert) |
| Skill | `i18n-sync` | Deutsch zuerst, Englisch später |
| Skill | `mailtrap-email-integration` | Transaktions-E-Mails (Bestätigung, Anfragen) |
| Skill | `orch-add-feature` | Feature hinzufügen |
| Skill | `orch-change-feature` | Feature ändern |
| Skill | `orch-fix-defect` | Fehler beheben |
| Skill | `orch-pipeline` | Ablauf Plan → Bau → Review |
| Skill | `orch-refine-code` | Code verfeinern |
| Skill | `postgres-patterns` | wahrscheinliche Datenbank |
| Skill | `tdd-workflow` | Tests zuerst |
| Skill | `typescript-patterns` | TypeScript (sehr wahrscheinlicher Stack) |

### Phase 6 Prüfung

| Art | Name | Wofür |
|---|---|---|
| Agent | `code-reviewer` | Review jeder Änderung |
| Agent | `comment-analyzer` | Kommentarqualität |
| Agent | `database-reviewer` | Datenbank-Review |
| Agent | `e2e-runner` | E2E ausführen |
| Agent | `performance-optimizer` | Lighthouse ≥ 90 |
| Agent | `pr-test-analyzer` | Tests im PR |
| Agent | `security-reviewer` | Sicherheit: Profile, personenbezogene Daten |
| Agent | `seo-specialist` | SEO-Audit |
| Agent | `silent-failure-hunter` | Verschluckte Fehler |
| Agent | `type-design-analyzer` | Datenmodell Profil/Projekt |
| Agent | `typescript-reviewer` | TS-Review |
| Command | `code-review` | Review jeder Änderung |
| Command | `quality-gate` | Freigabe-Schranke |
| Command | `security-scan` | Automatischer Scan |
| Command | `test-coverage` | Testabdeckung |
| Skill | `accessibility` | WCAG 2.2 AA |
| Skill | `agent-eval` | Güte der KI-Antworten |
| Skill | `ai-regression-testing` | KI-Assistent und Matching gegen Regression |
| Skill | `browser-qa` | Prüfung im Browser |
| Skill | `change-impact` | Auswirkungen von Änderungen |
| Skill | `click-path-audit` | Klickpfade Registrierung/Anfrage |
| Skill | `delivery-gate` | Auslieferungs-Schranke |
| Skill | `e2e-testing` | Ende-zu-Ende: Profil, Projekt-Assistent |
| Skill | `eval-harness` | Güte der Team-Blaupausen messen |
| Skill | `production-audit` | Vor Livegang |
| Skill | `security-review` | Sicherheits-Review |
| Skill | `security-scan` | Automatischer Scan |
| Skill | `seo` | Auffindbarkeit „SAP Berater finden“ |
| Skill | `verification-loop` | Prüfschleife |
| Skill | `web-perimeter-owasp-2025-audit` | OWASP 2025 |

### Phase 7 Betrieb

| Art | Name | Wofür |
|---|---|---|
| Skill | `canary-watch` | Nach Livegang beobachten |

### Phase 7 Übergabe

| Art | Name | Wofür |
|---|---|---|
| Agent | `commit-reviewer` | Commit-Nachrichten |
| Agent | `doc-updater` | Doku aktuell halten |
| Command | `pr` | Pull Requests |
| Command | `prp-commit` | Commits |
| Command | `prp-pr` | Pull Requests |
| Command | `review-pr` | PR prüfen |
| Command | `update-codemaps` | Code-Landkarte |
| Command | `update-docs` | Doku aktuell halten |
| Skill | `codebase-onboarding` | Einstieg für weitere Entwickler/innen |
| Skill | `conventional-commit-review` | Commit-Nachrichten |
| Skill | `docs-governance` | Doku-Regeln |
| Skill | `living-docs-governance` | Doku-Regeln |

### Phase 8 Markteintritt

| Art | Name | Wofür |
|---|---|---|
| Agent | `marketing-agent` | Kampagne für Fachkräfte und Projektgeber |
| Command | `marketing-campaign` | Kampagne |
| Skill | `article-writing` | Fachbeiträge |
| Skill | `content-engine` | Fachbeiträge SAP-Projektführung |
| Skill | `lead-intelligence` | Projektgeber gewinnen (DSGVO beachten) |
| Skill | `marketing-campaign` | Kampagne |

## Vollständige Inventur

| Art | Name | Einsatz | Phase | Begründung | Beschreibung (ECC) |
|---|---|---|---|---|---|
| Agent | `a11y-architect` | Ja | 4 Design | Barrierefreiheit von Anfang an (BFSG, WCAG 2.2) | Accessibility Architect specializing in WCAG 2.2 compliance for Web and Native platforms. Use PROACTIVELY when… |
| Agent | `architect` | Ja | 3 Architektur | Systemarchitektur, Stack-ADR | Software architecture specialist for system design, scalability, and technical decision-making. Use PROACTIVEL… |
| Agent | `build-error-resolver` | Ja | 5 Umsetzung | Build-Fehler | Build and TypeScript error resolution specialist. Use PROACTIVELY when build fails or type errors occur. Fixes… |
| Agent | `code-architect` | Ja | 3 Architektur | Bauplan aus Architektur ableiten | Designs feature architectures by analyzing existing codebase patterns and conventions, then providing implemen… |
| Agent | `code-reviewer` | Ja | 6 Prüfung | Review jeder Änderung | Expert code review specialist. Proactively reviews code for quality, security, and maintainability. Use immedi… |
| Agent | `code-simplifier` | Ja | 5 Umsetzung | Code vereinfachen | Simplifies and refines code for clarity, consistency, and maintainability while preserving behavior. Focus on … |
| Agent | `comment-analyzer` | Ja | 6 Prüfung | Kommentarqualität | Analyze code comments for accuracy, completeness, maintainability, and comment rot risk. |
| Agent | `commit-reviewer` | Ja | 7 Übergabe | Commit-Nachrichten | Reviews a staged diff and drafts a Conventional Commits-compliant message matching the repository's actual his… |
| Agent | `database-reviewer` | Ja | 6 Prüfung | Datenbank-Review | PostgreSQL database specialist for query optimization, schema design, security, and performance. Use PROACTIVE… |
| Agent | `doc-updater` | Ja | 7 Übergabe | Doku aktuell halten | Documentation and codemap specialist. Use PROACTIVELY for updating codemaps and documentation. Generates docs/… |
| Agent | `docs-lookup` | Ja | 5 Umsetzung | Aktuelle Doku zu UI5, Framework, Credly | When the user asks how to use a library, framework, or API or needs up-to-date code examples, use Context7 MCP… |
| Agent | `e2e-runner` | Ja | 6 Prüfung | E2E ausführen | End-to-end testing specialist using Vercel Agent Browser (preferred) with Playwright fallback. Use PROACTIVELY… |
| Agent | `marketing-agent` | Ja | 8 Markteintritt | Kampagne für Fachkräfte und Projektgeber | Marketing strategist and copywriter for campaign planning, audience research, positioning, copy creation, and … |
| Agent | `performance-optimizer` | Ja | 6 Prüfung | Lighthouse ≥ 90 | Performance analysis and optimization specialist. Use PROACTIVELY for identifying bottlenecks, optimizing slow… |
| Agent | `planner` | Ja | 5 Planung | Umsetzungsplan | Expert planning specialist for complex features and refactoring. Use PROACTIVELY when users request feature im… |
| Agent | `pr-test-analyzer` | Ja | 6 Prüfung | Tests im PR | Review pull request test coverage quality and completeness, with emphasis on behavioral coverage and real bug … |
| Agent | `refactor-cleaner` | Ja | 5 Umsetzung | Altlasten der v2 entfernen | Dead code cleanup and consolidation specialist. Use PROACTIVELY for removing unused code, duplicates, and refa… |
| Agent | `security-reviewer` | Ja | 6 Prüfung | Sicherheit: Profile, personenbezogene Daten | Security vulnerability detection and remediation specialist. Use PROACTIVELY after writing code that handles u… |
| Agent | `seo-specialist` | Ja | 6 Prüfung | SEO-Audit | SEO specialist for technical SEO audits, on-page optimization, structured data, Core Web Vitals, and content/k… |
| Agent | `silent-failure-hunter` | Ja | 6 Prüfung | Verschluckte Fehler | Review code for silent failures, swallowed errors, bad fallbacks, and missing error propagation. |
| Agent | `tdd-guide` | Ja | 5 Umsetzung | Tests zuerst | Test-Driven Development specialist enforcing write-tests-first methodology. Use PROACTIVELY when writing new f… |
| Agent | `type-design-analyzer` | Ja | 6 Prüfung | Datenmodell Profil/Projekt | Analyze type design for encapsulation, invariant expression, usefulness, and enforcement. |
| Agent | `typescript-reviewer` | Ja | 6 Prüfung | TS-Review | Expert TypeScript/JavaScript code reviewer specializing in type safety, async correctness, Node/web security, … |
| Command | `build-fix` | Ja | 5 Umsetzung | Build-Fehler | Detect the project build system and incrementally fix build/type errors with minimal safe changes. |
| Command | `code-review` | Ja | 6 Prüfung | Review jeder Änderung | Code review — local uncommitted changes or GitHub PR (pass PR number/URL for PR mode). Use for a step-by-step … |
| Command | `feature-dev` | Ja | 5 Umsetzung | Geführte Feature-Entwicklung | Guided feature development with codebase understanding and architecture focus |
| Command | `marketing-campaign` | Ja | 8 Markteintritt | Kampagne | Plan and execute a full marketing campaign. Accepts a product brief and returns positioning, landing page copy… |
| Command | `orch-add-feature` | Ja | 5 Umsetzung | Feature hinzufügen | Orchestrate building a brand-new feature end to end — research, plan, TDD, review, gated commit. Wrapper that … |
| Command | `orch-build-mvp` | Ja | 5 Planung | MVP-Schnitt | Orchestrate bootstrapping a working MVP from a design/spec doc — ingest, slice, scaffold, TDD, review, gated c… |
| Command | `orch-change-feature` | Ja | 5 Umsetzung | Feature ändern | Orchestrate altering an existing, working feature to new desired behavior — update tests to the new spec, chan… |
| Command | `orch-fix-defect` | Ja | 5 Umsetzung | Fehler beheben | Orchestrate fixing a bug — reproduce it as a failing regression test, fix to green, review, gated commit. Wrap… |
| Command | `orch-refine-code` | Ja | 5 Umsetzung | Code verfeinern | Orchestrate a behavior-preserving refactor — confirm tests green, restructure without changing behavior, keep … |
| Command | `plan` | Ja | 5 Planung | Plan je Feature | Restate requirements, assess risks, and create step-by-step implementation plan. WAIT for user CONFIRM before … |
| Command | `plan-canvas` | Ja | 5 Planung | Plan visuell | Open a plan or HTML artifact in the browser Plan Canvas for annotate-and-approve review. This is a thin slash-… |
| Command | `plan-prd` | Ja | 2 Produkt | PRD schreiben | Generate a lean, problem-first PRD and hand off to /plan for implementation planning. |
| Command | `pr` | Ja | 7 Übergabe | Pull Requests | Create a GitHub PR from current branch with unpushed commits — discovers templates, analyzes changes, pushes |
| Command | `project-init` | Ja | 5 Umsetzung | Neues Projekt aufsetzen | Detect a project's stack and produce a dry-run ECC onboarding plan using the repository's install manifests an… |
| Command | `prp-commit` | Ja | 7 Übergabe | Commits | Quick commit with natural language file targeting — describe what to commit in plain English |
| Command | `prp-implement` | Ja | 5 Umsetzung | Plan umsetzen | Execute an implementation plan with rigorous validation loops |
| Command | `prp-plan` | Ja | 5 Planung | Plan im PRP-Format | Create comprehensive feature implementation plan with codebase analysis and pattern extraction |
| Command | `prp-pr` | Ja | 7 Übergabe | Pull Requests | Alias of /pr for the PRP workflow series. Use when creating a pull request mid-PRP workflow; otherwise use /pr… |
| Command | `prp-prd` | Ja | 2 Produkt | PRD im PRP-Format | Interactive PRD generator - problem-first, hypothesis-driven product spec with back-and-forth questioning |
| Command | `quality-gate` | Ja | 6 Prüfung | Freigabe-Schranke | Run the ECC formatter quality gate for a single file and report remediation steps. |
| Command | `refactor-clean` | Ja | 5 Umsetzung | Altlasten der v2 entfernen | Safely identify and remove dead code with verification after each change. |
| Command | `review-pr` | Ja | 7 Übergabe | PR prüfen | Comprehensive PR review using specialized agents (code-reviewer, comment-analyzer, pr-test-analyzer, silent-fa… |
| Command | `security-scan` | Ja | 6 Prüfung | Automatischer Scan | Run AgentShield against agent, hook, MCP, permission, and secret surfaces. This is the slash-command entrypoin… |
| Command | `test-coverage` | Ja | 6 Prüfung | Testabdeckung | Analyze coverage, identify gaps, and generate missing tests toward the target threshold. |
| Command | `ui-canvas` | Ja | 4 Design | Seitenentwürfe | Preview a UI component mockup in the browser UI Canvas where the user hand-edits it (move, resize, text, delet… |
| Command | `update-codemaps` | Ja | 7 Übergabe | Code-Landkarte | Scan project structure and generate token-lean architecture codemaps. |
| Command | `update-docs` | Ja | 7 Übergabe | Doku aktuell halten | Sync documentation from source-of-truth files such as scripts, schemas, routes, and exports. |
| Skill | `accessibility` | Ja | 6 Prüfung | WCAG 2.2 AA | Design, implement, and audit accessible UI to WCAG 2.2 Level AA across Web, iOS, and Android — semantic ARIA r… |
| Skill | `agent-eval` | Ja | 6 Prüfung | Güte der KI-Antworten | Head-to-head comparison of coding agents (Claude Code, Aider, Codex, etc.) on custom tasks with pass rate, cos… |
| Skill | `ai-regression-testing` | Ja | 6 Prüfung | KI-Assistent und Matching gegen Regression | Regression testing strategies for AI-assisted development. Sandbox-mode API testing without database dependenc… |
| Skill | `api-design` | Ja | 3 Architektur | APIs für Profile, Projekte, Matching | REST API design patterns including resource naming, status codes, pagination, filtering, error responses, vers… |
| Skill | `architecture-decision-records` | Ja | 3 Architektur | ADR zur Stack-Wahl | Capture architectural decisions as numbered ADR markdown files in docs/adr/ with context, alternatives conside… |
| Skill | `article-writing` | Ja | 8 Markteintritt | Fachbeiträge | Write articles, guides, blog posts, tutorials, newsletter issues, and other long-form content in a distinctive… |
| Skill | `backend-patterns` | Ja | 3 Architektur | Backend-Muster | Backend architecture patterns, API design, database optimization, and server-side best practices for Node.js, … |
| Skill | `blueprint` | Ja | 3 Architektur | Gesamt-Blaupause | Turn a one-line objective into a step-by-step construction plan for multi-session, multi-agent engineering pro… |
| Skill | `brand-discovery` | Ja | 2 Produkt | Markenkern vlori: seriös, vertraut | Run a structured, resumable multi-session brand identity interview across 8 modules (purpose, positioning, aud… |
| Skill | `brand-voice` | Ja | 2 Produkt | Tonalität der Texte | Build a source-derived writing style profile from real posts, essays, launch notes, docs, or site copy, then r… |
| Skill | `browser-qa` | Ja | 6 Prüfung | Prüfung im Browser | Run automated post-deploy UI verification with a browser automation MCP (claude-in-chrome, Playwright, or Pupp… |
| Skill | `canary-watch` | Ja | 7 Betrieb | Nach Livegang beobachten | Monitors and verifies deployed URLs after releases by checking HTTP endpoints, SSE streams, static assets, con… |
| Skill | `change-impact` | Ja | 6 Prüfung | Auswirkungen von Änderungen | >- |
| Skill | `click-path-audit` | Ja | 6 Prüfung | Klickpfade Registrierung/Anfrage | Trace every user-facing button/touchpoint through its full state change sequence to find bugs where functions … |
| Skill | `codebase-onboarding` | Ja | 7 Übergabe | Einstieg für weitere Entwickler/innen | Analyze an unfamiliar codebase and generate a structured onboarding guide with architecture map, key entry poi… |
| Skill | `coding-standards` | Ja | 5 Umsetzung | Code-Regeln | Baseline cross-project coding conventions for naming, readability, immutability, and code-quality review. Use … |
| Skill | `competitive-platform-analysis` | Ja | 1 Recherche | Vergleich Recruiting-Plattformen | Use when scoping a competitive landscape — identifying, categorising, and score-filtering a competitor set bef… |
| Skill | `competitive-report-structure` | Ja | 1 Recherche | Aufbau des Wettbewerbsberichts | Assemble scored competitor profile cards (from benchmark-methodology) into a decision-grade competitive report… |
| Skill | `content-engine` | Ja | 8 Markteintritt | Fachbeiträge SAP-Projektführung | Create platform-native content systems for X, LinkedIn, TikTok, YouTube, newsletters, and repurposed multi-pla… |
| Skill | `context-and-decisions` | Ja | 2 Produkt | Entscheidungen festhalten | >- |
| Skill | `contract-first` | Ja | 3 Architektur | Schnittstellen zuerst festlegen | Coordinate frontend/backend or service-to-service work through one authoritative machine-checkable contract (O… |
| Skill | `conventional-commit-review` | Ja | 7 Übergabe | Commit-Nachrichten | Reviews staged changes and drafts a Conventional Commits-compliant commit message with the right type, scope, … |
| Skill | `cost-aware-llm-pipeline` | Ja | 3 Architektur | KI-Assistent wirtschaftlich bauen | Cost optimization patterns for LLM API usage — model routing by task complexity, budget tracking, retry logic,… |
| Skill | `council` | Ja | 2 Produkt | Strittige Entscheidungen aus mehreren Blickwinkeln | Convene a four-voice council for ambiguous decisions, tradeoffs, and go/no-go calls. Use when multiple valid p… |
| Skill | `council-multi-model` | Ja | 2 Produkt | wie council, mit mehreren Modellen | Add one optional external Codex critique after the existing council has produced a decision draft. Use when an… |
| Skill | `dashboard-builder` | Ja | 4 Design | Projektgeber-Cockpit | Build monitoring dashboards that answer real operator questions for Grafana, SigNoz, and similar platforms. Us… |
| Skill | `database-migrations` | Ja | 5 Umsetzung | Schema-Änderungen sicher | Safe, reversible database migration patterns: forward-only production changes, expand-contract zero-downtime r… |
| Skill | `deep-research` | Ja | 1 Recherche | Recherche mit Quellen (in Phase 1 genutzt) | Produce cited research reports from multiple web sources using firecrawl and exa MCP tools — plan sub-question… |
| Skill | `delivery-gate` | Ja | 6 Prüfung | Auslieferungs-Schranke | Stop hook that blocks Claude from finishing until quality checks pass. Detects rationalization patterns (surfa… |
| Skill | `deployment-patterns` | Ja | 5 Umsetzung | Auslieferung | Deployment workflows, CI/CD pipeline patterns, Docker containerization, health checks, rollback strategies, an… |
| Skill | `design-system` | Ja | 4 Design | Design-System vlori | Generate a design system from an existing codebase or audit one for visual consistency: extract tokens (colors… |
| Skill | `docker-patterns` | Ja | 5 Umsetzung | falls Container-Hosting in der EU | Docker and Docker Compose patterns for local development, hardened CLI installer harnesses, container security… |
| Skill | `docs-governance` | Ja | 7 Übergabe | Doku-Regeln | Route broad documentation-governance requests to existing ECC skills and run an opt-in, read-only audit of map… |
| Skill | `documentation-lookup` | Ja | 5 Umsetzung | Aktuelle Doku zu UI5, Framework, Credly | Use up-to-date library and framework docs via Context7 MCP instead of training data. Activates for setup quest… |
| Skill | `e2e-testing` | Ja | 6 Prüfung | Ende-zu-Ende: Profil, Projekt-Assistent | Playwright E2E testing patterns, Page Object Model, configuration, CI/CD integration, artifact management, and… |
| Skill | `error-handling` | Ja | 5 Umsetzung | Fehlerbehandlung | Patterns for robust error handling across TypeScript, Python, and Go. Covers typed errors, error boundaries, r… |
| Skill | `eval-harness` | Ja | 6 Prüfung | Güte der Team-Blaupausen messen | Eval-driven development (EDD) framework for AI coding sessions — define capability and regression evals before… |
| Skill | `exa-search` | Ja | 1 Recherche | Websuche, sobald Exa autorisiert ist | Neural search via Exa MCP for web, code, and company research. Use when the user needs web search, code exampl… |
| Skill | `frontend-a11y` | Ja | 5 Umsetzung | Barrierefreie Komponenten | Accessibility patterns for React and Next.js — semantic HTML, ARIA attributes, form labeling, keyboard navigat… |
| Skill | `frontend-design-direction` | Ja | 4 Design | Gestaltungsrichtung festlegen | Set an ECC-specific frontend design direction for production UI work. Use when building or improving websites,… |
| Skill | `frontend-patterns` | Ja | 5 Umsetzung | Frontend-Muster | Frontend development patterns for React, Next.js, state management, performance optimization, and UI best prac… |
| Skill | `git-workflow` | Ja | 5 Umsetzung | Branches, Commits | Git workflow patterns including branching strategies, commit conventions, keeping history clean and readable, … |
| Skill | `github-ops` | Ja | 5 Umsetzung | GitHub (gh CLI installiert) | GitHub repository operations, automation, and management. Issue triage, PR management, CI/CD operations, relea… |
| Skill | `hexagonal-architecture` | Ja | 3 Architektur | Matching-Kern unabhängig von Adaptern (Credly, KI) | Design, implement, and refactor Ports & Adapters systems with clear domain boundaries, dependency inversion, a… |
| Skill | `i18n-sync` | Ja | 5 Umsetzung | Deutsch zuerst, Englisch später | Translate and synchronize application JSON locale files using source-key usage, project terminology, and focus… |
| Skill | `intent-driven-development` | Ja | 2 Produkt | Ziele vor Lösungen festhalten | Turn ambiguous or high-impact product and engineering changes into scoped, verifiable acceptance criteria befo… |
| Skill | `lead-intelligence` | Ja | 8 Markteintritt | Projektgeber gewinnen (DSGVO beachten) | AI-native lead intelligence and outreach pipeline. Replaces Apollo, Clay, and ZoomInfo with agent-powered sign… |
| Skill | `living-docs-governance` | Ja | 7 Übergabe | Doku-Regeln | Keep a long-lived project's documentation from rotting by assigning existing project docs clear constitution, … |
| Skill | `mailtrap-email-integration` | Ja | 5 Umsetzung | Transaktions-E-Mails (Bestätigung, Anfragen) | Guides agents through integrating transactional email sending via Mailtrap's Email API, including sandbox test… |
| Skill | `make-interfaces-feel-better` | Ja | 4 Design | Feinschliff Interaktion | Apply concrete design-engineering details that make interfaces feel polished. Use when reviewing or improving … |
| Skill | `market-research` | Ja | 1 Recherche | Marktgröße, Wettbewerb SAP-Vermittlung | Conduct market research, competitive analysis, investor due diligence, and industry intelligence with source a… |
| Skill | `marketing-campaign` | Ja | 8 Markteintritt | Kampagne | End-to-end marketing campaign planning and execution. Covers audience research, positioning, campaign angle de… |
| Skill | `motion-foundations` | Ja | 4 Design | Nur sparsame, erklärende Bewegung | Motion tokens, spring presets, performance rules, device adaptation, accessibility enforcement, and SSR safety… |
| Skill | `orch-add-feature` | Ja | 5 Umsetzung | Feature hinzufügen | Orchestrate building a brand-new feature end to end — research, plan, TDD implementation, review, and gated co… |
| Skill | `orch-build-mvp` | Ja | 5 Planung | MVP-Schnitt | Orchestrate bootstrapping a working MVP from a design or spec document — ingest the SDD/PRD, plan thin vertica… |
| Skill | `orch-change-feature` | Ja | 5 Umsetzung | Feature ändern | Orchestrate altering an existing, working feature to new desired behavior — update its tests to the new spec, … |
| Skill | `orch-fix-defect` | Ja | 5 Umsetzung | Fehler beheben | Orchestrate fixing a bug — reproduce it as a failing regression test, fix to green, review, and gated commit —… |
| Skill | `orch-pipeline` | Ja | 5 Umsetzung | Ablauf Plan → Bau → Review | Shared orchestration engine behind the orch-* skill family — the gated Research-Plan-TDD-Review-Commit pipelin… |
| Skill | `orch-refine-code` | Ja | 5 Umsetzung | Code verfeinern | Orchestrate a behavior-preserving refactor — confirm tests are green, restructure without changing behavior, k… |
| Skill | `plan-canvas` | Ja | 5 Planung | Plan visuell | Open plans and HTML artifacts in a local browser canvas where the human annotates elements, chats, and approve… |
| Skill | `plan-orchestrate` | Ja | 5 Planung | Mehrere Pläne koordinieren | Read a plan document, decompose it into steps, classify each step, and emit the ready-to-paste ECC slash comma… |
| Skill | `postgres-patterns` | Ja | 5 Umsetzung | wahrscheinliche Datenbank | PostgreSQL database patterns for query optimization, schema design, indexing, and security. Based on Supabase … |
| Skill | `product-capability` | Ja | 2 Produkt | Fähigkeiten der Plattform schneiden | Translate PRD intent, roadmap asks, or product discussions into an implementation-ready capability plan that e… |
| Skill | `product-lens` | Ja | 2 Produkt | Produktsicht: Nutzen für Fachkraft und Projektgeber | Validate the why before building through four product diagnostics — a YC-style product diagnostic that produce… |
| Skill | `production-audit` | Ja | 6 Prüfung | Vor Livegang | Local-evidence production readiness audit for shipped apps, pre-launch reviews, post-merge checks, and "what b… |
| Skill | `prompt-caching-strategy` | Ja | 3 Architektur | KI-Kosten senken | >- |
| Skill | `recsys-pipeline-architect` | Ja | 3 Architektur | Matching/Empfehlung als Pipeline | Design composable recommendation, ranking, and feed pipelines using the six-stage Source→Hydrator→Filter→Score… |
| Skill | `recursive-decision-ledger` | Ja | 2 Produkt | Entscheidungsprotokoll | Run repeated rollouts ("Prime Gauss" style recursive prompting) while keeping an append-only decision ledger o… |
| Skill | `regex-vs-llm-structured-text` | Ja | 3 Architektur | Projektbeschreibung strukturiert auslesen | Decision framework for parsing structured text (quizzes, forms, invoices, receipts, tables) with a hybrid rege… |
| Skill | `research-ops` | Ja | 1 Recherche | Recherche-Ablage und -Pflege | Evidence-first current-state research workflow for ECC. Use when the user wants fresh facts, comparisons, enri… |
| Skill | `search-first` | Ja | 1 Recherche | Erst suchen, dann bauen | Research-before-coding workflow: search npm/PyPI, MCP servers, skills, and GitHub for existing tools before wr… |
| Skill | `security-review` | Ja | 6 Prüfung | Sicherheits-Review | Security review checklist and patterns for adding authentication, handling user input, managing secrets, creat… |
| Skill | `security-scan` | Ja | 6 Prüfung | Automatischer Scan | Scan your Claude Code configuration (.claude/ directory) for security vulnerabilities, misconfigurations, and … |
| Skill | `seo` | Ja | 6 Prüfung | Auffindbarkeit „SAP Berater finden“ | Audit, plan, and implement SEO improvements across technical SEO, on-page optimization, structured data, Core … |
| Skill | `taste` | Ja | 4 Design | Qualitätsmaßstab Gestaltung | Creative-direction layer for music videos and short-form edits in the angelcore / cloud-trance / hyperpop fami… |
| Skill | `taste-application` | Ja | 4 Design | Maßstab anwenden | Generate new video against a distilled style pack and cut it into a finished piece - plan takes from the refer… |
| Skill | `taste-distillation` | Ja | 4 Design | Maßstab aus Vorbildern (sap.com, LinkedIn) ableiten | Measure a set of reference videos into a reusable style pack - colour grade as a 3D LUT, cut rhythm as a shot-… |
| Skill | `tdd-workflow` | Ja | 5 Umsetzung | Tests zuerst | Test-driven development workflow: write a failing test first, watch it fail, implement the smallest change to … |
| Skill | `typescript-patterns` | Ja | 5 Umsetzung | TypeScript (sehr wahrscheinlicher Stack) | TypeScript patterns for strict, type-safe, maintainable code in modern TypeScript and JavaScript applications.… |
| Skill | `ui-canvas` | Ja | 4 Design | Seitenentwürfe | Preview a UI component mockup in a local browser canvas where the human directly edits it (move, resize, edit … |
| Skill | `verification-loop` | Ja | 6 Prüfung | Prüfschleife | Run a six-phase verification of a Claude Code session's work — build, type check, lint, tests with coverage, s… |
| Skill | `web-perimeter-owasp-2025-audit` | Ja | 6 Prüfung | OWASP 2025 | Passive, non-destructive web perimeter security auditing mapped to OWASP Top 10:2025 surface leads, CDN Unkeye… |
| Agent | `django-build-resolver` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Django/Python build, migration, and dependency error resolution specialist. Fixes pip/Poetry errors, migration… |
| Agent | `django-reviewer` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Expert Django code reviewer specializing in ORM correctness, DRF patterns, migration safety, security misconfi… |
| Agent | `fastapi-reviewer` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Reviews FastAPI applications for async correctness, dependency injection, Pydantic schemas, security, OpenAPI … |
| Agent | `python-reviewer` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Expert Python code reviewer specializing in PEP 8 compliance, Pythonic idioms, type hints, security, and perfo… |
| Agent | `rag-pipeline-reviewer` | Je nach Stack | 6 Prüfung | Nur falls SAP-Methodenwissen per RAG eingebunden wird | Reviews RAG (Retrieval-Augmented Generation) pipelines for retrieval quality, chunking strategy, embedding cho… |
| Agent | `react-build-resolver` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Diagnose and fix React build failures across Vite, webpack, Next.js, CRA, Parcel, esbuild, and Bun. Handles JS… |
| Agent | `react-reviewer` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Expert React/JSX code reviewer specializing in hook correctness, render performance, server/client component b… |
| Agent | `vue-reviewer` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Expert Vue.js code reviewer specializing in Composition API correctness, reactivity pitfalls, component archit… |
| Command | `fastapi-review` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Review a FastAPI application for architecture, async correctness, dependency injection, Pydantic schemas, secu… |
| Command | `python-review` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Comprehensive Python code review for PEP 8 compliance, type hints, security, and Pythonic idioms. Invokes the … |
| Command | `react-build` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Fix React build failures (Vite, webpack, Next.js, CRA, Parcel, esbuild, Bun) incrementally — JSX/TSX compile e… |
| Command | `react-review` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Comprehensive React/JSX code review for hook correctness, render performance, server/client component boundari… |
| Command | `react-test` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Enforce TDD workflow for React. Write React Testing Library tests first (behavior-focused, accessibility-first… |
| Command | `vue-review` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Comprehensive Vue.js code review for Composition API correctness, reactivity, composable patterns, template se… |
| Skill | `angular-developer` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Generates Angular code and provides architectural guidance. Trigger when creating projects, components, or ser… |
| Skill | `bun-runtime` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Bun as runtime, package manager, bundler, and test runner. When to choose Bun vs Node, migration notes, and Ve… |
| Skill | `clickhouse-io` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | ClickHouse database patterns, query optimization, analytics, and data engineering best practices for high-perf… |
| Skill | `django-celery` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Django + Celery async task patterns — configuration, task design, beat scheduling, retries, canvas workflows, … |
| Skill | `django-patterns` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Django architecture patterns, REST API design with DRF, ORM best practices, caching, signals, middleware, and … |
| Skill | `django-security` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Django security best practices, authentication, authorization, CSRF protection, SQL injection prevention, XSS … |
| Skill | `django-tdd` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Django testing strategies with pytest-django, TDD methodology, factory_boy, mocking, coverage, and testing Dja… |
| Skill | `django-verification` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Run the full Django verification loop — environment check, mypy/ruff/black linting, migration safety, pytest w… |
| Skill | `fastapi-patterns` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | FastAPI best practices covering project structure, Pydantic v2 schemas, dependency injection, async handlers, … |
| Skill | `generating-python-installer` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Commercial-grade Python installer expert for Windows: Nuitka extreme compilation, dist slimming, DLL footprint… |
| Skill | `kubernetes-patterns` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Kubernetes workload patterns, resource management, RBAC, probes, autoscaling, ConfigMap/Secret handling, and k… |
| Skill | `mysql-patterns` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | MySQL and MariaDB schema, query, indexing, transaction, replication, and connection-pool patterns for producti… |
| Skill | `nestjs-patterns` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | NestJS architecture patterns for modules, controllers, providers, DTO validation, guards, interceptors, config… |
| Skill | `nextjs-turbopack` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Next.js 16+ and Turbopack guidance — incremental Rust bundling, file-system caching, faster dev startup and HM… |
| Skill | `nuxt4-patterns` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Nuxt 4 app patterns for hydration safety, performance, route rules, lazy loading, and SSR-safe data fetching w… |
| Skill | `prisma-patterns` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Prisma ORM patterns for TypeScript backends — schema design, query optimization, transactions, pagination, and… |
| Skill | `python-patterns` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Pythonic idioms, PEP 8 standards, type hints, and best practices for building robust, efficient, and maintaina… |
| Skill | `python-testing` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Python testing strategies using pytest, TDD methodology, fixtures, mocking, parametrization, and coverage requ… |
| Skill | `react-native-patterns` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | React Native and Expo app patterns — Expo Router navigation, state separation (server/client/route/form), TanS… |
| Skill | `react-patterns` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | React 18/19 patterns including hooks discipline, server/client component boundaries, Suspense + error boundari… |
| Skill | `react-performance` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | React and Next.js performance optimization patterns adapted from Vercel Engineering's React Best Practices (ht… |
| Skill | `react-testing` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | React component testing with React Testing Library, Vitest/Jest, MSW for network mocking, accessibility assert… |
| Skill | `redis-patterns` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Redis data structure patterns, caching strategies, distributed locks, rate limiting, pub/sub, and connection m… |
| Skill | `terraform-patterns` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Terraform and OpenTofu infrastructure-as-code patterns for project layout, remote state, modules, variables, s… |
| Skill | `ui-to-vue` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Use when the user has UI screenshots or design exports that need batch conversion into Vue 3 components, espec… |
| Skill | `vite-patterns` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Vite build tool patterns including config, plugins, HMR, env variables, proxy setup, SSR, library mode, depend… |
| Skill | `vue-patterns` | Je nach Stack | 5 Umsetzung | Nur wenn das Stack-ADR dieses Framework/diese Sprache wählt | Vue.js 3 Composition API patterns, component architecture, reactivity best practices, Pinia state management, … |
| Agent | `agent-evaluator` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Evaluates agent output against 5-axis quality rubric (accuracy, completeness, clarity, actionability, concisen… |
| Agent | `code-explorer` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Deeply analyzes existing codebase features by tracing execution paths, mapping architecture layers, and docume… |
| Agent | `conversation-analyzer` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Use this agent when analyzing conversation transcripts to find behaviors worth preventing with hooks. Triggere… |
| Agent | `gan-evaluator` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | GAN Harness — Evaluator agent. Tests the live running application via Playwright, scores against rubric, and p… |
| Agent | `gan-generator` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | GAN Harness — Generator agent. Implements features according to the spec, reads evaluator feedback, and iterat… |
| Agent | `gan-planner` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | GAN Harness — Planner agent. Expands a one-line prompt into a full product specification with features, sprint… |
| Agent | `harness-optimizer` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Improve local agent-harness configuration reliability and cost using eval-driven grading (pass@k/pass^k) deriv… |
| Agent | `loop-operator` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Operate autonomous agent loops, monitor progress, and intervene safely when loops stall. |
| Agent | `spec-miner` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Extracts behavioral specs from existing codebases for OpenSpec. Produces flat Requirement and Invariant blocks… |
| Command | `aside` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Answer a quick side question without interrupting or losing context from the current task. Resume work automat… |
| Command | `auto-update` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Pull the latest ECC repo changes and reinstall the current managed targets. |
| Command | `checkpoint` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Create, verify, or list workflow checkpoints after running verification checks. |
| Command | `cost-report` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Generate a local Claude Code cost report from the ECC cost-tracker metrics log. Use for a terminal summary or … |
| Command | `ecc-guide` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Navigate ECC's current agents, skills, commands, hooks, install profiles, and docs from the live repository su… |
| Command | `evolve` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Analyze instincts and suggest or generate evolved structures |
| Command | `gan-build` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Run a generator/evaluator build loop for implementation tasks with bounded iterations and scoring. |
| Command | `gan-design` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Run a generator/evaluator design loop for frontend or visual work with bounded iterations and scoring. |
| Command | `harness-audit` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Run a deterministic repository harness audit and return a prioritized scorecard. Use for a deterministic overa… |
| Command | `hookify` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Create hooks to prevent unwanted behaviors from conversation analysis or explicit instructions. Use to generat… |
| Command | `hookify-configure` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Enable or disable hookify rules interactively |
| Command | `hookify-help` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Get help with the hookify system |
| Command | `hookify-list` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | List all configured hookify rules |
| Command | `instinct-export` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Export instincts from project/global scope to a file |
| Command | `instinct-import` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Import instincts from file or URL into project/global scope |
| Command | `instinct-status` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Show learned instincts (project + global) with confidence |
| Command | `issue-review` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Review a GitHub issue the way /code-review reviews a PR — verify the report against the codebase, find duplica… |
| Command | `learn` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Extract reusable patterns from the current session and save them as candidate skills or guidance. Use to revie… |
| Command | `learn-eval` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Extract reusable patterns from the session, self-evaluate quality before saving, and determine the right save … |
| Command | `loop-start` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Prepare a managed autonomous loop pattern with safety defaults and explicit stop conditions, then print the co… |
| Command | `loop-status` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Inspect active loop state, progress, failure signals, and recommended intervention. |
| Command | `model-route` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Recommend the best model tier for the current task based on complexity, risk, and budget. |
| Command | `multi-backend` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Run a backend-focused multi-model workflow for APIs, algorithms, data, and business logic. |
| Command | `multi-execute` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Execute a multi-model implementation plan while preserving Claude as the only filesystem writer. |
| Command | `multi-frontend` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Run a frontend-focused multi-model workflow for components, layouts, animation, and UI polish. |
| Command | `multi-plan` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Create a multi-model (Codex + Antigravity) implementation plan without modifying production code. Requires the… |
| Command | `multi-workflow` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Run a full multi-model development workflow with research, planning, execution, optimization, and review. |
| Command | `orch-review` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Run the orch-review native Workflow over a diff (local changes or a GitHub PR) and report blocking vs advisory… |
| Command | `projects` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | List known projects and their instinct statistics |
| Command | `promote` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Promote project-scoped instincts to global scope |
| Command | `prune` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Delete pending instincts older than 30 days that were never promoted. Thin CLI wrapper for continuous-learning… |
| Command | `resume-session` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Load the most recent session file from ~/.claude/session-data/ and resume work with full context from where th… |
| Command | `save-session` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Save current session state to a dated file in ~/.claude/session-data/ so work can be resumed in a future sessi… |
| Command | `sessions` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Manage Claude Code session history, aliases, and session metadata. |
| Command | `setup-pm` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Configure your preferred package manager (npm/pnpm/yarn/bun) |
| Command | `skill-create` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Analyze local git history to extract coding patterns and generate SKILL.md files. Local version of the Skill C… |
| Command | `skill-health` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Show skill portfolio health dashboard with charts and analytics. Use for the quantitative usage/success-rate d… |
| Command | `skill-host-compat` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Lint ECC skills for Codex/Cursor-safe frontmatter and Claude-only substitutions before a skill PR. |
| Command | `token-card` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Render a token-usage stat card from local agent session logs and commit it to the repo. Invokes the token-card… |
| Skill | `agent-architecture-audit` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Full-stack diagnostic for agent and LLM applications. Audits the 12-layer agent stack for wrapper regression, … |
| Skill | `agent-harness-construction` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Design and optimize AI agent action spaces, tool definitions, and observation formatting for higher completion… |
| Skill | `agent-introspection-debugging` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Structured self-debugging workflow for AI agent failures using capture, diagnosis, contained recovery, and int… |
| Skill | `agent-runtime-gateway-smoke-test` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Verify a local agent API, temporary gateway tunnel, and remote sandbox callback with a tool-free task, then re… |
| Skill | `agent-security-hardening` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Security hardening guidance for AI agent frameworks that process untrusted content, invoke tools, write worksp… |
| Skill | `agent-self-evaluation` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Use after completing any non-trivial task. The agent self-rates its output on 5 axes — accuracy, completeness,… |
| Skill | `agent-sort` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Build an evidence-backed ECC install plan for a specific repo by sorting skills, commands, rules, hooks, and e… |
| Skill | `agentic-engineering` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Operate as an agentic engineer using eval-first execution, decomposition, and cost-aware model routing. Use wh… |
| Skill | `agentic-os` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Build persistent multi-agent operating systems on Claude Code. Covers kernel architecture, specialist agents, … |
| Skill | `ai-first-engineering` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Engineering operating model for teams where AI agents generate a large share of implementation output. Use whe… |
| Skill | `api-connector-builder` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Build a new API connector or provider by matching the target repo's existing integration pattern exactly. Use … |
| Skill | `automation-audit-ops` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Evidence-first automation inventory and overlap audit workflow for ECC. Use when the user wants to know which … |
| Skill | `autonomous-agent-harness` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Transform Claude Code into a fully autonomous agent system with persistent memory, scheduled operations, compu… |
| Skill | `autonomous-loops` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Patterns and architectures for autonomous Claude Code loops — from simple sequential pipelines to RFC-driven m… |
| Skill | `benchmark` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Measure performance baselines and detect regressions across browser Core Web Vitals (LCP, INP, CLS, page weigh… |
| Skill | `benchmark-methodology` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Score a scoped competitor set into comparable profile cards: nine weighted dimensions (positioning, voice, vis… |
| Skill | `benchmark-optimization-loop` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | >- |
| Skill | `brownfield-retrospective` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Run the ECC engineering process retroactively against an existing project slice. Audit current state, reconstr… |
| Skill | `ck` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Persistent per-project memory for Claude Code (Context Keeper) driven by deterministic Node.js /ck commands: i… |
| Skill | `code-tour` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Create CodeTour `.tour` files — persona-targeted, step-by-step walkthroughs with real file and line anchors. U… |
| Skill | `codehealth-mcp` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Real-time structural Code Health via CodeScene MCP — review before edits, verify score deltas after changes, g… |
| Skill | `config-gc` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Garbage collection for your Claude Code configuration. Periodically scans ~/.claude (skills, memory, hooks, pe… |
| Skill | `config-health` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Runtime configuration integrity monitoring for Claude Code. Detects config drift, rule staleness, and hook wir… |
| Skill | `configure-ecc` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Run the conversational ECC setup wizard inside the current harness: inventory the install, collect scope (user… |
| Skill | `content-hash-cache-pattern` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Cache expensive file processing results using SHA-256 content hashes — path-independent, auto-invalidating, wi… |
| Skill | `context-budget` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Routes live context checks to the native Codex or Claude Code meter without scanning files, and performs a bou… |
| Skill | `continuous-agent-loop` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Patterns for continuous autonomous agent loops with quality gates, evals, and recovery controls. Use when runn… |
| Skill | `continuous-learning` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | [DEPRECATED - use continuous-learning-v2] Legacy v1 stop-hook skill extractor. v2 is a strict superset with in… |
| Skill | `continuous-learning-v2` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Instinct-based learning system that observes sessions via hooks, creates atomic instincts with confidence scor… |
| Skill | `cost-tracking` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Track and report Claude Code token usage, spending, and budgets from the local ECC cost-tracker metrics log. U… |
| Skill | `dev-team` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Simulate a collaborative dev team session where multiple role-based personas (PM, Architect, Developer, QA) re… |
| Skill | `devfleet` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Orchestrate multi-agent coding tasks via Claude DevFleet — plan projects, dispatch parallel agents in isolated… |
| Skill | `dmux-workflows` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Multi-agent orchestration using dmux (tmux pane manager for AI agents). Patterns for parallel agent workflows … |
| Skill | `dynamic-workflow-mode` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Design task-local harnesses, eval gates, and reusable skill extraction for Claude dynamic workflow mode and ot… |
| Skill | `ecc-contribution-review` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Prepare an ECC skill contribution for review by organizing repository, install-surface, cross-harness, validat… |
| Skill | `ecc-guide` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Answer questions about ECC by reading the live repo surface — agents, skills, commands, hooks, rules, install … |
| Skill | `ecc-recipes` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Map a described workflow to the right ECC command group with run-order and stop condition, or browse all comma… |
| Skill | `ecc-tools-cost-audit` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Evidence-first ECC Tools burn and billing audit workflow. Use when investigating runaway PR creation, quota by… |
| Skill | `enterprise-agent-ops` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Operational controls for long-lived or cloud-hosted agent systems — runtime lifecycle (start, pause, stop, res… |
| Skill | `gan-style-harness` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | GAN-inspired Generator-Evaluator agent harness for building high-quality applications autonomously. Based on A… |
| Skill | `gateguard` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | PreToolUse fact-forcing gate that denies the first Edit/Write/Bash (including MultiEdit and NotebookEdit) atte… |
| Skill | `hookify-rules` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Create and configure hookify rules — markdown files with YAML frontmatter that match bash, file, prompt, or st… |
| Skill | `inherit-legacy-style` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Prevent AI style drift on legacy projects by scanning the codebase for implicit conventions, resolving conflic… |
| Skill | `issue-review` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Review a GitHub issue the way /code-review reviews a PR. Fetches the issue with the gh CLI, checks the report … |
| Skill | `iterative-retrieval` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Pattern for progressively refining context retrieval to solve the subagent context problem. Use when a subagen… |
| Skill | `knowledge-ops` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Knowledge base management, ingestion, sync, and retrieval across multiple storage layers (local files, MCP mem… |
| Skill | `mcp-dependency-review` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Statically review MCP configuration for mutable package references before approval or CI, without executing di… |
| Skill | `mcp-server-patterns` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Build MCP servers with Node/TypeScript SDK — tools, resources, prompts, Zod validation, stdio vs Streamable HT… |
| Skill | `module-governance` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | >- |
| Skill | `module-regression` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | >- |
| Skill | `operator-approval-loop` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Operator approval contract with internal filing notices for agent-drafted outbound messages, hashed drafts, ep… |
| Skill | `parallel-execution-optimizer` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Speed up a task by turning it into a dependency graph of parallel lanes with a lane matrix, batched reads and … |
| Skill | `plankton-code-quality` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Write-time code quality enforcement using Plankton — auto-formatting, linting, and Claude-powered fixes on eve… |
| Skill | `project-flow-ops` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Operate execution flow across GitHub and Linear by triaging issues and pull requests, linking active work, and… |
| Skill | `prompt-optimizer` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Analyze draft prompts, detect intent and missing context, match ECC commands, skills, and agents, and output a… |
| Skill | `repo-scan` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Bootstrap pointer that installs the external repo-scan skill from a pinned, reviewable commit. Use when repo-s… |
| Skill | `rules-distill` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Scan skills to extract cross-cutting principles and distill them into rules — append, revise, or create new ru… |
| Skill | `safety-guard` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Guard against destructive operations with three modes: Careful intercepts dangerous commands (rm -rf, git push… |
| Skill | `skill-comply` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Visualize whether skills, rules, and agent definitions are actually followed — auto-generates scenarios at 3 p… |
| Skill | `skill-host-compat` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Lint ECC skills for Codex/Cursor-safe frontmatter and Claude-only substitutions before a skill PR. |
| Skill | `skill-scout` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Search existing local, marketplace, GitHub, and web skill sources before creating a new skill. Use when the us… |
| Skill | `skill-stocktake` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Use when auditing Claude skills and commands for quality. Supports Quick Scan (changed skills only) and Full S… |
| Skill | `story-lifecycle` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Manage a file-based epic → story → sprint development loop without requiring an external project management to… |
| Skill | `strategic-compact` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Suggests manual context compaction at logical intervals to preserve context through task phases rather than ar… |
| Skill | `team-agent-orchestration` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Run team-based orchestration for agent squads: work items with owners and scope, agent Kanban state, branch is… |
| Skill | `team-builder` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Interactive picker that discovers available agent personas via the claude agents command and agents/ markdown … |
| Skill | `terminal-opener` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Open an executable and its argument array in a visible terminal window through a reusable, shell-free launch p… |
| Skill | `terminal-ops` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Evidence-first repo execution workflow for ECC. Use when the user wants a command run, a repo checked, a CI fa… |
| Skill | `test-collaboration` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Inventory and govern a project's test assets. Connect requirements, business rules, risks, bugs, and cross-bou… |
| Skill | `token-budget-advisor` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Offer a choice of response depth (25%/50%/75%/100%) with token estimates before answering, then answer at that… |
| Skill | `token-card` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Render a token-usage stat card from local Claude Code, Codex, Gemini CLI, and OpenCode session logs and commit… |
| Skill | `ui-demo` | Optional | 8 Markteintritt | Demo-Videos der Plattform | Record polished UI demo videos using Playwright. Use when the user asks to create a demo, walkthrough, screen … |
| Skill | `unified-memory` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Share durable, inspectable context and handoffs between Claude, Codex, Hermes, Cursor, OpenCode, and other age… |
| Skill | `workspace-surface-audit` | Optional | laufend | Arbeitsweise des Agenten, kein direkter Produktbeitrag | Audit the active repo, MCP servers, plugins, connectors, env surfaces, and harness setup, then recommend the h… |
| Skill | `social-graph-ranker` | Prüfen | – | Evtl. für Netzwerk-Empfehlungen, erst nach MVP | Weighted social-graph ranking for warm intro discovery, bridge scoring, and network gap analysis across X and … |
| Agent | `bengali-reviewer` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Reviews code handling Bengali (Bangla) text for Unicode correctness, proper normalization, script-aware proces… |
| Agent | `chief-of-staff` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Personal communication chief of staff that triages email, Slack, LINE, and Messenger. Classifies messages into… |
| Agent | `cpp-build-resolver` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | C++ build, CMake, and compilation error resolution specialist. Fixes build errors, linker issues, and template… |
| Agent | `cpp-reviewer` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Expert C++ code reviewer specializing in memory safety, modern C++ idioms, concurrency, and performance. Use f… |
| Agent | `csharp-reviewer` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Expert C# code reviewer specializing in .NET conventions, async patterns, security, nullable reference types, … |
| Agent | `dart-build-resolver` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Dart/Flutter build, analysis, and dependency error resolution specialist. Fixes `dart analyze` errors, Flutter… |
| Agent | `flutter-reviewer` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Flutter and Dart code reviewer. Reviews Flutter code for widget best practices, state management patterns, Dar… |
| Agent | `fsharp-reviewer` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Expert F# code reviewer specializing in functional idioms, type safety, pattern matching, computation expressi… |
| Agent | `gdscript-reviewer` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Expert GDScript and Godot 4 code reviewer specializing in static typing, scene and node design, signals, lifec… |
| Agent | `go-build-resolver` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Go build, vet, and compilation error resolution specialist. Fixes build errors, go vet issues, and linter warn… |
| Agent | `go-reviewer` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Expert Go code reviewer specializing in idiomatic Go, concurrency patterns, error handling, and performance. U… |
| Agent | `harmonyos-app-resolver` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | HarmonyOS application development expert specializing in ArkTS and ArkUI. Reviews code for V2 state management… |
| Agent | `healthcare-reviewer` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Reviews healthcare application code for clinical safety, CDSS accuracy, PHI compliance, and medical data integ… |
| Agent | `homelab-architect` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Designs home and small-lab network plans from hardware inventory, goals, and operator experience level, with s… |
| Agent | `java-build-resolver` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Java/Maven/Gradle build, compilation, and dependency error resolution specialist. Automatically detects Spring… |
| Agent | `java-reviewer` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Expert Java code reviewer for Spring Boot and Quarkus projects. Automatically detects the framework and applie… |
| Agent | `kotlin-build-resolver` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Kotlin/Gradle build, compilation, and dependency error resolution specialist. Fixes build errors, Kotlin compi… |
| Agent | `kotlin-reviewer` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Kotlin and Android/KMP code reviewer. Reviews Kotlin code for idiomatic patterns, coroutine safety, Compose be… |
| Agent | `mle-reviewer` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Production machine-learning engineering reviewer for data contracts, feature pipelines, training reproducibili… |
| Agent | `network-architect` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Designs enterprise or multi-site network architecture from requirements, using existing network skills for foc… |
| Agent | `network-config-reviewer` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Reviews router and switch configurations for security, correctness, stale references, risky change-window comm… |
| Agent | `network-troubleshooter` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Diagnoses network connectivity, routing, DNS, interface, and policy symptoms with a read-only OSI-layer workfl… |
| Agent | `opensource-forker` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Fork any project for open-sourcing. Copies files, strips secrets and credentials (20+ patterns), replaces inte… |
| Agent | `opensource-packager` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Generate complete open-source packaging for a sanitized project. Produces CLAUDE.md, setup.sh, README.md, LICE… |
| Agent | `opensource-sanitizer` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Verify an open-source fork is fully sanitized before release. Scans for leaked secrets, PII, internal referenc… |
| Agent | `php-reviewer` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Expert PHP code reviewer specializing in PSR-12 compliance, PHP type system, Eloquent ORM patterns, security, … |
| Agent | `pytorch-build-resolver` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | PyTorch runtime, CUDA, and training error resolution specialist. Fixes tensor shape mismatches, device errors,… |
| Agent | `ruby-reviewer` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Expert Ruby and Rails code reviewer specializing in idiomatic Ruby, Active Record query safety, Rails security… |
| Agent | `rust-build-resolver` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Rust build, compilation, and dependency error resolution specialist. Fixes cargo build errors, borrow checker … |
| Agent | `rust-reviewer` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Expert Rust code reviewer specializing in ownership, lifetimes, error handling, unsafe usage, and idiomatic pa… |
| Agent | `swift-build-resolver` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Swift/Xcode build, compilation, and dependency error resolution specialist. Fixes swift build errors, Xcode bu… |
| Agent | `swift-reviewer` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Expert Swift code reviewer specializing in protocol-oriented design, value semantics, ARC memory management, S… |
| Command | `astra-review` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Send Claude-written code to GPT-6-Astra (ChatGPT, via Codex CLI) for an independent cross-provider review, the… |
| Command | `cpp-build` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Fix C++ build errors, CMake issues, and linker problems incrementally. Invokes the cpp-build-resolver agent fo… |
| Command | `cpp-review` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Comprehensive C++ code review for memory safety, modern C++ idioms, concurrency, and security. Invokes the cpp… |
| Command | `cpp-test` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Enforce TDD workflow for C++. Write GoogleTest tests first, then implement. Verify coverage with gcov/lcov. |
| Command | `epic-claim` | Nein | – | Epic-Workflow (GitHub-Issues) vorerst nicht genutzt | Claim an epic issue, stamp coordination state, and sync local ownership. |
| Command | `epic-decompose` | Nein | – | Epic-Workflow (GitHub-Issues) vorerst nicht genutzt | Break an epic into task children without creating task branches. |
| Command | `epic-publish` | Nein | – | Epic-Workflow (GitHub-Issues) vorerst nicht genutzt | Publish a validated epic update back to the issue and local cache. |
| Command | `epic-review` | Nein | – | Epic-Workflow (GitHub-Issues) vorerst nicht genutzt | Mark epic review requested, approved, or changes requested. |
| Command | `epic-sync` | Nein | – | Epic-Workflow (GitHub-Issues) vorerst nicht genutzt | Sync epic issue bodies, labels, and local coordination snapshots from GitHub. |
| Command | `epic-unblock` | Nein | – | Epic-Workflow (GitHub-Issues) vorerst nicht genutzt | Sweep blocked epic issues and reopen anything whose dependencies are closed. |
| Command | `epic-validate` | Nein | – | Epic-Workflow (GitHub-Issues) vorerst nicht genutzt | Validate epic readiness, dependencies, and coordination policy. |
| Command | `flutter-build` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Fix Dart analyzer errors and Flutter build failures incrementally. Invokes the dart-build-resolver agent for m… |
| Command | `flutter-review` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Review Flutter/Dart code for idiomatic patterns, widget best practices, state management, performance, accessi… |
| Command | `flutter-test` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Run Flutter/Dart tests, report failures, and incrementally fix test issues. Covers unit, widget, golden, and i… |
| Command | `go-build` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Fix Go build errors, go vet warnings, and linter issues incrementally. Invokes the go-build-resolver agent for… |
| Command | `go-review` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Comprehensive Go code review for idiomatic patterns, concurrency safety, error handling, and security. Invokes… |
| Command | `go-test` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Enforce TDD workflow for Go. Write table-driven tests first, then implement. Verify 80%+ coverage with go test… |
| Command | `gradle-build` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Fix Gradle build errors for Android and KMP projects |
| Command | `jira` | Nein | – | Jira wird für vlori nicht genutzt | Retrieve a Jira ticket, analyze requirements, update status, or add comments. Uses the jira-integration skill … |
| Command | `kotlin-build` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Fix Kotlin/Gradle build errors, compiler warnings, and dependency issues incrementally. Invokes the kotlin-bui… |
| Command | `kotlin-review` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Comprehensive Kotlin code review for idiomatic patterns, null safety, coroutine safety, and security. Invokes … |
| Command | `kotlin-test` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Enforce TDD workflow for Kotlin. Write Kotest tests first, then implement. Verify 80%+ coverage with Kover. |
| Command | `pm2` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Analyze a project and generate PM2 service commands for detected frontend, backend, or database services. |
| Command | `rust-build` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Fix Rust build errors, borrow checker issues, and dependency problems incrementally. Invokes the rust-build-re… |
| Command | `rust-review` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Comprehensive Rust code review for ownership, lifetimes, error handling, unsafe usage, and idiomatic patterns.… |
| Command | `rust-test` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Enforce TDD workflow for Rust. Write tests first, then implement. Verify 80%+ coverage with cargo-llvm-cov. |
| Command | `santa-loop` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Adversarial dual-review convergence loop — two independent model reviewers must both approve before code ships… |
| Skill | `agent-payment-x402` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Add x402 payment execution to AI agents with per-task budgets, spending controls, and non-custodial wallets. S… |
| Skill | `android-clean-architecture` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Clean Architecture patterns for Android and Kotlin Multiplatform projects — module structure, dependency rules… |
| Skill | `bengali-nlp` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Bengali (Bangla) text processing patterns including Unicode normalization, script detection, tokenization, con… |
| Skill | `blender-motion-state-inspection` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Inspects Blender characters, rigs, poses, animation retargeting, ground contact, facing direction, or model-vs… |
| Skill | `carrier-relationship-management` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Manage truckload, LTL, and intermodal carrier portfolios: sourcing and FMCSA vetting, freight rate and fuel-su… |
| Skill | `cisco-ios-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Cisco IOS and IOS-XE review patterns for show commands, config hierarchy, wildcard masks, ACL placement, inter… |
| Skill | `compose-multiplatform-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Compose Multiplatform and Jetpack Compose patterns for KMP projects — state management, navigation, theming, p… |
| Skill | `connections-optimizer` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Reorganize the user's X and LinkedIn network with review-first pruning, add/follow recommendations, and channe… |
| Skill | `counterparty-channel-discipline` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Per-channel strict prompts, mention gating, silent observation, and a communication autonomy policy for agents… |
| Skill | `cpp-coding-standards` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | C++ coding standards based on the C++ Core Guidelines (isocpp.github.io). Use when writing, reviewing, or refa… |
| Skill | `cpp-testing` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Use only when writing/updating/fixing C++ tests, configuring GoogleTest/CTest, diagnosing failing or flaky tes… |
| Skill | `crosspost` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Multi-platform content distribution across X, LinkedIn, Threads, and Bluesky. Adapts content per platform usin… |
| Skill | `csharp-testing` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | C# and .NET testing patterns with xUnit, FluentAssertions, mocking, integration tests, and test organization b… |
| Skill | `customer-billing-ops` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Operate customer billing workflows such as subscriptions, refunds, churn triage, billing-portal recovery, and … |
| Skill | `customs-trade-compliance` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Codified customs and trade compliance expertise — HS/HTS tariff classification with GRI rules, commercial invo… |
| Skill | `dart-flutter-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Production-ready Dart and Flutter patterns covering null safety, immutable state with Freezed, async compositi… |
| Skill | `data-scraper-agent` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Build a fully automated AI-powered data collection agent for any public source — job boards, prices, news, Git… |
| Skill | `data-throughput-accelerator` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Diagnose and accelerate large data movement — ingestion, backfill, export, ETL, warehouse loading, manifest ca… |
| Skill | `deepseek-harness-setup` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Install and operate Everything Claude Code (ECC) on the DeepSeek Harness (DSH): native skill roots (~/.dsh/ski… |
| Skill | `defi-amm-security` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Security checklist for Solidity AMM contracts, liquidity pools, and swap flows. Covers reentrancy, CEI orderin… |
| Skill | `dotnet-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Idiomatic C# and .NET patterns, conventions, dependency injection, async/await, and best practices for buildin… |
| Skill | `email-ops` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Evidence-first mailbox triage, drafting, send verification, and sent-mail-safe follow-up workflow for ECC. Use… |
| Skill | `energy-procurement` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Procure electricity and natural gas for commercial and industrial facilities: tariff and rate-schedule optimiz… |
| Skill | `esign-field-placement` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Deterministic method for placing signature, date, and text fields in a web e-signature composer through a brow… |
| Skill | `evm-token-decimals` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Prevent silent decimal mismatch bugs across EVM chains. Covers runtime decimal lookup, chain-aware caching, br… |
| Skill | `fal-ai-media` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Unified media generation via fal.ai MCP — image, video, and audio. Covers text-to-image (Nano Banana), text/im… |
| Skill | `finance-billing-ops` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Evidence-first revenue, pricing, refunds, team-billing, and billing-model truth workflow for ECC. Use when the… |
| Skill | `flox-environments` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Create reproducible, cross-platform (macOS/Linux) development environments with Flox, a declarative Nix-based … |
| Skill | `flutter-dart-code-review` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Library-agnostic Flutter/Dart code review checklist covering widget best practices, state management patterns … |
| Skill | `foundation-models-on-device` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Apple FoundationModels framework for on-device LLM — text generation, guided generation with @Generable, tool … |
| Skill | `frontend-slides` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Create stunning, animation-rich HTML presentations from scratch or by converting PowerPoint files. Use when th… |
| Skill | `fsharp-testing` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | F# testing patterns with xUnit, FsUnit, Unquote, FsCheck property-based testing, integration tests, and test o… |
| Skill | `godot-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Idiomatic Godot 4 GDScript patterns - static typing, scene and node design, signals, resources, autoloads, inp… |
| Skill | `godot-testing` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Testing Godot 4 GDScript projects - a zero-dependency headless check scene, gdUnit4 and GUT suites, scene-runn… |
| Skill | `golang-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Idiomatic Go patterns, best practices, and conventions for building robust, efficient, and maintainable Go app… |
| Skill | `golang-testing` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Go testing patterns including table-driven tests, subtests, benchmarks, fuzzing, and test coverage. Follows TD… |
| Skill | `google-workspace-ops` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Operate across Google Drive, Docs, Sheets, and Slides as one workflow surface for plans, trackers, decks, and … |
| Skill | `growth-log` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Write growth log entries that extract reusable patterns from completed work — root cause, transferable rule, a… |
| Skill | `healthcare-cdss-patterns` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Clinical Decision Support System (CDSS) development patterns. Drug interaction checking, dose validation, clin… |
| Skill | `healthcare-emr-patterns` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | EMR/EHR development patterns for healthcare applications. Clinical safety, encounter workflows, prescription g… |
| Skill | `healthcare-eval-harness` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Patient safety evaluation harness for healthcare application deployments. Automated test suites for CDSS accur… |
| Skill | `healthcare-phi-compliance` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Protected Health Information (PHI) and PII compliance patterns for healthcare applications: data classificatio… |
| Skill | `hermes-imports` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Convert local Hermes operator workflows into sanitized ECC skills and release-pack artifacts. Use when prepari… |
| Skill | `hipaa-compliance` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | HIPAA-specific entrypoint for healthcare privacy and security work. Use when a task is explicitly framed aroun… |
| Skill | `homelab-network-readiness` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Readiness checklist for homelab VLAN segmentation, local DNS filtering (Pi-hole, AdGuard Home), and WireGuard-… |
| Skill | `homelab-network-setup` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Practical home and homelab network planning for gateways, switches, access points, IP ranges, DHCP reservation… |
| Skill | `homelab-pihole-dns` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Pi-hole installation, blocklist management, DNS-over-HTTPS setup, DHCP integration, local DNS records, and tro… |
| Skill | `homelab-vlan-segmentation` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Segmenting home networks into VLANs for IoT, guest, trusted, and server traffic using UniFi, pfSense/OPNsense,… |
| Skill | `homelab-wireguard-vpn` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | WireGuard VPN server setup, peer configuration, key generation, split tunneling vs full tunnel routing, and re… |
| Skill | `inventory-demand-planning` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Codified demand planning expertise for multi-location retailers: demand forecasting method selection, ABC/XYZ … |
| Skill | `investor-materials` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Create and update pitch decks, one-pagers, investor memos, accelerator applications, financial models, and fun… |
| Skill | `investor-outreach` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Draft cold emails, warm intro blurbs, follow-ups, update emails, and investor communications for fundraising. … |
| Skill | `ios-icon-gen` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Generate iOS app icons as PNG imagesets for Xcode asset catalogs from SF Symbols (5000+ Apple-native) or Iconi… |
| Skill | `ito-baskets` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Read-only Itô basket and prediction-market data skill. Index the live basket catalog, compare a basket against… |
| Skill | `ito-compute` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Query live GPU inventory, submit an authenticated Itô fixed-rate RFQ, inspect RFQ or procurement status, revok… |
| Skill | `ito-inference` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Inspect the availability of model serving on a completed Itô compute booking and, when the canonical backend b… |
| Skill | `ito-training` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Inspect the availability of ML training on a completed Itô compute booking and, when the canonical backend bec… |
| Skill | `java-coding-standards` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Java coding standards for Spring Boot and Quarkus services: naming, immutability, Optional usage, streams, exc… |
| Skill | `jira-integration` | Nein | – | Jira wird für vlori nicht genutzt | Retrieves Jira tickets, analyzes requirements, updates ticket status, adds comments, or transitions issues via… |
| Skill | `jpa-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | JPA/Hibernate patterns for entity design, relationships, query optimization, transactions, auditing, indexing,… |
| Skill | `kotlin-coroutines-flows` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Kotlin Coroutines and Flow patterns for Android and KMP — structured concurrency, Flow operators, StateFlow, e… |
| Skill | `kotlin-exposed-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | JetBrains Exposed ORM patterns including DSL queries, DAO pattern, transactions, HikariCP connection pooling, … |
| Skill | `kotlin-ktor-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Ktor server patterns including routing DSL, plugins, authentication, Koin DI, kotlinx.serialization, WebSocket… |
| Skill | `kotlin-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Idiomatic Kotlin patterns, best practices, and conventions for building robust, efficient, and maintainable Ko… |
| Skill | `kotlin-testing` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Kotlin testing patterns with Kotest, MockK, coroutine testing, property-based testing, and Kover coverage. Fol… |
| Skill | `laravel-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Laravel architecture patterns, routing/controllers, Eloquent ORM, service layers, queues, events, caching, and… |
| Skill | `laravel-plugin-discovery` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Discover and evaluate Laravel packages via LaraPlugins.io MCP. Use when the user wants to find plugins, check … |
| Skill | `laravel-security` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Laravel security best practices — authentication, authorization, Eloquent safety, CSRF, XSS prevention, API se… |
| Skill | `laravel-tdd` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Laravel testing strategies with PHPUnit, Pest, model factories, HTTP tests, Sanctum authentication testing, mo… |
| Skill | `laravel-verification` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Verification loop for Laravel projects: env checks, linting, static analysis, tests with coverage, security sc… |
| Skill | `latency-critical-systems` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Optimize and verify latency-sensitive systems — realtime dashboards, market data feeds, streaming agents, exec… |
| Skill | `leanrea` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Reverse engineers shipped software with bounded local CLI inspection. Covers PE headers, Electron archives, cu… |
| Skill | `liquid-glass-design` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | iOS 26 Liquid Glass design system — dynamic glass material with blur, reflection, and interactive morphing for… |
| Skill | `llm-trading-agent-security` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Security patterns for autonomous trading agents with wallet or transaction authority. Covers prompt injection,… |
| Skill | `logistics-exception-management` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Codified freight-exception handling expertise for shipment delays, damages, losses, shortages, and carrier dis… |
| Skill | `loop-design-check` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Design a goal-oriented agent loop or review one for failure modes: spinning, Goodhart-gaming the verifier, or … |
| Skill | `manim-video` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Build reusable Manim explainers for technical concepts, graphs, system diagrams, and product walkthroughs, the… |
| Skill | `master-agreement-generator` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Generate review drafts of counterparty master agreements from one template plus a JSON spec, with role-selecte… |
| Skill | `messages-ops` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Evidence-first live messaging workflow for ECC. Use when the user wants to read texts or DMs, recover a recent… |
| Skill | `ml-adoption-playbook` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | End-to-end methodology for AI agents and software engineers to add machine learning algorithms to existing non… |
| Skill | `mle-workflow` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Production machine-learning engineering workflow for data contracts, reproducible training, model evaluation, … |
| Skill | `motion-advanced` | Nein | – | Bewusst wenig Animation (Leitbild: seriös, aufgeräumt) | Advanced motion patterns for React / Next.js — drag & drop, gestures, text animations, SVG path drawing, custo… |
| Skill | `motion-patterns` | Nein | – | Bewusst wenig Animation (Leitbild: seriös, aufgeräumt) | Production-ready animation patterns for React / Next.js — button, modal, toast, stagger, page transitions, exi… |
| Skill | `mybatis-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | MyBatis and MyBatis-Spring patterns for mapper design, XML and annotation SQL, result mapping, dynamic SQL saf… |
| Skill | `nanoclaw-repl` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Operate and extend NanoClaw, ECC's zero-dependency session-aware REPL, with persistent markdown-backed session… |
| Skill | `nasiko-control-plane` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Manage the experimental Nasiko CLI lifecycle through ECC — read-only status checks, consent-gated install of t… |
| Skill | `netmiko-ssh-automation` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Safe Python Netmiko patterns for read-only collection, bounded batch SSH, TextFSM parsing, guarded config chan… |
| Skill | `network-bgp-diagnostics` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Diagnostics-only BGP troubleshooting patterns for neighbor state, route exchange, prefix policy, AS path inspe… |
| Skill | `network-config-validation` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Pre-deployment checks for router and switch configuration, including dangerous commands, duplicate addresses, … |
| Skill | `network-interface-health` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Diagnose interface errors, drops, CRCs, duplex mismatches, flapping, speed negotiation issues, and counter tre… |
| Skill | `nodejs-keccak256` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Prevent Ethereum hashing bugs in JavaScript and TypeScript. Node's sha3-256 is NIST SHA3, not Ethereum Keccak-… |
| Skill | `nutrient-document-processing` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Process, convert, OCR, extract, redact, sign, and fill documents using the Nutrient DWS API. Works with PDFs, … |
| Skill | `openclaw-persona-forge` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | 为 OpenClaw AI Agent 锻造完整的龙虾灵魂方案。根据用户偏好或随机抽卡， 输出身份定位、灵魂描述(SOUL.md)、角色化底线规则、名字和头像生图提示词。 如当前环境提供已审核的生图 skill，可自动生… |
| Skill | `opensource-pipeline` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Open-source pipeline: fork, sanitize, and package private projects for safe public release. Chains 3 agents (f… |
| Skill | `osint-investigation` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Sparse-clue OSINT investigation methodology for extracting overlooked leads, connecting fragmented evidence, a… |
| Skill | `perl-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Modern Perl 5.36+ idioms, best practices, and conventions for building robust, maintainable Perl applications.… |
| Skill | `perl-security` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Comprehensive Perl security covering taint mode, input validation, safe process execution, DBI parameterized q… |
| Skill | `perl-testing` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Perl testing patterns using Test2::V0, Test::More, prove runner, mocking, coverage with Devel::Cover, and TDD … |
| Skill | `platform-factory` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Build deterministic OCI images, SBOM/provenance evidence and hardened container or microVM runs from a compile… |
| Skill | `prediction-market-oracle-research` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Research prediction markets as data sources or oracle signals for products, agents, dashboards, and corporate … |
| Skill | `prediction-market-risk-review` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Review prediction-market, basket, oracle, and trading-agent workflows for compliance, safety, data-quality, pr… |
| Skill | `production-scheduling` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Codified expertise for production scheduling, job sequencing, line balancing, changeover optimization, and bot… |
| Skill | `pytorch-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | PyTorch deep learning patterns and best practices for building robust, efficient, and reproducible training pi… |
| Skill | `quality-nonconformance` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Quality control and non-conformance management for regulated manufacturing (FDA 21 CFR 820, IATF 16949, AS9100… |
| Skill | `quarkus-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Quarkus 3.x LTS architecture patterns with Camel for messaging, RESTful API design, CDI services, data access … |
| Skill | `quarkus-security` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Quarkus security implementation patterns: JWT and OIDC authentication, @RolesAllowed RBAC and SecurityIdentity… |
| Skill | `quarkus-tdd` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Test-driven development for Quarkus 3.x LTS using JUnit 5, Mockito, REST Assured, Camel testing, and JaCoCo. U… |
| Skill | `quarkus-verification` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Verification loop for Quarkus projects: build, static analysis (Checkstyle, PMD, SpotBugs), tests with JaCoCo … |
| Skill | `rails-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Ruby on Rails framework patterns for Rails 7.1+ and 8.x apps. Covers the directory contract, skinny controller… |
| Skill | `rails-security` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Ruby on Rails security practices for Rails 7.1+ and 8.x apps. Covers production configuration, authentication,… |
| Skill | `ralphinho-rfc-pipeline` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Split an RFC into a multi-agent execution DAG — decompose into work units with dependencies and acceptance tes… |
| Skill | `remotion-video-creation` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Best practices for Remotion - Video creation in React. 29 domain-specific rules covering 3D, animations, audio… |
| Skill | `returns-reverse-logistics` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Codified expertise for returns authorization, receipt and inspection, disposition decisions, refund processing… |
| Skill | `roundhouse-x402` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Discover x402-paid services and ERC-8004 agent identity via Roundhouse (open catalog, paid SQL, MCP server, rh… |
| Skill | `rust-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Idiomatic Rust patterns, ownership, error handling, traits, concurrency, and best practices for building safe,… |
| Skill | `rust-testing` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Rust testing patterns including unit tests, integration tests, async testing, property-based testing, mocking,… |
| Skill | `santa-method` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Multi-agent adversarial verification: two independent reviewers with the same rubric must both pass before out… |
| Skill | `scientific-db-openalex-database` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | OpenAlex REST API workflows for cross-disciplinary literature search, DOI/PMID lookup, open-access links, cita… |
| Skill | `scientific-db-pubmed-database` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Direct PubMed and NCBI E-utilities search workflows for biomedical literature, MeSH queries, PMID lookup, cita… |
| Skill | `scientific-db-uspto-database` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | USPTO patent and trademark data workflow for official record lookup, PatentSearch queries, TSDR checks, assign… |
| Skill | `scientific-pkg-gget` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | gget CLI and Python workflow for quick genomic database queries, sequence lookup, BLAST-style searches, enrich… |
| Skill | `scientific-thinking-literature-review` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Systematic literature-review workflow for academic, biomedical, technical, and scientific topics, including se… |
| Skill | `scientific-thinking-scholar-evaluation` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Structured scholarly-work evaluation for papers, proposals, literature reviews, methods sections, evidence qua… |
| Skill | `security-bounty-hunter` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Hunt for exploitable, bounty-worthy security issues in repositories. Focuses on remotely reachable vulnerabili… |
| Skill | `short-video-distribution` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Ship a finished vertical video to TikTok, YouTube Shorts, and Instagram Reels. Checks the file against each pl… |
| Skill | `social-publisher` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Agent-driven scheduling and publishing of social media posts across 13 platforms via SocialClaw. Use when the … |
| Skill | `springboot-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Spring Boot architecture patterns, REST API design, layered services, data access, caching, async processing, … |
| Skill | `springboot-security` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Spring Security best practices for authn/authz, validation, CSRF, secrets, headers, rate limiting, and depende… |
| Skill | `springboot-tdd` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Test-driven development for Spring Boot using JUnit 5, Mockito, MockMvc, Testcontainers, and JaCoCo. Use when … |
| Skill | `springboot-verification` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Run the full Spring Boot verification loop — Maven or Gradle build, SpotBugs, PMD, and Checkstyle static analy… |
| Skill | `swift-actor-persistence` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Thread-safe data persistence in Swift using actors — in-memory cache with file-backed storage, eliminating dat… |
| Skill | `swift-concurrency-6-2` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Swift 6.2 Approachable Concurrency — single-threaded by default, @concurrent for explicit background offloadin… |
| Skill | `swift-protocol-di-testing` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Protocol-based dependency injection for testable Swift code — mock file system, network, and external APIs usi… |
| Skill | `swiftui-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | SwiftUI architecture patterns, state management with @Observable, view composition, navigation, performance op… |
| Skill | `tasteforge-video` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Use for file-driven multimodal image, video, and 3D-asset discovery; taste interviews; distill or apply workfl… |
| Skill | `tinystruct-patterns` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | Expert guidance for developing with the tinystruct Java framework. Use when working on the tinystruct codebase… |
| Skill | `uncloud` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Use when managing an Uncloud cluster — deploying services, configuring Caddy ingress, adding static proxy rout… |
| Skill | `unified-notifications-ops` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Operate notifications as one ECC-native workflow across GitHub, Linear, desktop alerts, hooks, and connected c… |
| Skill | `video-editing` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | AI-assisted video editing workflows for cutting, structuring, and augmenting real footage. Covers the full pip… |
| Skill | `videodb` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Ingest, index, search, edit, and monitor video and audio with the VideoDB Python SDK — upload from files, URLs… |
| Skill | `visa-doc-translate` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Translate visa document images (bank deposit, employment, income, and retirement certificates; HEIC, PNG, or J… |
| Skill | `windows-desktop-e2e` | Nein | – | Sprache/Plattform für vlori nicht vorgesehen | E2E testing for Windows native desktop apps (WPF, WinForms, Win32/MFC, Qt) using pywinauto and Windows UI Auto… |
| Skill | `x-api` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | X/Twitter API integration for posting tweets, threads, reading timelines, search, and analytics. Covers OAuth … |
| Skill | `yoruba-localization-testing` | Nein | – | Fachfremd für eine Recruiting-/Projektplattform | Test Yoruba (yo) and English bilingual interfaces for tone marks, underdots, Unicode normalization, translatio… |
