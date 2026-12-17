# HABA CoachOps — Product Requirements Document

| Field | Value |
|---|---|
| **Title** | HABA CoachOps PWA |
| **Version** | 1.3 |
| **Date** | 2025-07-16 |
| **Author** | Hrutvik Ambekar |
| **Status** | Draft |
| **Repo** | https://github.com/HA-BA-2026/HABA-CoachOps |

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

**HABA CoachOps** is a Progressive Web App (PWA) built for the coaches of Hrutvik Ambekar Badminton Academy (HABA). It replaces ad-hoc WhatsApp messages and manual spreadsheets with a single, mobile-first tool that handles every operational touchpoint in a coach's day: a single geofenced daily check-in and check-out, student attendance marking per batch, leave applications, and salary transparency.

The academy currently runs 120+ students across 6 back-to-back one-hour batches (2 morning, 4 evening) five days a week, with Sunday batches planned. Coaches manage groups, not individuals. A coach can take up to 4 batches back-to-back in a day; each batch generates one session record when the coach submits student attendance. The Commissioner — Hrutvik Ambekar, who is both the developer and primary admin — receives real-time alerts via Telegram when coaches check in, check out, or submit a leave application. The academy owner is the second alert recipient.

CoachOps is built on top of the existing HABA attendance backend (FastAPI + SQLAlchemy + PostgreSQL). It extends that backend without breaking any existing endpoints. Phase 1 ships as a PWA. Android APK wrapping via Bubblewrap is a near-term Phase 2 option. iOS App Store distribution is deferred to a paid Phase 3.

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
| Attendance data completeness | ≥ 95 % of scheduled batches have a submitted attendance record for each day they run |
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
| A2 | The academy location (latitude/longitude) is fixed and known. The geofence centre is **18.5815171, 73.7757071** (HABA Badminton Court, Pune). It is stored in AppConfig (seeded from env vars HABA_LATITUDE and HABA_LONGITUDE) and editable by admin at runtime. |
| A3 | Each batch is exactly 1 hour long. No batch is shorter or longer than 60 minutes. |
| A4 | A coach performs a **single daily check-in** when they physically arrive at the academy and a **single daily check-out** when they leave at the end of their last batch. Check-in is not tied to any specific batch. A coach can take up to 4 back-to-back one-hour batches in a day; each batch generates one session record when the coach submits student attendance for it. Break tracking between batches is deferred to Phase 2. |
| A5 | Regular sessions and extra sessions pay the same per-session rate. The distinction matters only for payslip line-item transparency. Session count for salary purposes is derived from submitted attendance records, not from check-in/out events. |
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

**Home screen layout:**
- **Top section:** Welcome greeting + today's date.
- **CHECK IN button** (geofenced). After successful check-in, button changes to "Checked In ✓ [HH:MM]". A **CHECK OUT** button appears below it.
- **Coach attendance summary:** Stat cards — this month's sessions completed, leaves taken, leave balance.
- **Batch cards:** Each of today's assigned batches as a card (batch time + student count). Tapping opens the attendance marking screen for that batch.
- **Cover a batch button:** To pick up an unassigned batch for today.
- **Leave section:** Completely hidden in Phase 1 (not greyed out — absent from the UI).
- **Payslips section:** Completely hidden in Phase 1.

**Capabilities:**
- Authenticate via email magic link.
- Check in (once daily, geofenced) on arrival at the academy and check out on departure.
- View their assigned batches and the student roster per batch.
- Mark each student present or absent for each batch, with optional late-arrival time, any time before midnight of that day.
- Pick up an ad-hoc batch (cover) for today if needed.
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

Phase 1 uses an email magic-link flow. Only emails that exist in the `Coach` table (the allowlist) can receive a magic link. Any other email gets the same neutral response ("If that email is registered, a link has been sent.") but no link is actually sent — preventing both enumeration and unauthorised access. A coach enters their email; the server sends a one-time-use signed link; the coach taps the link; the server validates the token and issues a JWT; the coach is logged in. No password is ever set or stored.

The existing `/auth/login` (coach_code + PIN) endpoint remains intact for backward compatibility with any existing integrations. All new CoachOps screens use the magic-link flow exclusively.

All login attempts are logged: email, timestamp, success/fail.

#### User Stories

- As a coach, I want to log in by just entering my email, so that I never have to remember a password.
- As a coach, I want my session to last all day without re-logging in, so that I am not interrupted mid-session.
- As an admin, I want to disable a coach's account immediately, so that a departed coach loses access within seconds.
- As an admin, I want to trigger a new magic link for a coach who is locked out, so that I can resolve access issues without touching a database.

#### Acceptance Criteria

| # | Criterion |
|---|---|
| AC-AUTH-1 | The login screen has a single email input and a "Send login link" button. No password field. |
| AC-AUTH-2 | Submitting an email that is not in the allowlist returns the same neutral response (`{"message": "If that email is registered, a link has been sent."}`) but no magic link is sent. This prevents user enumeration. For registered emails, the link is sent within 10 seconds. |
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

- Coach enters an email not in the allowlist → silent success response (no link sent, no enumeration).
- Coach clicks the magic link after 15 minutes → HTTP 401, friendly error page ("Link expired. Request a new one.").
- Coach clicks the magic link twice within the validity window → first click succeeds; second click returns 401.
- Coach's email client rewraps the URL and breaks it → the token is a URL-safe base64 string; the URL should not contain characters that break line-wrapping. Use `secrets.token_urlsafe(32)` in Python.
- Multiple magic-link requests from same email within rate-limit window → each new request invalidates the previous token for that coach (only one valid token per coach at a time).
- All login attempts (email, timestamp, success/fail) are recorded in `AuditLog`.

---

### 5.2 Attendance & Sessions

#### Description

A coach performs a **single check-in per day** when they physically arrive at the academy, and a **single check-out per day** when they leave at the end of their last batch. Check-in and check-out are geofenced and fire Telegram notifications immediately.

Check-in is not tied to any specific batch or session start time. A coach who takes 4 back-to-back batches in a day has one check-in event and one check-out event for the day. Each batch generates its own session record when the coach submits student attendance for that batch. Session count (for salary purposes) is therefore derived from submitted attendance records, not from check-in/out events.

The 60-minute flag thresholds apply only to admin visibility. No flag or error is shown to the coach.

The `client_event_id` idempotency pattern from the existing `Attendance` model is carried forward to all new session events.

#### Session Types

| Type | Description | Pay |
|---|---|---|
| Regular | A normally scheduled batch on the weekly timetable | Per-session rate |
| Extra | An additional session outside the normal schedule (e.g. a makeup class, tournament prep) | Same per-session rate |

Both types appear as separate line items on the payslip.

#### User Stories

- As a coach, I want to check in with one tap when I arrive at the academy, so that my attendance is recorded accurately.
- As a coach, I want to check out with one tap when I leave, so that my departure is recorded accurately.
- As a coach, I want to submit a correction request if I forgot to check in or the app failed, so that my record is accurate even when technology lets me down.
- As an admin, I want to see early check-in and late check-out flags on the dashboard, so that I can identify patterns without manually reviewing timestamps.
- As an admin, I want to configure timing thresholds and geofence radius at runtime, so that I can tune the system without a code deploy.

#### Acceptance Criteria

| # | Criterion |
|---|---|
| AC-SESS-1 | A coach can initiate check-in only when their device reports a location within `AppConfig.geofence_radius` metres of the academy and `AppConfig.max_location_accuracy` accuracy threshold is met. |
| AC-SESS-2 | The server computes `distance_from_haba` using `geo.distance_metres` with the lat/lon from `AppConfig`. Client-supplied distance is never trusted. |
| AC-SESS-3 | Each check-in and check-out request includes a `client_event_id` (UUID v4, generated client-side). The server checks `CoachDailyCheckIn.client_event_id` before inserting; a duplicate returns the existing record (idempotent, HTTP 200). |
| AC-SESS-4 | `server_timestamp` is set by the server at the moment of DB insert. `client_timestamp` is stored for diagnostics only. |
| AC-SESS-5 | A `CoachDailyCheckIn` record is created on check-in (`status = checked_in`). On check-out, `checkout_time` is set and `status = checked_out`. |
| AC-SESS-6 | A session record (`Session`) is created when the coach submits student attendance for a batch, not on check-in. The `Session.status` is set to `completed` immediately on attendance submission. |
| AC-SESS-7 | Early check-in flag: if `checkin_time < (coach's first scheduled batch start_time − 60 minutes)`, the `CoachDailyCheckIn.is_early_checkin` flag is set to `true`. This is visible to admin only — no message is shown to the coach. |
| AC-SESS-8 | Late check-out flag: if `checkout_time > (coach's last scheduled batch end_time + 60 minutes)`, the `CoachDailyCheckIn.is_late_checkout` flag is set to `true`. This is visible to admin only. |
| AC-SESS-9 | A coach cannot perform a second check-in on the same calendar day. The server returns HTTP 409 (`{"detail": "Already checked in today"}`). |
| AC-SESS-10 | On the home screen, the **CHECK IN** button is shown when the coach has not checked in. After a successful check-in, the button changes to **Checked In ✓ [HH:MM]** and a **CHECK OUT** button appears below it. |
| AC-SESS-11 | Offline: check-in and check-out events are written to `SessionEventQueue` in IndexedDB when the network is unavailable. A "pending sync" badge is shown. On reconnect the queue is replayed FIFO. The server idempotency key prevents duplicates. |
| AC-SESS-12 | A coach can submit a retroactive correction request via `POST /sessions/corrections` with `correction_type` and a free-text `reason`. The record is not modified until an admin approves. |
| AC-SESS-13 | Approved corrections set `CoachDailyCheckIn.is_manual_correction = true`. The approving admin and timestamp are recorded. |
| AC-SESS-14 | Sessions where the coach is marked as on approved leave are excluded from salary calculation automatically. |
| AC-SESS-15 | Minimum session duration flag: if the elapsed time between CoachDailyCheckIn.checkin_time and CoachDailyCheckIn.checkout_time divided by the number of sessions submitted that day is less than 60 minutes per session, the system sets a CoachDailyCheckIn.short_session_flag = true. This is surfaced on the admin flags dashboard. The session is NOT auto-rejected — admin reviews manually. |

