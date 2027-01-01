# StaffAssure Admin Panel

Staffing and scheduling platform for assisted living (AL) and memory care (MC) facilities. Formerly "AL_MC"; always use StaffAssure, read from `APP` in `src/constants/app.js`.

## Roles

| Role | Scope | Status |
| --- | --- | --- |
| Super Admin | Creates facilities and invites their accounts | Built |
| Facility Admin | Runs one facility end to end | Built |
| Facility Director | Decides overtime; fills open positions and call-outs; views schedule, coverage and staff | Built |
| Facility Supervisor | Views schedule and coverage; fills open positions and call-outs; records call-outs and decides requests if permitted | Built |

Roadmap: `docs/PLAN.md`.

## Commands

```bash
npm run dev      # http://localhost:3030
npm run build
npm run lint
```

Use npm. There is no automated test suite yet.

## Stack

Vite, React 18, JavaScript, MUI 5 (Minimal UI kit), Redux Toolkit with RTK Query, react-hook-form with zod, react-router 6, ApexCharts, dayjs. Import with the `src/` alias.

## Structure

- `src/constants`: app details, roles, facility and dashboard options
- `src/pages`: thin route files, `PageMeta` plus one view
- `src/sections/<role>/<feature>`: views and feature components
- `src/sections/facility-{director,supervisor}`: only their dashboards; every other page is shared with the Facility Admin
- `src/sections/profile`: profile, shared by every role
- `src/sections/dashboard`: dashboard cards shared by every role
- `src/sections/landing`, `src/layouts/landing`: public landing page at `/`
- `src/components`: reusable UI
- `src/store/api`: RTK Query endpoints injected into `base-api.js`
- `src/store/mock`: in-browser mock backend; its sample data lives in `src/store/mock/data`
- `src/routes`: `paths.js` and one section file per role

The template's demo pages (`/dashboard`, `/admin-dashboard`, `/components`) are mounted only in development. Use them as reference; don't build features there.

## Conventions

- Clean, small components. Comment only what the code can't say.
- Anything used more than once becomes a reusable component. Check these first: `PageHeader`, `DataTable`, `StatCardGrid`, `ChartCard`, `SegmentedControl`, `RadialGauge`, `AnimateNumber`, `AnimatedBar`, `IconTile`, `InitialsAvatar`, `CoverageMeter`, `StatusLabel`, `InfoRow`, `ListItemRow`, `ErrorContent`, `RefreshButton`, `Field.*` (`Field.ToggleGroup` for picking several short options).
- Every page uses `PageHeader` with `onRefresh` and `isRefreshing`, which puts the animated refresh icon beside the title.
- List tables use `useDataTable` with `defaultDense: true` and keep rows to one line.
- When a row has a view action, the whole row opens it: use `ClickableTableRow` and `ListItemRow` with `onOpen`. Keep the eye icon for keyboard users; icons, links and switches do only their own job.
- The Super Admin is the product owner. Never mention that role on the landing page or in anything facility teams see. The landing page links to admin sign-in only from its navbar.
- Never hardcode paths, roles, statuses or the product name. Use `paths` and `src/constants`.
- Anything clickable shows a pointer cursor. `global.css` covers standard elements; add `cursor: 'pointer'` to custom ones.
- Phones navigate with the bottom bar (`src/layouts/dashboard/nav-bottom.jsx`), built from the role's nav config (give each item a `barIcon`); past five pages the last slot becomes More.
- Phones (below `sm`) get compact sizes from `src/theme/core/components/mobile.js` and `typography.js`. Tables become lists there: pass `renderListItem` with a `ListItemRow`. Never put phone sizes in rules that reach `sm` and up.
- Date and time fields use the MUI pickers, never native `type="date"` or `type="time"` inputs.
- Sidebar items match the prototype's menu. The Facility Admin's extra tools live under `/workforce-tools` as tabs, opened from the dashboard; don't add them to the sidebar.
- Phone numbers use `Field.Phone` (country picker), are stored in E.164 format and displayed with `formatPhone`.
- Pages shared by facility roles take permissions and paths from `useFacilityAccess`, never from `paths.facilityAdmin` or a role check. The menu leaves out pages a role has no path for.
- Every screen must work on mobile and in dark mode. Take colours from the theme: charts use `primary`; red, amber and green are for status only.
- Animate with framer-motion's `m.*` and respect reduced motion.
- The prototype (`AL_MC_Final_Prototype.html`) defines features and business rules, not visual design.

## Brand

From the client's "Deep Evergreen" kit. Colours live in `src/theme/core/colors.json`, artwork in `public/brand`, and browser and app icons in `public`.

