# StaffAssure plan

One role is finished before the next begins.

## Public pages (built)

- Landing page at `/` with an interactive schedule example
- Separate sign-in pages: `/sign-in` for facility teams, `/admin/sign-in` for Super Admins

## 1. Super Admin (built on mock data)

- Sign in, forgot password, verification code, reset password
- Dashboard with period filter, trends, rankings and items needing attention
- Operations overview and per-facility coverage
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

## 3. Facility Director

- Schedule, requests and overtime decisions for the facility

## 4. Facility Supervisor

- Day-to-day schedule view, with call-outs and request decisions when permitted

Roles 3 and 4 reuse the Facility Admin sections with permission checks.

## Decisions

- Design comes first for every role; screens run on mock data until a backend is chosen.
- Contact email, phone and address in `src/constants/app.js` stay blank for now.
