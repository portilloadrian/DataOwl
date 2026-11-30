# DataOwls

DataOwls is a social platform for data storytelling. Users upload datasets, turn them into interactive charts, and arrange charts with explanatory writing into publishable stories. Readers can discover stories, interact with their visualizations, and participate through comments.

The product goal is simple: make data easier to understand by pairing visual evidence with context and a clear point of view.

## Project status

The React/Vite client is now the active frontend and supports the core MVP demo flow: sign up, upload a CSV, build a story, save a draft, publish it, view it publicly, and interact with the story. Supabase Auth and PostgreSQL are connected through the client. The Express API is still under construction.

The MVP intentionally prioritizes a working story-creation and story-reading experience over the complete social platform. Some database tables and product concepts are planned but do not yet have a complete UI or service layer.

## Quick start

See [`docs/development-setup.md`](docs/development-setup.md) for the full contributor setup, including Supabase configuration and database migrations.

### Requirements

- Node.js 20 or newer
- npm
- Git
- A modern browser
- A Supabase project with permission to run SQL migrations

From `CS2250-Project/`:

```powershell
npm.cmd install
npm.cmd run dev --workspace client
```

The client requires `client/.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Copy [`client/.env.example`](client/.env.example) to create the template.

If PowerShell blocks `npm.ps1`, use `npm.cmd` as shown above.

Open `http://localhost:5173` after Vite starts. The public editor prototype is available at `/stories/new/preview`.

## Repository structure

```text
CS2250-Project/
├── client/                 # React + Vite browser application
├── server/                 # Node.js + Express API
├── shared/                 # Browser/server-safe contracts and schemas
├── database/               # Migrations and development seeds
├── docs/                   # Architecture, API, data model, and demo notes
├── legacy/                 # Preserved static prototype backup; do not add new product code
├── .github/                # CI and repository automation
├── .env.example            # Documented environment-variable template
├── CONTRIBUTING.md         # Naming and collaboration standards
└── LICENSE
```

See [`docs/project-structure.md`](docs/project-structure.md) for the responsibility of each folder and rules for placing new files.

## Target audience

- Curious readers who want accessible explanations of data and current topics.
- Students, researchers, journalists, and analysts who want to communicate findings visually.
- Creators who have a dataset or idea but want more context than a standalone chart allows.

## Technology stack and rationale

- **React:** manages authentication, story-editor state, chart previews, navigation, likes, and the story viewer without requiring full-page reloads.
- **Vite:** provides fast local development, JSX support, asset imports, and a lightweight production build.
- **Supabase Auth and PostgreSQL:** provide accounts, profiles, stories, processed datasets, story blocks, likes, migrations, and policies while the Express API is still unfinished.
- **Recharts:** provides React-compatible chart rendering, tooltips, and responsive behavior without the additional complexity of hand-built SVG or D3 visualizations.
- **Client-side CSV parsing:** gives creators immediate validation, column detection, row previews, and chart configuration. Only processed chart-ready data is stored.
- **CSS:** preserves the existing visual design without adding a new styling framework during MVP development.
- **Local storage:** supports lightweight prototype features such as recent searches, recently viewed stories, and temporary profile preferences.

This stack favors fast iteration and a demonstrable MVP. The tradeoff is that the client currently communicates directly with Supabase and does not yet have the centralized server-side validation and authorization planned for production.

## Implemented MVP flow

- Email/password sign up and log in through Supabase Auth.
- CSV upload, validation, parsing, column detection, and data preview.
- Story creation with text, chart, and scroll-reveal blocks.
- Draft saving, previewing, and publishing to Supabase.
- Public story viewing with charts, authors, likes, and view-count integration.
- Search for profiles and published story titles/descriptions.
- Featured stories and a curated Discover page.

## Original MVP scope

### Accounts and profiles

- Email/password sign up and log in.
- JWT-backed sessions.
- Basic profile with username, avatar, and bio.

### Data and charts

