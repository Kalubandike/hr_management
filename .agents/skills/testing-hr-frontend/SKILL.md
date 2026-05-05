# Testing the HR Management Frontend

End-to-end UI testing of the React/Vite frontend in `/src/` against the live backend.

## Stack & URLs

- Frontend: Vite dev server at `http://localhost:5173` (start with `npm run dev` from repo root).
- Backend: `https://metebusiness.com:1010` (FastAPI/Django). NOT `rhbackfast.onrender.com` — old URL that will confuse you if you follow stale docs.
- Auth: JWT in `localStorage` (XSS risk flagged in audit but not fixed yet).

## CORS gotcha

Backend allows `http://localhost:5173` but **rejects** `http://127.0.0.1:5173`. Always use `localhost` in the address bar — if login fails with a network error but backend reachable via curl, check the hostname first.

## Login flow

1. Go to `http://localhost:5173/auth/login`.
2. Type the value of `HR_TEST_USER_EMAIL` into the email field (do NOT paste the literal string `${HR_TEST_USER_EMAIL}`).
3. Type `HR_TEST_USER_PASSWORD` value into password.
4. Submit. Toast "Connexion avec succès" confirms login. Session persists via localStorage.

Test user `${HR_TEST_USER_EMAIL}` has `employee:read` and can access `/hr/*` and `/paie/*`.

## Layout anchors

- Outer thin sidebar (64px) is app-level: Home, HR, Paie, Congés, Administration icons only.
- Inner sidebar is rendered by the per-section layout (e.g. `src/pages/admin/hr/layout.tsx`). Items like "Organigramme" only appear **after** you navigate into `/hr/*`. If you're on `/` you will not see them — this is normal, not a regression.
- The HR menu has no permission filter — all items render regardless of role (for now).

## PrimeReact anchors

For assertions, rely on these stable DOM markers:

- `OrganizationChart` → `<table>` with `class="p-organizationchart"` and nested `<tr>` rows per level. Each node is a `<button>` inside a `<td>`. Use node-card text (name + role + status tag) to identify employees.
- DataTable lists use `<table>` with matricule/name columns. The action-column "eye" button navigates to `/hr/employees/:id`.
- i18n uses `t(key, "fallback")` pattern. If you see a raw key (e.g. `errors.no_permission_view_employees`) instead of a translated string, the key is **missing** from `public/locales/{fr,en}/translation.json` — this is a known i18n gap, not a renderer bug.

## Known pre-existing bugs (don't flag as regressions)

- `/hr/employees/:id` detail page shows "Employé non trouvé" for IDs that exist in the list. Reproducible from both the eye-icon in the list and the Organigramme node click (same URL). Likely `useEmploye(id)` hits a different endpoint or permission than `useEmployes()`. Flag as escalation, not as a PR blocker.
- Missing i18n keys: `errors.no_permission_view_employees` and similar descriptions can render as raw keys. Pre-existing — was masked before by `t('key') || 'fallback'` which never worked (t() always returns truthy).

## Recording

- Maximize browser before recording: `wmctrl -r :ACTIVE: -b add,maximized_vert,maximized_horz` (F11 fullscreen also works but crops browser chrome).
- One continuous recording per PR, with `computer(action="record_annotate")` for setup/test_start/assertion.
- Prefer to navigate via the actual UI (sidebar click) rather than typing URLs directly — it exercises the routing + layout too.

## Reporting

- Post exactly one comment on the PR with results + session link + recording attachment.
- Use `<details>/<summary>` to collapse evidence sections.
- Lead with escalations (failed assertions or known bugs surfaced) so they're not missed.

## Devin Secrets Needed

- `HR_TEST_USER_EMAIL` (org scope) — test user login.
- `HR_TEST_USER_PASSWORD` (org scope) — test user password.

Both already configured at org scope. Request reissue if a session ever lacks them.