#### Early/Late Flag Logic

```
early_checkin  = checkin_time  < (first_batch.start_time − 60 minutes)
late_checkout  = checkout_time > (last_batch.end_time  + 60 minutes)
```

Both flags are booleans stored on `CoachDailyCheckIn`. They are surfaced on the admin's early check-in / late check-out flags dashboard.

#### Edge Cases

- Coach checks in but never checks out (app crash, phone died): `CoachDailyCheckIn.status` remains `checked_in`. Admin sees it on the flags dashboard. Coach submits a retroactive correction for missed check-out.
- Coach checks in outside geofence: server returns `outside_geofence`. No record is created. Coach sees: "You appear to be outside the academy. Move closer and try again."
- GPS accuracy worse than `max_location_accuracy`: server returns `accuracy_insufficient`. No record created. Coach sees: "GPS accuracy too low (Xm). Wait for a better signal."
- Duplicate `client_event_id`: server returns the existing event result with HTTP 200. No new DB row created.
- Clock skew between client and server: `client_timestamp` is stored but `server_timestamp` is authoritative for all business logic.

---

### 5.3 Student Management

#### Description

Coaches see their assigned batches as cards on the home screen. Tapping a batch card opens the attendance marking screen for that batch. During or after any batch, the coach marks each student present or absent (with optional late-arrival time). There is no timer or session-start prerequisite — the coach can mark attendance any time during the day.

**Hard cutoff:** Attendance must be submitted before midnight of that day. After midnight, it becomes a retroactive correction request requiring admin approval.

Submitting attendance for a batch IS the session record for that batch. No prior check-in to that batch is required.

Ad-hoc coverage (Cover a batch): coaches can also pick up an unassigned batch for the day via the **Cover a batch** button.

Admin manages all student records through the admin portal. Students are added manually or via CSV import. No live integration with the external admissions app in Phase 1.

#### User Stories

- As a coach, I want to see today's assigned batch cards at a glance, so that I can quickly open the attendance screen for each batch.
- As a coach, I want to mark attendance any time during the day without a timer, so that parent conversations or on-court situations do not block me from submitting.
- As a coach, I want to bulk-mark all students present and then uncheck the absent ones, so that attendance marking takes less than a minute for a full batch.
- As a coach, I want to mark a student as late with a specific time, so that there is an accurate remark on record.
- As a coach, I want to cover an unassigned batch today by picking it from a list, so that the session is recorded under my name without admin intervention.
- As an admin, I want to see covered batches flagged in the dashboard, so that I know when substitutions have occurred.
- As an admin, I want to add students to a batch from the admin portal, so that the student list is accurate from day one.
- As an admin, I want to import students from a CSV file, so that I do not have to enter 120+ students manually.

#### Acceptance Criteria

| # | Criterion |
|---|---|
| AC-STU-1 | The coach home screen shows today's assigned batches as cards (batch time + student count). Tapping a card opens the attendance marking screen for that batch. |
| AC-STU-2 | The attendance marking screen shows the student roster with **P** (Present) and **A** (Absent) toggles for each student. All students start as absent (default). |
| AC-STU-3 | A "Mark all present" button at the top of the roster sets all students to present. The coach then unchecks the absentees. |
| AC-STU-4 | A **Cover a batch** button on the home screen shows all batches for today that (a) have no attendance submitted yet, and (b) are not the coach's own assigned batches. The coach picks a batch, marks attendance, and submits. The submission is recorded as a cover assignment with `is_cover = true` and the original `assigned_coach_id` retained. |
| AC-STU-5 | Attendance can be submitted any time before midnight of the same calendar day. After midnight, the submission is blocked; the coach must submit a retroactive correction request instead. |
| AC-STU-6 | Submitting attendance for a batch creates (or upserts) the `Session` record for that batch on that date, with `status = completed`. No prior check-in to the batch is required. |
| AC-STU-7 | Each `POST /attendance/submit` accepts: `batch_id`, `session_type`, optional `court_number`, and an array of `{student_id, is_present, arrived_late_at?}` pairs. The request is idempotent — re-submitting overwrites existing student attendance records. |
| AC-STU-8 | On the attendance screen, if a student is marked **Absent**, a **Mark Late** button appears. Tapping it opens a time-picker (HH:MM). Submitting records `StudentAttendance.arrived_late_at` and generates the remark: `"[Student name] arrived late at HH:MM for [batch start time] session."` stored in `StudentAttendance.late_arrival_remark`. |
| AC-STU-9 | Once submitted, **Present** students are locked — their status cannot be changed. **Absent** students can have **Mark Late** added after submission, changing them to late-present. An absent student cannot be retroactively flipped to fully Present after submission — only to late-present via **Mark Late**. |
| AC-STU-10 | Submission flow: coach taps **Submit** → sees a confirmation summary → taps **Confirm** → submission recorded. App shows "Attendance submitted for [batch name]". |
| AC-STU-11 | A coach can add a free-text feedback note per student per session (`POST /sessions/{session_id}/students/{student_id}/feedback`). Notes are limited to 500 characters. Notes are editable until end of the same calendar day. |
| AC-STU-12 | A coach can view a student's attendance summary: sessions scheduled, sessions attended, attendance percentage. |
| AC-STU-13 | Admin can create a student (`POST /admin/students`) with: name, email (optional), phone (optional), batch_id. |
| AC-STU-14 | Admin can import students from a CSV file. Required columns: `name`, `batch_name`. Optional: `email`, `phone`. Rows with unknown `batch_name` are rejected with a row-level error; the rest import. |
| AC-STU-15 | Admin can reassign a student to a different batch (`PUT /admin/students/{id}`). Existing attendance records are not affected. |
| AC-STU-16 | Admin can deactivate a student. Inactive students do not appear on the coach's roster. |
| AC-STU-17 | Admin can see covered batches flagged in the dashboard (cover assignment log). |
| AC-STU-18 | Feedback notes are not visible to parents in Phase 1. |

#### Edge Cases

- Coach tries to submit attendance after midnight: blocked (HTTP 400, "Submission deadline passed. Submit a correction request instead.").
- Coach picks a cover batch that already has attendance submitted by another coach: that batch does not appear in the cover list (filtered out server-side).
- Feedback note submitted offline: queued in IndexedDB and synced on reconnect.
- CSV import with duplicate student names in same batch: importer creates both records. Admin resolves manually.
- Student moved between batches mid-month: historical attendance records retain the original `batch_id` on the `Session`. Only future sessions use the new batch.

---

### 5.4 Leave & Breaks

#### Description

HABA offers one type of paid leave: Casual Leave (CL), at a rate of 1 CL per month per coach. All other leave is unpaid. No carry-forward in Phase 1 — the balance resets to 1 at the start of each month. Carry-forward is deferred to a future phase (see §12 Phase 2). Coaches apply for leave via the app; admin approves or rejects from the admin dashboard.

> **Break tracking** between batches is **not in Phase 1 scope**. It is deferred to Phase 2. See Section 12 (Phased Rollout Plan).

#### Leave Types

