# FlakeGuard

FlakeGuard ingests CI test results and identifies tests that pass and fail on the same commit. It provides a ranked dashboard, test history, and quarantine controls.

## Stack

- React and Vite
- Express
- MongoDB and Mongoose
- Zod validation
- Jest-style Node test runner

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
