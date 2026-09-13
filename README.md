# IDX Exchange — Property Search

A Zillow/Redfin-style property search application backed by real MLS data. It has a
React frontend, a Node.js/Express REST API, and a MySQL database (run in Docker)
that stores listings using the legacy **RETS** column naming convention.

Users can browse paginated listings, filter by city / ZIP / price / beds / baths,
sort results, open a detail page with a photo gallery and an embedded map, save
favorites, and (with an Anthropic API key) search in plain English.

## Screenshot

![Listings page](docs/screenshot.png)

> _Add a screenshot at `docs/screenshot.png` — run the app (see setup below) and
> capture the listings page._

## Tech stack

| Layer        | Technology            | Version |
| ------------ | --------------------- | ------- |
| Frontend     | React                 | 19.2    |
|              | React Router          | 7.18    |
|              | react-scripts (CRA)   | 5.0.1   |
| Backend      | Node.js               | 22.x    |
|              | Express               | 5.2     |
|              | mysql2                | 3.22    |
|              | @anthropic-ai/sdk     | 0.x     |
| Database     | MySQL                 | 8       |
| Testing      | Jest                  | 30 (backend) / CRA (frontend) |
|              | Supertest             | 7.2     |
|              | React Testing Library | 16      |
| Tooling      | Docker, Git, ESLint   | —       |

## Architecture

```
Browser  ──HTTP──►  React app (port 3000)
                        │  fetch('/api/...')  — CRA dev-server proxy → :5001
                        ▼
                 Express API (port 5001)
                        │  mysql2 connection pool
                        ▼
                 MySQL 8 in Docker (port 3306)
                   ├─ rets_property
                   └─ rets_openhouse
```

The React dev server proxies `/api/*` to the backend (`"proxy": "http://localhost:5001"`
in `frontend/package.json`), so the frontend calls same-origin paths and there is no
CORS issue in development. Both `GET /api/properties` and `POST /api/search/natural`
build their SQL through one shared query builder (`services/propertyQuery.js`), so
keyword search and natural-language search run through identical, injection-safe logic.

## Local setup (from a fresh machine)

Prerequisites: **Node.js 18+**, **npm**, **Docker**, and **Git**.

### 1. Clone

```bash
git clone <your-repo-url> idx-project
cd idx-project
```

### 2. Start MySQL in Docker

```bash
docker run --name idx-mysql \
  -e MYSQL_ROOT_PASSWORD=your_mysql_password \
  -e MYSQL_DATABASE=idx \
  -p 3306:3306 \
  -d mysql:8
```

### 3. Import the data

The two MLS dumps live in the repo root. Import them into the `idx` database
(the property dump is large, so this takes a few minutes):

```bash
docker exec -i idx-mysql mysql -uroot -pyour_mysql_password idx < rets_property.sql
docker exec -i idx-mysql mysql -uroot -pyour_mysql_password idx < rets_openhouse.sql
```

### 4. (Optional) Add performance indexes

```bash
docker exec -i idx-mysql mysql -uroot -pyour_mysql_password idx < backend/db/indexes.sql
```

See `backend/docs/PERFORMANCE.md` for why these indexes matter.

### 5. Backend

```bash
cd backend
cp .env.example .env          # then edit .env with your DB password
npm install
npm run dev                   # starts the API on http://localhost:5001
```

Verify it is up: `curl http://localhost:5001/api/health` →
`{"status":"ok","database":"connected"}`.

### 6. Frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env          # optional: add a Google Maps key for the detail map
npm install
npm start                     # opens http://localhost:3000
```

The app is now running. The frontend talks to the backend through the dev proxy.

## API reference

Base URL: `http://localhost:5001`

### `GET /api/health`

Liveness + database connectivity check.

**Response 200**

```json
{ "status": "ok", "database": "connected" }
```

### `GET /api/properties`

Paginated, filterable, sortable list of properties.

| Query param | Type   | Notes                                                        |
| ----------- | ------ | ----------------------------------------------------------- |
| `city`      | string | Case-insensitive exact match                                |
| `zipcode`   | string | Exact match                                                 |
| `minPrice`  | number | Inclusive lower bound                                        |
| `maxPrice`  | number | Inclusive upper bound                                        |
| `beds`      | number | Minimum bedrooms                                             |
| `baths`     | number | Minimum bathrooms                                            |
| `sortBy`    | string | One of `price`, `beds`, `sqft`, `date` (whitelisted)        |
| `sortOrder` | string | `asc` (default) or `desc`                                   |
| `limit`     | number | Page size (default 20)                                       |
| `offset`    | number | Rows to skip (default 0)                                     |

**Example request**

```
GET /api/properties?city=Austin&minPrice=300000&beds=3&sortBy=price&sortOrder=desc&limit=2
```