| Type | Paid? | Accrual | Notes |
|---|---|---|---|
| Casual Leave (CL) | Yes | 1 per month | No carry-forward in Phase 1. Balance resets to 1 at the start of each month. The data model stores a `carried_forward` field on `LeaveBalance` so carry-forward can be activated in a future phase without a schema migration. |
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
| AC-LEAVE-6 | The leave balance widget on the coach dashboard shows: "Casual Leave: X remaining" (carry-forward display is deferred to the phase when carry-forward is activated). |
| AC-LEAVE-7 | At the start of each calendar month, `LeaveBalance` is updated: `casual_leaves_earned = 1`, `carry_forward_in = 0` (Phase 1: no carry-forward). The `carried_forward` field is stored on the balance record for future activation. When carry-forward is activated in a future phase, this logic will set `carry_forward_in` = previous month's `carry_forward_out`, subject to a configurable cap. |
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

penalty_deduction = sum of per-session penalty deductions (see Penalty Rules below)
                     — enforcement is off by default in Phase 1 (admin-activatable)

net_pay = gross_pay
        − unpaid_leave_deduction
        − penalty_deduction
        − loan_deduction  (full advance amount deducted from next month's salary in one lump sum — Option A)
```

#### Penalty Rules (Phase 1 — enforcement off by default)

Late-arrival penalty applies to individual session pay based on how late the coach checked in relative to the batch start time (e.g. 7:00 AM batch, check-in at 7:12 AM = 12 minutes late).

| Late by | Deduction |
|---|---|
| 10–19 minutes | 20% of that session's pay |
| 20+ minutes | 50% of that session's pay |

**Configuration:** Thresholds and percentages are stored in a `penalty_rules` table (or in `app_config`) and are configurable by admin from the admin portal — they are **not hard-coded**.

**Admin override:** Admin can override the deduction for any individual session (manual edit, with a mandatory reason field stored in `SessionPenalty.override_reason`).

**Activation:** Penalty enforcement is off by default in Phase 1. Admin can toggle it globally via the config screen (`AppConfig.penalty_enforcement_enabled`). When off, `penalty_deduction` is always 0 on generated payslips. The data model and backend logic are built in Phase 1 so the feature can be switched on without a code deploy.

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
| AC-SAL-7 | `GET /salary/{year}/{month}/payslip` returns a PDF. The payslip contains: coach name, coach_code, month/year, session_rate, regular_sessions_count, extra_sessions_count, gross_pay, unpaid_leave_deduction (with session count), penalty_deduction (per-session breakdown: session date, minutes late, deduction amount, override flag and reason if applicable), loan_deduction (advance reference), net_pay, payment status. |
| AC-SAL-8 | Payslips are generated server-side (WeasyPrint or ReportLab). The PDF path is stored in `SalaryRecord.payslip_pdf_path`. Re-requesting the same payslip returns the cached PDF unless the salary record has been edited since generation. |
| AC-SAL-9 | Admin can record an advance: `POST /admin/advances` with coach_id, amount, reason, recorded_at. This creates an `Advance` record. |
| AC-SAL-10 | At salary generation, the system creates `AdvanceRepayment` records per the repayment schedule. Option A: the full advance amount is deducted from the next month's salary in one lump sum. At salary generation, the system creates one AdvanceRepayment record for the full outstanding balance. The sum of `AdvanceRepayment.amount_deducted` for a given month becomes `SalaryRecord.loan_deduction`. |
| AC-SAL-11 | The advance/loan balance is visible on the coach dashboard: "Outstanding advance: ₹X". |
| AC-SAL-12 | A published payslip cannot be regenerated without an explicit admin action ("Revoke and Regenerate"). This action is logged in `AuditLog`. |
| AC-SAL-13 | The salary cycle is 1st to last day of the calendar month. Only sessions in `status = completed` or `corrected` contribute to salary. Admin can include sessions marked via session override (`is_manual_correction = true`). |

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
| Session reminder | 15 min before coach's first scheduled batch start | "Batch [name] starts in 15 minutes. Head to the academy." |
| Unsubmitted attendance reminder | 9 PM, if any assigned batch has no attendance submitted | "You have unsubmitted attendance for [batch name]. Submit before midnight." |
| Checkout reminder | 9 PM, if no check-out recorded yet | "You haven't checked out yet. Please check out or it will be flagged." |
| Leave approved | Immediate on admin decision | "Your leave request for [date] has been approved." |
| Leave rejected | Immediate on admin decision | "Your leave request for [date] was rejected. Reason: [comment]." |
| Salary slip ready | On admin publish | "Your salary slip for [month] is ready. Tap to view." |

#### Telegram Bot Notifications (Admin × 2)

**Bot:** HABACoachOpsBot  
**Group:** HABA Ops Alerts  
**Group chat ID:** -1005701164518 (stored in TELEGRAM_CHAT_ID env var and AppConfig.telegram_chat_id)  
**Bot token:** stored in TELEGRAM_BOT_TOKEN env var — never hard-coded.

| Trigger | Message Template |
|---|---|
| Coach check-in (daily) | `✅ [Coach Name] checked in at [HH:MM IST] — [Academy Name]` |
| Coach check-out (daily) | `🔴 [Coach Name] checked out at [HH:MM IST] — [Academy Name]` |
| Leave application submitted | `📋 [Coach Name] applied for leave on [date]. Reason: [reason]. Awaiting approval.` |

> Note: the previous check-out template used 🏁. The final format above is authoritative.

#### Technical Spec

- **Web Push:** VAPID keys stored as env vars (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`). Push subscriptions stored in `PushSubscription` table (a child of `Notification`; see Section 7). The `/notifications/push-subscribe` endpoint saves the subscription object returned by `PushManager.subscribe()`.
- **Telegram:** Bot name: HABACoachOpsBot. The bot token is stored as TELEGRAM_BOT_TOKEN env var. The group name is "HABA Ops Alerts" (supergroup chat ID: -1005701164518). The chat ID is stored as TELEGRAM_CHAT_ID env var (also editable via AppConfig.telegram_chat_id). Both values are seeded from env vars and must never be hard-coded. The backend sends messages via POST https://api.telegram.org/bot{token}/sendMessage.
- **Scheduler:** APScheduler (in-process, `BackgroundScheduler`) is used in Phase 1 for session reminders, unsubmitted-attendance reminders, and checkout reminders. It queries on a periodic basis (every 1 minute). Celery + Redis is the Phase 2 upgrade path for reliability at scale.

#### Acceptance Criteria

| # | Criterion |
|---|---|
| AC-NOTIF-1 | A push subscription is saved when the coach accepts the browser's push permission prompt, triggered on first login. |
| AC-NOTIF-2 | Session reminder push fires ≤ 2 min late (i.e. within the 1-minute scheduler tick window). |
| AC-NOTIF-3 | Unsubmitted attendance reminder fires at 9 PM IST if any assigned batch for today has no submitted attendance record. |
| AC-NOTIF-4 | Checkout reminder fires at 9 PM IST if no `CoachDailyCheckIn.checkout_time` exists for today for the coach. |
| AC-NOTIF-5 | Telegram messages fire within 30 seconds of the triggering event (check-in, check-out, leave submission). |
| AC-NOTIF-6 | All push notifications are stored in the `Notification` table so coaches can see notification history in-app. |
| AC-NOTIF-7 | Coach can mark notifications as read (`PUT /notifications/{id}/read`). Unread count is shown as a badge on the notification bell icon. |
| AC-NOTIF-8 | Telegram bot token and chat ID are configurable via `AppConfig` without a code deploy. |
| AC-NOTIF-9 | If the Telegram send fails (network error, invalid token), the error is logged to `AuditLog` and retried once after 30 seconds. |

#### Edge Cases

- Coach denies push permission: the app continues to function. In-app notification history still works. A banner prompts the coach to enable push in browser settings.
- Coach's device is offline when push fires: the browser queues the push; it is delivered when the device comes online (browser-managed).
- Both admins leave the Telegram group: messages fail silently (logged). Admin must update `telegram_chat_id` via the config screen.

### 5.7 Admin Portal

#### Description

The admin portal is part of the same PWA, displayed when the authenticated user has `role = admin`. The admin portal is fully responsive — it adapts from a mobile layout to a desktop layout. The bottom navigation bar changes to show admin-specific tabs.

#### Admin Dashboard

The dashboard is the first screen an admin sees after login. It shows:

- **Today's check-in status** — a card per active coach showing: name, assigned batches today, check-in status (checked-in / not yet / on leave).
- **Pending leave requests** — count badge; tap to go to the leave management screen.
- **Pending correction requests** — count badge; tap to go to the corrections screen.
- **Early check-in / late check-out flags** — count of `CoachDailyCheckIn` records flagged today; tap to go to the flags dashboard.
- **Cover assignment log** — count of batches covered by non-assigned coaches today.

#### Coach Management

| Action | Endpoint | Notes |
|---|---|---|
| Create coach | `POST /admin/coaches` | Fields: name, email, coach_code, session_rate, role (coach/admin) |
| Edit coach | `PUT /admin/coaches/{id}` | All fields editable. Rate change takes effect next month. |
| Deactivate coach | `DELETE /admin/coaches/{id}` | Sets `status = inactive`. Soft delete only. |
| View all coaches | `GET /admin/coaches` | — |

