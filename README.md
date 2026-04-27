# R.E.A.C.T. — Frontend (Simple Edition)

Angular 17 SPA for the simplified R.E.A.C.T. backend. No login, no JWT — the
frontend just calls the public API and renders a clean, modern UI.

## Screens

1. **Dashboard** — total + per-status counts as colored cards
2. **All Issues** — table with search box and status filter
3. **Issue Detail** — full info, status update form, and delete button
4. **Raise Issue** — form with category and location dropdowns

## Tech / concepts

- Angular 17 standalone components (no NgModules)
- Reactive Forms (FormBuilder + Validators)
- Signals + computed() for reactive state
- New control flow syntax: @if, @for, @else
- Lazy loading via loadComponent

## Setup

### Prerequisites
- Node.js 20 LTS recommended (will work on 22). Avoid odd-numbered versions.
- npm

### Run
```bash
npm install     # ~1 min first time
npm start       # opens http://localhost:4200
```

Frontend expects the backend at http://localhost:8081/api. If yours is
elsewhere, edit src/environments/environment.ts.

### Backend must be running
The simplified backend (no auth) must be on port 8081.

## Project structure

```
src/
├── index.html, main.ts, styles.css
├── environments/
└── app/
    ├── app.component.ts          root - navbar + router-outlet
    ├── app.config.ts             providers
    ├── app.routes.ts             4 lazy routes
    │
    ├── core/
    │   ├── models/models.ts      TypeScript interfaces
    │   └── services/             IssueService, LookupService, DashboardService
    │
    ├── shared/
    │   ├── navbar.component.ts        top navigation
    │   └── status-badge.component.ts  reusable status pill
    │
    └── pages/
        ├── dashboard/
        ├── issues-list/
        ├── raise-issue/
        └── issue-detail/
```

## API endpoints used

| What            | Method | Path                          |
|-----------------|--------|-------------------------------|
| Dashboard stats | GET    | /api/dashboard                |
| List issues    | GET    | /api/issues                   |
| Get one issue  | GET    | /api/issues/{id}              |
| Create issue   | POST   | /api/issues                   |
| Update status  | PATCH  | /api/issues/{id}/status       |
| Delete issue   | DELETE | /api/issues/{id}              |
| Locations      | GET    | /api/lookup/locations         |
| Categories     | GET    | /api/lookup/categories        |
| Departments    | GET    | /api/lookup/departments       |

## Talking points (interview)

- **Why standalone components?** No NgModule boilerplate, easier lazy loading,
  modern Angular style.
- **Why signals?** Synchronous reactive primitive. Simpler than RxJS BehaviorSubject
  for component state. computed() re-runs automatically when inputs change.
- **Why reactive forms?** Type-safe, declarative validation, easier to unit test.
- **Why TypeScript interfaces for DTOs?** If the backend renames a field, TS flags
  it everywhere immediately.
- **Where would auth go?** An HTTP interceptor for the JWT, plus a route guard for
  protected paths. Both would live in core/.
