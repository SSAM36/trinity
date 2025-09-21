# Trinity Demo: Leaderboard and Registration

Tech: Flask backend, Vite React frontend.

## Prerequisites
- Python 3.10+
- Node.js 18+
- Supabase project (URL + Service Role Key or anon key)
- Google Sheet + Apps Script Web App (for registration sink)

## Backend (Flask)

1. Copy env and fill values:

```bash
cp server/.env.example server/.env
```

Required values:
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (or `SUPABASE_ANON_KEY` for read-only)
- `SUPABASE_LEADERBOARD_TABLE` (e.g. `scores`)
- Optional: `SUPABASE_SELECT`, `SUPABASE_ORDER_BY`, `SUPABASE_MAX_ROWS`
- `GOOGLE_APPS_SCRIPT_WEBAPP_URL` (Apps Script deployment URL)

2. Install deps and run:

```bash
python -m venv .venv
. .venv/Scripts/activate  # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r server/requirements.txt
python server/app.py
```

The API runs at `http://localhost:5000/api`.

## Frontend (Vite React)

1. Configure API base:

```bash
cp web/.env.example web/.env
```

2. Install deps and run:

```bash
cd web
npm i
npm run dev
```

Open `http://localhost:5173`.

## Google Apps Script (Web App)

In your Google Sheet, create an Apps Script project and deploy as Web App (Anyone with the link can access, or restrict to your Google account and use a token if preferred). Use this minimal handler to append rows dynamically:

```javascript
function doPost(e) {
  try {
    const sheetName = 'Sheet1'; // change as needed
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);

    const body = e.postData && e.postData.contents ? JSON.parse(e.postData.contents) : {};
    // Create headers from object keys if not present
    const keys = Object.keys(body);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(keys);
    }

    // Ensure header order
    const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const allKeys = header.length ? header : keys;
    const row = allKeys.map(k => body[k] ?? '');
    if (!header.length) {
      sheet.getRange(1, 1, 1, allKeys.length).setValues([allKeys]);
    }
    sheet.appendRow(row);

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

Deploy and put the Web App URL into `GOOGLE_APPS_SCRIPT_WEBAPP_URL`.

## Notes
- The leaderboard page renders columns dynamically from Supabase rows. Control columns and sorting via env.
- The registration form fields can be adjusted in `web/src/pages/Registration.tsx` or extended to be driven by config.