#### Student Management

| Action | Endpoint | Notes |
|---|---|---|
| Create student | `POST /admin/students` | name, email (opt), phone (opt), batch_id |
| Edit student | `PUT /admin/students/{id}` | — |
| Deactivate student | `PUT /admin/students/{id}` with `is_active: false` | — |
| Import CSV | `POST /admin/students/import` | See AC-STU-14 |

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

#### Cover Assignment Log

Admin sees all cover submissions (batches marked with `is_cover = true`) with: cover coach name, original assigned coach, batch name, date, submission time. Filterable by date range.

#### Early Check-In / Late Check-Out Flags Dashboard

Admin sees all `CoachDailyCheckIn` records where `is_early_checkin = true` or `is_late_checkout = true`, with coach name, check-in time, check-out time, and the threshold comparison. Filterable by date range.

#### Notification Log (Telegram)

Admin can view a log of all Telegram messages sent: timestamp, recipient chat, message text, delivery status (success / failed). Filterable by date.

#### Session Override

Admin can manually mark a session as completed for a coach (e.g. if the coach forgot to submit attendance and the midnight deadline passed). Creates or updates the `Session` record with `is_manual_correction = true`.

#### Coach Performance View

Admin can select a date range and see per-coach metrics: sessions completed, attendance rate (sessions completed vs scheduled), leave count. Exportable as CSV.

#### Config Screen

Admin-editable `AppConfig` fields:

| Field | Description | Default |
|---|---|---|
| `haba_latitude` | Geofence centre latitude | 18.5815171 (from env HABA_LATITUDE) |
| `haba_longitude` | Geofence centre longitude | 73.7757071 (from env HABA_LONGITUDE) |
| `geofence_radius` | Geofence radius in metres | 100 |
| `max_location_accuracy` | Max GPS accuracy threshold in metres | 50 |
| `early_checkin_threshold_minutes` | Early check-in flag threshold (minutes before first batch) | 60 |
| `late_checkout_threshold_minutes` | Late check-out flag threshold (minutes after last batch) | 60 |
| `magic_link_expiry_minutes` | Magic link validity | 15 |
| `session_reminder_minutes` | Pre-session push reminder offset | 15 |
| `eod_reminder_hour` | Hour (IST) for end-of-day reminders | 21 (9 PM) |
| `telegram_bot_token` | Telegram bot token | null |
| `telegram_chat_id` | Telegram group chat ID | null |
| `penalty_enforcement_enabled` | Globally activate/deactivate penalty deductions | false |
| `penalty_late_threshold_1_minutes` | Minutes late for first penalty tier | 10 |
| `penalty_late_threshold_1_pct` | Deduction percentage for first tier | 20 |
| `penalty_late_threshold_2_minutes` | Minutes late for second penalty tier | 20 |
| `penalty_late_threshold_2_pct` | Deduction percentage for second tier | 50 |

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

### Flow 2 — Daily Check-In (Online)

1. Coach arrives at the academy. They open the app. The home screen shows the **CHECK IN** button.
2. Coach taps **CHECK IN**. The browser requests geolocation permission (once; cached thereafter).
3. App receives lat/lon + accuracy from the browser Geolocation API.
4. App generates a UUID v4 as `client_event_id` and stores it in `localStorage` (for idempotency on retry).
5. App calls `POST /checkin/daily` with `{latitude, longitude, accuracy, client_event_id, client_timestamp}`.
6. Server: validates JWT → checks idempotency → checks accuracy → runs Haversine → checks for duplicate daily check-in for today → creates `CoachDailyCheckIn` (status `checked_in`) → computes early check-in flag → logs to `AuditLog` → fires Telegram notification to admins.
7. Server returns `{success: true, checkin_id, server_timestamp, distance_meters, is_early_checkin}`.
8. App: the **CHECK IN** button changes to **Checked In ✓ [HH:MM]**. A **CHECK OUT** button appears below it.
9. If `is_early_checkin = true`, no message is shown to the coach. Admin sees the flag on their dashboard.

---

### Flow 3 — Daily Check-In (Offline → Sync)

1. Coach arrives at the academy; network is unavailable.
2. Coach taps **CHECK IN**. The app detects no network.
3. App gets geolocation, generates `client_event_id`, writes the event to `SessionEventQueue` in IndexedDB with `sync_status = pending`.
4. App shows the active session card with a "⚡ Pending sync" badge.
5. When the network becomes available, the Service Worker fires a background `sync` event (or the app foregrounds and detects connectivity).
6. App replays the queue FIFO: calls `POST /sessions/check-in` for each pending event.
7. Server processes normally (idempotency key prevents duplicates if the network was intermittent).
8. App updates the queued event's `sync_status = synced` and removes the badge.
9. If the server returns a geofence failure for a queued event, the app shows a persistent error card: "Check-in at [time] failed: outside geofence. Submit a correction?"

---

### Flow 4 — Daily Check-Out

1. Coach finishes their last batch for the day. They tap **CHECK OUT** on the home screen.
2. App gets fresh geolocation.
3. App generates a new `client_event_id` and calls `POST /checkin/daily/checkout` with `{checkin_id, latitude, longitude, accuracy, client_event_id, client_timestamp}`.
4. Server: validates JWT → idempotency check → geofence check → computes late check-out flag → sets `CoachDailyCheckIn.checkout_time` and `status = checked_out` → fires Telegram notification to admins.
5. App shows the home screen with **Checked Out ✓ [HH:MM]** in place of the check-out button.
6. If `is_late_checkout = true`, no message is shown to the coach. Admin sees the flag on their dashboard.

---

### Flow 5 — Break Tracking (Phase 2)

Break start/end tracking between batches is deferred to Phase 2. This flow will be documented when Phase 2 is scoped.

---

### Flow 6 — Marking Student Attendance (Assigned Batch)

1. Coach taps a batch card on the home screen (e.g. "7:00 AM – Batch A").
2. App opens the attendance marking screen. The batch is pre-selected. An optional **Court Number** field is shown.
3. App loads the student roster via `GET /batches/{batch_id}/students`.
4. All students show as absent (grey toggle).
5. Coach taps **Mark all present** — all toggles flip to green.
6. Coach toggles absent students back to grey.
7. For any absent student, a **Mark Late** button is shown. Tapping it opens a time-picker (HH:MM). The coach picks the arrival time and confirms. This sets the student to late-present and generates the remark: "[Student name] arrived late at HH:MM for [batch start time] session."
8. Coach taps **Submit**.
9. App shows a confirmation summary listing present, absent, and late-present counts. Coach taps **Confirm**.
10. App calls `POST /attendance/submit` with `{batch_id, session_type, court_number?, attendance: [{student_id, is_present, arrived_late_at?}]}`.
11. Server: creates or upserts the `Session` record for this batch/date (status `completed`), upserts `StudentAttendance` rows, stores late remarks. Returns `{session_id, saved: N, errors: []}`.
12. App shows "Attendance submitted for [batch name]". Present students are now locked. Absent students can still have **Mark Late** added.

---

### Flow 7 — Cover a Batch

1. Coach taps **Cover a batch** on the home screen.
2. App calls `GET /batches/coverable-today` — returns all today's batches that (a) have no submitted attendance and (b) are not the coach's own assigned batches.
3. App shows the list. Coach taps a batch.
4. App opens the attendance marking screen for that batch (same as Flow 6).
5. Coach marks attendance and submits.
6. App calls `POST /attendance/submit` with `{batch_id, session_type, is_cover: true, attendance: [...]}`.
7. Server records the submission with `Session.is_cover = true` and `Session.cover_coach_id = current_coach.id`. Returns `{session_id, saved: N}`.
8. App shows "Cover attendance submitted for [batch name]". Admin sees this batch flagged in the cover assignment log.

---

### Flow 8 — Submitting a Leave Application (Advance)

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

### Flow 9 — Submitting a Retroactive Correction

1. Coach notices a missing check-in from a past session. They tap **History** in the bottom nav, then find the incomplete session.
2. Coach taps **Submit Correction** on the session card.
3. Correction form: correction_type (missed_check_in / missed_check_out / wrong_time / geofence_failure), requested datetime, reason (required).
4. Coach taps **Submit**.
5. App calls `POST /sessions/corrections` with `{session_id, correction_type, requested_time, reason}`.
6. Server creates a `RetroactiveCorrection` record with `status = pending`. Logs to `AuditLog`.
7. App confirms: "Correction request submitted. Admin will review it."
8. Admin reviews and approves or rejects (Flow 13).

---

### Flow 10 — Viewing Salary Slip and Downloading PDF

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

### Flow 11 — Approving / Rejecting a Leave Request (Admin)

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

