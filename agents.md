# PrepIQ Agent Notes

## Project Summary
- PrepIQ is a meal-prep planning app for macro-focused users.
- The repo is split into a React/Vite frontend in `client/` and a .NET minimal API in `server/PrepIQ.Api/`.
- The backend can generate plans through Anthropic Claude, but it falls back to a deterministic demo plan when no API key is configured.

## Repo Layout
- `client/`: React 19 app with React Router, Tailwind, Axios, and Recharts.
- `server/PrepIQ.Api/`: ASP.NET Core minimal API with EF Core + SQLite.
- `run-prepiq.sh`: boots both frontend and backend for local development.
- `README.md`: product overview and build tradeoffs.

## Local Development
- Preferred startup command from repo root: `./run-prepiq.sh`
- Frontend only:
  - `cd client`
  - `npm install`
  - `npm run dev`
- Backend only:
  - `cd server/PrepIQ.Api`
  - `dotnet run`

## Runtime Details
- Frontend dev server runs on `http://127.0.0.1:5173`.
- Vite proxies `/api` requests to `https://localhost:5001`.
- Backend listens on:
  - `http://localhost:5000`
  - `https://localhost:5001` when `prepiq-devcert.pfx` exists
- CORS defaults to allowing `http://localhost:5173`.

## Configuration
- Backend settings live in `server/PrepIQ.Api/appsettings.json`.
- SQLite database is `server/PrepIQ.Api/prepiq.db`.
- Anthropic API key setting:
  - `Anthropic:ApiKey`
- If the API key is missing or left as the placeholder value, meal-plan generation intentionally uses fallback sample data.

## Frontend Notes
- Main routes are defined in `client/src/App.jsx`.
- Important pages:
  - `/` home
  - `/setup` profile + meal plan generation
  - `/plan/:id` generated weekly plan
  - `/plan/:id/shopping` shopping list
- The setup flow stores the created profile id in `localStorage` under `prepiq-profile-id`.
- API calls currently use relative `/api/...` paths and depend on the Vite proxy in local dev.

## Backend Notes
- API endpoints:
  - `POST /api/profile`
  - `GET /api/profile/{id}`
  - `GET /api/demo`
  - `POST /api/mealplan/generate`
  - `GET /api/mealplan/{id}`
  - `GET /api/mealplan/profile/{profileId}`
  - `DELETE /api/mealplan/{id}`
- `Program.cs` uses `Database.EnsureCreated()` and seeds demo data on startup.
- Entity relationships are configured in `Data/AppDbContext.cs` with cascade deletes from meal plans to meals and prep steps.
- Shopping lists and meal ingredients are stored as JSON strings in the database and deserialized in the endpoint layer.

## Working Conventions
- Keep the product scoped around weekly macro meal prep, not general recipe browsing.
- Preserve the fallback generation path unless the task explicitly changes local demo behavior.
- Prefer small, consistent changes that keep the current split intact:
  - UI/state in `client/src`
  - API/data logic in `server/PrepIQ.Api`
- If changing request or response shapes, update both the minimal API and the React client in the same pass.

## Documentation Maintenance
- Treat `agents.md` and `README.md` as required follow-up files whenever major product, architecture, workflow, or setup changes are introduced.
- “Major changes” includes:
  - New user-facing features or flows
  - New setup or run steps
  - Changes to API surface, data storage, or external integrations
  - Meaningful shifts in project scope, constraints, or tradeoffs
- When those changes happen, update:
  - `agents.md` with current implementation guidance for future agents
  - `README.md` with current user/developer-facing overview and setup details
- Do not leave documentation updates as a later cleanup task when the change materially affects how the project is understood or operated.

## Testing And Validation
- There are currently no dedicated test projects in the repo.
- For validation, prefer:
  - `cd client && npm run build`
  - `cd server/PrepIQ.Api && dotnet build`
  - Manual smoke test through `./run-prepiq.sh`

## Common Gotchas
- The frontend proxy targets HTTPS on port `5001`, so local client development expects the backend HTTPS listener to be available.
- If HTTPS is unavailable, frontend API calls from Vite may fail unless the proxy target is adjusted.
- Because the app uses seeded/demo data and local SQLite, avoid assuming multi-user or auth behavior exists.
