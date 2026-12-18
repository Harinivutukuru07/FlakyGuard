# Code0 Activity Log

## 1. Generate Mongoose schemas

- **Prompt:** Create Run, TestResult, and Test schemas matching the FlakeGuard access patterns.
- **Result:** Added enum validation, required fields, unique test names, and the test result indexes.
- **Verification:** Reviewed constraints and added the index for test name plus commit, and test name plus newest history.

## 2. Draft flakiness aggregation

- **Prompt:** Implement same-commit pass/fail detection without HTTP or database dependencies.
- **Result:** Added `computeFlakiness` and status labels.
- **Verification:** Compared hand-calculated cases against Node unit tests.

## 3. Generate seed script and tests

- **Prompt:** Produce demo CI data and edge-case unit tests.
- **Result:** Added realistic commits and tests plus pure flakiness tests.
- **Verification:** Seed data was reviewed and tests cover empty, flipped, cross-commit, always-fail, and label cases.

## 4. Build and debug

- **Prompt:** Debug the assembled MERN application through build and test output.
- **Result:** Added the React dashboard and Express API, then use build/test checks for verification.
- **Verification:** Record passing build and test output after running the final validation commands.