### Flow 12 — Generating and Publishing Monthly Payslips (Admin)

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

### Flow 13 — Marking Salary as Credited (Admin)

1. Admin makes the bank transfer to a coach.
2. Admin opens the salary screen, selects the coach and month.
3. Admin taps **Mark as Credited**.
4. App calls `PUT /admin/salary/{coach_id}/{year}/{month}/credit`.
5. Server sets `status = credited`, `credited_at = now()`, `credited_by = admin_id`. Logs to `AuditLog`.
6. Coach's salary screen now shows the green "Salary credited" banner.

---

### Flow 14 — Approving a Retroactive Correction (Admin)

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

A `Session` record represents one batch that was taught on a specific date. It is created when the coach submits student attendance for that batch — not on check-in. `status` is set to `completed` immediately on creation via attendance submission.

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `batch_id` | UUID string | FK → Batch.id, NOT NULL, indexed | — |
| `coach_id` | UUID string | FK → Coach.id, NOT NULL, indexed | Coach who took this session |
| `session_type` | string(10) | NOT NULL | `regular` or `extra` |
| `session_date` | date | NOT NULL | The calendar date this session occurred (IST) |
| `scheduled_start` | datetime | NOT NULL | UTC, derived from Batch + date |
| `scheduled_end` | datetime | NOT NULL | UTC, derived from Batch + date |
| `status` | string(15) | NOT NULL, default `completed` | `completed`, `corrected` |
| `is_cover` | boolean | NOT NULL, default false | True if submitted by a non-assigned cover coach |
| `cover_coach_id` | UUID string | FK → Coach.id, nullable | The cover coach; null if not a cover |
| `court_number` | string(20) | nullable | Optional court number recorded at submission |
| `is_manual_correction` | boolean | NOT NULL, default false | True if created/amended by admin-approved correction |
| `created_at` | datetime | NOT NULL | UTC |
| `updated_at` | datetime | NOT NULL | UTC |

**Unique constraint:** `(batch_id, coach_id, session_date)` — prevents duplicate sessions for the same batch/coach/date.

---

### CoachDailyCheckIn

Records the single daily check-in and check-out for a coach. This is the geofenced attendance record for the day, independent of any specific batch.

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `coach_id` | UUID string | FK → Coach.id, NOT NULL, indexed | — |
| `checkin_date` | date | NOT NULL | Calendar date (IST) |
| `checkin_time` | datetime | NOT NULL | UTC, server timestamp at check-in |
| `checkin_latitude` | float | NOT NULL | — |
| `checkin_longitude` | float | NOT NULL | — |
| `checkin_gps_accuracy` | float | nullable | Metres |
| `checkin_distance_from_haba` | float | nullable | Metres, server-computed |
| `checkin_client_event_id` | UUID string | UNIQUE, NOT NULL | Idempotency key for check-in |
| `checkout_time` | datetime | nullable | UTC, server timestamp at check-out |
| `checkout_latitude` | float | nullable | — |
| `checkout_longitude` | float | nullable | — |
| `checkout_client_event_id` | UUID string | nullable, UNIQUE | Idempotency key for check-out |
| `status` | string(15) | NOT NULL, default `checked_in` | `checked_in`, `checked_out` |
| `is_early_checkin` | boolean | NOT NULL, default false | True if checked in >60 min before first batch |
| `is_late_checkout` | boolean | NOT NULL, default false | True if checked out >60 min after last batch |
| `is_manual_correction` | boolean | NOT NULL, default false | True if amended by admin-approved correction |
| `platform` | string(20) | nullable | `android`, `ios`, `unknown` |
| `app_version` | string(20) | nullable | — |
| `created_at` | datetime | NOT NULL | UTC |
| `updated_at` | datetime | NOT NULL | UTC |

**Unique constraint:** `(coach_id, checkin_date)` — one record per coach per calendar day.

---

### SessionEvent

Retained for the idempotency and audit pattern used by daily check-in/check-out events. Each `CoachDailyCheckIn` has up to two events: `daily_check_in` and `daily_check_out`. Break events (`break_start`, `break_end`) are Phase 2.

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `daily_checkin_id` | UUID string | FK → CoachDailyCheckIn.id, NOT NULL, indexed | — |
| `coach_id` | UUID string | FK → Coach.id, NOT NULL, indexed | Denormalised for fast queries |
| `event_type` | string(20) | NOT NULL | `daily_check_in`, `daily_check_out` |
| `client_event_id` | UUID string | UNIQUE, NOT NULL, indexed | Idempotency key |
| `server_timestamp` | datetime | NOT NULL | UTC, authoritative |
| `client_timestamp` | datetime | nullable | UTC, diagnostic only |
| `latitude` | float | nullable | — |
| `longitude` | float | nullable | — |
| `gps_accuracy` | float | nullable | Metres |
| `distance_from_haba` | float | nullable | Metres, server-computed |
| `platform` | string(20) | nullable | `android`, `ios`, `unknown` |
| `is_in_app_browser` | boolean | NOT NULL, default false | Detected from User-Agent |
| `app_version` | string(20) | nullable | From `Settings.APP_VERSION` |
| `status` | string(30) | NOT NULL | `valid`, `invalid`, `outside_geofence`, `accuracy_insufficient`, `pending_sync` |

**Unique constraint:** `client_event_id` (enforces idempotency).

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

### StudentBatchHistory

Records the full history of a student's batch assignments. A new row is inserted whenever a student is added to or removed from a batch.

| Field | Type | Constraints | Notes |
|---|---|---|
| `id` | UUID string | PK | — |
| `student_id` | UUID string | FK → Student.id, NOT NULL, indexed | — |
| `batch_id` | UUID string | FK → Batch.id, NOT NULL, indexed | — |
| `assigned_at` | datetime | NOT NULL | UTC, when the student was added to this batch |
| `removed_at` | datetime | nullable | UTC, when the student was removed; null if still active |
| `assigned_by` | UUID string | FK → Coach.id, NOT NULL | Admin who made the assignment |

---

### StudentAttendance

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID string | PK | — |
| `session_id` | UUID string | FK → Session.id, NOT NULL, indexed | — |
| `student_id` | UUID string | FK → Student.id, NOT NULL, indexed | — |
| `is_present` | boolean | NOT NULL, default false | True for present or late-present |
| `arrived_late_at` | time | nullable | Time student arrived (IST); set when marked late |
| `late_arrival_remark` | text | nullable | Auto-generated: "[Name] arrived late at HH:MM for [batch time] session." |
| `marked_at` | datetime | nullable | UTC, timestamp of last update |
| `marked_by_coach_id` | UUID string | FK → Coach.id, NOT NULL | — |
| `is_locked` | boolean | NOT NULL, default false | True after submission for present students |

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
| `carried_forward` | integer | NOT NULL, default 0 | Mechanism field: stores the computed carry-forward amount even when carry-forward is inactive. Set to 0 each month in Phase 1. When carry-forward is activated in a future phase, this value is used to populate `carry_forward_in` for the following month's record without a schema migration. |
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
| `penalty_deduction` | decimal(10,2) | NOT NULL, default 0 | Sum of SessionPenalty.amount_deducted for sessions in this month where penalty_enforcement_enabled = true and no override waives the deduction. Zero when enforcement is off. |
| `loan_deduction` | decimal(10,2) | NOT NULL, default 0 | Sum of AdvanceRepayment for this month |
| `net_pay` | decimal(10,2) | NOT NULL | `gross_pay − deductions`, floored at 0 |
| `status` | string(10) | NOT NULL, default `draft` | `draft`, `published`, `credited` |
| `credited_at` | datetime | nullable | UTC |
| `credited_by` | UUID string | FK → Coach.id, nullable | Admin who marked credited |
| `payslip_pdf_path` | string(500) | nullable | Cloudflare R2 object key. PDF uploaded to R2 bucket; signed URL used for download. Env vars: R2_BUCKET_NAME, R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY. |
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

### SessionPenalty

Records per-session late-arrival penalty calculations. Created during salary generation when `AppConfig.penalty_enforcement_enabled = true`.

