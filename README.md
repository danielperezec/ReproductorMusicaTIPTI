# Team Hours & Availability

A production implementation blueprint and interactive design reference for a secure AppSheet time-tracking, tier, availability, meetings, reporting, and administration application.

## Preview

Open `index.html` directly, or run:

```bash
python3 -m http.server 4173
```

The reference dashboard is responsive and includes working navigation, a mobile menu, and a Log Your Work dialog. It establishes the visual hierarchy, English copy, status colors, dashboard cards, charts, meetings, recent entries, availability, and empty states for the AppSheet build.

## AppSheet build assets

- [`appsheet/SCHEMA.md`](appsheet/SCHEMA.md): tables, relationships, exact-minute calculations, and validation expressions.
- [`appsheet/CONFIGURATION.md`](appsheet/CONFIGURATION.md): security filters, role behavior, views, slices, actions, automations, reports, Google Calendar connection, and deployment checklist.
- [`appsheet/data`](appsheet/data): import-ready seed CSV files for activity categories, configurable tier rules, recommended activity guidelines, and the 11-user roster template.

AppSheet applications cannot be emitted or deployed from a static repository without access to the target Google Workspace and AppSheet account. Follow the configuration runbook in the authenticated AppSheet editor, then validate with distinct Admin and Team Member test accounts before deployment.
