# AppSheet data schema

Use an **AppSheet Database** with these nine tables. If AppSheet Database is unavailable, create a Google workbook with one tab per table and import the seed CSV files in `data/`.

## Tables

| Table | Key | Label | Columns (AppSheet type) |
|---|---|---|---|
| Users | UserID | FullName | UserID Text; FullName Name; Email Email; Initials Text; Role Enum; Status Enum; JobTitle Text; ProfilePhoto Image; TimeZone Text; DefaultWeeklyGoalHours Decimal; GoogleCalendarEmail Email; CreatedAt DateTime; CreatedBy Email; LastUpdatedAt ChangeTimestamp; Notes LongText |
| WorkEntries | EntryID | Description | EntryID Text; UserEmail Ref→Users (referenced key should be Email, or use a UserID ref and dereference Email); WorkDate Date; EntryMethod Enum; StartDateTime DateTime; EndDateTime DateTime; ManualHours Number; ManualMinutes Number; DurationMinutes Number; DurationHours Decimal; ActivityCategory Ref→ActivityCategories; Description LongText; RelatedProject Text; RelatedMeeting Ref→Meetings; EvidenceLink URL; EntryStatus Enum; AdminComment LongText; WeekStart Date; MonthKey Text; CreatedAt DateTime; UpdatedAt ChangeTimestamp; SubmittedAt DateTime; ApprovedAt DateTime; ApprovedBy Email; IsLocked Yes/No; ChangeReason LongText |
| ActivityCategories | CategoryID | CategoryName | See `data/ActivityCategories.csv` |
| TierRules | TierID | TierName | See `data/TierRules.csv` |
| ActivityGuidelines | GuidelineID | GuidelineID | See `data/ActivityGuidelines.csv`; TierID and CategoryID are Refs |
| WeeklySummaries | SummaryID | TierName | SummaryID Text; UserEmail Ref→Users; WeekStart Date; WeekEnd Date; TotalApprovedMinutes Number; TotalApprovedHours Decimal; TotalSubmittedHours Decimal; TierID Ref→TierRules; TierName Text; EstimatedPayment Price; WeeklyStatus Enum; TeamMeetingHours Decimal; EmailsSlackHours Decimal; TeammateMeetingHours Decimal; IndividualTaskHours Decimal; AdditionalTaskHours Decimal; SupportingTeamHours Decimal; OtherHours Decimal; AdminNotes LongText; ApprovedBy Email; ApprovedAt DateTime; PaymentStatus Enum; PaymentDate Date |
| Availability | AvailabilityID | AvailabilityType | AvailabilityID Text; UserEmail Ref→Users; AvailabilityDate Date; StartTime Time; EndTime Time; StartDateTime DateTime; EndDateTime DateTime; TimeZone Text; AvailabilityType Enum; MeetingFormat EnumList; Notes LongText; IsRecurring Yes/No; RecurrencePattern Enum; RecurrenceEndDate Date; SlotStatus Enum; ParentAvailabilityID Ref→Availability; CreatedAt DateTime; UpdatedAt ChangeTimestamp |
| Meetings | MeetingID | MeetingTitle | MeetingID Text; MeetingTitle Text; RequestedBy Email; HostUser Ref→Users; Attendees EnumList (Email base); RelatedAvailabilityID Ref→Availability; MeetingDate Date; StartDateTime DateTime; EndDateTime DateTime; DurationMinutes Number; TimeZone Text; MeetingFormat Enum; Location Text; Agenda LongText; MeetingStatus Enum; GoogleCalendarEventID Text; GoogleMeetLink URL; RequestedAt DateTime; RespondedAt DateTime; CreatedBy Email; AdminNotes LongText |
| AuditLog | AuditID | ActionType | AuditID Text; RecordType Text; RecordID Text; ActionType Enum; ChangedBy Email; ChangedAt DateTime; PreviousValue LongText; NewValue LongText; Reason LongText |

## Keys and initial values

All ID keys use `UNIQUEID()`. User-owned rows use `USEREMAIL()`. Created timestamps use `NOW()`. WorkEntry status defaults to `Draft`; Availability slot status defaults to `Open`; Meeting status defaults to `Requested`. Enforce unique Users[Email] and the WeeklySummaries `(UserEmail, WeekStart)` pair with Valid If checks.

## Exact-minute expressions

```appsheet
DurationMinutes (App formula):
IF([EntryMethod]="Manual duration", ([ManualHours]*60)+[ManualMinutes], TOTALMINUTES([EndDateTime]-[StartDateTime]))

DurationHours: [DurationMinutes] / 60.0
WeekStart: [WorkDate] - WEEKDAY([WorkDate]) + 2
MonthKey: TEXT([WorkDate], "YYYY-MM")
NaturalDuration: CONCATENATE(FLOOR([DurationMinutes]/60), " h ", MOD([DurationMinutes],60), " min")
```

For Sundays, use this safer Monday expression: `[WorkDate] - MOD(WEEKDAY([WorkDate])+5,7)`; verify weekday behavior in the target locale.

## Validation

```appsheet
WorkDate Valid If: [WorkDate] <= TODAY()
EndDateTime Valid If: OR([EntryMethod]="Manual duration", [EndDateTime] > [StartDateTime])
Duration Valid If: [DurationMinutes] > 0
ManualMinutes Valid If: AND([ManualMinutes]>=0,[ManualMinutes]<60)
Availability end Valid If: [EndDateTime] > [StartDateTime]
Weekly unique Valid If: COUNT(SELECT(WeeklySummaries[SummaryID],AND([UserEmail]=[_THISROW].[UserEmail],[WeekStart]=[_THISROW].[WeekStart],[SummaryID]<>[_THISROW].[SummaryID])))=0
Meeting collision Valid If: COUNT(SELECT(Meetings[MeetingID],AND([HostUser]=[_THISROW].[HostUser],IN([MeetingStatus],{"Requested","Accepted"}),[StartDateTime]<[_THISROW].[EndDateTime],[EndDateTime]>[_THISROW].[StartDateTime],[MeetingID]<>[_THISROW].[MeetingID])))=0
```

Overlap checks should be warning virtual columns, rather than blockers, for work and availability. Use the same interval intersection condition as Meeting collision, scoped to `UserEmail`.
