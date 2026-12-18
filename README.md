# FlakeGuard

FlakeGuard ingests CI test results and identifies tests that pass and fail on the same commit. It provides a ranked dashboard, test history, and quarantine controls.

## Stack

- React and Vite
- Express
- MongoDB and Mongoose
- Zod validation
- Jest-style Node test runner

## Architecture and application workflow

The app has three main parts:

- **React and Vite client:** Displays the dashboard, filters, test history, and quarantine controls. API calls are centralized in `client/src/services/api.js`.
- **Express API:** Routes requests through validation middleware, controllers, and services. The error handler returns consistent JSON errors.
- **MongoDB:** Mongoose models persist CI runs, individual test results, and each test's quarantine state.

### Ingesting a CI run

1. A CI system posts a commit SHA and its test results to `POST /api/runs`.
2. Zod validates the payload before the controller calls the run service.
3. The service stores the run, its individual results, and any newly seen tests.
4. The API returns the run ID and number of test results recorded.

### Viewing and acting on test results

1. The dashboard requests `GET /api/tests` with search, status, and sort options.
2. The test service loads tests and their results, groups each test's results by commit, and calculates the flakiness score.
3. The dashboard ranks and labels the tests. Opening a test loads its recent history; quarantine actions update its saved state.

Flakiness is computed from stored results when tests are listed. A commit is flaky when its results for one test include both `pass` and `fail`. The current implementation calculates this in the service layer rather than a MongoDB aggregation pipeline.

## Screenshots

### Dashboard

![FlakeGuard dashboard with test rankings and filters](Screenshots/Screenshot%20%28148%29.png)

### Test detail and history

![FlakeGuard test detail panel with flakiness score and recent history](Screenshots/Screenshot%20%28149%29.png)

### Log a CI run

![FlakeGuard form for entering a CI run and test results](Screenshots/Screenshot%20%28150%29.png)

## Setup

### Prerequisites

- Node.js and npm
- MongoDB local installation or MongoDB Atlas

### Installation

1. Clone the repository:

```powershell
git clone https://github.com/Harinivutukuru07/FlakyTest.git
cd FlakyTest
```

2. Install dependencies:

```powershell
npm install
npm install --prefix server
npm install --prefix client
```

3. Configure environment variables:

```powershell
copy .env.example .env
```

Set your MongoDB connection string in `.env`.

4. Seed demo data:

```powershell
npm run seed
```

5. Start the application:

```powershell
npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://localhost:5000](http://localhost:5000)

## API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/runs` | Ingest CI results |
| GET | `/api/tests` | Ranked test list |
| GET | `/api/tests/:id` | Test detail and history |
| PATCH | `/api/tests/:id/quarantine` | Update quarantine state |
| GET | `/api/health` | Health check |

Example ingest payload:

```json
{
  "commitSha": "abc123",
  "branch": "main",
  "results": [
    { "testName": "test_login", "status": "pass", "durationMs": 420 },
    { "testName": "test_payment", "status": "fail", "durationMs": 310 }
  ]
}
```

## Flakiness algorithm

A test is flaky only when it has both pass and fail results for at least one commit:

```text
flakiness = flaky commits / total commits test ran on
```

Labels are configured in `server/src/services/flakiness.js`: 0 is Stable, above 0 and below 0.25 is Suspect, and 0.25 or above is Flaky.

## Testing

Run backend unit tests:

```powershell
npm test
```

Build the frontend for production:

```powershell
npm run build
```

### Test Results

- Backend unit tests: 5 passed.
- Frontend production build: successful.

## Code0 development experience

Code0 was used to help draft the Mongoose models and indexes, the pure flakiness scoring function, and the seed script and unit tests. The generated changes were reviewed against the intended same-commit definition and checked with the unit tests and frontend production build. The activity notes are in [`docs/code0-log.md`](docs/code0-log.md).

## Known limitations

- CI systems must post results to the API themselves; there is no provider-specific webhook integration.
- Authentication and role-based access are not implemented.
- API and database integration tests are not included; automated coverage currently focuses on the flakiness function.
- Test listing currently loads test results into the service for scoring, which is intended for the demo-sized dataset rather than large-scale CI history.
- Run ingestion uses multiple database writes without a transaction, so a database failure partway through ingestion may leave partial data.
