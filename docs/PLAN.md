# StaffAssure plan

One role is finished before the next begins.

## 1. Super Admin (built on mock data)

- Sign in, forgot password, verification code, reset password
- Dashboard with period filter, trends, rankings and items needing attention
- Operations overview and per-facility coverage
- Facilities: list, create, edit, details, activate and deactivate
- Invitations: list, preview, resend
- Activity log
- Profile: photo, details, change password

Remaining: add an invitation acceptance page so invited accounts can set a password.

## 2. Facility Admin

- Facility dashboard and schedule board by floor, shift and week
- Staff directory, onboarding, credentials and expiry alerts
- Requests (PTO, swaps), overtime approval, call-outs and backup alerts
- Timesheets, attendance report and export
- Settings: shift lengths, supervisor permissions

## 3. Facility Director

- Schedule, requests and overtime decisions for the facility

## 4. Facility Supervisor

- Day-to-day schedule view, with call-outs and request decisions when permitted

Roles 3 and 4 reuse the Facility Admin sections with permission checks.

## Decisions

- Design comes first for every role; screens run on mock data until a backend is chosen.
- Contact email, phone and address in `src/constants/app.js` stay blank for now.
