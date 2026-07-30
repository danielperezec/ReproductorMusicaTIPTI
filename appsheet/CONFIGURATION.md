# AppSheet configuration runbook

## Access and security

Turn on **Require user sign-in** with Google. Set the allowlist expression to active Users and use this reusable admin predicate:

```appsheet
IN(USEREMAIL(), SELECT(Users[Email], AND([Role]="Admin", [Status]="Active")))
```

Security filters (these are source-level controls, not view filters):

```appsheet
Users: IN(USEREMAIL(), SELECT(Users[Email],[Status]="Active"))
WorkEntries / WeeklySummaries: OR([UserEmail]=USEREMAIL(), admin-predicate)
Availability: IN(USEREMAIL(), SELECT(Users[Email],[Status]="Active"))
Meetings: OR(admin-predicate,[RequestedBy]=USEREMAIL(),[HostUser].[Email]=USEREMAIL(),IN(USEREMAIL(),[Attendees]))
AuditLog: admin-predicate
TierRules / ActivityGuidelines / ActivityCategories: IN(USEREMAIL(), SELECT(Users[Email],[Status]="Active"))
```

Because a Users security filter cannot provide both a public directory and private columns, expose a `PublicTeamDirectory` slice containing only FullName, Initials, JobTitle, ProfilePhoto, TimeZone, and GoogleCalendarEmail. Hide `Notes` with Show If `admin-predicate`. Payment and summary fields use `OR([UserEmail]=USEREMAIL(), admin-predicate)`.

Editable If for WorkEntries:

```appsheet
OR(admin-predicate, AND([UserEmail]=USEREMAIL(), IN([EntryStatus],{"Draft","Rejected","Reopened"}), NOT([IsLocked])))
```

Availability updates use `OR([UserEmail]=USEREMAIL(), admin-predicate)`. Admin-only views and fields use the admin predicate. Require `[ChangeReason]` for Correct, Reject, Reopen, and Delete actions.

## Views and navigation

Create primary views in order: Home (role-routed dashboard), Log Hours (form), My History (dashboard: calendar/table/search), Team Availability (weekly calendar dashboard), Meetings (dashboard), Reports, Admin (Show If admin), Help. Use desktop navigation and bottom navigation on mobile.

Home combines KPI detail views, progress chart, category donut, recent entries, upcoming meetings, next slots, and deep-link actions. Build a second Admin Home with team KPIs, user/category/tier charts, payment overview, approvals, no-log users, and audit activity. Set the starting view with:

```appsheet
IF(admin-predicate, "Admin Home", "User Home")
```

Create slices: MyCurrentWeek, MyRecentEntries, MyPendingEntries, PendingApprovals, CurrentWeekSummaries, UpcomingMeetings, MeetingRequests, PastMeetings, CancelledMeetings, OpenAvailability, UsersWithoutHours, RecentAudit, and each report dataset.

## Actions and workflows

Work actions: Duplicate, Submit, Withdraw Submission, Delete Draft, Approve, Reject, Reopen, Correct Minutes, and Add Admin Comment. Meeting actions: Request from Slot (`LINKTOFORM` with host/times prefilled), Accept, Decline, Suggest Another Time, Cancel, Complete, Open Meet, and Add to Calendar. Use grouped actions so every administrative state change also adds an AuditLog row. Turn on confirmation for deletion/cancellation.

Weekly totals use `SUM(SELECT(WorkEntries[DurationMinutes], ... [EntryStatus]="Approved"))`. Match the active TierRule by configurable bounds rather than hard-coded payments. Over 12 hours maps to Over Target; payment remains blank until review. Recalculate summaries from bots triggered by approval, correction, reopening, rejection, and deletion.

Guideline status is a virtual display column comparing category totals with the selected ActivityGuideline and returns Below recommended range, Within recommended range, or Above recommended range. Never use it in submission Valid If.

## Format rules

Primary `#7047EB`; selected/background mint `#EAF8F2`; success `#77D83F`; pending/warning `#F59D37`; rejected/alert `#E45656`; submitted blue; draft gray. Add format rules for entry and availability statuses. AppSheet card corner radius is platform-controlled.

## Reports

Use a ReportRequests helper table (requester, users, period preset, start/end, grouping, report type) secured to owner/admin. Bots create XLSX-compatible CSV/Sheets exports and PDFs from a Google Docs template. Templates must conditionally hide compensation unless requester is the owner/admin and include app/team, period, target, approved/submitted time, tier/payment label, category totals, daily details, meetings, approval, and generated date.

## Automation catalog

1. Daily Log Reminder — weekday schedule, active users with no row today, 5 PM (separate timezone schedules or Apps Script dispatcher).
2. Friday Weekly Progress — per-user totals, next tier, missing categories, deep link.
3. Sunday Weekly Summary — final per-user digest.
4. Admin Monday Report — previous week team rollup.
5. Time Entry Submitted — event bot to admins.
6. Time Entry Decision — event bot to owner.
7. Meeting Request — event bot to host.
8. Meeting Confirmation — status-change bot to attendees.
9. Below Minimum Warning — late-week scheduled bot under 180 approved minutes.
10. Over Target Warning — summary event above 720 approved minutes.
11. Recurring Availability — generate weekly/biweekly child slots through `MIN([RecurrenceEndDate], TODAY()+56)` and prevent duplicates.
12. Summary Recalculation and Audit — data-change bot on every relevant state transition.

## Calendar integration

1. In Google Calendar, create **Team Meetings** and share edit access with the AppSheet automation owner/service account.
2. Add Google Calendar as an AppSheet data source and select that calendar.
3. Map accepted Meetings to events: title, start/end, requester + host + attendees, location, and description/agenda.
4. Store the returned event ID and Meet URL. Enable conferencing in the Google Calendar task for Google Meet format.
5. On reschedule/cancel, update the event by stored ID; reopen the related slot when no accepted overlap remains.
6. Keep Meetings as the system of record so internal calendars work when Calendar is disconnected. Never ingest or display private calendar titles.

## Deployment checklist

### Created in this repository
- Complete table/schema blueprint and seed categories, tiers, guidelines, and empty Users import template.
- Security, validation, editable/show rules, tier and exact-minute expressions.
- View/slice/action/report/format specification and responsive dashboard reference UI.
- Twelve-bot automation catalog and Calendar integration mapping.

### Manual AppSheet configuration
- Create the database/workbook, import tables, set column types/Refs, enable sign-in, and add the 11 approved users.
- Create views, slices, actions, format rules, bots, templates, and the shared calendar connection in the AppSheet editor.
- Confirm Email is a stable referenced key or convert every user Ref to UserID.
- Test every role with real accounts and deploy only after AppSheet Deployment Check passes.

### Paid-plan considerations
Scheduled bots, email tasks, PDF generation, high-volume automation, external Calendar integration, and advanced governance/security may require a paid AppSheet subscription. Confirm current licensing with the workspace administrator before deployment.

### Pre-deployment review
Review all security filters, User/Ref key consistency, locale/week-start expression, timezone scheduling, attendee privacy, reason-required actions, tier boundary matching, summary idempotency, bot event conditions, calendar permissions, and compensation redaction. Security filters cannot be fully validated in preview-as-user mode; test with separate member/admin identities.
