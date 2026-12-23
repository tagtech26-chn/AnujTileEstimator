# Tiles Calculator – React UI (Vite · JavaScript · JSX · CSS)

Frontend for the existing **Tilescalculator_API** (ASP.NET Core Web API + EF Core + SQL Server).
No TypeScript. No fake data. Everything is read/written through the API.

## Run

```bash
npm install
npm run dev          # http://localhost:5173
```

Set the API address in `.env` (default matches the API's `launchSettings.json` http profile):

```
VITE_API_BASE_URL=http://localhost:5256/api
```

**The backend must be the secured version** (`Tilescalculator_API_Secured.zip`): the original API had no login,
JWT, CORS or per-user data isolation, all of which this UI needs. See `CHANGES.md` inside that ZIP.

Other scripts: `npm run build` · `npm run preview` · `npm run verify:calc` · `npm run mock`

## Flow

Login → Dashboard → **Customers · Users · Sales Person · Tile Calculation** (+ Logout)

| Route | Screen |
|---|---|
| `/login` | Email + password against the Users table |
| `/` | Dashboard (module counts, recent calculations) |
| `/customers` `/users` `/sales-persons` | List, search, pagination, add, edit, view, delete (confirm dialog) |
| `/tile-calculation` | Saved calculation documents (search, group filter, view/edit/delete) |
| `/tile-calculation/new` | Calculator |
| `/tile-calculation/:docNum` | View saved document (printable) |
| `/tile-calculation/:docNum/edit` | Edit – updates the same document (PUT), never creates a second one |

## Calculations

All formulas live in **`src/utils/calculations.js`** (`customRound`, `calculateStandard`, `calculateWall`,
`calculateSteps`, `validateEntry`, `buildLinePayload`). They are a 1:1 port of the old
`StockView/Views/TileCalculator/Index.cshtml`, including its quirks:

* Wall: heights used = Dark + Light + Highlight. "Total Height" is only validated + saved, not used in any formula.
* Steps: Total_Step_Tiles = steps entered; Total_Riser_Tiles = risers + landing tiles; landing tile areas are the
  hard-coded 300x300 = 1.0, 900x200 = 2.25, 1200x200 = 3.0 (not derived from tile dimensions).
* Saved values are derived exactly as the old `collectFormData` did (`toFixed(2)` text re-parsed, `|| null`).
* Tile sizes/dimensions come from `TC_TileSizes` via the API – nothing hard-coded in React.

### Verification (old vs new)

`npm run verify:calc` loads the **original old functions** (verbatim excerpt in `tests/old-calculator-source.txt`)
into jsdom with the old DOM structure and compares them to the new functions on 4,000 random inputs per group
(87,782 field comparisons incl. saved payloads, `customRound` boundaries). Result: **PASS – identical**.
I also mutation-tested the harness (changed rounding / landing area) and it fails as it should.

## Access control

The UI hides actions by role, **but the real enforcement is in the API** (JWT + ownership filters):

* **Admin** – all customers, users, sales persons and calculations; full CRUD.
* **User** – only rows they created (`Created_By` = their UserName); for Users, only their own account.

The token is kept in `sessionStorage` and sent as `Authorization: Bearer …`; any 401 signs the user out.

## Try the UI without SQL Server

`npm run mock` starts a small mock API on :5256 with the same routes/JSON shapes/role scoping
(`admin@anujtiles.com` / `admin`, `raguraman@anujtiles.com` / `Tiles@123`).

## Structure

```
src/
  main.jsx  App.jsx
  context/    AuthContext, ToastContext
  services/   api.js                (all API calls)
  utils/      calculations.js  areas.js  entries.js  format.js  validators.js
  hooks/      useTileData.js        (tile sizes from the API)
  components/ Layout Sidebar PageHeader DataTable Pagination ConfirmDialog Modal Field
              StateViews ProtectedRoute ResourcePage Icons
    calculator/ CustomerSearch CalculationTypeSelector CalculationForm
                CalculationResults TilePreview LineDetails
  pages/      Login Dashboard Customers Users SalesPersons
              TileCalculation TileCalculator CalculationView
  styles/     base.css layout.css calculator.css
tests/        verify-calculations.mjs  old-calculator-source.txt  mock-api.mjs
```

## Recent updates

* **Dashboard** is now its own sidebar link (available to every signed-in user).
* **Users** module is Admin-only: hidden from the sidebar/dashboard for normal users and the `/users` route itself now requires the Admin role (`ProtectedRoute roles={['Admin']}`), on top of the existing backend enforcement.
* **Tile Calculator**: the tile-shape preview panel was removed. Each added calculation type (Room, Hall, Elevation, …) now gets its own live-updating results box, stacked in the results column, with the "Calculation lines (N)" quick-jump list kept below them.
* **Customer search** now has a Mobile Number / Customer Name toggle. The backend's `search-customers` endpoint already matches either field in one query.
* **Login page** redesigned with CSS-only motion (floating diamonds, a slow sheen sweep and glow on the dark panel, soft drifting blobs and a shimmering accent bar on the card, button shine on hover). All animation respects `prefers-reduced-motion`.