| Field | Type | Constraints | Notes |
|---|---|---|
| `id` | UUID string | PK | — |
| `session_id` | UUID string | FK → Session.id, NOT NULL, indexed | — |
| `coach_id` | UUID string | FK → Coach.id, NOT NULL, indexed | — |
| `checkin_id` | UUID string | FK → CoachDailyCheckIn.id, NOT NULL | — |
| `minutes_late` | integer | NOT NULL | Minutes between batch start_time and actual checkin_time |
| `deduction_pct` | decimal(5,2) | NOT NULL | Percentage applied (20 or 50) |
| `session_pay` | decimal(10,2) | NOT NULL | session_rate at time of calculation |
| `amount_deducted` | decimal(10,2) | NOT NULL | session_pay × deduction_pct / 100 |
| `is_overridden` | boolean | NOT NULL, default false | True if admin manually waived or changed the deduction |
| `override_reason` | text | nullable | Required when is_overridden = true |
| `overridden_by` | UUID string | FK → Coach.id, nullable | Admin who set the override |
| `overridden_at` | datetime | nullable | UTC |
| `created_at` | datetime | NOT NULL | UTC |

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
| `early_checkin_threshold_minutes` | integer | NOT NULL, default 60 | Early check-in flag threshold (before first batch) |
| `late_checkout_threshold_minutes` | integer | NOT NULL, default 60 | Late check-out flag threshold (after last batch) |
| `magic_link_expiry_minutes` | integer | NOT NULL, default 15 | — |
| `session_reminder_minutes` | integer | NOT NULL, default 15 | Pre-session reminder offset |
| `eod_reminder_hour` | integer | NOT NULL, default 21 | Hour (IST, 0–23) for end-of-day reminders |
| `telegram_bot_token` | string(200) | nullable | — |
| `telegram_chat_id` | string(50) | nullable | — |
| `penalty_enforcement_enabled` | boolean | NOT NULL, default false | Global switch for penalty deduction enforcement |
| `penalty_late_threshold_1_minutes` | integer | NOT NULL, default 10 | First tier: minutes late |
| `penalty_late_threshold_1_pct` | decimal(5,2) | NOT NULL, default 20.0 | First tier: deduction % |
| `penalty_late_threshold_2_minutes` | integer | NOT NULL, default 20 | Second tier: minutes late |
| `penalty_late_threshold_2_pct` | decimal(5,2) | NOT NULL, default 50.0 | Second tier: deduction % |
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

### Domain 2 — Daily Check-In / Check-Out

#### `POST /checkin/daily`
**Auth:** coach JWT  
**Request:**
```json
{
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
  "checkin_id": "UUID string",
  "server_timestamp": "2025-07-14T07:00:06Z",
  "distance_meters": 32.4,
  "is_early_checkin": false,
  "status": "checked_in"
}
```
**Error `409`:** Already checked in today.  
**Error `400`:** Accuracy insufficient or outside geofence (with `status` field indicating the reason).

---

#### `POST /checkin/daily/checkout`
**Auth:** coach JWT  
**Request:**
```json
{
  "checkin_id": "UUID string",
  "latitude": 18.5204,
  "longitude": 73.8567,
  "accuracy": 15.0,
  "client_event_id": "UUID string",
  "client_timestamp": "2025-07-14T17:01:10Z"
}
```
**Response `200`:**
```json
{
  "success": true,
  "checkin_id": "UUID string",
  "server_timestamp": "2025-07-14T17:01:11Z",
  "is_late_checkout": false,
  "status": "checked_out"
}
```

---

#### `GET /checkin/daily`
**Auth:** coach JWT  
**Query params:** `date` (ISO date, optional, defaults to today)  
**Response `200`:** `CoachDailyCheckIn` object for that date, or `404` if none.

---

#### `POST /sessions/corrections`
**Auth:** coach JWT  
**Request:**
```json
{
  "correction_type": "missed_checkin | missed_checkout | wrong_time | geofence_failure",
  "requested_time": "2025-07-14T07:00:00Z",
  "reason": "string (required)",
  "session_id": "UUID string | null"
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

### Domain 3 — Students & Attendance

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

#### `GET /batches/coverable-today`
**Auth:** coach JWT  
**Response `200`:**
```json
{
  "batches": [
    {
      "id": "UUID string",
      "name": "string",
      "start_time": "07:00:00",
      "end_time": "08:00:00",
      "assigned_coach_name": "string | null"
    }
  ]
}
```
**Notes:** Returns batches for today that have no submitted attendance and are not assigned to the requesting coach.

---

#### `POST /attendance/submit`
**Auth:** coach JWT  
**Request:**
```json
{
  "batch_id": "UUID string",
  "session_type": "regular | extra",
  "court_number": "string | null",
  "is_cover": false,
  "attendance": [
    { "student_id": "UUID string", "is_present": true, "arrived_late_at": null },
    { "student_id": "UUID string", "is_present": false, "arrived_late_at": "07:12" }
  ]
}
```
**Response `200`:**
```json
{ "session_id": "UUID string", "saved": 20, "errors": [] }
```
**Notes:** Creates or upserts the `Session` record for `batch_id` on today's date. Idempotent — re-submitting before midnight overwrites existing records. Blocked after midnight (HTTP 400). If `is_cover = true`, records `Session.is_cover = true` and `Session.cover_coach_id = current_coach.id`.

---

#### `POST /attendance/{session_id}/mark-late`
**Auth:** coach JWT  
**Purpose:** Post-submission update — changes an absent student to late-present.  
**Request:**
```json
{
  "student_id": "UUID string",
  "arrived_late_at": "07:15"
}
```
**Response `200`:** Updated `StudentAttendance` object.  
**Error `400`:** Student is already marked present (locked) or session date has passed midnight.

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

#### `GET /admin/cover-log`
**Auth:** admin JWT  
**Query params:** `date_from`, `date_to`, `coach_id` (optional)  
**Response `200`:** Array of `Session` objects where `is_cover = true`, including cover coach name and original assigned coach name.

---

#### `GET /admin/flags/checkin`
**Auth:** admin JWT  
**Query params:** `date_from`, `date_to`, `coach_id` (optional)  
**Response `200`:** Array of `CoachDailyCheckIn` records where `is_early_checkin = true` or `is_late_checkout = true`.

---

#### `POST /admin/sessions/override`
**Auth:** admin JWT  
**Request:**
```json
{
  "coach_id": "UUID string",
  "batch_id": "UUID string",
  "session_date": "2025-07-14",
  "session_type": "regular | extra",
  "reason": "string (required)"
}
```
**Response `201`:** Created or updated `Session` object with `is_manual_correction = true`.

---

#### `GET /admin/coaches/performance`
**Auth:** admin JWT  
**Query params:** `date_from`, `date_to`, `coach_id` (optional), `format` (`json` default or `csv`)  
**Response `200`:** Array of per-coach metrics: `{coach_id, coach_name, sessions_completed, sessions_scheduled, attendance_rate, leaves_taken}`.

---

#### `GET /admin/notifications/log`
**Auth:** admin JWT  
**Query params:** `date_from`, `date_to`, `channel` (`telegram` optional)  
**Response `200`:** Array of `{timestamp, channel, recipient, message_text, delivery_status}` objects.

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
- **PWA Manifest:** `manifest.json` with `name`, `short_name`, `theme_color: --vtmn-color-brand (confirmed value pending logo source file verification)`, `background_color`, `display: standalone`, `start_url`, and icon set at 192×192 and 512×512 px. Enables "Add to Home Screen" on Android Chrome and iOS Safari.
- **Auth:** JWT stored in `localStorage["haba_coachops_token"]`. All `fetch` calls go through a wrapper that injects `Authorization: Bearer <token>` and handles 401 by clearing storage and redirecting to login.

### Backend — FastAPI

The existing `main.py` router structure is extended. No existing router is modified.

**New routers added to `main.py`:**
```python
app.include_router(checkin_router.router)        # /checkin
app.include_router(sessions_router.router)       # /sessions (corrections only in Phase 1)
app.include_router(students_router.router)       # /batches, /students, /attendance
app.include_router(leaves_router.router)         # /leaves, /coaches/{id}/leave-balance
app.include_router(salary_router.router)         # /salary, /coaches/{id}/advances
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

**Scheduler:** `APScheduler BackgroundScheduler` is started in `main.py` on application startup. Three jobs:
1. `session_reminder_job` — runs every minute; queries upcoming sessions starting within the next `AppConfig.session_reminder_minutes` minutes for each coach and fires push notifications if not already sent.
2. `eod_attendance_reminder_job` — runs at `AppConfig.eod_reminder_hour` IST (default 9 PM); queries coaches with assigned batches today that have no submitted attendance and fires "unsubmitted attendance" push notifications.
3. `eod_checkout_reminder_job` — runs at `AppConfig.eod_reminder_hour` IST; queries coaches who have checked in but have no checkout recorded and fires "haven't checked out" push notifications.

**Session creation:** `Session` records are created on-demand when a coach submits attendance for a batch (`POST /attendance/submit`), not via a scheduler job. Admin can also create sessions manually via the session override endpoint.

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
| File storage (PDFs) | Cloudflare R2 (free tier, 10 GB, no egress fees). PDF payslips uploaded to R2; signed URLs used for download links. |
| Email | SendGrid free tier | 100 emails/day — sufficient for HABA's scale. |
| Telegram | Telegram Bot API | Free, no approval process. |

**All secrets in env vars. Never in code or committed files.**

