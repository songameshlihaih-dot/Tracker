# Kiro Prompt — GTM Pipeline Live Dashboard

## Project Brief

Build a **live GTM pipeline dashboard** that reads from a Google Sheet (the "Live" tab written by an n8n tracker workflow) and displays real-time outreach funnel metrics. The dashboard auto-refreshes every 60 seconds.

---

## Design System

**Color palette — strictly black and white:**
- Background: `#0A0A0A`
- Surface / card: `#111111`
- Border: `#1F1F1F`
- Text primary: `#F5F5F5`
- Text secondary: `#888888`
- Accent / highlight: `#FFFFFF`
- Danger / dropped: `#FF4444` (only for "Not Qualified" or "Dropped" counts)
- Success / booked: `#22C55E` (only for "Meeting Booked" count)

**Typography:**
- Font: `Inter` (Google Fonts), weights 400, 500, 600, 700
- Numbers / KPIs: `font-variant-numeric: tabular-nums`, size `2.5rem`, weight `700`
- Labels: `0.75rem`, weight `500`, letter-spacing `0.08em`, uppercase
- Body: `0.875rem`, weight `400`

**Layout:**
- Max width: `1280px`, centered
- Grid: CSS Grid, 12-column, gap `1.5rem`
- Cards: `border-radius: 8px`, `border: 1px solid #1F1F1F`, `padding: 1.5rem`
- No shadows, no gradients, no icons (use text/emoji sparingly for status only)

---

## Tech Stack

- **Framework:** Vanilla HTML + CSS + JS (single `index.html` file, no build step)
- **Data source:** Google Sheets JSON export URL for the "Live" sheet tab
- **No backend required** — pure client-side fetch from the public Google Sheets JSON endpoint
- **Auto-refresh:** `setInterval` every 60 seconds with a countdown indicator

---

## Google Sheets Data Contract

The n8n tracker writes one row to the "Live" sheet tab with these columns:

| Column | Example Value |
|---|---|
| `last_updated` | `2025-04-18T14:30:00.000Z` |
| `total_leads` | `47` |
| `active_leads` | `29` |
| `not_qualified` | `8` |
| `meeting_booked` | `5` |
| `qualification_rate` | `82.9%` |
| `email_reply_rate` | `34.5%` |
| `wa_reply_rate` | `51.2%` |
| `meeting_conversion_rate` | `10.6%` |
| `pending_follow_ups_json` | JSON string array of objects |
| `meeting_booked_leads_json` | JSON string array of objects |
| `recent_activity_json` | JSON string array of objects |
| `by_status_json` | JSON string object (key: status, value: count) |
| `by_source_json` | JSON string object (key: source, value: count) |

**Fetch URL format:**
```
https://docs.google.com/spreadsheets/d/{SHEET_ID}/gviz/tq?tqx=out:json&sheet=Live
```

Parse the JSONP response by stripping the `google.visualization.Query.setResponse(` wrapper and trailing `)`.

---

## Dashboard Layout — Exact Spec

### Section 1 — Header Bar (full width)
- Left: `GTM PIPELINE` in `1rem` uppercase bold, `LIVE` badge (white text on white border, pill shape)
- Right: `Last updated: 2 min ago` in secondary text + countdown `Refreshing in 58s`
- Bottom border separator: `1px solid #1F1F1F`

### Section 2 — KPI Row (5 cards, equal width)
Cards: `Total Leads` / `Active` / `Meetings Booked` / `Email Reply Rate` / `WA Reply Rate`

Each card:
```
LABEL (uppercase, secondary)
[BIG NUMBER]
[sub-label: e.g. "of 47 contacted" or "conversion rate"]
```

- "Meetings Booked" number: green (`#22C55E`)
- "Not Qualified" number if shown: red (`#FF4444`)

### Section 3 — Funnel + Breakdown (2-column)

**Left (7 cols): Outreach Funnel — horizontal bar chart (CSS only, no library)**
Steps (top to bottom):
1. Total Leads
2. Emails Sent
3. Email Replies
4. WhatsApp Sent
5. WA Replies
6. Meetings Booked

Each row: `[LABEL]` left-aligned, `[BAR ████░░░░]` fills proportionally (relative to Total Leads), `[COUNT]` right-aligned.
Bar color: `#FFFFFF`, background: `#1F1F1F`, `height: 6px`, `border-radius: 3px`.

**Right (5 cols): By Priority Tier — 4 rows**
```
TIER 1   ██████████  24
TIER 2   ████████    18
TIER 3   ████        8
LOW      ██          3
```
Same CSS bar treatment.

