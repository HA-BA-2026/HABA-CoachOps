# HABA CoachOps — Product Requirements Document

| Field | Value |
|---|---|
| **Title** | HABA CoachOps PWA |
| **Version** | 1.0 |
| **Date** | 2025-07-14 |
| **Author** | Hrutvik Ambekar |
| **Status** | Draft |

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Goals & Success Metrics](#2-goals--success-metrics)
3. [Assumptions & Constraints](#3-assumptions--constraints)
4. [Users & Roles](#4-users--roles)
5. [Feature Specifications](#5-feature-specifications)
   - 5.1 Authentication
   - 5.2 Attendance & Sessions
   - 5.3 Student Management
   - 5.4 Leave & Breaks
   - 5.5 Salary & Payroll
   - 5.6 Notifications
   - 5.7 Admin Portal
6. [User Flows](#6-user-flows)
7. [Data Model](#7-data-model)
8. [API Contract](#8-api-contract)
9. [Architecture Overview](#9-architecture-overview)
10. [Design System Specification](#10-design-system-specification)
11. [Non-Functional Requirements](#11-non-functional-requirements)
12. [Phased Rollout Plan](#12-phased-rollout-plan)
13. [Recommendations & Future Plans](#13-recommendations--future-plans)
14. [Open Questions](#14-open-questions)

---

## 1. Executive Summary

**HABA CoachOps** is a Progressive Web App (PWA) built for the coaches of Hrutvik Ambekar Badminton Academy (HABA). It replaces ad-hoc WhatsApp messages and manual spreadsheets with a single, mobile-first tool that handles every operational touchpoint in a coach's day: session check-in and check-out (geofenced), student attendance marking, leave applications, and salary transparency.

The academy currently runs 120+ students across 6 back-to-back one-hour batches (2 morning, 4 evening) five days a week, with Sunday batches planned. Coaches manage groups, not individuals. The Commissioner — Hrutvik Ambekar, who is both the developer and primary admin — receives real-time alerts via Telegram when coaches perform key actions. The academy owner is the second alert recipient.

CoachOps is built on top of the existing HABA attendance backend (FastAPI + SQLAlchemy + PostgreSQL). It extends that backend without breaking any existing endpoints. Phase 1 ships as a PWA. Android APK wrapping via Bubblewrap is a near-term option. iOS App Store distribution is deferred to a paid phase.

---

## 2. Goals & Success Metrics

### Goals

| # | Goal |
|---|---|
| G1 | Eliminate paper/WhatsApp attendance tracking entirely within 30 days of go-live. |
| G2 | Give every coach real-time visibility of their session count, leave balance, and net pay for the current month. |
| G3 | Give admins a single dashboard to monitor today's check-ins, pending leaves, and pending corrections without opening a spreadsheet. |
| G4 | Ensure geofenced check-in is accurate enough that no coach can mark attendance from outside the academy. |
| G5 | Zero salary disputes caused by missing records within the first full pay cycle post-launch. |

### Success Metrics (Phase 1, measured at end of first full month)

| Metric | Target |
|---|---|
| Coach adoption rate | 100 % of active coaches have logged in and completed at least one session check-in via the app |
| Attendance data completeness | ≥ 95 % of scheduled sessions have a check-in and check-out record in the system |
| Geofence false rejection rate | < 2 % of valid check-ins rejected by the geofence |
| Admin WhatsApp/Telegram alert delivery | 100 % of check-in and check-out events trigger a Telegram notification within 30 seconds |
| Payslip download | 100 % of coaches download their payslip within 3 days of admin publishing it |
| Retroactive correction requests | < 10 % of sessions require a correction request (indicates app is working in the field) |

---

## 3. Assumptions & Constraints

### Assumptions

| # | Assumption |
|---|---|
| A1 | All coaches have an Android or iOS smartphone with Chrome or Safari and a stable mobile data connection at the academy. |
| A2 | The academy location (latitude/longitude) is fixed and known. The geofence centre is stored in `AppConfig` and editable by admin at runtime. |
| A3 | Each batch is exactly 1 hour long. No batch is shorter or longer than 60 minutes. |
| A4 | A coach taking multiple back-to-back batches performs a separate check-in and check-out for each batch. This is by design — it gives one attendance record per batch, enables per-batch student marking, and allows break time between batches to be tracked without ambiguity. |
| A5 | Regular sessions and extra sessions pay the same per-session rate. The distinction matters only for payslip line-item transparency. |
| A6 | There is no court or time-slot assignment in Phase 1. All coaches share the facility. |
| A7 | Student data is managed in a separate admissions app. In Phase 1 it is imported manually (CSV or admin portal entry). No live API integration with the admissions app. |
| A8 | Both admins (Hrutvik and the academy owner) have identical permissions. There is no super-admin tier in Phase 1. |
| A9 | The existing backend endpoints (`/auth/login`, `/me`, `/attendance/check-in`, `/attendance/status`) remain live and unchanged. CoachOps adds new endpoints under `/sessions/`, `/leaves/`, `/salary/`, `/admin/`, `/notifications/`. |
| A10 | The existing `Coach` model is extended (add `email`, `session_rate`, drop `pin_hash`). The `coach_code` field is kept. |
| A11 | JWT tokens are stored in `localStorage`. This is acceptable for a PWA used on personal devices by named employees. XSS risk is mitigated via a strict Content-Security-Policy header. |
| A12 | Phase 1 does not bind a JWT to a specific device. Any device that completes the magic-link flow gets a valid token. |
| A13 | Telegram is used for admin alerts in Phase 1 (zero cost, no API approval). WhatsApp Business API is a Phase 2 upgrade. |
| A14 | Sunday batches are not in Phase 1 scope but the data model must not preclude them (day_of_week is an array/join table, not an enum of Mon–Fri). |
| A15 | Salary is paid on the 31st of each month (or the last day of shorter months). The salary cycle is the calendar month (1st–last day). |
| A16 | Each coach has an individual per-session rate, set by admin. The rate can change month to month; the rate used for a payslip is the rate at time of generation, stored on the `SalaryRecord`. |
| A17 | The backend runs on Python 3.11+. All new code follows the same FastAPI + SQLAlchemy + Alembic patterns as the existing codebase. |

### Constraints

| # | Constraint |
|---|---|
| C1 | PWA only in Phase 1. No native app. Offline support via Service Worker + IndexedDB. |
| C2 | Free-tier infrastructure only in Phase 1 (Render/Railway for backend, Vercel/Netlify for frontend, managed PostgreSQL free tier). |
| C3 | No custom font downloads. System font stack only (lightweight PWA requirement). |
| C4 | The existing `AppConfig` DB table must continue to drive geofence config. New config fields are added to that table. |
| C5 | No SMS or WhatsApp Business API costs in Phase 1. Telegram bot is the notification channel. |
| C6 | WCAG 2.1 AA compliance is mandatory from day one. |
| C7 | The iOS App Store (IPA) requires Apple Developer Programme membership (~$99/year). Deferred to Phase 3. |

---

## 4. Users & Roles

### Coach

A coach is a badminton instructor employed by HABA. Coaches interact with the app on their personal smartphones via a browser bookmark or "Add to Home Screen" shortcut.

**Capabilities:**
- Authenticate via email magic link.
- Check in and check out of sessions (geofenced).
- Mark break start and break end between sessions.
- View their assigned batches and the student roster per batch.
- Mark each student present or absent during or after a session.
- Write a free-text feedback note per student per session.
- View a student's attendance summary.
- Apply for leave in advance or retroactively.
- Submit a retroactive correction request (missed check-in, missed check-out, etc.).
- View their current-month running salary, session breakdown, deductions, and net pay.
- Download their monthly payslip as a PDF.
- View their leave balance (remaining casual leave + carry-forward).
- See in-app and push notifications.

**Cannot do:** Access any other coach's records. Access admin functions.

### Admin

Admin is Hrutvik Ambekar or the academy owner. Both log in via the same magic-link flow. The app shows a role-based admin view when the authenticated user has `role = admin`.

**Capabilities (superset of Coach):**
- All coach capabilities (admins also coach; they may check in as a coach).
- Manage coaches (create, edit, deactivate).
- Manage students (create, assign to batch, edit, deactivate).
- Manage batches (create, edit, assign coach).
- View all attendance records with filters; export CSV.
- Approve or reject leave requests.
- Approve or reject retroactive corrections.
- Set per-coach session rate.
- Record advances/loans.
- Generate, review, and publish monthly payslips.
- Mark salary as credited.
- Configure app settings (geofence radius, timing thresholds, etc.).
- Receive Telegram alerts on all coach activity.

**Role storage:** A `role` field (`coach` / `admin`) is added to the `Coach` model. The JWT payload includes `role`. Admin-only endpoints check `role == "admin"` in the dependency.

---

## 5. Feature Specifications

---

### 5.1 Authentication

#### Description

Phase 1 uses an email magic-link flow. A coach enters their email address; the server sends a one-time-use signed link to that address; the coach taps the link; the server validates the token and issues a JWT; the coach is logged in. No password is ever set or stored.

The existing `/auth/login` (coach_code + PIN) endpoint remains intact for backward compatibility with any existing integrations. All new CoachOps screens use the magic-link flow exclusively.

#### User Stories

- As a coach, I want to log in by just entering my email, so that I never have to remember a password.
- As a coach, I want my session to last all day without re-logging in, so that I am not interrupted mid-session.
- As an admin, I want to disable a coach's account immediately, so that a departed coach loses access within seconds.
- As an admin, I want to trigger a new magic link for a coach who is locked out, so that I can resolve access issues without touching a database.

#### Acceptance Criteria

| # | Criterion |
|---|---|
| AC-AUTH-1 | The login screen has a single email input and a "Send login link" button. No password field. |
| AC-AUTH-2 | Submitting a valid coach email sends an email within 10 seconds containing a magic link. The email is sent regardless of whether the email exists (to prevent user enumeration); the response is always `{"message": "If that email is registered, a link has been sent."}`. |
| AC-AUTH-3 | The magic-link token is valid for 15 minutes (configurable via `AppConfig.magic_link_expiry_minutes`). |
| AC-AUTH-4 | The magic-link token is single-use. Clicking it a second time returns HTTP 401 with `{"detail": "Token already used or expired"}`. |
| AC-AUTH-5 | On successful magic-link verification, the server issues a JWT (HS256) with a payload of `{sub: coach_id, role: coach_role, exp: now + JWT_EXPIRE_MINUTES}`. Suggested `JWT_EXPIRE_MINUTES` for CoachOps: 480 (8 hours). |
| AC-AUTH-6 | The JWT is stored in `localStorage` under the key `haba_coachops_token`. |
| AC-AUTH-7 | Every API request from the frontend includes `Authorization: Bearer <token>` in the request header. |
| AC-AUTH-8 | An expired or tampered JWT returns HTTP 401. The frontend clears `localStorage` and redirects to the login screen. |
| AC-AUTH-9 | A coach with `status = inactive` is blocked at the JWT verification step (HTTP 403, `{"detail": "Account inactive"}`). |
| AC-AUTH-10 | Logout clears the JWT from `localStorage` and calls `POST /auth/logout` (server invalidates the token server-side — see note below). |
| AC-AUTH-11 | Rate limiting: `POST /auth/magic-link/request` is limited to 5 requests per email per hour. Exceeding this returns HTTP 429. |
| AC-AUTH-12 | The magic-link token is stored as a bcrypt hash in `MagicLinkToken.token_hash`. The plain token only ever exists in the email and in the URL. |
| AC-AUTH-13 | Admin can deactivate a coach via the admin portal. Deactivation sets `Coach.status = inactive` immediately; existing JWTs are rejected on the next API call. |

> **Note on JWT invalidation:** Standard JWTs are stateless and cannot be revoked. For Phase 1, logout and deactivation rely on the `status` check in `get_current_coach`. A short `JWT_EXPIRE_MINUTES` (480 minutes) limits exposure. A token blacklist (Redis) is a Phase 2 upgrade if needed.

#### Edge Cases

- Coach enters an email not registered in the system → silent success response (no enumeration).
- Coach clicks the magic link after 15 minutes → HTTP 401, friendly error page ("Link expired. Request a new one.").
- Coach clicks the magic link twice within the validity window → first click succeeds; second click returns 401.
- Coach's email client rewraps the URL and breaks it → the token is a URL-safe base64 string; the URL should not contain characters that break line-wrapping. Use `secrets.token_urlsafe(32)` in Python.
- Multiple magic-link requests from same email within rate-limit window → each new request invalidates the previous token for that coach (only one valid token per coach at a time).

---

### 5.2 Attendance & Sessions

#### Description

A session corresponds to a single one-hour batch. A coach taking 4 back-to-back batches performs 4 independent check-in / check-out cycles. This design is intentional: it gives a granular attendance record per batch, enables per-batch student marking, allows break time between batches to be tracked without ambiguity, and makes salary calculation per-session straightforward.

Check-in and check-out are geofenced. The server validates location using the same `geo.distance_metres` Haversine function already in production. Config comes from the `AppConfig` DB table with env-var fallback, exactly as in the existing `attendance_router.py`.

The `client_event_id` idempotency pattern from the existing `Attendance` model is carried forward to all new session events.

#### Session Types

| Type | Description | Pay |
|---|---|---|
| Regular | A normally scheduled batch on the weekly timetable | Per-session rate |
| Extra | An additional session outside the normal schedule (e.g. a makeup class, tournament prep) | Same per-session rate |

Both types appear as separate line items on the payslip.

#### User Stories

- As a coach, I want to check in with one tap when I arrive at the academy, so that my attendance is recorded accurately.
- As a coach, I want to check out when I finish a batch, so that my session duration is recorded.
- As a coach, I want to mark a break between batches, so that time outside the geofence during a legitimate break is not held against me.
- As a coach, I want to submit a correction request if I forgot to check in or the app failed, so that my record is accurate even when technology lets me down.
- As an admin, I want to see timing flags (early/late arrival, early/late departure) on every session, so that I can identify patterns without manually reviewing timestamps.
- As an admin, I want to configure timing thresholds and geofence radius at runtime, so that I can tune the system without a code deploy.

#### Acceptance Criteria

| # | Criterion |
|---|---|
| AC-SESS-1 | A coach can initiate check-in only when their device reports a location within `AppConfig.geofence_radius` metres of the academy and `AppConfig.max_location_accuracy` accuracy threshold is met. |
| AC-SESS-2 | The server computes `distance_from_haba` using `geo.distance_metres` with the lat/lon from `AppConfig`. Client-supplied distance is never trusted. |
| AC-SESS-3 | Each check-in and check-out request includes a `client_event_id` (UUID v4, generated client-side). The server checks `SessionEvent.client_event_id` before inserting; a duplicate returns the existing record (idempotent, HTTP 200). |
| AC-SESS-4 | `server_timestamp` is set by the server at the moment of DB insert. `client_timestamp` is stored for diagnostics only. |
| AC-SESS-5 | A new `Session` record is created on the first check-in of a batch. Status transitions: `scheduled → in_progress` on check-in, `in_progress → completed` on check-out. |
| AC-SESS-6 | Timing flags are computed at check-in time (early/late arrival) and check-out time (early/late departure) relative to `Batch.start_time` and `Batch.end_time` using `AppConfig.early_late_threshold_minutes` (default 15 min). Flags are stored as a JSON object on `Session.timing_flags`. |
| AC-SESS-7 | Sessions where `duration_minutes < AppConfig.min_session_duration_minutes` (default 45) are flagged `is_short_session = true` and `status = flagged`. They are not auto-rejected. |
| AC-SESS-8 | A coach can call `POST /sessions/{id}/break-start` to mark leaving for a break and `POST /sessions/{id}/break-end` to mark returning. Both events use the same `client_event_id` idempotency. |
| AC-SESS-9 | Geofence validation is skipped for `break_start` and `break_end` events. The coach is expected to be away from the academy during a break. |
| AC-SESS-10 | The UI shows an active session card when a check-in is in progress, with elapsed time, an optional break button, and a check-out button. |
| AC-SESS-11 | Offline: check-in, check-out, break-start, and break-end events are written to `SessionEventQueue` in IndexedDB when the network is unavailable. A "pending sync" badge is shown. On reconnect the queue is replayed FIFO. The server idempotency key prevents duplicates. |
| AC-SESS-12 | A coach can submit a retroactive correction request via `POST /sessions/corrections` with `correction_type` and a free-text `reason`. The session record is not modified until an admin approves. |
| AC-SESS-13 | Approved corrections set `Session.status = corrected` and `Session.is_manual_correction = true` on the relevant record. The approving admin and timestamp are recorded. |
| AC-SESS-14 | A coach cannot check in to a new session while another session is `in_progress` for the same coach. The server returns HTTP 409 (`{"detail": "Session already in progress"}`). |

#### Timing Flag Logic

```
early_arrival   = check_in_time < (batch.start_time - threshold)
late_arrival    = check_in_time > (batch.start_time + threshold)
early_departure = check_out_time < (batch.end_time - threshold)
late_departure  = check_out_time > (batch.end_time + threshold)
```

All four flags are booleans stored in `Session.timing_flags` as a JSON object:

```json
{
  "early_arrival": false,
  "late_arrival": true,
  "early_departure": false,
  "late_departure": false
}
```

#### Edge Cases

- Coach checks in but never checks out (app crash, phone died): session remains `in_progress`. Admin sees it on the dashboard. Coach submits a retroactive correction for missed check-out.
- Coach checks in outside geofence: server returns `outside_geofence` status. No session record is created. Coach sees an error: "You appear to be outside the academy. Move closer and try again."
- GPS accuracy worse than `max_location_accuracy`: server returns `accuracy_insufficient`. No session record created. Coach sees: "GPS accuracy too low (Xm). Wait for a better signal."
- Duplicate `client_event_id`: server returns the existing event result with HTTP 200. No new DB row created.
- Offline check-in followed by check-out before sync: both events are queued in IndexedDB in FIFO order. On sync, check-in replays first, then check-out. The server processes them in order.
- Clock skew between client and server: `client_timestamp` is stored but `server_timestamp` is authoritative for all business logic.

---

### 5.3 Student Management

#### Description

Coaches see their assigned batches and the student roster per batch. During or after a session, the coach marks each student present or absent. The default for all students is absent until explicitly marked. Coaches can add a free-text feedback note per student per session, visible only to coaches and admins.

Admin manages all student records through the admin portal. Students are added manually or via CSV import. No live integration with the external admissions app in Phase 1.

#### User Stories

- As a coach, I want to see my student roster for each batch at a glance, so that I know who I am teaching today.
- As a coach, I want to bulk-mark all students present and then uncheck the absent ones, so that attendance marking takes less than a minute for a full batch.
- As a coach, I want to add a brief note about a student's performance, so that I can remember it for future sessions without relying on memory.
- As a coach, I want to see how many sessions a student has attended out of the total scheduled, so that I can flag chronic absentees.
- As an admin, I want to add students to a batch from the admin portal, so that the student list is accurate from day one.
- As an admin, I want to import students from a CSV file, so that I do not have to enter 120+ students manually.

#### Acceptance Criteria

| # | Criterion |
|---|---|
| AC-STU-1 | The coach home screen shows a list of their assigned batches for the current day. |
| AC-STU-2 | Tapping a batch shows the student roster with a present/absent toggle for each student. All students start as absent (default). |
| AC-STU-3 | A "Mark all present" button at the top of the roster sets all students to present. The coach then unchecks the absentees. |
| AC-STU-4 | Attendance can be submitted during the session or any time after the session ends on the same day. |
| AC-STU-5 | Each submission of `POST /sessions/{session_id}/student-attendance` accepts an array of `{student_id, is_present}` pairs and is idempotent (re-submitting overwrites). |
| AC-STU-6 | A coach can add a free-text feedback note (`POST /sessions/{session_id}/students/{student_id}/feedback`). Notes are limited to 500 characters. Notes are editable until the end of the same calendar day; after that they are locked (read-only). |
| AC-STU-7 | A coach can view a student's attendance summary: sessions scheduled, sessions attended, attendance percentage. |
| AC-STU-8 | Admin can create a student (`POST /admin/students`) with: name, email (optional), phone (optional), batch_id. |
| AC-STU-9 | Admin can import students from a CSV file. Required columns: `name`, `batch_name`. Optional: `email`, `phone`. Rows with unknown `batch_name` are rejected with a row-level error; the rest import. |
| AC-STU-10 | Admin can reassign a student to a different batch (`PUT /admin/students/{id}`). Existing attendance records are not affected. |
| AC-STU-11 | Admin can deactivate a student. Inactive students do not appear on the coach's roster. |
| AC-STU-12 | Feedback notes are not visible to parents in Phase 1. |

#### Edge Cases

- Coach tries to mark attendance for a session that has not yet had a check-in: blocked (HTTP 400, "Session not started").
- Coach tries to mark attendance for a session from a batch they are not assigned to: blocked (HTTP 403).
- Feedback note submitted offline: queued in IndexedDB and synced on reconnect, same as session events.
- CSV import with duplicate student names in same batch: importer creates both records (names are not unique identifiers). Admin resolves manually.
- Student moved between batches mid-month: historical attendance records retain the original `batch_id` on the `Session`. Only future sessions use the new batch.

---

### 5.4 Leave & Breaks

#### Description

HABA offers one type of paid leave: Casual Leave (CL), at a rate of 1 CL per month per coach. All other leave is unpaid. Unused CL rolls over to the next month (carry-forward cap is TBD — see Open Questions). Coaches apply for leave via the app; admin approves or rejects from the admin dashboard.

#### Leave Types

| Type | Paid? | Accrual | Notes |
|---|---|---|---|
| Casual Leave (CL) | Yes | 1 per month | Unused CL carries forward (cap TBD) |
| Unpaid Leave (UL) | No | N/A | Full session rate deducted for each session missed |

#### User Stories

- As a coach, I want to apply for leave in advance from the app, so that I do not have to message the admin on WhatsApp.
- As a coach, I want to submit a leave request after the fact if I could not do so in advance (retroactive), so that my record is complete even when I forgot.
- As a coach, I want to see my remaining casual leave balance including carry-forward, so that I know how many paid leaves I have left.
- As a coach, I want to see the status of my leave requests (pending / approved / rejected), so that I know whether to arrange a substitute.
- As an admin, I want to approve or reject leave requests with an optional comment, so that coaches are notified and the salary calculation is updated automatically.

#### Acceptance Criteria

| # | Criterion |
|---|---|
| AC-LEAVE-1 | Leave application form: leave_type (casual/unpaid), start_date, end_date, affected sessions (auto-suggested from batch schedule), reason (free text, optional). |
| AC-LEAVE-2 | A leave request with `leave_type = casual` checks `LeaveBalance.casual_leaves_earned - casual_leaves_used - carry_forward_in` before submission. If the coach has no remaining CL, the app warns them ("No casual leave remaining. This will be treated as unpaid leave.") but still allows submission. Admin resolves on approval. |
| AC-LEAVE-3 | Retroactive leave: `Leave.is_retroactive = true`. Coach can apply for leave for a past date. This is treated as a correction request alongside leave — admin must approve. |
| AC-LEAVE-4 | On admin approval, the affected sessions' `status` is updated, `LeaveBalance` is decremented for CL, and the leave is factored into the monthly salary calculation. |
| AC-LEAVE-5 | On admin rejection, the coach is notified (push + in-app) with the admin's optional comment. The session records remain unchanged. |
| AC-LEAVE-6 | The leave balance widget on the coach dashboard shows: "Casual Leave: X remaining (Y carry-forward from last month)". |
| AC-LEAVE-7 | At the start of each calendar month, `LeaveBalance` is updated: `casual_leaves_earned = 1`, `carry_forward_in` = previous month's `carry_forward_out`. (Carry-forward cap logic is TBD — see Open Questions.) |
| AC-LEAVE-8 | Unpaid leave deduction: `sessions_missed_on_unpaid_leave × session_rate`. Computed at salary generation time. |
| AC-LEAVE-9 | Coach can view their full leave history (all statuses) sorted by date descending. |
| AC-LEAVE-10 | Admin can see all leave requests filtered by coach, date range, and status. |

#### Edge Cases

- Coach applies for CL when balance is 0: app warns, submission allowed, admin decides whether to grant CL or convert to UL.
- Coach applies for leave for dates that partially overlap with an already-approved leave: server returns HTTP 409 ("Leave already exists for overlapping dates").
- Retroactive leave submitted after payslip for that month is already published: admin sees a warning on the correction screen ("Payslip already published for this month. Approval will require payslip regeneration.").
- Leave spanning a month boundary: split into two `Leave` records, one per month, at save time.
- Admin approves a leave request where the coach has used all CL: system auto-converts excess to unpaid and notes this in `Leave.admin_comment`.

---

### 5.5 Salary & Payroll

#### Description

Each coach earns a fixed per-session rate set by admin. At the end of each month, the admin generates a salary record, reviews it, publishes it (making it visible to the coach), and marks it credited when payment is made. Coaches can download a PDF payslip.

Deductions: unpaid leave sessions, late-penalty deductions (structure TBD), and advance/loan repayments.

#### Salary Formula

```
gross_pay = (regular_sessions_count + extra_sessions_count) × session_rate

unpaid_leave_deduction = sessions_missed_on_unpaid_leave × session_rate

net_pay = gross_pay
        − unpaid_leave_deduction
        − penalty_deduction        (structure TBD — see Open Questions)
        − loan_deduction           (sum of AdvanceRepayment.amount_deducted for this month)
```

#### User Stories

- As a coach, I want to see my running session count and estimated pay for the current month, so that I am never surprised at payslip time.
- As a coach, I want to download a PDF payslip, so that I have a record for my own finances.
- As a coach, I want to see when my salary was credited, so that I stop messaging the admin asking if it has been paid.
- As an admin, I want to generate a salary record with one click, so that calculation is automatic and error-free.
- As an admin, I want to record an advance/loan against a coach and have it deducted from future salary automatically, so that I do not need a separate spreadsheet.

#### Acceptance Criteria

| # | Criterion |
|---|---|
| AC-SAL-1 | The coach dashboard shows: current month, session_rate, regular_sessions_count, extra_sessions_count, gross_pay, deductions breakdown, net_pay (all live, recalculated on each page load). |
| AC-SAL-2 | `POST /admin/salary/{year}/{month}/generate` creates a `SalaryRecord` for every active coach with status `draft`. It calculates all fields using the formula above from confirmed session records for that month. |
| AC-SAL-3 | Admin can review and edit the draft before publishing. The edit surface: adjust `regular_sessions_count`, `extra_sessions_count`, `penalty_deduction`, `loan_deduction`. All edits are recorded in `AuditLog`. |
| AC-SAL-4 | `POST /admin/salary/{year}/{month}/publish` sets `SalaryRecord.status = published` and sends a push notification to each coach. |
| AC-SAL-5 | `PUT /admin/salary/{coach_id}/{year}/{month}/credit` sets `SalaryRecord.status = credited`, `credited_at = now()`, `credited_by = admin_id`. |
| AC-SAL-6 | Coach sees the "Salary credited on [date]" acknowledgement as a banner on their dashboard once `status = credited`. |
| AC-SAL-7 | `GET /salary/{year}/{month}/payslip` returns a PDF. The payslip contains: coach name, coach_code, month/year, session_rate, regular_sessions_count, extra_sessions_count, gross_pay, unpaid_leave_deduction (with session count), penalty_deduction (line by line, TBD), loan_deduction (advance reference), net_pay, payment status. |
| AC-SAL-8 | Payslips are generated server-side (WeasyPrint or ReportLab). The PDF path is stored in `SalaryRecord.payslip_pdf_path`. Re-requesting the same payslip returns the cached PDF unless the salary record has been edited since generation. |
| AC-SAL-9 | Admin can record an advance: `POST /admin/advances` with coach_id, amount, reason, recorded_at. This creates an `Advance` record. |
| AC-SAL-10 | At salary generation, the system creates `AdvanceRepayment` records per the repayment schedule (schedule TBD — see Open Questions). The sum of `AdvanceRepayment.amount_deducted` for a given month becomes `SalaryRecord.loan_deduction`. |
| AC-SAL-11 | The advance/loan balance is visible on the coach dashboard: "Outstanding advance: ₹X". |
| AC-SAL-12 | A published payslip cannot be regenerated without an explicit admin action ("Revoke and Regenerate"). This action is logged in `AuditLog`. |
| AC-SAL-13 | The salary cycle is 1st to last day of the calendar month. Only sessions in `status = completed` or `corrected` contribute to salary. Sessions in `flagged` or `in_progress` are excluded from automatic calculation but admin can include them manually. |

#### Edge Cases

- Admin generates salary for a month where a leave request is still pending: the pending leave is excluded from deductions. Admin sees a warning ("X pending leave requests not yet factored in.").
- Coach's rate changes mid-month: the salary record uses the rate at time of generation, not the current rate. Rate changes take effect from the next month. The used rate is stored on `SalaryRecord.session_rate`.
- A correction is approved after payslip generation: admin must revoke and regenerate. The app flags this scenario automatically.
- Advance balance > net pay: net pay floors at ₹0. The remaining advance balance carries forward to the next month. The system does not issue a negative payslip.
- No sessions completed in a month (e.g. coach was on approved CL the entire month): gross_pay = 0, net_pay = 0. Payslip is generated with the note "Full month on approved leave".

---

### 5.6 Notifications

#### Description

Two notification channels:

1. **In-app + Web Push** — delivered to the coach's browser/PWA.
2. **Telegram bot** — delivered to a private Telegram group that both admins have joined.

#### In-App / Push Notifications (Coach)

| Trigger | Timing | Message |
|---|---|---|
| Session reminder | 15 min before scheduled batch start | "Batch [name] starts in 15 minutes. Head to the academy." |
| Check-in missed | 10 min after scheduled start, if no check-in exists | "You haven't checked in for [batch name]. Did you forget?" |
| Leave approved | Immediate on admin decision | "Your leave request for [date] has been approved." |
| Leave rejected | Immediate on admin decision | "Your leave request for [date] was rejected. Reason: [comment]." |
| Salary slip ready | On admin publish | "Your salary slip for [month] is ready. Tap to view." |

#### Telegram Bot Notifications (Admin × 2)

| Trigger | Message Template |
|---|---|
| Coach check-in | `✅ [Coach Name] checked in for [Batch Name] at [HH:MM]. Distance: [X]m.` |
| Coach check-out | `🏁 [Coach Name] checked out of [Batch Name] at [HH:MM]. Duration: [X] min.` |
| Break start | `☕ [Coach Name] started a break at [HH:MM].` |
| Break end | `▶️ [Coach Name] ended break at [HH:MM]. Back on court.` |
| Leave application submitted | `📋 [Coach Name] applied for [leave_type] leave on [date]. Awaiting approval.` |

#### Technical Spec

- **Web Push:** VAPID keys stored as env vars (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`). Push subscriptions stored in `PushSubscription` table (not separately listed in data model — it is a child of `Notification`; see Section 7). The `/notifications/push-subscribe` endpoint saves the subscription object returned by `PushManager.subscribe()`.
- **Telegram:** A Telegram bot is created via BotFather. The bot token is stored as `TELEGRAM_BOT_TOKEN` env var. A private Telegram group (or channel) is created; both admins join. The group's chat ID is stored as `TELEGRAM_CHAT_ID` env var (also editable via `AppConfig.telegram_chat_id`). The backend sends messages via `POST https://api.telegram.org/bot{token}/sendMessage`.
- **Scheduler:** APScheduler (in-process, `BackgroundScheduler`) is used in Phase 1 for session reminders and missed check-in alerts. It queries upcoming sessions on a periodic basis (every 1 minute). Celery + Redis is the Phase 2 upgrade path for reliability at scale.

#### Acceptance Criteria

| # | Criterion |
|---|---|
| AC-NOTIF-1 | A push subscription is saved when the coach accepts the browser's push permission prompt, triggered on first login. |
| AC-NOTIF-2 | Session reminder push fires ≤ 2 min late (i.e. within the 1-minute scheduler tick window). |
| AC-NOTIF-3 | Missed check-in alert fires if `server_now > batch.start_time + AppConfig.checkin_missed_alert_minutes` and no check-in `SessionEvent` exists for that coach/batch/day. |
| AC-NOTIF-4 | Telegram messages fire within 30 seconds of the triggering event. |
| AC-NOTIF-5 | All push notifications are stored in the `Notification` table so coaches can see notification history in-app. |
| AC-NOTIF-6 | Coach can mark notifications as read (`PUT /notifications/{id}/read`). Unread count is shown as a badge on the notification bell icon. |
| AC-NOTIF-7 | Telegram bot token and chat ID are configurable via `AppConfig` without a code deploy. |
| AC-NOTIF-8 | If the Telegram send fails (network error, invalid token), the error is logged to `AuditLog` and retried once after 30 seconds. |

#### Edge Cases

- Coach denies push permission: the app continues to function. In-app notification history still works. A banner prompts the coach to enable push in browser settings.
- Coach's device is offline when push fires: the browser queues the push; it is delivered when the device comes online (browser-managed).
- Both admins leave the Telegram group: messages fail silently (logged). Admin must update `telegram_chat_id` via the config screen.

---

### 5.7 Admin Portal

#### Description

The admin portal is part of the same PWA, displayed when the authenticated user has `role = admin`. The bottom navigation bar changes to show admin-specific tabs.

#### Admin Dashboard

The dashboard is the first screen an admin sees after login. It shows:

- **Today's check-in status** — a card per active coach showing: name, assigned batches today, check-in status (checked-in / not yet / on leave).
- **Pending leave requests** — count badge; tap to go to the leave management screen.
- **Pending correction requests** — count badge; tap to go to the corrections screen.
- **Flagged sessions** — count of sessions flagged (timing flags or short duration) in the current month.

#### Coach Management

| Action | Endpoint | Notes |
|---|---|---|
| Create coach | `POST /admin/coaches` | Fields: name, email, coach_code, session_rate, role (coach/admin) |
| Edit coach | `PUT /admin/coaches/{id}` | All fields editable. Rate change takes effect next month. |
| Deactivate coach | `DELETE /admin/coaches/{id}` | Sets `status = inactive`. Soft delete only. |
| View all coaches | `GET /admin/coaches` (see admin endpoints) | — |

#### Student Management

| Action | Endpoint | Notes |
|---|---|---|
| Create student | `POST /admin/students` | name, email (opt), phone (opt), batch_id |
| Edit student | `PUT /admin/students/{id}` | — |
| Deactivate student | `PUT /admin/students/{id}` with `is_active: false` | — |
| Import CSV | `POST /admin/students/import` | See AC-STU-9 |

#### Batch Schedule Management

| Action | Endpoint | Notes |
|---|---|---|
| Create batch | `POST /admin/batches` | name, days_of_week (array), start_time, end_time, assigned_coach_id (nullable) |
| Edit batch | `PUT /admin/batches/{id}` | — |
| List batches | `GET /admin/batches` | — |

#### Attendance Records

Admin can filter by: coach_id, batch_id, date range, status (completed/flagged/corrected). Export filtered results as CSV via `GET /admin/attendance?format=csv`.

#### Leave Management

Admin sees all pending leave requests sorted by submission date. Each item shows: coach name, leave type, dates, affected sessions, reason. Admin can approve or reject with an optional comment. On decision, a push notification fires to the coach.

#### Retroactive Corrections

Admin sees all pending corrections. Each item shows: coach name, correction type, session details, reason, requested time. Admin approves or rejects with optional comment.

#### Config Screen

Admin-editable `AppConfig` fields:

| Field | Description | Default |
|---|---|---|
| `haba_latitude` | Geofence centre latitude | From env |
| `haba_longitude` | Geofence centre longitude | From env |
| `geofence_radius` | Geofence radius in metres | 100 |
| `max_location_accuracy` | Max GPS accuracy threshold in metres | 50 |
| `early_late_threshold_minutes` | Timing flag threshold | 15 |
| `min_session_duration_minutes` | Short session flag threshold | 45 |
| `magic_link_expiry_minutes` | Magic link validity | 15 |
| `session_reminder_minutes` | Pre-session push reminder offset | 15 |
| `checkin_missed_alert_minutes` | Post-start check-in missed alert offset | 10 |
| `telegram_bot_token` | Telegram bot token | null |
| `telegram_chat_id` | Telegram group chat ID | null |

#### Salary Management

Flow: Generate (draft) → Review/Edit → Publish → Mark Credited.

All four actions are on the admin salary screen. Admin selects month/year, generates, reviews the draft table (one row per active coach), edits if needed, then publishes.

---

## 6. User Flows

---

### Flow 1 — First-Time Login via Magic Link (Coach)

1. Coach opens the HABA CoachOps URL in their mobile browser.
2. The app detects no JWT in `localStorage` and shows the login screen.
3. Coach types their email address and taps **Send login link**.
4. App shows: "Check your email. The link expires in 15 minutes."
5. Coach receives the email. Subject: "Your HABA CoachOps login link". Body contains a single CTA button: "Log in to CoachOps".
6. Coach taps the button. The browser opens the app URL with `?token=<token>` as a query parameter.
7. The frontend reads the token from the URL, strips it from the browser history (replaceState), and calls `GET /auth/magic-link/verify?token=<token>`.
8. Server validates the token: checks hash, checks expiry, checks `used_at IS NULL`. If valid, sets `used_at = now()`, issues a JWT, returns `{access_token, coach_name, role}`.
9. Frontend stores the JWT in `localStorage` under `haba_coachops_token`.
10. Frontend redirects to the coach home screen. First-time login triggers the browser push permission prompt.
11. If the coach accepts push, `POST /notifications/push-subscribe` saves the subscription.
12. Coach sees their home screen: today's batches, leave balance widget, salary widget.

---

### Flow 2 — Session Check-In (Online)

1. Coach is at the academy. They open the app. The home screen shows today's batches.
2. Coach taps the batch they are about to start (e.g. "7:00 AM – Batch A").
3. App shows the session card with a **Check In** button.
4. Coach taps **Check In**. The browser requests geolocation permission (once; cached thereafter).
5. App receives lat/lon + accuracy from the browser Geolocation API.
6. App generates a UUID v4 as `client_event_id` and stores it in `localStorage` (for idempotency on retry).
7. App calls `POST /sessions/check-in` with `{batch_id, session_type, latitude, longitude, accuracy, client_event_id, client_timestamp}`.
8. Server: validates JWT → checks idempotency → checks accuracy → runs Haversine → checks for duplicate in-progress session for this coach → computes timing flags → creates `Session` (status `in_progress`) and `SessionEvent` (type `check_in`) → logs to `AuditLog` → fires Telegram notification.
9. Server returns `{success: true, session_id, server_timestamp, distance_meters, timing_flags}`.
10. App shows an active session card: coach name, batch, start time, elapsed timer, **Break** button, **Check Out** button.
11. If `late_arrival = true`, app shows a yellow flag banner: "Flagged: late arrival".

---

### Flow 3 — Session Check-In (Offline → Sync)

1. Coach arrives at the academy; network is unavailable.
2. Coach taps **Check In**. The app detects no network.
3. App gets geolocation, generates `client_event_id`, writes the event to `SessionEventQueue` in IndexedDB with `sync_status = pending`.
4. App shows the active session card with a "⚡ Pending sync" badge.
5. When the network becomes available, the Service Worker fires a background `sync` event (or the app foregrounds and detects connectivity).
6. App replays the queue FIFO: calls `POST /sessions/check-in` for each pending event.
7. Server processes normally (idempotency key prevents duplicates if the network was intermittent).
8. App updates the queued event's `sync_status = synced` and removes the badge.
9. If the server returns a geofence failure for a queued event, the app shows a persistent error card: "Check-in at [time] failed: outside geofence. Submit a correction?"

---

### Flow 4 — Session Check-Out

1. Coach finishes the batch. They tap **Check Out** on the active session card.
2. App gets fresh geolocation.
3. App generates a new `client_event_id` and calls `POST /sessions/check-out` with `{session_id, latitude, longitude, accuracy, client_event_id, client_timestamp}`.
4. Server: validates JWT → idempotency check → geofence check → computes `duration_minutes` → computes early/late departure flags → sets `Session.status = completed` or `flagged` → fires Telegram notification.
5. App shows the session summary card: start time, end time, duration, any timing flags.
6. App prompts: "Mark student attendance for this session?" with a shortcut button.

---

### Flow 5 — Marking Break Start and Break End

1. Coach is mid-session and needs to leave the court for a break.
2. On the active session card, coach taps **Break**.
3. App calls `POST /sessions/{session_id}/break-start` with `{client_event_id, client_timestamp}`. No geolocation required.
4. Server logs the `SessionEvent` (type `break_start`) and fires Telegram notification.
5. App shows a "On break" banner with elapsed break time and an **End Break** button.
6. Coach returns, taps **End Break**.
7. App calls `POST /sessions/{session_id}/break-end` with `{client_event_id, client_timestamp}`.
8. Server logs the event and fires Telegram notification.
9. App returns to the active session card view.

---

### Flow 6 — Marking Student Attendance During/After Session

1. During or after a completed session, coach taps the batch session card.
2. App loads the student roster via `GET /batches/{batch_id}/students`.
3. All students show as absent (grey toggle).
4. Coach taps **Mark all present** — all toggles flip to green.
5. Coach toggles absent students back to grey.
6. Coach taps **Save Attendance**.
7. App calls `POST /sessions/{session_id}/student-attendance` with an array of `{student_id, is_present}` pairs.
8. Server upserts `StudentAttendance` records. Returns `{saved: N, errors: []}`.
9. App shows a confirmation: "Attendance saved for [N] students".
10. Optionally, coach taps a student's name to open the feedback form and types a note, then taps **Save Note** (`POST /sessions/{session_id}/students/{student_id}/feedback`).

---

### Flow 7 — Submitting a Leave Application (Advance)

1. Coach taps **Leave** in the bottom navigation.
2. Coach taps **Apply for Leave**.
3. Leave form: leave type (Casual / Unpaid), start date, end date, reason (optional).
4. App fetches the coach's batch schedule for the selected date range and displays affected sessions. Coach reviews and confirms.
5. If `leave_type = casual` and remaining CL balance is 0, a yellow warning appears: "You have no casual leave remaining. This will be treated as unpaid leave unless admin approves a CL grant."
6. Coach taps **Submit**.
7. App calls `POST /leaves` with `{leave_type, start_date, end_date, sessions_affected, reason, is_retroactive: false}`.
8. Server creates a `Leave` record with `status = pending`. Fires Telegram notification to admins.
9. App shows the leave on the history list as "Pending".
10. Admin approves or rejects (Flow 10). Coach receives a push notification on the decision.

---

### Flow 8 — Submitting a Retroactive Correction

1. Coach notices a missing check-in from a past session. They tap **History** in the bottom nav, then find the incomplete session.
2. Coach taps **Submit Correction** on the session card.
3. Correction form: correction_type (missed_check_in / missed_check_out / wrong_time / geofence_failure), requested datetime, reason (required).
4. Coach taps **Submit**.
5. App calls `POST /sessions/corrections` with `{session_id, correction_type, requested_time, reason}`.
6. Server creates a `RetroactiveCorrection` record with `status = pending`. Logs to `AuditLog`.
7. App confirms: "Correction request submitted. Admin will review it."
8. Admin reviews and approves or rejects (Flow 13).

---

### Flow 9 — Viewing Salary Slip and Downloading PDF

1. Coach taps **Salary** in the bottom navigation.
2. App loads the salary dashboard: current month's session breakdown, deductions, net pay (live calculation).
3. Coach taps **Past Slips** tab.
4. App lists all published/credited salary records by month.
5. Coach taps a month.
6. App shows the payslip preview: all line items.
7. Coach taps **Download PDF**.
8. App calls `GET /salary/{year}/{month}/payslip`. Server returns the PDF file (or generates it on demand).
9. Browser triggers a file download or opens the PDF in the PDF viewer.
10. If salary is `credited`, the top of the payslip screen shows a green banner: "Salary credited on [date]".

---

### Flow 10 — Approving / Rejecting a Leave Request (Admin)

1. Admin sees pending leave count badge on the admin dashboard.
2. Admin taps the badge → Leave Management screen.
3. Leave request list shows: coach name, leave type, dates, affected sessions, reason, submission timestamp.
4. Admin taps a request → detail view.
5. Admin reviews the details. Optionally types a comment.
6. Admin taps **Approve** or **Reject**.
7. App calls `PUT /admin/leaves/{id}/approve` or `PUT /admin/leaves/{id}/reject` with `{admin_comment}`.
8. Server: sets `Leave.status`, sets `reviewed_by`, `reviewed_at`. If approved CL, decrements `LeaveBalance`. Logs to `AuditLog`. Fires push notification to coach.
9. Admin sees confirmation. The leave request disappears from the pending list.

---

### Flow 11 — Generating and Publishing Monthly Payslips (Admin)

1. After the month ends (or on the 31st), admin taps **Salary** in the admin nav.
2. Admin selects the target month/year.
3. Admin taps **Generate Salary**.
4. App calls `POST /admin/salary/{year}/{month}/generate`.
5. Server creates draft `SalaryRecord` for every active coach. Returns a summary: coach count, any warnings (pending leaves, flagged sessions, unsettled corrections).
6. Admin reviews the draft table. For each coach, admin can see the breakdown and edit it if needed.
7. Admin taps **Publish All**.
8. App calls `POST /admin/salary/{year}/{month}/publish`.
9. Server sets all records to `published`, generates PDFs, fires push notifications to all coaches.
10. Admin sees confirmation: "Payslips published for [N] coaches."

---

### Flow 12 — Marking Salary as Credited (Admin)

1. Admin makes the bank transfer to a coach.
2. Admin opens the salary screen, selects the coach and month.
3. Admin taps **Mark as Credited**.
4. App calls `PUT /admin/salary/{coach_id}/{year}/{month}/credit`.
5. Server sets `status = credited`, `credited_at = now()`, `credited_by = admin_id`. Logs to `AuditLog`.
6. Coach's salary screen now shows the green "Salary credited" banner.

---

### Flow 13 — Approving a Retroactive Correction (Admin)

1. Admin sees pending corrections badge on dashboard.
2. Admin taps → Corrections screen.
3. Admin taps a pending correction → detail view: coach name, session details, correction type, requested time, reason.
4. Admin taps **Approve** or **Reject** with optional comment.
5. App calls `PUT /admin/corrections/{id}/approve` or `PUT /admin/corrections/{id}/reject`.
6. Server: if approved, creates or amends the `Session` / `SessionEvent` record (sets `is_manual_correction = true`, `status = corrected`). Logs to `AuditLog`. Fires push to coach.
7. Admin sees confirmation.

---

## 7. Data Model

All IDs are UUID v4 strings. Timestamps are stored as UTC datetimes. String fields have a maximum length noted where relevant.

---

### Coach

Extends the existing `coaches` table. `pin_hash` is removed (replaced by magic-link). `email`, `session_rate`, and `role` are added.

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | Generated server-side |
| `coach_code` | string(20) | UNIQUE, NOT NULL, indexed | e.g. `HABA001` |
| `name` | string(100) | NOT NULL | — |
| `email` | string(255) | UNIQUE, NOT NULL, indexed | Used for magic-link |
| `session_rate` | decimal(10,2) | NOT NULL, default 0 | Per-session pay rate in INR |
| `role` | string(10) | NOT NULL, default `coach` | `coach` or `admin` |
| `status` | string(10) | NOT NULL, default `active` | `active` or `inactive` |
| `created_at` | datetime | NOT NULL | UTC |
| `updated_at` | datetime | NOT NULL | UTC, auto-updated on save |

**Removed:** `pin_hash` (the existing column is dropped via Alembic migration).  
**Relationships:** one-to-many with `MagicLinkToken`, `Session`, `Leave`, `LeaveBalance`, `SalaryRecord`, `Advance`, `Notification`.

---

### MagicLinkToken

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `coach_id` | UUID string | FK → Coach.id, NOT NULL, indexed | — |
| `token_hash` | string(255) | NOT NULL | bcrypt hash of the plain token |
| `expires_at` | datetime | NOT NULL | UTC, `created_at + magic_link_expiry_minutes` |
| `used_at` | datetime | nullable | Set on first successful use |
| `created_at` | datetime | NOT NULL | UTC |

**Unique constraint:** one valid (unused, unexpired) token per coach at a time. Enforced at application level: creating a new token for a coach invalidates previous unused tokens for that coach.

---

### Batch

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `name` | string(100) | NOT NULL | e.g. "Morning Batch A" |
| `days_of_week` | JSON array of integers | NOT NULL | 0 = Monday … 6 = Sunday |
| `start_time` | time | NOT NULL | Local time (IST), stored as `TIME` |
| `end_time` | time | NOT NULL | Local time (IST) |
| `assigned_coach_id` | UUID string | FK → Coach.id, nullable, indexed | Nullable — batch may be unassigned |
| `is_active` | boolean | NOT NULL, default true | — |
| `created_at` | datetime | NOT NULL | UTC |
| `updated_at` | datetime | NOT NULL | UTC |

**Note:** `days_of_week` stored as a JSON array allows Sunday batches without schema changes.

---

### Session

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `batch_id` | UUID string | FK → Batch.id, NOT NULL, indexed | — |
| `coach_id` | UUID string | FK → Coach.id, NOT NULL, indexed | Coach who took this session |
| `session_type` | string(10) | NOT NULL | `regular` or `extra` |
| `scheduled_start` | datetime | NOT NULL | UTC, derived from Batch + date |
| `scheduled_end` | datetime | NOT NULL | UTC, derived from Batch + date |
| `actual_check_in` | datetime | nullable | UTC, set on check-in event |
| `actual_check_out` | datetime | nullable | UTC, set on check-out event |
| `status` | string(15) | NOT NULL, default `scheduled` | `scheduled`, `in_progress`, `completed`, `flagged`, `corrected` |
| `timing_flags` | JSON | nullable | `{early_arrival, late_arrival, early_departure, late_departure}` — all booleans |
| `duration_minutes` | integer | nullable | Computed: `(actual_check_out − actual_check_in)` in minutes |
| `is_short_session` | boolean | NOT NULL, default false | True if `duration_minutes < AppConfig.min_session_duration_minutes` |
| `is_manual_correction` | boolean | NOT NULL, default false | True if created/amended by admin-approved correction |
| `created_at` | datetime | NOT NULL | UTC |
| `updated_at` | datetime | NOT NULL | UTC |

**Unique constraint:** `(batch_id, coach_id, scheduled_start)` — prevents duplicate sessions for the same batch/coach/time slot.

---

### SessionEvent

Each `Session` has up to four events: `check_in`, `check_out`, `break_start`, `break_end`. Multiple break cycles produce multiple `break_start`/`break_end` pairs.

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `session_id` | UUID string | FK → Session.id, NOT NULL, indexed | — |
| `coach_id` | UUID string | FK → Coach.id, NOT NULL, indexed | Denormalised for fast queries |
| `event_type` | string(15) | NOT NULL | `check_in`, `check_out`, `break_start`, `break_end` |
| `client_event_id` | UUID string | UNIQUE, NOT NULL, indexed | Idempotency key — one row per UUID |
| `server_timestamp` | datetime | NOT NULL | UTC, authoritative |
| `client_timestamp` | datetime | nullable | UTC, diagnostic only |
| `latitude` | float | nullable | Not required for break events |
| `longitude` | float | nullable | Not required for break events |
| `gps_accuracy` | float | nullable | Metres |
| `distance_from_haba` | float | nullable | Metres, server-computed |
| `platform` | string(20) | nullable | `android`, `ios`, `unknown` |
| `is_in_app_browser` | boolean | NOT NULL, default false | Detected from User-Agent |
| `app_version` | string(20) | nullable | From `Settings.APP_VERSION` |
| `status` | string(30) | NOT NULL | `valid`, `invalid`, `outside_geofence`, `accuracy_insufficient`, `pending_sync` |

**Unique constraint:** `client_event_id` (enforces idempotency across all event types).

---

### Student

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `name` | string(150) | NOT NULL | — |
| `email` | string(255) | nullable | — |
| `phone` | string(20) | nullable | — |
| `batch_id` | UUID string | FK → Batch.id, NOT NULL, indexed | Current assigned batch |
| `is_active` | boolean | NOT NULL, default true | — |
| `created_at` | datetime | NOT NULL | UTC |
| `updated_at` | datetime | NOT NULL | UTC |

---

### StudentAttendance

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `session_id` | UUID string | FK → Session.id, NOT NULL, indexed | — |
| `student_id` | UUID string | FK → Student.id, NOT NULL, indexed | — |
| `is_present` | boolean | NOT NULL, default false | — |
| `marked_at` | datetime | nullable | UTC, timestamp of last update |
| `marked_by_coach_id` | UUID string | FK → Coach.id, NOT NULL | — |

**Unique constraint:** `(session_id, student_id)` — one record per student per session.

---

### StudentFeedback

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `session_id` | UUID string | FK → Session.id, NOT NULL, indexed | — |
| `student_id` | UUID string | FK → Student.id, NOT NULL, indexed | — |
| `coach_id` | UUID string | FK → Coach.id, NOT NULL | — |
| `note` | text | NOT NULL, max 500 chars | — |
| `created_at` | datetime | NOT NULL | UTC |
| `updated_at` | datetime | NOT NULL | UTC |

**Unique constraint:** `(session_id, student_id)` — one feedback note per student per session. Upsert on re-submit.

---

### Leave

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `coach_id` | UUID string | FK → Coach.id, NOT NULL, indexed | — |
| `leave_type` | string(10) | NOT NULL | `casual` or `unpaid` |
| `start_date` | date | NOT NULL | — |
| `end_date` | date | NOT NULL | — |
| `sessions_affected` | JSON array of UUID strings | nullable | Array of `Session.id` values |
| `reason` | text | nullable | Coach-provided reason |
| `status` | string(10) | NOT NULL, default `pending` | `pending`, `approved`, `rejected` |
| `is_retroactive` | boolean | NOT NULL, default false | — |
| `admin_comment` | text | nullable | Admin note on decision |
| `reviewed_by` | UUID string | FK → Coach.id, nullable | Admin who reviewed |
| `reviewed_at` | datetime | nullable | UTC |
| `created_at` | datetime | NOT NULL | UTC |

---

### LeaveBalance

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `coach_id` | UUID string | FK → Coach.id, NOT NULL, indexed | — |
| `year` | integer | NOT NULL | Calendar year |
| `month` | integer | NOT NULL | 1–12 |
| `casual_leaves_earned` | integer | NOT NULL, default 1 | Fixed 1 per month |
| `casual_leaves_used` | integer | NOT NULL, default 0 | Incremented on leave approval |
| `carry_forward_in` | integer | NOT NULL, default 0 | Carry-forward from previous month |
| `carry_forward_out` | integer | NOT NULL, default 0 | Carry-forward to next month (computed at month end) |
| `updated_at` | datetime | NOT NULL | UTC |

**Unique constraint:** `(coach_id, year, month)`.

---

### SalaryRecord

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `coach_id` | UUID string | FK → Coach.id, NOT NULL, indexed | — |
| `year` | integer | NOT NULL | — |
| `month` | integer | NOT NULL | 1–12 |
| `session_rate` | decimal(10,2) | NOT NULL | Rate at time of generation (snapshot) |
| `regular_sessions_count` | integer | NOT NULL, default 0 | — |
| `extra_sessions_count` | integer | NOT NULL, default 0 | — |
| `gross_pay` | decimal(10,2) | NOT NULL | `(regular + extra) × session_rate` |
| `unpaid_leave_deduction` | decimal(10,2) | NOT NULL, default 0 | — |
| `penalty_deduction` | decimal(10,2) | NOT NULL, default 0 | TBD — see Open Questions |
| `loan_deduction` | decimal(10,2) | NOT NULL, default 0 | Sum of AdvanceRepayment for this month |
| `net_pay` | decimal(10,2) | NOT NULL | `gross_pay − deductions`, floored at 0 |
| `status` | string(10) | NOT NULL, default `draft` | `draft`, `published`, `credited` |
| `credited_at` | datetime | nullable | UTC |
| `credited_by` | UUID string | FK → Coach.id, nullable | Admin who marked credited |
| `payslip_pdf_path` | string(500) | nullable | Server filesystem path or object-storage key |
| `created_at` | datetime | NOT NULL | UTC |
| `published_at` | datetime | nullable | UTC |

**Unique constraint:** `(coach_id, year, month)`.

---

### Advance

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `coach_id` | UUID string | FK → Coach.id, NOT NULL, indexed | — |
| `amount` | decimal(10,2) | NOT NULL | Original advance amount |
| `recorded_by` | UUID string | FK → Coach.id, NOT NULL | Admin who recorded it |
| `recorded_at` | datetime | NOT NULL | UTC |
| `reason` | text | nullable | — |
| `remaining_balance` | decimal(10,2) | NOT NULL | Updated as repayments are recorded |
| `is_settled` | boolean | NOT NULL, default false | True when `remaining_balance = 0` |

---

### AdvanceRepayment

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `advance_id` | UUID string | FK → Advance.id, NOT NULL, indexed | — |
| `salary_record_id` | UUID string | FK → SalaryRecord.id, NOT NULL, indexed | Month in which this deduction applies |
| `amount_deducted` | decimal(10,2) | NOT NULL | — |
| `deducted_at` | datetime | NOT NULL | UTC |

---

### RetroactiveCorrection

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `coach_id` | UUID string | FK → Coach.id, NOT NULL, indexed | — |
| `session_id` | UUID string | FK → Session.id, nullable, indexed | Null if the session does not yet exist (missed_check_in creating a new session) |
| `correction_type` | string(25) | NOT NULL | `missed_check_in`, `missed_check_out`, `wrong_time`, `geofence_failure` |
| `requested_time` | datetime | NOT NULL | The time the coach claims the event occurred |
| `reason` | text | NOT NULL | — |
| `status` | string(10) | NOT NULL, default `pending` | `pending`, `approved`, `rejected` |
| `admin_comment` | text | nullable | — |
| `reviewed_by` | UUID string | FK → Coach.id, nullable | — |
| `reviewed_at` | datetime | nullable | UTC |
| `created_at` | datetime | NOT NULL | UTC |

---

### Notification

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `recipient_coach_id` | UUID string | FK → Coach.id, nullable, indexed | Null for broadcast notifications |
| `notification_type` | string(50) | NOT NULL | e.g. `session_reminder`, `leave_approved`, `salary_ready`, `checkin_missed` |
| `title` | string(200) | NOT NULL | — |
| `body` | text | NOT NULL | — |
| `is_read` | boolean | NOT NULL, default false | — |
| `sent_at` | datetime | NOT NULL | UTC |
| `read_at` | datetime | nullable | UTC |

**Push subscription** is stored as a child of this system: add a `PushSubscription` table (or a JSON column on `Coach`) with fields: `coach_id`, `endpoint`, `p256dh`, `auth`, `created_at`. One active subscription per coach device (upsert on re-subscribe).

---

### AppConfig

Extends the existing `app_config` table. New fields added via Alembic migration.

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `haba_latitude` | float | NOT NULL | — |
| `haba_longitude` | float | NOT NULL | — |
| `geofence_radius` | float | NOT NULL, default 100 | Metres |
| `max_location_accuracy` | float | NOT NULL, default 50 | Metres |
| `early_late_threshold_minutes` | integer | NOT NULL, default 15 | Timing flag threshold |
| `min_session_duration_minutes` | integer | NOT NULL, default 45 | Short session threshold |
| `magic_link_expiry_minutes` | integer | NOT NULL, default 15 | — |
| `session_reminder_minutes` | integer | NOT NULL, default 15 | Pre-session reminder offset |
| `checkin_missed_alert_minutes` | integer | NOT NULL, default 10 | Post-start missed alert offset |
| `telegram_bot_token` | string(200) | nullable | — |
| `telegram_chat_id` | string(50) | nullable | — |
| `updated_at` | datetime | NOT NULL | UTC |

---

### AuditLog

Unchanged from the existing model.

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `actor_id` | UUID string | nullable | Coach/admin who performed the action |
| `action` | string(100) | NOT NULL | e.g. `check_in_valid`, `leave_approved`, `salary_published` |
| `timestamp` | datetime | NOT NULL | UTC |
| `log_metadata` | JSON | nullable | Arbitrary key-value detail |

---

## 8. API Contract

**Base URL:** Configured via `API_BASE_URL` env var on the frontend. Example: `https://haba-coachops-api.onrender.com`

**Authentication:**
- `none` — no token required
- `coach JWT` — any valid JWT (`role = coach` or `role = admin`)
- `admin JWT` — valid JWT where `role = admin`

**Standard error shape:**
```json
{ "detail": "Human-readable error message" }
```

**Common HTTP status codes:**
- `200` — OK
- `201` — Created
- `400` — Bad request (validation failure)
- `401` — Unauthorized (missing/invalid/expired JWT or magic-link token)
- `403` — Forbidden (inactive account or insufficient role)
- `404` — Not found
- `409` — Conflict (idempotency duplicate or business rule conflict)
- `422` — Unprocessable entity (Pydantic validation error)
- `429` — Rate limit exceeded

---

### Domain 1 — Auth

#### `POST /auth/magic-link/request`
**Auth:** none  
**Rate limit:** 5 requests per email per hour  
**Request:**
```json
{ "email": "string" }
```
**Response `200`:**
```json
{ "message": "If that email is registered, a link has been sent." }
```
**Notes:** Always returns 200 to prevent user enumeration. Sends the email asynchronously.

---

#### `GET /auth/magic-link/verify`
**Auth:** none  
**Query param:** `token` (string, required)  
**Response `200`:**
```json
{
  "access_token": "string (JWT)",
  "token_type": "bearer",
  "coach_name": "string",
  "role": "coach | admin",
  "coach_id": "UUID string"
}
```
**Error `401`:** Token invalid, expired, or already used.

---

#### `GET /me`
**Auth:** coach JWT  
**Response `200`:**
```json
{
  "coach_id": "UUID string",
  "coach_code": "string",
  "name": "string",
  "email": "string",
  "role": "coach | admin",
  "status": "active | inactive"
}
```

---

#### `POST /auth/logout`
**Auth:** coach JWT  
**Request:** empty body  
**Response `200`:**
```json
{ "message": "Logged out." }
```
**Notes:** Server marks the JWT as effectively invalid by relying on account status checks. No server-side token blacklist in Phase 1.

---

### Domain 2 — Sessions

#### `POST /sessions/check-in`
**Auth:** coach JWT  
**Request:**
```json
{
  "batch_id": "UUID string",
  "session_type": "regular | extra",
  "latitude": 18.5204,
  "longitude": 73.8567,
  "accuracy": 12.5,
  "client_event_id": "UUID string",
  "client_timestamp": "2025-07-14T07:00:05Z"
}
```
**Response `200`:**
```json
{
  "success": true,
  "session_id": "UUID string",
  "server_timestamp": "2025-07-14T07:00:06Z",
  "distance_meters": 32.4,
  "timing_flags": {
    "early_arrival": false,
    "late_arrival": false
  },
  "status": "in_progress"
}
```
**Error `409`:** Session already in progress for this coach.  
**Error `400`:** Accuracy insufficient or outside geofence (with `status` field indicating the reason).

---

#### `POST /sessions/check-out`
**Auth:** coach JWT  
**Request:**
```json
{
  "session_id": "UUID string",
  "latitude": 18.5204,
  "longitude": 73.8567,
  "accuracy": 15.0,
  "client_event_id": "UUID string",
  "client_timestamp": "2025-07-14T08:01:10Z"
}
```
**Response `200`:**
```json
{
  "success": true,
  "session_id": "UUID string",
  "server_timestamp": "2025-07-14T08:01:11Z",
  "duration_minutes": 61,
  "timing_flags": {
    "early_departure": false,
    "late_departure": true
  },
  "status": "completed"
}
```

---

#### `POST /sessions/{session_id}/break-start`
**Auth:** coach JWT  
**Request:**
```json
{
  "client_event_id": "UUID string",
  "client_timestamp": "2025-07-14T07:30:00Z"
}
```
**Response `200`:**
```json
{ "success": true, "event_id": "UUID string", "server_timestamp": "2025-07-14T07:30:01Z" }
```

---

#### `POST /sessions/{session_id}/break-end`
**Auth:** coach JWT  
**Request:** same shape as `break-start`  
**Response `200`:** same shape as `break-start`

---

#### `GET /sessions`
**Auth:** coach JWT  
**Query params:** `date` (ISO date, optional, defaults to today), `batch_id` (UUID, optional)  
**Response `200`:**
```json
{
  "sessions": [
    {
      "id": "UUID string",
      "batch_id": "UUID string",
      "batch_name": "string",
      "session_type": "regular | extra",
      "scheduled_start": "datetime",
      "scheduled_end": "datetime",
      "actual_check_in": "datetime | null",
      "actual_check_out": "datetime | null",
      "status": "string",
      "timing_flags": {},
      "duration_minutes": "integer | null"
    }
  ]
}
```
**Notes:** Coach sees only their own sessions. Admin (via `/admin/attendance`) sees all.

---

#### `GET /sessions/{session_id}`
**Auth:** coach JWT  
**Response `200`:** Full `Session` object including all `SessionEvent` children.

---

#### `POST /sessions/corrections`
**Auth:** coach JWT  
**Request:**
```json
{
  "session_id": "UUID string | null",
  "correction_type": "missed_check_in | missed_check_out | wrong_time | geofence_failure",
  "requested_time": "2025-07-14T07:00:00Z",
  "reason": "string (required)"
}
```
**Response `201`:**
```json
{ "correction_id": "UUID string", "status": "pending" }
```

---

#### `GET /sessions/corrections`
**Auth:** coach JWT (own only) or admin JWT (all)  
**Query params:** `status` (pending/approved/rejected), `coach_id` (admin only)  
**Response `200`:** Array of `RetroactiveCorrection` objects.

---

### Domain 3 — Students

#### `GET /batches/{batch_id}/students`
**Auth:** coach JWT  
**Response `200`:**
```json
{
  "batch_id": "UUID string",
  "students": [
    { "id": "UUID string", "name": "string", "is_active": true }
  ]
}
```

---

#### `POST /sessions/{session_id}/student-attendance`
**Auth:** coach JWT  
**Request:**
```json
{
  "attendance": [
    { "student_id": "UUID string", "is_present": true },
    { "student_id": "UUID string", "is_present": false }
  ]
}
```
**Response `200`:**
```json
{ "saved": 20, "errors": [] }
```
**Notes:** Idempotent — re-submitting overwrites existing records for the same session.

---

#### `PUT /sessions/{session_id}/student-attendance/{student_id}`
**Auth:** coach JWT  
**Request:**
```json
{ "is_present": true }
```
**Response `200`:** Updated `StudentAttendance` object.

---

#### `GET /students/{student_id}/attendance-summary`
**Auth:** coach JWT  
**Response `200`:**
```json
{
  "student_id": "UUID string",
  "student_name": "string",
  "total_scheduled": 20,
  "total_attended": 17,
  "attendance_percentage": 85.0
}
```

---

#### `POST /sessions/{session_id}/students/{student_id}/feedback`
**Auth:** coach JWT  
**Request:**
```json
{ "note": "string (max 500 chars)" }
```
**Response `201`:** `StudentFeedback` object.  
**Notes:** Upserts — re-posting overwrites the existing note for the same session+student.

---

#### `GET /sessions/{session_id}/students/{student_id}/feedback`
**Auth:** coach JWT  
**Response `200`:** `StudentFeedback` object or `404` if none exists.

---

### Domain 4 — Leaves

#### `POST /leaves`
**Auth:** coach JWT  
**Request:**
```json
{
  "leave_type": "casual | unpaid",
  "start_date": "2025-07-20",
  "end_date": "2025-07-20",
  "sessions_affected": ["UUID string"],
  "reason": "string (optional)",
  "is_retroactive": false
}
```
**Response `201`:**
```json
{ "leave_id": "UUID string", "status": "pending" }
```

---

#### `GET /leaves`
**Auth:** coach JWT (own) or admin JWT (all)  
**Query params:** `status`, `coach_id` (admin only), `year`, `month`  
**Response `200`:** Array of `Leave` objects.

---

#### `GET /leaves/{leave_id}`
**Auth:** coach JWT (own) or admin JWT  
**Response `200`:** Full `Leave` object.

---

#### `PUT /admin/leaves/{leave_id}/approve`
**Auth:** admin JWT  
**Request:**
```json
{ "admin_comment": "string (optional)" }
```
**Response `200`:** Updated `Leave` object.

---

#### `PUT /admin/leaves/{leave_id}/reject`
**Auth:** admin JWT  
**Request:**
```json
{ "admin_comment": "string (optional)" }
```
**Response `200`:** Updated `Leave` object.

---

#### `GET /coaches/{coach_id}/leave-balance`
**Auth:** coach JWT (own only) or admin JWT  
**Query params:** `year`, `month` (optional, defaults to current)  
**Response `200`:**
```json
{
  "coach_id": "UUID string",
  "year": 2025,
  "month": 7,
  "casual_leaves_earned": 1,
  "casual_leaves_used": 0,
  "carry_forward_in": 2,
  "available": 3
}
```

---

### Domain 5 — Salary

#### `GET /salary`
**Auth:** coach JWT  
**Response `200`:** Array of coach's own `SalaryRecord` objects, all statuses.

---

#### `GET /salary/{year}/{month}`
**Auth:** coach JWT  
**Response `200`:** Full `SalaryRecord` object for that month.  
**Notes:** Also returns a live calculation if no record exists yet (status would be `draft_preview`, not persisted).

---

#### `GET /salary/{year}/{month}/payslip`
**Auth:** coach JWT  
**Response `200`:** PDF file (`Content-Type: application/pdf`, `Content-Disposition: attachment; filename="payslip_{coach_code}_{year}_{month}.pdf"`).  
**Error `404`:** No published salary record for that month.

---

#### `GET /coaches/{coach_id}/advances`
**Auth:** coach JWT (own) or admin JWT  
**Response `200`:** Array of `Advance` objects with unsettled balance.

---

### Domain 6 — Admin

#### `POST /admin/coaches`
**Auth:** admin JWT  
**Request:**
```json
{
  "name": "string",
  "email": "string",
  "coach_code": "string",
  "session_rate": 500.00,
  "role": "coach | admin"
}
```
**Response `201`:** `Coach` object (without sensitive fields).

---

#### `PUT /admin/coaches/{coach_id}`
**Auth:** admin JWT  
**Request:** Partial update — any subset of `{name, email, coach_code, session_rate, role, status}`.  
**Response `200`:** Updated `Coach` object.

---

#### `DELETE /admin/coaches/{coach_id}`
**Auth:** admin JWT  
**Notes:** Soft delete — sets `status = inactive`. Returns `200 {"message": "Coach deactivated."}`.

---

#### `POST /admin/students`
**Auth:** admin JWT  
**Request:**
```json
{ "name": "string", "email": "string|null", "phone": "string|null", "batch_id": "UUID string" }
```
**Response `201`:** `Student` object.

---

#### `PUT /admin/students/{student_id}`
**Auth:** admin JWT  
**Request:** Partial update — any subset of `{name, email, phone, batch_id, is_active}`.  
**Response `200`:** Updated `Student` object.

---

#### `POST /admin/students/import`
**Auth:** admin JWT  
**Request:** `multipart/form-data` with field `file` (CSV).  
**Response `200`:**
```json
{ "imported": 48, "skipped": 2, "errors": [{ "row": 5, "reason": "Unknown batch name: Batch Z" }] }
```

---

#### `POST /admin/batches`
**Auth:** admin JWT  
**Request:**
```json
{
  "name": "string",
  "days_of_week": [0, 1, 2, 3, 4],
  "start_time": "07:00:00",
  "end_time": "08:00:00",
  "assigned_coach_id": "UUID string | null"
}
```
**Response `201`:** `Batch` object.

---

#### `PUT /admin/batches/{batch_id}`
**Auth:** admin JWT  
**Request:** Partial update.  
**Response `200`:** Updated `Batch` object.

---

#### `GET /admin/attendance`
**Auth:** admin JWT  
**Query params:** `coach_id`, `batch_id`, `date_from`, `date_to`, `status`, `format` (`json` default or `csv`)  
**Response `200`:** Array of `Session` objects with nested `SessionEvent` list (or CSV file).

---

#### `POST /admin/advances`
**Auth:** admin JWT  
**Request:**
```json
{ "coach_id": "UUID string", "amount": 5000.00, "reason": "string" }
```
**Response `201`:** `Advance` object.

---

#### `POST /admin/salary/{year}/{month}/generate`
**Auth:** admin JWT  
**Response `200`:**
```json
{
  "generated": 8,
  "warnings": [
    "Coach HABA003 has 1 pending leave request not yet factored in.",
    "Coach HABA005 has 2 flagged sessions excluded from calculation."
  ]
}
```

---

#### `POST /admin/salary/{year}/{month}/publish`
**Auth:** admin JWT  
**Response `200`:**
```json
{ "published": 8 }
```

---

#### `PUT /admin/salary/{coach_id}/{year}/{month}/credit`
**Auth:** admin JWT  
**Request:** empty body  
**Response `200`:**
```json
{ "credited_at": "2025-07-31T18:30:00Z" }
```

---

#### `GET /admin/corrections`
**Auth:** admin JWT  
**Query params:** `status`, `coach_id`  
**Response `200`:** Array of `RetroactiveCorrection` objects.

---

#### `PUT /admin/corrections/{correction_id}/approve`
**Auth:** admin JWT  
**Request:**
```json
{ "admin_comment": "string (optional)" }
```
**Response `200`:** Updated `RetroactiveCorrection` object.

---

#### `PUT /admin/corrections/{correction_id}/reject`
**Auth:** admin JWT  
**Request:**
```json
{ "admin_comment": "string (optional)" }
```
**Response `200`:** Updated `RetroactiveCorrection` object.

---

#### `GET /admin/config`
**Auth:** admin JWT  
**Response `200`:** `AppConfig` object.

---

#### `PUT /admin/config`
**Auth:** admin JWT  
**Request:** Partial update — any subset of `AppConfig` fields (excluding `id`, `updated_at`).  
**Response `200`:** Updated `AppConfig` object.

---

### Domain 7 — Notifications

#### `GET /notifications`
**Auth:** coach JWT  
**Query params:** `is_read` (boolean, optional)  
**Response `200`:** Array of `Notification` objects, ordered by `sent_at` descending.

---

#### `PUT /notifications/{notification_id}/read`
**Auth:** coach JWT  
**Response `200`:**
```json
{ "is_read": true, "read_at": "2025-07-14T08:05:00Z" }
```

---

#### `POST /notifications/push-subscribe`
**Auth:** coach JWT  
**Request:**
```json
{
  "endpoint": "string",
  "keys": {
    "p256dh": "string",
    "auth": "string"
  }
}
```
**Response `201`:**
```json
{ "message": "Subscription saved." }
```

---

## 9. Architecture Overview

### Frontend — PWA

- **Framework:** Vite + vanilla JavaScript (or a lightweight framework such as Preact). Avoid heavy SPA frameworks (React, Vue) to keep the bundle size small. Decathlon Vitamin Web Components (`@vtmn/web-components`) provide the UI kit.
- **Service Worker:** Workbox-generated service worker handles:
  - App shell caching (HTML, CSS, JS, Vitamin component assets) for offline load.
  - Background Sync API for replaying the `SessionEventQueue`.
  - Push event handling (Web Push API).
- **IndexedDB:** Stores the `SessionEventQueue` (pending session events when offline). Schema:
  ```
  SessionEventQueue: { client_event_id, event_type, payload, queued_at, sync_status }
  ```
- **PWA Manifest:** `manifest.json` with `name`, `short_name`, `theme_color: #0047AB`, `background_color`, `display: standalone`, `start_url`, and icon set at 192×192 and 512×512 px. Enables "Add to Home Screen" on Android Chrome and iOS Safari.
- **Auth:** JWT stored in `localStorage["haba_coachops_token"]`. All `fetch` calls go through a wrapper that injects `Authorization: Bearer <token>` and handles 401 by clearing storage and redirecting to login.

### Backend — FastAPI

The existing `main.py` router structure is extended. No existing router is modified.

**New routers added to `main.py`:**
```python
app.include_router(sessions_router.router)   # /sessions
app.include_router(students_router.router)   # /batches, /students
app.include_router(leaves_router.router)     # /leaves, /coaches/{id}/leave-balance
app.include_router(salary_router.router)     # /salary, /coaches/{id}/advances
app.include_router(notifications_router.router)  # /notifications
app.include_router(admin_coachops_router.router) # /admin (CoachOps admin endpoints)
```

Existing routers remain:
```python
app.include_router(auth_router.router)        # /auth/login, /me
app.include_router(attendance_router.router)  # /attendance/check-in, /attendance/status
app.include_router(admin_router.router)       # existing admin endpoints
```

**Auth dependency:** New routers use the same `get_current_coach` dependency from `auth.py`. A new `require_admin` dependency wraps `get_current_coach` and raises HTTP 403 if `coach.role != "admin"`.

**Scheduler:** `APScheduler BackgroundScheduler` is started in `main.py` on application startup. Two jobs:
1. `session_reminder_job` — runs every minute; queries upcoming sessions starting within the next `AppConfig.session_reminder_minutes` and fires push notifications if not already sent.
2. `missed_checkin_job` — runs every minute; queries sessions that have started more than `AppConfig.checkin_missed_alert_minutes` ago with no check-in event and fires alerts.

**Email delivery:** `python-multipart` for body parsing; `aiosmtplib` or `sendgrid-python` for transactional email. Env vars: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` or `SENDGRID_API_KEY`. SendGrid free tier (100 emails/day) is sufficient for Phase 1.

**PDF generation:** `WeasyPrint` (HTML→PDF, easier templating) or `ReportLab` (pure Python, no system deps). WeasyPrint is recommended for its HTML/CSS template support, which makes payslip design easier to maintain. The payslip HTML template is a Jinja2 template stored at `backend/templates/payslip.html`.

**Telegram notifications:** Plain HTTP via `httpx` (already a FastAPI ecosystem dep). No external library needed. Example:
```python
httpx.post(
    f"https://api.telegram.org/bot{bot_token}/sendMessage",
    json={"chat_id": chat_id, "text": message, "parse_mode": "HTML"}
)
```

### Authentication Flow (Detailed)

```
Coach browser                   FastAPI backend                  Email provider
     |                               |                                |
     | POST /auth/magic-link/request |                                |
     |-----------------------------> |                                |
     |                               | Generate token = secrets.token_urlsafe(32)
     |                               | Store bcrypt(token) in MagicLinkToken
     |                               | Send email with link: {APP_URL}/verify?token=<token>
     |                               |------------------------------> |
     | 200 { message }               |                                | Email delivered
     |<------------------------------ |                                |
     |                               |                                |
     | (coach taps link in email)    |                                |
     | GET /auth/magic-link/verify?token=<token>                      |
     |-----------------------------> |                                |
     |                               | Hash incoming token, query MagicLinkToken
     |                               | Check expiry, check used_at IS NULL
     |                               | Set used_at = now()
     |                               | Issue JWT: {sub: coach_id, role, exp}
     | 200 { access_token, ... }     |                                |
     |<------------------------------ |                                |
     | Store JWT in localStorage     |                                |
```

### Geofence Logic (Unchanged from Existing System)

```python
# geo.py — existing function, unchanged
def distance_metres(lat1, lon1, lat2, lon2) -> float:
    # Haversine formula
    ...
```

Client sends `latitude`, `longitude`, `accuracy`. Server:
1. Checks `accuracy <= AppConfig.max_location_accuracy` (reject if too inaccurate).
2. Calls `distance_metres(config.haba_latitude, config.haba_longitude, payload.latitude, payload.longitude)`.
3. Checks `distance <= AppConfig.geofence_radius`.

### Offline Sync Strategy

```
Client (IndexedDB: SessionEventQueue)        Server
     |                                          |
     | [offline] check-in event                |
     | write to queue: {client_event_id, ...}  |
     | show "⚡ Pending sync" badge             |
     |                                          |
     | [back online — SW sync event]            |
     | replay FIFO: POST /sessions/check-in    |
     |---------------------------------------->|
     |                               idempotency check: client_event_id exists? return 200
     |                               else: process normally
     | 200 { session_id, ... }                  |
     |<----------------------------------------|
     | update queue entry: sync_status=synced  |
     | remove badge                             |
```

### Deployment

| Component | Platform | Notes |
|---|---|---|
| Backend (FastAPI) | Render (free tier) or Railway | Auto-deploy from GitHub. Free tier sleeps after 15 min inactivity — upgrade to paid if sleep causes missed scheduler jobs. |
| Frontend (PWA) | Vercel or Netlify (free tier) | Static deploy. HTTPS included. |
| Database | Neon (free tier PostgreSQL) or Railway PostgreSQL | Neon recommended for free tier persistence. |
| File storage (PDFs) | Render disk or Cloudflare R2 (free tier) | Payslip PDFs stored with path in `SalaryRecord.payslip_pdf_path`. |
| Email | SendGrid free tier | 100 emails/day — sufficient for HABA's scale. |
| Telegram | Telegram Bot API | Free, no approval process. |

**All secrets in env vars. Never in code or committed files.**

Required env vars:
```
DATABASE_URL
JWT_SECRET
JWT_EXPIRE_MINUTES        (default 480)
HABA_LATITUDE
HABA_LONGITUDE
HABA_RADIUS_METRES        (default 100)
MAX_ACCEPTABLE_ACCURACY_METRES  (default 50)
ALLOWED_ORIGINS           (comma-separated)
VAPID_PUBLIC_KEY
VAPID_PRIVATE_KEY
VAPID_CONTACT_EMAIL
SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASSWORD / SMTP_FROM
  (or SENDGRID_API_KEY)
TELEGRAM_BOT_TOKEN        (also editable via AppConfig)
TELEGRAM_CHAT_ID          (also editable via AppConfig)
APP_VERSION               (default 1.0.0)
```

---

## 10. Design System Specification

### Base

**Decathlon Vitamin Web** — [https://github.com/Decathlon/vitamin-web](https://github.com/Decathlon/vitamin-web)

Install via npm:
```bash
npm install @vtmn/css @vtmn/web-components
```

Import the CSS tokens and component stylesheet:
```html
<link rel="stylesheet" href="node_modules/@vtmn/css/dist/index.css" />
<script type="module" src="node_modules/@vtmn/web-components/dist/vitamix/vitamix.esm.js"></script>
```

### Color Overrides

Every instance of Decathlon brand blue is replaced with HABA blue `#0047AB`. The following CSS custom property overrides must be applied globally (in `src/style.css` or a `:root` block loaded after the Vitamin stylesheet):

```css
:root {
  /* Primary brand blue: Decathlon → HABA */
  --vtmn-semantic-color-background-brand-primary: #0047AB;
  --vtmn-semantic-color-content-brand-primary: #0047AB;
  --vtmn-semantic-color-border-brand-primary: #0047AB;
  --vtmn-color-brand-digital-light-1: #3370c4;
  --vtmn-color-brand-digital-light-2: #6693d3;
  --vtmn-color-brand-digital-dark-1: #003585;
  --vtmn-color-brand-digital-dark-2: #002264;
  --vtmn-color-brand-digital: #0047AB;

  /* Active / hover states */
  --vtmn-semantic-color-background-brand-primary-hovered: #003585;
  --vtmn-semantic-color-background-brand-primary-pressed: #002264;

  /* Accent: cork amber for primary CTA buttons */
  --haba-color-accent: #e0932c;
  --haba-color-accent-hover: #c97e22;
  --haba-color-accent-pressed: #b06e1c;
}
```

**Primary CTA buttons** (`VtmnButton` with `variant="primary"`) are styled with `--haba-color-accent` as background. This requires a utility class override:
```css
vtmn-button[variant="primary"] {
  --vtmn-button-primary-background-color: var(--haba-color-accent);
  --vtmn-button-primary-background-color-hovered: var(--haba-color-accent-hover);
  --vtmn-button-primary-background-color-pressed: var(--haba-color-accent-pressed);
}
```

### Typography

No custom font downloads. System font stack:
```css
:root {
  --vtmn-typo-font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}
```

### Component-to-Screen Mapping

| Screen / Element | Vitamin Component | Notes |
|---|---|---|
| Session card (active, completed) | `VtmnCard` | Use `elevated` variant |
| Timing flag badge (late arrival etc.) | `VtmnBadge` | Yellow/warning colour |
| Session status pill | `VtmnChip` | Non-interactive chip |
| Pending sync indicator | `VtmnBadge` with icon | Orange colour |
| Bottom navigation (coach) | `VtmnBottomNavigation` | 4 tabs: Home, Batches, Leave, Salary |
| Bottom navigation (admin) | `VtmnBottomNavigation` | 4 tabs: Dashboard, Coaches, Attendance, Salary |
| Student presence toggle | `VtmnToggle` | Green when present |
| Leave application form | `VtmnTextInput`, `VtmnSelect`, `VtmnDatePicker` | — |
| Salary breakdown table | `VtmnList` | — |
| Notification bell | `VtmnButton` with icon + `VtmnBadge` | Unread count badge |
| Modal confirmations | `VtmnModal` | Approve/reject flows |
| Loading states | `VtmnProgressbar` or `VtmnSkeleton` | — |
| Error / success toasts | `VtmnSnackbar` | — |
| CSV export / PDF download button | `VtmnButton` variant `secondary` | — |
| Mark all present / bulk action | `VtmnButton` variant `primary` (amber) | — |

### Accessibility

- Minimum touch target size: 44 × 44 px (enforced via CSS `min-height`/`min-width` on all interactive elements).
- Colour contrast: all text on `#0047AB` background uses white (`#FFFFFF`), which passes WCAG 2.1 AA (contrast ratio ≈ 7.5:1). Amber `#e0932c` on white background uses dark text (`#1a1a1a`).
- Icon-only buttons (e.g. notification bell, break button) must have `aria-label` attributes.
- All form inputs have associated `<label>` elements or `aria-label`.
- Error messages are associated with their input via `aria-describedby`.
- Focus ring is visible (do not remove outline globally).
- Screen reader: Vitamin components include ARIA roles by default; verify with VoiceOver (iOS) and TalkBack (Android).

### Dark Mode

Not in scope for Phase 1. Noted as a Phase 2 enhancement. Do not implement `prefers-color-scheme` in Phase 1.

---

## 11. Non-Functional Requirements

### Performance

| Requirement | Target |
|---|---|
| Time to Interactive (TTI) | < 3 seconds on a 4G connection (10 Mbps) |
| Largest Contentful Paint (LCP) | < 2.5 seconds |
| First Contentful Paint (FCP) | < 1.5 seconds |
| App shell load from cache (offline) | < 1 second |
| Check-in API response time (p95) | < 500 ms |
| PDF payslip generation | < 5 seconds |

Strategies: app shell caching, lazy-loading of non-critical routes, Vitamin CSS tree-shaking, image sprites for icons, no custom font downloads.

### Security

| Requirement | Implementation |
|---|---|
| HTTPS everywhere | Enforced by Render/Netlify/Vercel hosting; HSTS header |
| JWT in localStorage | Acceptable for employee PWA; mitigate XSS with strict CSP |
| Content-Security-Policy | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://api.telegram.org https://fcm.googleapis.com` |
| Magic-link tokens | Stored as bcrypt hashes; plain token only in email and URL |
| Rate limiting | 5 magic-link requests/hour/email (fastapi-limiter with Redis or in-memory) |
| DB queries | SQLAlchemy ORM (parameterised); no raw SQL string interpolation |
| CORS | `ALLOWED_ORIGINS` env var; production value is the frontend domain only |
| Secrets | All in env vars; never in code, logs, or error responses |
| Audit log | All write actions logged to `AuditLog` table |
| Input validation | Pydantic schemas on all request bodies; server-side only for business logic |

### Offline Behaviour

The following actions must work with zero network:

| Action | Offline behaviour |
|---|---|
| Load the app | App shell served from Service Worker cache |
| Check-in | Queued to IndexedDB; synced on reconnect |
| Check-out | Queued to IndexedDB; synced on reconnect |
| Break start / end | Queued to IndexedDB; synced on reconnect |
| Mark student attendance | Queued to IndexedDB; synced on reconnect |
| View today's batch schedule | Served from cache (last fetched data) |
| View salary dashboard | Served from cache |

Actions that require network: magic-link login, leave application, PDF download, push subscription.

### Browser Support

| Browser | Minimum version | PWA install |
|---|---|---|
| Chrome (Android) | 90+ | Add to Home Screen |
| Firefox (Android) | 90+ | Add to Home Screen (limited) |
| Safari (iOS) | 14+ | Add to Home Screen |
| Samsung Internet | 14+ | Add to Home Screen |
| Chrome (desktop) | 90+ | Install PWA |

**Web Push API:** supported on all target browsers except iOS Safari < 16.4. For iOS < 16.4, fall back to in-app notifications only (no background push). Users on iOS 16.4+ get full push support.

### Data Retention

| Data type | Retention period |
|---|---|
| Attendance / Session records | Minimum 3 years |
| Audit log | Indefinite |
| Magic-link tokens (used/expired) | 7 days, then purge via scheduled job |
| PDF payslips | Minimum 3 years |
| Notification records | 1 year |

### Scalability

Phase 1 targets: < 20 coaches, 120+ students, < 10 concurrent API calls.

The architecture is stateless (FastAPI + PostgreSQL) and horizontally scalable. No shared in-process state between requests. APScheduler in Phase 1 is in-process — it will not work across multiple backend instances. If Render scales to multiple instances, migrate the scheduler to Celery + Redis (see Recommendations).

---

## 12. Phased Rollout Plan

### Phase 1 — Current Scope (this PRD)

| Feature | Description |
|---|---|
| Email magic-link auth | No password; coaches log in via email link |
| Session check-in/check-out | Geofenced, with timing flags |
| Break tracking | Break start/end events, Telegram alerts |
| Offline support | IndexedDB queue + Service Worker sync |
| Student roster & attendance marking | Bulk mark + per-student toggle |
| Student feedback notes | Free-text, internal only |
| Retroactive corrections | Coach submits, admin approves |
| Leave application | Advance and retroactive, CL + UL |
| Salary dashboard | Running total, session breakdown, deductions |
| PDF payslip download | Generated server-side |
| Advance/loan tracking | Admin records advances; deducted from salary |
| Telegram bot alerts | Admin × 2 on all coach activity |
| Web push notifications | Coaches — reminders, missed check-in, leave decision, salary ready |
| Admin portal | Full suite: coach mgmt, student mgmt, batch mgmt, attendance, leave, corrections, salary, config |
| PWA | Vite + Vitamin Web, Add-to-Home-Screen on Android and iOS |

**Target launch:** 30 days from kick-off.

### Phase 2 — Near Term (future)

| Feature | Notes |
|---|---|
| Google Sign-In | OAuth 2.0, replaces magic link or offered alongside |
| Android APK (Bubblewrap) | Wraps the PWA; distributable as APK without Play Store |
| Sunday batch scheduling | No schema changes needed; just batch data entry |
| WhatsApp Business API | Upgrade from Telegram bot (Interakt/WATI) |
| Cover arrangement workflow | Coach requests cover; admin assigns a replacement |
| Leave carry-forward cap | Requires policy decision (see Open Questions) |
| Token blacklist (Redis) | Proper JWT revocation on logout/deactivation |

### Phase 3 — Paid / Long Term

| Feature | Notes |
|---|---|
| iOS App Store (IPA) | Capacitor or PWABuilder; requires $99/year Apple Developer Programme |
| Parent portal | Read-only student attendance and feedback per student |
| Admissions app integration | Live API sync of student data from external admissions app |
| Penalty structure | Automated deductions for late arrivals (see Open Questions) |

---

## 13. Recommendations & Future Plans

### Google Sign-In

**Why:** Coaches already have Google accounts. Passwordless with no email dependency. Better UX than magic links for repeat logins.

**When:** Phase 2, after the magic-link flow is proven stable.

**How:** Add `google-auth-oauthlib` to the backend. Frontend uses Google Identity Services (GIS) JS library. On successful Google token, send to `POST /auth/google` → server verifies the ID token with Google → issues HABA JWT. Coach's `email` field links the Google identity to their account. Magic link remains as a fallback for coaches without Google accounts.

### iOS IPA — Capacitor vs PWABuilder

**PWABuilder** wraps the PWA without code changes and is simpler. **Capacitor** requires wrapping the frontend in a native shell and allows native plugin access. For Phase 3, PWABuilder is recommended first (zero code changes). If native features (camera, NFC) are needed later, migrate to Capacitor.

**Cost:** Apple Developer Programme is $99 USD/year. This is unavoidable for App Store distribution. TestFlight (free, internal testing) is an option before committing to App Store.

### Cover Arrangements

Currently out of scope. The proposed Phase 2 flow: a coach applies for leave and optionally requests a cover. Admin assigns a replacement coach to the affected sessions. The replacement coach sees the session on their schedule. The session's `coach_id` is updated to the replacement; the original `assigned_coach_id` on `Batch` remains unchanged (the batch belongs to the original coach).

### Parent Portal

A Phase 3, read-only portal (separate login, possibly a static link with a student code). Parents see: session dates, present/absent for their child, attendance percentage. Feedback notes remain internal and are not shown to parents. No code changes needed to `StudentAttendance` or `StudentFeedback` — just a new API scope.

### Admissions App Integration

The external admissions app tracks student fees, enrolments, and batch assignments. In Phase 1, admin exports a CSV from that app and imports it into CoachOps. In Phase 2/3, a webhook or scheduled API pull can sync new students and batch changes automatically. The CoachOps data model is already compatible — `Student.batch_id` and `Student.email` can be matched on the external student ID if the admissions app exposes an API.

### Penalty Structure for Late Arrivals

**Current state:** Timing flags are recorded but no automatic deduction is applied. Penalty calculation is TBD (see Open Questions).

**Recommendation:** A graduated penalty structure — e.g. deduct a fixed percentage of the session rate if the coach is late by more than the threshold, with admin able to waive per session. The structure needs to be agreed with the coach team before implementing to avoid disputes. Implement in Phase 2/3 after policy is decided.

### Leave Carry-Forward Cap

**Recommendation:** Cap carry-forward at 3 months (i.e. a coach can accumulate at most 4 unused CLs: 1 current month + 3 carried forward). This prevents indefinite accumulation and simplifies payroll liability. Confirm with academy owner before implementing.

### WhatsApp Business API Upgrade

**Interakt** and **WATI** both offer WhatsApp Business API with a free tier (limited messages). The upgrade from Telegram to WhatsApp is straightforward: replace the Telegram HTTP call with the WhatsApp API call in the notification service. The message templates must be pre-approved by Meta. Plan for 1–2 weeks of template approval time. Recommended when the academy owner prefers WhatsApp and volume justifies the cost.

### Scaling the Backend

Phase 1 uses APScheduler (in-process) on a single Render instance. At scale:
- Replace APScheduler with **Celery** (task queue) + **Redis** (broker). Scheduled jobs become Celery Beat tasks. This allows the backend to scale horizontally without double-firing notifications.
- Add a Redis cache layer for `AppConfig` (avoid a DB hit on every check-in).
- PostgreSQL connection pooling via **PgBouncer** if the connection limit on the free tier is hit.
- Move PDF generation to a Celery task to avoid blocking the API response.

---

## 14. Open Questions

The following items are explicitly unresolved. A builder must get answers to these before implementing the affected feature. Items marked with ⚠️ block implementation of a specific module.

| # | Question | Affects | Decision needed before |
|---|---|---|---|
| 1 | **Casual Leave carry-forward cap:** What is the maximum number of unused CLs a coach can carry forward to the next month? The recommendation is 3 months (max 4 accumulated), but this is a policy decision. | `LeaveBalance.carry_forward_out` calculation, `GET /coaches/{id}/leave-balance` response, payroll liability | Implementing the month-end leave balance rollover job |
| 2 | **Penalty structure for late arrivals:** Should late arrivals and early departures result in a salary deduction? If yes: what is the deduction amount or formula (e.g. flat ₹X per flagged session, or a percentage of session rate)? Should the deduction be automatic or admin-approved per instance? | `SalaryRecord.penalty_deduction`, `AppConfig` penalty config fields, payslip line items | Implementing salary generation (Phase 1 ships with `penalty_deduction = 0` as placeholder) |
| 3 | **Advance/loan repayment schedule:** When admin records an advance, how is the monthly repayment amount determined? Options: (a) fixed monthly amount set by admin at time of advance recording; (b) full balance deducted in the next salary cycle; (c) admin sets repayment amount per month manually. Option (a) is recommended — admin enters `monthly_repayment_amount` when recording the advance, and the system deducts it automatically each month until settled. | `Advance` model (add `monthly_repayment_amount` field), `AdvanceRepayment` creation logic in salary generation | Implementing `POST /admin/advances` and salary generation |
| 4 | **Minimum session duration per batch:** The PRD defaults to 45 minutes (global config in `AppConfig`). Do individual batches need a per-batch override? For example, if a warm-up batch is legitimately shorter than 45 minutes. The brief says "depends on batches assigned" — confirm whether a global default of 45 min is sufficient for Phase 1 or if per-batch threshold is required. | `Batch` model (add `min_session_duration_minutes` column?), `is_short_session` flag logic | Implementing session check-out flagging |
| 5 | **Admin email addresses:** Which email addresses belong to the two admin accounts? These must be seeded in the database (or entered via the first-run setup) since admins also log in via magic link. No admin can be created via the app unless a first admin already exists. How is the initial admin account created? Recommended: a `POST /admin/setup` endpoint protected by an `ADMIN_SETUP_SECRET` env var, callable only once. | Initial deployment, admin onboarding | First deployment |
| 6 | **Session scheduling source of truth:** Sessions are matched to `Batch` records based on `days_of_week` + `start_time`. Should the system auto-create `Session` records daily (via a scheduler job), or should a `Session` be created on demand when a coach checks in? Option A (auto-create) means admin can see upcoming sessions and assign extra sessions in advance. Option B (on-demand) is simpler but admin cannot see a session until a coach checks in. Recommendation: Option A — daily scheduler job creates sessions for all active batches at midnight IST. | `Session` creation logic, scheduler jobs, admin dashboard ("today's schedule") | Implementing check-in flow and admin dashboard |
| 7 | **Batch timezone:** Times in `Batch.start_time` and `Batch.end_time` are stored as `TIME`. All timing flag calculations compare these against `server_timestamp` (UTC). The academy is in IST (UTC+5:30). The backend must convert server UTC timestamps to IST before comparing with batch times. Confirm: is the server always in UTC? If hosted on Render, yes. All time comparisons must use `pytz` or `zoneinfo` with `Asia/Kolkata`. | Timing flag calculation in `sessions_router.py`, scheduler job timing | Any session timing feature |
| 8 | **Student batch history:** When a student is reassigned to a different batch, should the system retain a history of their previous batch assignments (e.g. for cross-batch attendance reporting)? In Phase 1, only the current `batch_id` is stored on `Student`. Historical records are inferred from `Session.batch_id` on existing `StudentAttendance` rows. Confirm this is sufficient. | `Student` model, attendance summary queries | Implementing student reassignment and reporting |
| 9 | **Payslip storage:** Where are PDF payslips stored? Options: (a) server filesystem (Render persistent disk — available on paid plan); (b) Cloudflare R2 (free tier, 10 GB); (c) generated on-demand every time (no storage needed, but slower). For Phase 1 on free tier, option (c) is simplest. Confirm preferred approach. | `SalaryRecord.payslip_pdf_path`, PDF generation endpoint | Implementing `GET /salary/{year}/{month}/payslip` |
| 10 | **Coach code format:** The existing system uses `coach_code` (e.g. `HABA001`). Is this code manually assigned by admin when creating a coach, or auto-generated? Confirm format and whether it must remain the primary human-readable coach identifier. | `POST /admin/coaches` — is `coach_code` required or auto-generated? | Implementing coach creation |

---

*End of HABA CoachOps PRD v1.0*