- CSV upload with file-size validation, parsing, and column type detection.
- Bar, line, and scatter chart generation.
- Basic chart configuration: chart type, title, and X/Y columns.

### Story editor

- Create stories from ordered text and chart blocks.
- Add, remove, and reorder blocks with drag-and-drop.
- Save drafts and publish stories.

### Public experience

- Paginated feed/gallery of published stories.
- Story viewer that renders blocks in order.
- Interactive chart hover states/tooltips.
- Flat comment section for each story.

### Security and ownership

- Sanitize user-provided story text, comments, and chart labels.
- Require authentication for publishing and commenting.
- Enforce author ownership for edit and delete operations.

### Dashboard

- “My stories” list containing drafts and published stories.
- Basic view counts.

## Future features

These should only be attempted after the MVP is stable:

- Filterable and zoomable charts.
- Comments pinned to a specific story block.
- Co-author invitations and permissions.
- Following authors and personalized feeds.
- Topic tags and search.
- View and engagement analytics.
- Static story export.
- Real-time collaborative editing.

The recommended first stretch features are pinned comments and filterable charts because they improve the demo significantly without the complexity of real-time collaboration.

## Proposed technology

- Frontend: React + Vite.
- Charts: Recharts initially; D3 only where lower-level control is valuable.
- Styling: existing CSS design system initially, with Tailwind remaining an optional future decision.
- Editor interactions: `dnd-kit`.
- Backend: Node.js + Express.
- Database: PostgreSQL through Supabase or Neon.
- Authentication: Supabase Auth.
- Data processing: process CSV files and retain only chart-ready derived data; do not store original CSV files.
- Hosting: Vercel for the frontend and Render/Railway for the API, or an all-in-one deployment.

## Development standards

- Use `PascalCase` for React component files and component names.
- Use `camelCase` for JavaScript functions, variables, hooks, and service modules.
- Use `kebab-case` for route paths, documentation files, and asset filenames.
- Use plural nouns for REST collection routes, such as `/stories` and `/comments`.
- Keep route handlers thin; business logic belongs in services.
- Keep database queries in repositories and schema changes in migrations.
- Validate and sanitize user-controlled input at the API boundary.
- Never commit secrets, local `.env` files, uploaded datasets, or generated build output.
- Add loading, empty, error, and unauthorized states to user-facing features.
- Test authentication, ownership checks, validation, and the critical create-publish-view flow.

More collaboration guidance is available in [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Planned milestones

1. Foundations: finalize the stack, establish the database schema, add authentication, and finish the application shell.
2. Core data flow: implement CSV upload, validation, storage, and chart rendering.
3. Story editor: implement text/chart blocks, reordering, CRUD, ownership checks, and publishing.
4. Public experience: implement the feed, story viewer, comments, and interactive charts.
5. Polish: improve responsive behavior, loading/error states, accessibility, testing, security, and one or two stretch features.

## Current limitations

- The Express API is not implemented yet; the current client communicates directly with Supabase.
- Some profile preferences remain in browser storage instead of being fully persisted.
- View counts use the existing RPC but are not yet deduplicated per person.
- Search covers profiles and published stories with a practical result limit; it is not a full indexed search system.
- Story blocks cannot yet be reordered with drag-and-drop.
- Comments, saved stories, reposts, notifications, follows, and the full dashboard are not implemented in the current client.
- Automated tests and linting are not wired up successfully yet; use the manual verification checklist in [`docs/development-setup.md`](docs/development-setup.md).
- Comprehensive server-side authorization and RLS coverage are planned after the Express API is implemented.

## Deferred work

The following planned work was deferred to keep the MVP focused:

- Express routes, controllers, services, repositories, and server-side validation.
- Comments and replies, including block-pinned comments.
- Saved stories, reposts, notifications, following, and personalized feeds.
- A fully dynamic feed and “My Stories” dashboard.
- Persistent profile editing and follower counts.
- Unique per-person view tracking.
- Drag-and-drop story block ordering.
- Advanced chart filtering, zooming, static export, and real-time collaboration.
- Complete automated test and linting coverage.
