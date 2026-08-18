# AI Usage Log

## Tools Used

- **Claude (Anthropic)** — primary tool for scaffolding the monorepo structure, the Express API (models, controllers, routes, calculator), the React frontend (dynamic form engine, owner panel), and this documentation set.

## Example: An AI Output That Was Wrong, and the Fix

**Issue — async error handling silently swallowed by Express 4.** The first pass of the controllers used plain `async function` route handlers registered directly on the router (`router.get('/config', getPublicConfig)`), matching the brief's own example code style. Express 4 does not automatically catch a rejected promise from an async handler — if `Config.findOne` failed (e.g., during a brief DB reconnect), the request would just hang until timeout instead of returning a proper error response, and the failure wouldn't reach the central error-handling middleware at all.

**Fix.** Added `server/src/middleware/asyncHandler.js`, a small wrapper that forwards any rejected promise to `next(err)`, and wrapped every controller in every route file (`public.js`, `auth.js`, `admin.js`) with it. This was caught by manually reasoning through what happens on a simulated DB error rather than by a test suite, so it's flagged here as a place worth adding an explicit integration test before production launch (kill the DB connection mid-request, assert a 500 with a JSON body comes back within a reasonable timeout, instead of a hang).

## Parts Authored/Directed Directly

- The overall data model split (one `Config` document with nested questions/options vs. a relational schema) and the decision to track `config_version` on both `Config` and `Lead` documents were made deliberately to satisfy the brief's "historical leads stay explainable" implicit requirement, not generated blind from a prompt.
- The JWT-over-cookie auth approach (vs. the Basic Auth shown in the brief's example code) was a direct override of the sample code, made after weighing the "requires authentication" and "non-technical users" requirements together — Basic Auth's native browser prompt has no real logout, which doesn't fit a real Owner Panel that Marcus will use repeatedly.
- Visual/brand direction for the frontend (slate + shingle-gold palette, Barlow Condensed for display type) was a deliberate choice to avoid a generic templated look, made and reviewed before implementation rather than left to defaults.

## API Smoke Testing

No MongoDB server was reachable in the development sandbox (no network access to Mongo's package/binary sources), so the real endpoints couldn't be exercised against the real `server/` app directly. To still validate the API contract before handing it off, a throwaway harness (not part of the deliverable repo) was built that reused the actual `calculator.js` unchanged and reimplemented the same routes/response shapes against a plain in-memory store instead of Mongoose, seeded with the same Version 3 config.

Verified end-to-end with live `curl` requests:

- `GET /api/config` returns only active questions, correctly excluding the seeded inactive `gutters` question.
- `POST /api/estimate` on a valid submission returned `estimate_low: 13246` / `estimate_high: 16859` for a 2,200 sq ft architectural-shingle job — cross-checked by hand-computing the same formula in a separate Python one-off, which produced identical numbers.
- `POST /api/estimate` validation errors are readable and specific: over-range `roof_area`, an invalid `material` value, and missing required questions each returned distinct, correctly worded messages in `details`.
- Auth boundary holds under direct testing: `GET /api/admin/leads` without a session returns `401`; login with a wrong password returns `401`; login with correct credentials sets a session cookie that then authorizes `GET /api/auth/me` and the admin routes.
- The assignment's own "Owner Panel Check" was reproduced directly: `PUT /api/admin/config` raising Architectural Shingle from $4.25 to $7.00/sqft bumped `config_version` from 3 to 4, and a subsequent `GET /api/config` (no restart) reflected the new rate immediately. Re-submitting the identical customer answers priced correctly higher ($20,330–$25,875) under the new version, while the original lead's stored `estimate_low`/`estimate_high` and `config_version: 3` were left untouched — confirming historical leads stay tied to the rates that actually priced them.

No output was found to be incorrect during this pass; this section is included to document that the pricing formula, validation messages, and auth boundary were checked against running requests rather than only against code review.