- Logo: always use `Logo` (`isSingle` for the symbol). It switches to the reversed wordmark in dark mode; pass `onDark` on surfaces that are always dark. Never recolour, stretch, shadow or retype it, and keep it on white, ivory or graphite.
- Teal `#225F5E` is `primary` and graphite `#282D30` is the text and dark surface colour. Bronze `#B98E78` is `secondary`, for accents only. Ivory `#F8F4EC` is `background.neutral`, the light page background.
- The brand teal is too dark to read on graphite, so dark mode uses the lighter `primaryOnDark`.
- Manrope is the only typeface.

## Data and auth

There is no backend yet, and none should be built: screens use mock data only. `VITE_USE_MOCK_API=true` in `.env.development` and `.env.production` (used by Vercel) serves mock data, stored in localStorage under `staffassure-mock-db`; delete that key to reset. To use a real API, set `VITE_USE_MOCK_API=false` and `VITE_BASE_URL`.

- Endpoints: `src/store/apiRoutes.js`. Request and response shapes: `src/store/mock/mock-handlers.js`.
- Success is `{ data, meta? }`. Errors are `{ message, errors: { field: message } }`.
- Facility teams sign in at `/sign-in`, Super Admins at `/admin/sign-in`; each rejects the other's accounts. Reset pages follow the same split. Inside auth pages take paths from `useAuthPortal`, never from `paths.auth` directly.
- Demo logins, password `Admin@123`: `superadmin@staffassure.com` (Super Admin), `dana@`, `evelyn@` and `lucas@willow.example` (Facility Admin, Director, Supervisor). `/sign-in` offers the three facility roles through `DemoRolePicker`, only while mock data is on. `/admin/sign-in` is prefilled through `VITE_LOGIN_*`; never set those for production, because they ship in the bundle.
- Peek mode: from the Facilities table a Super Admin opens an active facility with full Facility Admin access. `startPeek` swaps the session in `userSlice` and keeps the admin's own in `admin`; `exitPeek` restores it. `PeekBar` shows it at the top. Changes are logged as "StaffAssure support", never under the facility admin's name, and the profile is closed.
- A facility stores `address` and its exact `location` as `{ lat, lng }`. There is no maps provider yet: address search comes from `mock-places.js` and `LocationMap` draws a sample map. To connect one, back the places endpoint with its geocoder and replace `LocationMap`, keeping its props.
- Each mock route lists the `roles` that may call it. Facility routes default to the Facility Admin.
- `demoCode` in the forgot-password response shows the verification code on screen. Only the mock may return it. A real API must never do so, because anyone could then reset any account.

## Business rules

- Each facility needs a Facility Admin; Director and Supervisor are optional. Emails within a facility are distinct, and facility names are unique.
- A facility is active once its admin accepts, awaiting admin before that, and inactive when deactivated.
- Care type, shifts and floors lock once a facility has staff.
- Changing an account's email replaces it with a new pending invitation.
- Operations and dashboard coverage include active facilities only.
- An employee can take a shift only if qualified, allowed in that unit, holding a valid credential, available that weekday, free that day and not on approved time off.
- Going over 40 hours in a week creates an overtime request. Only the Director decides it; the Facility Admin publishes it once approved.
- Every facility role can assign staff to an open position or call-out. Only the Facility Admin changes, removes or publishes assignments.
- Schedule changes are drafts until published, except call-outs and removals, which open the position at once. Past shifts are read-only.
- A shift the admin assigns waits for the employee to accept it once published; Coverage lists these under Waiting. Volunteers, pickups and swaps already agreed, so they skip it. Declining reopens the shift, alerts the pool and blocks that person from it.
- Approving a pickup or swap creates drafts; approving time off opens the shift.
- A call-out or approved time off alerts the backup pool first, then everyone else who qualifies. Filling the shift closes its alerts.
- Employee IDs are unique within a facility and generated when left blank. Preferred shifts are a hint when picking cover, never a block.
- A qualification outside the list is stored as `STAFF_ROLES.OTHER` plus `customQualification`; show it with `getQualification`. Shifts only need the listed roles, so these employees can't be assigned.
- Invited employees can't be scheduled until they accept. Shifts marked unavailable block assignment.
- A clock-in is late only after the facility's late window (default 10 minutes, set in Facility settings). The check runs when hours are logged, so changing it doesn't alter earlier records.
- Timesheets store `clockIn` and `clockOut` as 24-hour `HH:mm` (`clockOut` is null when missing); show them with `formatClockTime`.
- Shift lengths must total 24 hours. A floor with assignments or records can't be deleted.