### Section 4 — Lead Tables (2-column)

**Left: Meetings Booked**
Table columns: `Name`, `Company`, `Match %`
- Sorted by match_percentage desc
- Max 8 rows, scrollable if more
- Row hover: `background: #1A1A1A`

**Right: Pending Follow-ups**
Table columns: `Name`, `Company`, `Sent`
- "Sent" = relative time e.g. `38h ago`
- Sorted by hours_since_sent desc (oldest first — needs action soonest)
- Highlight row red-tinted border if `hours_since_sent > 42` (approaching 48h window)

### Section 5 — Recent Activity Feed (full width)
- Horizontal scrolling pill row
- Each pill: `[Name @ Company] → [Status]  [X h ago]`
- Pill: `border: 1px solid #1F1F1F`, `border-radius: 100px`, `padding: 0.25rem 0.75rem`
- Pills sorted by most recent first
- Max 10 pills

### Section 6 — By Source Breakdown (full width, bottom)
- Small inline bar chart per source
- Same CSS bar style as Section 3

---

## Behaviour

- On load: show skeleton loader (pulsing gray placeholder blocks in each card)
- On fetch error: show a banner `⚠ Could not reach data source. Retrying in 60s.`
- Parse `pending_follow_ups_json`, `meeting_booked_leads_json`, `recent_activity_json`, `by_status_json`, `by_source_json` using `JSON.parse()`
- Refresh countdown resets to 60 on each successful fetch
- No page reload — all DOM updates are in-place

---

## File Deliverable

Single file: `gtm-dashboard.html`

At top of file, one config block the user edits:
```js
const CONFIG = {
  SHEET_ID: "YOUR_GOOGLE_SHEET_ID_HERE",
  REFRESH_INTERVAL_SECONDS: 60
};
```

No npm, no bundler, no framework. Zero dependencies except the Google Fonts `<link>` tag.

---

## Sample Data (for development / offline mode)

If `CONFIG.SHEET_ID === "DEMO"`, use this hardcoded sample instead of fetching:

```json
{
  "last_updated": "2025-04-18T10:30:00Z",
  "total_leads": 47,
  "active_leads": 29,
  "not_qualified": 8,
  "meeting_booked": 5,
  "qualification_rate": "82.9%",
  "email_reply_rate": "34.5%",
  "wa_reply_rate": "51.2%",
  "meeting_conversion_rate": "10.6%",
  "email_sent": 38,
  "email_replied": 13,
  "whatsapp_sent": 25,
  "whatsapp_replied": 11,
  "pending_follow_ups": [
    { "name": "Arjun Mehta", "company": "Pixel Labs", "role": "Creative Director", "hours_since_sent": 44 },
    { "name": "Priya Nair", "company": "Studiomojo", "role": "Brand Lead", "hours_since_sent": 31 }
  ],
  "meeting_booked_leads": [
    { "name": "Rahul Shah", "company": "Mreatives", "match_percentage": "94%" },
    { "name": "Divya K", "company": "Creatio Studio", "match_percentage": "88%" }
  ],
  "recent_activity": [
    { "name": "Rahul Shah", "company": "Mreatives", "status": "Meeting Booked", "hours_ago": 1 },
    { "name": "Arjun Mehta", "company": "Pixel Labs", "status": "Email Sent", "hours_ago": 44 }
  ],
  "by_status": {
    "New": 3, "Email Sent": 14, "Email Replied — Calendly Sent": 6,
    "WhatsApp Sent": 7, "WhatsApp Replied — Calendly Sent": 5,
    "Meeting Booked": 5, "Not Qualified": 8, "Dropped": 0
  },
  "by_source": { "LinkedIn": 22, "Apollo": 15, "Google": 10 },
  "by_priority_tier": { "Tier1": 18, "Tier2": 14, "Tier3": 9, "Low": 6 }
}
```

---

## Quality Checklist (verify before done)

- [ ] Config block at top is clearly documented
- [ ] DEMO mode works with no network
- [ ] All 5 KPI cards render correct values
- [ ] CSS funnel bars scale proportionally to total_leads
- [ ] Pending follow-up rows highlight correctly at >42h
- [ ] Countdown timer works and resets on refresh
- [ ] Error banner shows on fetch failure
- [ ] Skeleton loaders visible on initial load
- [ ] Responsive: stacks to single column below 768px
- [ ] No horizontal scroll on desktop at 1280px