Required env vars:
```
DATABASE_URL
JWT_SECRET
JWT_EXPIRE_MINUTES        (default 480)
HABA_LATITUDE=18.5815171
HABA_LONGITUDE=73.7757071
HABA_RADIUS_METRES        (default 100)
MAX_ACCEPTABLE_ACCURACY_METRES  (default 50)
SERVER_TIMEZONE=Asia/Kolkata
ALLOWED_ORIGINS           (comma-separated)
VAPID_PUBLIC_KEY
VAPID_PRIVATE_KEY
VAPID_CONTACT_EMAIL
SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASSWORD / SMTP_FROM
  (or SENDGRID_API_KEY)
TELEGRAM_BOT_TOKEN        (also editable via AppConfig)
TELEGRAM_CHAT_ID=-1005701164518  (also editable via AppConfig)
R2_BUCKET_NAME
R2_ACCOUNT_ID
R2_ACCESS_KEY_ID
R2_SECRET_ACCESS_KEY
APP_VERSION               (default 1.2.0)
```

> **Timezone:** `SERVER_TIMEZONE=Asia/Kolkata` must be set regardless of where the server is hosted. All server-side time comparisons use `zoneinfo.ZoneInfo("Asia/Kolkata")`. All timestamps are stored in UTC in the database and displayed in IST in the UI.

---

## 10. Design System Specification

### Base Framework

