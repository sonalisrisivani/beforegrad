# BeforeGrad

**Build real projects before you graduate.**

BeforeGrad is a web platform for college students (from any college) to discover open-source issues matched to their skills, team up on student-led projects, and showcase verified contributions in a shareable public portfolio.

Students join with one account (via Google or GitHub) so they have genuine, verifiable work to link on resumes and explain clearly in interviews.

![BeforeGrad Contribute workspace showing skill-isolated open-source issues and starter guide](docs/screenshots/contribute.png)

---

## Core Features

### 1. Contribute
- **Issues (default view) & Repositories:** Browse beginner-friendly and intermediate tasks on GitHub or explore curated repositories.
- **Separate issue vs. repository filtering:** A repository may use `React`, `Python`, and `PostgreSQL` while a single issue inside it only needs `React` and `CSS`. Filtering issues by `Python` finds matching Python tasks without surfacing CSS-only issues.
- **Separate bookmarks:** Save issues and repositories independently, inspect "Where to start" starter guides, and open tasks directly on GitHub where coding and pull requests take place.

### 2. Collaborate
- **Multi-role student projects:** Pitch project ideas or work in progress, set target team size, and list open roles across **Development**, **Design**, **Testing**, **Marketing**, and **Content Creation**.
- **Team & recruitment management:** Project owners accept or decline applicants, manage members, close recruitment, and mark projects complete.
- **Opt-in contact sharing:** Contact links (`Email` / `Discord` / `LinkedIn`) are `OFF` by default and are shared only within an accepted team when a member explicitly opts in (revocable at any time).

### 3. My Work
- **GitHub PR Verification:** Submit GitHub Pull Request links to verify authorship and merge status (`Pending`, `Verified`, `Rejected`). Only pull requests authored by the student and merged on GitHub count as verified.
- **Portfolio Summaries:** Verified PRs include an editable 1-line *"What I built"* summary for the public portfolio.
- **Bookmarks, Applications & Alerts:** Manage saved issues and repositories separately, track role applications and owned projects, and review notifications.

### 4. Profile & Shareable Portfolio (`/u/:username`)
- **Private by default:** All new accounts start private. Applications, private team contact details, and moderation records never appear on public links.
- **Explicit allowlist controls:** Students toggle visibility section by section (education/bio, skills, public links, selected verified PRs, and completed projects) before sharing `/u/:username`.

### 5. Review & Moderation (`/admin`)
- **Community suggestions:** Any user can recommend a public GitHub repository and open issue via the global **Suggest Repo / Issue** modal.
- **Admin console:** Moderators review pending submissions, stage `.csv` bulk imports with duplicate and closed-issue checks, resolve reports, and audit disputed PR verification claims. Closed or withdrawn issues are removed from active listings.

---

## UI Views (9 Screens)

1. **Landing & Sign-In (`/`)** — Value proposition, Google/GitHub sign-in, how it works, sample portfolio preview, and first-time onboarding modal.
2. **Contribute (`/contribute`)** — Segmented Issues/Repositories views, skill & difficulty filters, AI match helper, and issue detail drawer.
3. **Collaborate (`/collaborate`)** — Student project board, role/skill/status filters, apply modal, owner management panel, and team contact privacy controls.
4. **Create / Edit Project (`/collaborate/new`)** — Structured project pitch form with dynamic role builder.
5. **My Work (`/my-work`)** — PR verification, split Saved Issues/Repositories bookmarks, team applications, and notifications.
6. **Profile Settings (`/profile`)** — Master public/private switch, per-section visibility toggles, and shareable URL copy.
7. **Public Shareable Portfolio (`/u/:username`)** — Clean, distraction-free view for recruiters (or minimal private state when locked).
8. **Suggest Repo / Issue Modal** — Global submission dialog from the top bar.
9. **Admin & Moderation Console (`/admin`)** — Submissions queue, CSV bulk import staging table, and reports/PR audits.

---

## Planned Architecture

The full-stack system documented in [docs/build-architecture.mjs](docs/build-architecture.mjs) and [docs/beforegrad-architecture.drawio](docs/beforegrad-architecture.drawio) consists of:

1. **Frontend:** React + TypeScript + Vite (`frontend/`)
2. **Backend API:** FastAPI (OAuth2 session/JWT cookies, catalog & bookmark filtering, team privacy controls, PR claims, admin/CSV endpoints)
3. **Agentic Workflows:** LangGraph (skill & repo-vs-issue tagging agent, GitHub PR verification graph, CSV duplicate & closed-issue sync agent)
4. **Data & Auth:** PostgreSQL, optional Redis cache, Google OAuth 2.0, and GitHub OAuth & API

*(Note: the current `frontend/` app runs standalone using sample data in `frontend/src/data/mockData.ts` while the FastAPI, LangGraph, and PostgreSQL services are not yet implemented in this repository.)*

---

## Running the Frontend Locally

```bash
cd frontend
npm install
npm run dev
```

Vite starts the local dev server at `http://localhost:5173`.

To type-check and build for production:

```bash
cd frontend
npm run build
```

---

## Repository Structure

```text
.
├── README.md
├── docs/
│   ├── PRD.md                        # Product requirements and V2 roadmap
│   ├── UI_DESIGN_BRIEF.md            # 9-page UI/UX design specification
│   ├── build-architecture.mjs        # Declarative system architecture diagram generator
│   ├── beforegrad-architecture.drawio
│   └── screenshots/
│       └── contribute.png            # Contribute workspace screenshot
└── frontend/                         # React + TypeScript + Tailwind CSS v4 + Vite app
    ├── package.json
    ├── public/assets/                # Tech stack icons and sample avatars
    └── src/
        ├── App.tsx
        ├── components/               # All 9 views, shell, command palette, and UI primitives
        ├── data/mockData.ts
        └── types.ts
```

---

## Long-Term Direction (Beyond V1)

- **Paid assignments:** Product testing, technical writing, and short development projects with clear deliverables and pay while keeping core platform access free for students.
- **BeforeGrad for Teams:** Recurring release testing and first-time user feedback reports for developer-tool startups and companies.
- **Hiring:** Opt-in sharing of verified work histories with employers hiring interns and junior engineers.