**Response 200**

```json
{
  "total": 42,
  "limit": 2,
  "offset": 0,
  "results": [
    {
      "L_ListingID": "1001",
      "L_SystemPrice": "750000",
      "L_City": "Austin",
      "L_State": "TX",
      "L_Keyword2": "3",
      "LM_Dec_3": "2",
      "LM_Int2_3": "1800",
      "L_Photos": "[\"https://.../1.jpg\"]"
    }
  ]
}
```

**Error 400** — invalid input (bad `limit`/`offset`, negative price, `minPrice` >
`maxPrice`, or a `sortBy` not in the whitelist):

```json
{ "message": "Invalid sortBy value." }
```

### `GET /api/properties/:id`

A single property by listing ID. `:id` must be a numeric string.

**Response 200** — the property object. **404** if not found. **400** on a
non-numeric ID.

```json
{ "message": "Property not found" }
```

### `GET /api/properties/:id/openhouses`

Open-house events for a property, ordered by date then start time.

**Response 200**

```json
[
  { "L_ListingID": "1001", "OpenHouseDate": "2026-01-18", "OH_StartTime": "13:00:00" }
]
```

Returns `[]` when the property exists but has no scheduled open houses; **404**
when the property ID is unknown; **400** on a non-numeric ID.

### `POST /api/search/natural`

Natural-language search. The free-text query is sent to Claude, which extracts
structured filters; those filters are validated and then run through the same
query builder as `GET /api/properties`.

**Request body**

```json
{ "query": "3 bedroom house in Austin under $800k" }
```

**Response 200**

```json
{
  "results": [ /* property objects */ ],
  "total": 7,
  "interpretedFilters": { "city": "Austin", "beds": 3, "maxPrice": 800000 }
}
```

`400` if `query` is missing/empty; `503` if the Anthropic API is unavailable;
`200` with an empty result set and a helpful `message` if no filters could be
extracted from the text.

## Database schema

Two tables, both using legacy **RETS** column names (not RESO). They are joined
on the listing ID.

### `rets_property` — one row per listing

| Column                | Meaning                                   |
| --------------------- | ----------------------------------------- |
| `L_ListingID`         | Listing ID (used as the join key)         |
| `L_City`              | City                                      |
| `L_Zip`               | ZIP code                                  |
| `L_State`             | State                                     |
| `L_Address`           | Street address                            |
| `L_SystemPrice`       | List price                                |
| `L_Keyword2`          | Bedrooms                                  |
| `LM_Dec_3`            | Bathrooms                                 |
| `LM_Int2_3`           | Square footage                            |
| `YearBuilt`           | Year built                                |
| `ListingContractDate` | List date (used for the "Newest" sort)    |
| `L_Photos`            | JSON-encoded array of photo URLs (string) |

### `rets_openhouse` — many rows per listing

| Column          | Meaning                            |
| --------------- | ---------------------------------- |
| `L_ListingID`   | Listing ID → `rets_property`       |
| `OpenHouseDate` | Date of the open house             |
| `OH_StartTime`  | Start time                         |

**Relationship:** one property → many open houses, via `L_ListingID`
(one-to-many). The column names are deliberately cryptic because they come
straight from the MLS RETS feed; `services/propertyQuery.js` is the single place
that maps friendly names (`city`, `beds`, …) to these real columns.

## Testing

```bash
# Backend (Jest + Supertest, database pool mocked)
cd backend && npm test
npm run test:coverage

# Frontend (React Testing Library)
cd frontend && CI=true npm test -- --coverage --watchAll=false
```

Coverage highlights: backend routes ~94% statements (`properties.js` ~92%,
`search.js` 100%); frontend `Pagination` and `PropertyFilters` 100%,
`PropertyCard` ~83% — all above the 70% target.

## Known issues & future improvements

- **Natural-language search needs Anthropic credits.** The frontend wiring and
  backend endpoint are complete, but with an unfunded API key the request returns
  a `503`; the search bar surfaces that message and the rest of the app is
  unaffected. Add credits and it works with no code change.
- **No docker-compose yet.** MySQL is started with a manual `docker run`. A
  `docker-compose.yml` that also loads the dumps on first boot would make setup
  one command.
- **Large SQL dumps are committed.** `rets_property.sql` is ~600 MB; moving the
  seed data to Git LFS or an external download would slim the repo.
- **Photo data is dirty.** Some `L_Photos` values are malformed JSON; the UI
  parses defensively and falls back to a placeholder, but the underlying data is
  not cleaned.
- **Future:** map clustering for many results, saved-search alerts, server-side
  auth for favorites (currently stored per-browser in `localStorage`), and image
  lazy-loading for faster listing pages.
