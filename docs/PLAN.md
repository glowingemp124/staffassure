# StaffAssure plan

One role is finished before the next begins.

## Public pages (built)

- Landing page at `/` with an interactive schedule example
- Separate sign-in pages: `/sign-in` for facility teams, `/admin/sign-in` for Super Admins

## 1. Super Admin (built on mock data)

- Sign in, forgot password, verification code, reset password
- Dashboard with period filter, trends, rankings and items needing attention
- Operations overview and per-facility coverage
- Coverage: pick a facility and date, with Coverage, Unfilled and Call-outs tabs that explain the figure
- Peek mode: open an active facility as its Facility Admin from the Facilities table
- Facilities: list, create, edit, details, activate and deactivate
- Invitations: list, preview, resend
- Activity log
- Profile: photo, details, change password

Remaining: add an invitation acceptance page so invited accounts can set a password.

## 2. Facility Admin (built on mock data)

- Dashboard: quick tools, open shifts, items needing attention, trends, coverage by date, unit and shift
- Schedule: assign, call-out, remove, publish, print, copy to the next pay period
- Coverage: open positions and call-outs across both pay periods, recording a call-out
- Requests: pickups, time off, swaps. Overtime: director decisions and publishing
- Staff, timesheets with CSV export
- Facility settings: units and floors, director, shift times, contact details, time off rules
- Workforce tools, opened from the dashboard as in the prototype: onboarding, backup alerts, mobile preview, availability, credentials, attendance, supervisor permissions, shift lengths
- Activity and profile

## 3. Facility Director (built on mock data)

- Dashboard: overtime decisions, vacancies, call-outs and coverage for a chosen date
- Overtime: approve or decline with a note; the Facility Admin then publishes it
- Schedule and coverage: assign staff to open positions and call-outs; the Facility Admin publishes them
- Staff, view only
- No requests, timesheets, facility settings or activity log

## 4. Facility Supervisor (built on mock data)

- Dashboard: coverage watch, vacancies, call-outs and coverage for a chosen date
- Schedule and coverage: assign staff to open positions and call-outs; the Facility Admin publishes them
- Records call-outs and decides requests when the Facility Admin allows it

## Decisions

- Design comes first for every role; screens run on mock data until a backend is chosen.
- Contact email, phone and address in `src/constants/app.js` stay blank for now.
