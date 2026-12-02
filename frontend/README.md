# CleanShift

Frontend demo for a cleaning company that manages employee shifts and last-minute absences. Data is fictional and stored in the browser with `localStorage`. There is no backend yet.

## Run the app

```bash
cd demo/my-react-app
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

```bash
npm run build
npm run preview
```

## Demo walkthrough (2–3 minutes)

1. On **Dashboard**, find Anna Virtanen’s 08:00–12:00 shift at Office Building A.
2. Click **Report absence**, optionally enter a reason, then confirm.
3. The shift becomes **Replacement needed**. Click **Find replacement**.
4. Select the best suitable employee and click **Assign replacement**. The shift returns to **Confirmed**.
5. Refresh the page: the assignment is still there.
6. Open **Settings** and click **Reset demo data**.
7. Report an absence for Kaisa Eloranta’s 18:00–22:00 shift at Hotel Central, then **Find replacement**. No employee meets the skill, availability, overlap, and 8-hour rules, so the shift becomes **Manager action required**.

## Stack

React, TypeScript, Vite, Tailwind CSS, Lucide React. Matching rules live in `src/services/replacementMatcher.ts` so a .NET Web API can replace the local data layer later.
