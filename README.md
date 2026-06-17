# GTM Pipeline Live Dashboard

A real-time, high-fidelity, strictly monochrome (black and white) dashboard representing outreach funnel metrics and leads pipeline. The project is equipped with a Node.js Express proxy backend to securely query the Google Sheets Visualization API, bypassing CORS limitations and keeping sheet configuration private.

## Architecture

- **Backend**: Node.js + Express proxy serving the frontend static files and mapping requests to the Google Sheets endpoint via `/api/data`.
- **Frontend**: Vanilla HTML + CSS + JS, featuring CSS horizontal bar charts, dynamic timezone formatting, pulsing skeleton loaders, and a 60-second automatic refresh countdown.
- **Dual Execution Mode**: The frontend can be opened directly as a file (`file://` protocol) or run via the Express server (`http://` protocol). In both cases, it gracefully falls back to mock sample data if `SHEET_ID` is set to `DEMO`.

---

## Installation & Setup

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Git](https://git-scm.com/)

### 1. Install Dependencies

In the project directory, install the required packages:
```bash
npm install
```

### 2. Configure Environment Variables

1. Copy `.env.example` to a new `.env` file:
   ```bash
   copy .env.example .env
   ```
2. Update the values in `.env` with your settings:
   - `PORT`: The port for the server (defaults to `3000`).
   - `SHEET_ID`: Set to `DEMO` to run in mock development mode, or paste your Google Sheets ID to load live data.

### 3. Run the Application

Start the local server in development mode (with native file watching):
```bash
npm run dev
```

Visit the dashboard in your browser:
- **[http://localhost:3000](http://localhost:3000)**

---

## Push to GitHub

To publish this repository to your GitHub account:

1. **Create a new repository** on GitHub (do not initialize with README or gitignore).
2. **Link this folder** to your GitHub repository:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git
   ```
3. **Rename the branch and push**:
   ```bash
   git branch -M main
   git push -u origin main
   ```

---

## Google Sheets Data Contract

The proxy backend fetches from the sheet tab named `"Live"`. The tracker should write a single row with the following headers (order does not matter):

| Header Column | Description |
|---|---|
| `last_updated` | ISO Timestamp (e.g. `2025-04-18T14:30:00.000Z`) |
| `total_leads` | Total quantity of leads in outreach |
| `active_leads` | Count of active leads |
| `not_qualified` | Count of unqualified leads |
| `meeting_booked` | Count of leads that booked a meeting |
| `qualification_rate` | Percentage string or decimal (e.g. `82.9%` or `0.829`) |
| `email_reply_rate` | Email reply percentage (e.g. `34.5%` or `0.345`) |
| `wa_reply_rate` | WhatsApp reply percentage (e.g. `51.2%` or `0.512`) |
| `meeting_conversion_rate` | Meeting booked percentage (e.g. `10.6%` or `0.106`) |
| `pending_follow_ups_json` | JSON string array of follow-up objects containing `name`, `company`, `hours_since_sent` |
| `meeting_booked_leads_json` | JSON string array of booked meeting objects containing `name`, `company`, `match_percentage` |
| `recent_activity_json` | JSON string array of activity objects containing `name`, `company`, `status`, `hours_ago` |
| `by_status_json` | JSON string object grouping count per status (e.g. `{"New": 3, "Email Sent": 14, ...}`) |
| `by_source_json` | JSON string object grouping count per source (e.g. `{"LinkedIn": 22, "Apollo": 15, ...}`) |