**Decathlon Vitamin** design system ([https://github.com/Decathlon/vitamin-web](https://github.com/Decathlon/vitamin-web)) is the base layer for all HABA CoachOps UI.

Vitamin provides:
- Spacing scale
- Typography scale
- Component library: buttons, cards, inputs, chips, bottom sheets, navigation bar
- Motion tokens
- Accessibility standards (WCAG 2.1 AA)

HABA overrides **Vitamin's brand colour tokens only**. All other Vitamin tokens (spacing, radius, shadow, motion) are used as-is.

---

### HABA Blue

> ⚠️ **Action required before build starts:** The primary brand colour below is a placeholder derived from the logo. It must be confirmed from the original logo source file (vector/AI/SVG) before any implementation begins. Update this section with the confirmed hex value and remove this notice.

- **Primary brand colour (placeholder):** `#1877F2`
- This value replaces every instance of Vitamin's `--vtmn-color-brand` token.
- The existing attendance system used `#0047AB` — that value is superseded by the confirmed logo blue. Do not use `#0047AB` in new code.
- All tints and shades of the brand colour are derived from the confirmed primary using Vitamin's standard tint/shade scale (10% lightness steps).

---

### Colour Token Overrides

All colour values are expressed as CSS custom properties. The design token is the reference; hex values are the current placeholder assignments.

#### Light Theme (`:root`)

| Token | Value | Notes |
|---|---|---|
| `--vtmn-color-brand` | `#1877F2` | HABA blue — confirm before build |
| `--vtmn-color-brand-hover` | derived | Darken 10% |
| `--vtmn-color-brand-active` | derived | Darken 20% |
| `--vtmn-color-background-primary` | `#FFFFFF` | — |
| `--vtmn-color-background-secondary` | `#F5F5F5` | — |
| `--vtmn-color-content-primary` | `#1A1A1A` | — |
| `--vtmn-color-content-secondary` | `#6B7280` | — |
| `--vtmn-color-accent` | `#E0932C` | Cork amber — HABA CTA accent, unchanged |
| `--vtmn-color-success` | `#2F9E58` | — |
| `--vtmn-color-danger` | `#B8452F` | — |
| `--vtmn-color-warning` | `#E0932C` | — |

#### Dark Theme (`:root[data-theme="dark"]`)

| Token | Value | Notes |
|---|---|---|
| `--vtmn-color-brand` | `#1877F2` | Same brand blue — does not change between themes |
| `--vtmn-color-brand-hover` | derived | Lighten 10% in dark context |
| `--vtmn-color-background-primary` | `#121212` | — |
| `--vtmn-color-background-secondary` | `#1E1E1E` | — |
| `--vtmn-color-background-tertiary` | `#2A2A2A` | — |
| `--vtmn-color-content-primary` | `#F5F5F5` | — |
| `--vtmn-color-content-secondary` | `#9CA3AF` | — |
| `--vtmn-color-accent` | `#E0932C` | Unchanged |
| `--vtmn-color-success` | `#34D974` | — |
| `--vtmn-color-danger` | `#FF6B6B` | — |
| `--vtmn-color-warning` | `#FFA94D` | — |

**Surface elevation in dark mode** (no pure-black cards):
- Level 1: `#1E1E1E`
- Level 2: `#242424`
- Level 3: `#2A2A2A`

---

### Typography

- **Font family:** System font stack only — no custom font downloads (PWA performance requirement, also stated in C3).
  ```
  -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif
  ```
- **Type scale** (follows Vitamin's scale):

| Role | Size | Weight |
|---|---|---|
| Display | 32px | Bold |
| Heading 1 | 24px | Bold |
| Heading 2 | 20px | SemiBold |
| Heading 3 | 16px | Bold |
| Body | 16px | Regular |
| Body small | 14px | Regular |
| Caption | 12px | Regular |

- **Monospace face** (timestamps, payslip numbers):
  ```
  ui-monospace, SFMono-Regular, Menlo, Consolas, monospace
  ```

---

### Spacing & Radius

- **Base grid:** 4px. Scale: 4, 8, 12, 16, 24, 32, 48px (Vitamin standard).
- **Border radius:**

| Name | Value |
|---|---|
| Small | 4px |
| Medium | 8px |
| Large | 16px |
| Pill | 9999px |
| Card | 12px |

---

### Component Usage

| Component | Vitamin Component | Notes |
|---|---|---|
| Primary buttons | `VtmnButton` (primary variant) | Uses `--vtmn-color-brand` |
| CTA button (CHECK IN) | `VtmnButton` (primary variant) | Uses `--vtmn-color-accent` |
| Bottom navigation | `VtmnNavBar` | 4 items max on coach app |
| Cards | `VtmnCard` | 12px radius |
| Form inputs | `VtmnTextInput` | Floating label |
| P/A toggles | `VtmnChip` | Attendance screen |
| Confirmations, time-picker | `VtmnBottomSheet` | — |
| Notification counts | `VtmnBadge` | — |
| Loading states | Skeleton loaders | On all data-loading states |

---

### Light / Dark Theme Switching

- **Toggle:** Sun/moon icon in the app header on both the coach app and admin portal.
- **Default:** Follows system preference (`prefers-color-scheme` media query).
- **Persistence:** User preference stored in `localStorage` under `haba_theme`.
- **Switch behaviour:** Instant, no page reload. Theme is applied by swapping `data-theme` attribute on `:root` — a CSS custom property swap.
- **Implementation:** Single CSS file with `:root` (light defaults) and `:root[data-theme="dark"]` overrides.
- **Contrast:** Both themes meet WCAG 2.1 AA — minimum 4.5:1 for body text, 3:1 for large text and UI components.

---

### Logo Usage

- The **HA lettermark** (black circle, HABA blue letters) is used as the app icon and PWA splash icon.
- **App header — light theme:** Wordmark "HABA CoachOps" in `--vtmn-color-brand`.
- **App header — dark theme:** Same wordmark colour (`--vtmn-color-brand` works on both backgrounds). Do **not** place the black-circle logo on dark backgrounds — use the lettermark only (HA in brand blue, no circle) on the dark theme.

---

### Accessibility

- All interactive elements have `:focus-visible` outlines in `--vtmn-color-brand`.
- Touch targets: minimum 44×44px (Apple HIG / Android guideline).
- Reduced motion: all animations respect `prefers-reduced-motion`.
- Screen reader: all icon-only buttons have `aria-label`.
- WCAG 2.1 AA compliance is mandatory from day one (also stated in C6).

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
| Daily check-in | Queued to IndexedDB; synced on reconnect |
| Daily check-out | Queued to IndexedDB; synced on reconnect |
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

### Theming

The application must support light and dark themes. Default follows system preference (`prefers-color-scheme`). The user can override via a toggle in the app header. The preference is persisted across sessions in `localStorage`. Both themes are tested for WCAG 2.1 AA contrast compliance.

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
| Single daily check-in/check-out | Geofenced, fires Telegram notifications; early/late flags visible to admin |
| Offline support | IndexedDB queue + Service Worker sync |
| Batch attendance marking | Tap batch card → mark students P/A with optional late time-picker; midnight hard cutoff |
| Ad-hoc cover (Option A) | Coach picks an unassigned batch from coverable list; flagged in admin dashboard |
| Late student marking | Time-picker on Absent; auto-generated remark; Present locked after submission |
| Student feedback notes | Free-text, internal only |
| Retroactive corrections | Coach submits, admin approves |
| Leave application | Advance and retroactive, CL + UL |
| Salary dashboard | Running total, session breakdown (regular vs extra), deductions |
| PDF payslip download | Generated server-side |
| Advance/loan tracking | Admin records advances; deducted from salary |
| Telegram bot alerts | Admin × 2 on check-in, check-out, leave submission |
| Web push notifications | Coaches — session reminder, end-of-day unsubmitted/checkout reminders, leave decision, salary ready |
| Admin portal | Full suite: coach mgmt, student mgmt, batch mgmt, attendance, leave, corrections, salary, config, cover log, flags dashboard, notification log, session override, coach performance view |
| PWA | Vite + Vitamin Web, Add-to-Home-Screen on Android Chrome and iOS Safari |
| Session penalty rules (data model + backend) | Penalty rules data model and calculation logic built in Phase 1; enforcement off by default. Admin can activate via config screen. |
| Cloudflare R2 payslip storage | PDF payslips uploaded to R2; signed URLs for download. |
| Student batch history | Full history tracked in StudentBatchHistory table. |

**Target launch:** 30 days from kick-off.

### Phase 2 — Near Term (future)

| Feature | Notes |
|---|---|
| Break tracking | Break start/end events between batches; Telegram alerts for break start/end |
| Google Sign-In | OAuth 2.0, replaces magic link or offered alongside |
| Android APK (Bubblewrap) | Wraps the PWA; distributable as APK without Play Store |
| Sunday batch scheduling | No schema changes needed; just batch data entry |
| WhatsApp Business API | Upgrade from Telegram bot (Interakt/WATI) |
| Cover arrangement workflow | Coach requests cover for a leave; admin assigns a replacement |
| Leave carry-forward cap | Data model is ready (carried_forward field on LeaveBalance). Activate by setting carry_forward logic in the month-end rollover job. Policy: cap TBD (recommendation: 3 months max accumulated). No schema migration needed. |
| Token blacklist (Redis) | Proper JWT revocation on logout/deactivation |

### Phase 3 — Paid / Long Term

| Feature | Notes |
|---|---|
| iOS App Store (IPA) | Capacitor or PWABuilder; requires $99/year Apple Developer Programme |
| Parent portal | Read-only student attendance and feedback per student |
| Admissions app integration | Live API sync of student data from external admissions app |

---

## 13. Recommendations & Future Plans

### Radlo Integration

**What is Radlo:** Radlo is the existing admissions and batch management app used by HABA. It currently manages ~40 batches (many inactive), student enrolments, fees, and batch timings.

**Phase 1:** No Radlo integration. Admin manually enters active batches into CoachOps via the admin portal (batch name, days of week, start/end time, assigned coach, student list). Only active batches are entered.

**Future:** When Radlo exposes an API, CoachOps can pull active batch and student data automatically, eliminating manual entry. The CoachOps data model is already compatible — `Batch.name`, `Batch.days_of_week`, `Batch.start_time`, and `Student.batch_id` can be populated from the Radlo API response. Plan for 1–2 weeks of integration work once the API spec is available.

**Admin seeding flow for Phase 1:**
1. Admin logs into CoachOps admin portal.
2. Admin navigates to Batch Management → Create Batch.
3. Admin enters: batch name (e.g. "Junior Mon/Wed 7AM"), days of week (checkboxes), start time (7:00 AM), end time (auto-set to start + 1 hour = 8:00 AM), assigned coach.
4. Admin navigates to the batch → Add Students → enters or imports the student list for that batch.
5. Repeat for each active batch.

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

**Current state (Phase 1):** Penalty rules are built into the data model and backend in Phase 1. Enforcement is off by default. Admin activates it globally via AppConfig.penalty_enforcement_enabled.

**Rules (finalised):**
- Late by 10–19 minutes → 20% deduction of that session's pay.
- Late by 20+ minutes → 50% deduction of that session's pay.
- "Late" is measured as (batch start time) − (coach daily check-in time).
- Admin can override the deduction for any individual session (with a mandatory reason).
- Thresholds and percentages are configurable from the admin portal (penalty_rules / AppConfig fields — not hard-coded).

**Activation:** When the academy is ready to enforce penalties, admin toggles penalty_enforcement_enabled = true in the config screen. No code deploy required.

### Leave Carry-Forward Cap

**Recommendation:** Cap carry-forward at 3 months (i.e. a coach can accumulate at most 4 unused CLs: 1 current month + 3 carried forward). This prevents indefinite accumulation and simplifies payroll liability. The data model is ready (carried_forward field on LeaveBalance added in Phase 1). Activation requires only a logic change in the month-end rollover job. Confirm cap value with academy owner before activating.

### WhatsApp Business API Upgrade

**Interakt** and **WATI** both offer WhatsApp Business API with a free tier (limited messages). The upgrade from Telegram to WhatsApp is straightforward: replace the Telegram HTTP call with the WhatsApp API call in the notification service. The message templates must be pre-approved by Meta. Plan for 1–2 weeks of template approval time. Recommended when the academy owner prefers WhatsApp and volume justifies the cost.

### Scaling the Backend

Phase 1 uses APScheduler (in-process) on a single Render instance. At scale:
- Replace APScheduler with **Celery** (task queue) + **Redis** (broker). Scheduled jobs become Celery Beat tasks. This allows the backend to scale horizontally without double-firing notifications.
- Add a Redis cache layer for `AppConfig` (avoid a DB hit on every check-in).
- PostgreSQL connection pooling via **PgBouncer** if the connection limit on the free tier is hit.
- Move PDF generation to a Celery task to avoid blocking the API response.

---

## 14. Resolved Decisions

All open questions from v1.1 have been answered and folded into the relevant sections of this document. The table below records each decision for traceability.

| # | Topic | Decision | Where documented |
|---|---|---|---|
| 1 | Casual Leave carry-forward cap | No carry-forward in Phase 1. Balance resets to 1 at the start of each month. The `carried_forward` field on `LeaveBalance` is populated but not applied, so carry-forward can be activated in a future phase without a schema migration. | §5.4, §7 LeaveBalance, §12 Phase 2 |
| 2 | Penalty structure for late arrivals | 10–19 min late → 20% deduction; 20+ min late → 50% deduction. Admin can override per session with a reason. Thresholds and percentages are configurable from the admin portal. Penalty enforcement is off by default in Phase 1 (admin-activatable). | §5.5 Penalty Rules, §7 SessionPenalty, §13 Recommendations |
| 3 | Advance/loan repayment schedule | Option A: full advance amount deducted from the next month's salary in one lump sum. | §5.5, §7 AdvanceRepayment |
| 4 | Minimum session duration | 60 minutes. If a coach's total time on-site (checkout − checkin) is less than 60 min × number of sessions submitted that day, a short_session_flag is set on CoachDailyCheckIn. Not auto-rejected — admin reviews. | §5.2 AC-SESS-15 |
| 5 | Admin email addresses | Phase 1 single admin: ambekarbadmintonacademy@gmail.com. Additional admin emails are added via the admin portal "Add User" function (no direct DB access required). The first admin account is seeded at deployment. | §4 Users & Roles, §9 Deployment |
| 6 | Session scheduling / batch management | Batches are created manually in the CoachOps admin portal for Phase 1. Batch fields: name, day(s) of week, start time, end time (always start + 1 hour), assigned coach, student list. Radlo API integration is deferred to a future phase. | §5.7 Batch Schedule Management, §13 Radlo Integration |
| 7 | Batch timezone | All times are IST (Asia/Kolkata, UTC+5:30). SERVER_TIMEZONE=Asia/Kolkata is set regardless of server host location. All timestamps stored in UTC in the database; displayed in IST in the UI. | §9 Architecture, §3 Assumptions |
| 8 | Student batch history | Full history tracked in StudentBatchHistory table: student_id, batch_id, assigned_at, removed_at, assigned_by. | §7 StudentBatchHistory |
| 9 | Payslip storage | Cloudflare R2 (10 GB free tier, no egress fees). PDF payslips uploaded to R2; signed URLs used for download links. | §7 SalaryRecord, §9 Deployment |
| 10 | Coach code format | HABA001 format confirmed. Assigned manually by admin when creating a coach. | §7 Coach |
| 11 | GPS coordinates | Academy geofence centre: 18.5815171, 73.7757071 (HABA Badminton Court, Pune). Geofence radius: 100m (configurable). | §3 A2, §7 AppConfig, §9 env vars |
| 12 | Telegram configuration | Bot: HABACoachOpsBot. Group: HABA Ops Alerts. Chat ID: -1005701164518. Token stored in TELEGRAM_BOT_TOKEN env var. Chat ID stored in TELEGRAM_CHAT_ID env var. | §5.6 Notifications, §9 env vars |

For future-phase items (carry-forward activation, Radlo integration, WhatsApp upgrade, iOS App Store), see **Section 13 — Recommendations & Future Plans**.

---

*End of HABA CoachOps PRD v1.3*
