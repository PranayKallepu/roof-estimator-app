# Architectural Decisions

## Stack Choice

**MongoDB + Mongoose over PostgreSQL + Prisma.** The core data model — a `Config` document with a nested array of questions, each with a nested array of options that have different fields depending on the question — is naturally a document shape, not a relational one. Modeling it relationally would mean an `options` table with a lot of nullable columns (`rate_per_sqft`, `multiplier`, `tear_off_per_sqft` only ever one populated per row) or several polymorphic join tables. Mongoose's flexibility also matches the brief's requirement that non-technical users (Marcus) can edit config shape-adjacent things — like adding a new option to a select question — without a migration.

**Express over Next.js API routes.** The brief has two genuinely separate concerns (a public marketing-adjacent estimator and a gated admin tool). Keeping a standalone Express API makes the auth boundary explicit (one router file, one middleware) rather than relying on per-route checks scattered across Next.js API files.

**React + Vite over Next.js for the frontend.** Neither surface needs server-side rendering or SEO beyond a normal SPA — the estimator's content is entirely dynamic and fetched at runtime anyway, so pre-rendering wouldn't help. Vite keeps the build simple and keeps the "frontend never hardcodes rates" requirement easy to audit (one `client/src` tree, no server components mixing concerns).

**JWT in an httpOnly cookie over Basic Auth.** The brief's own example code shows Basic Auth, which is simple but has real downsides for a real Owner Panel: no real "log out" (the browser caches the credential prompt), no session expiry, and a password sent on every single request. A JWT in an httpOnly, `sameSite=lax` cookie gives a real login page, a real logout, and a 12-hour expiry, while still degrading gracefully to a Bearer token for scripts/tests.

## The Cost Formula, in Plain Language

1. **Start with the raw material cost:** roof area × the selected material's price per square foot, then add 10% on top as a waste factor (offcuts, mistakes, extra ordered material).
2. **Add tear-off cost:** roof area × a per-square-foot rate that depends on how many old roofing layers have to come off first (nothing, one layer, or two).
3. **Apply pitch and story multipliers:** steeper roofs and taller buildings cost more to work on safely, so the subtotal from steps 1–2 is multiplied by a pitch multiplier and a stories multiplier.
4. **Add a flat permit fee** ($350) — this doesn't scale with size, so it's added after the multipliers, not before.
5. **That total is the "mid-point" estimate.** Because a real quote depends on an on-site inspection, we don't show one number — we show a range: mid-point minus 12% as the low end, mid-point plus 12% as the high end.

All of this happens in `server/src/services/calculator.js`, using only values pulled from the active `Config` document — never from the request body — so a tampered client request can change _which_ material/pitch/etc. is selected, but never _how much_ each one costs.

## What Was Out of Scope

- **Complex role permissions.** The brief describes two people (Dale, Marcus) sharing one Owner Panel. We implemented a single `AdminUser` model and a single auth level rather than building role-based permissions (e.g., "Marcus can edit rates but not delete leads"). A real production launch would likely want at least a read-only vs. edit distinction.
- **Multi-tenancy.** The schema assumes exactly one business and one active `Config` at a time (`is_active: true`). Supporting multiple roofing companies on one deployment would require scoping every model to a `business_id` and reworking the "one active config" invariant into "one active config per business."
- **Email/SMS notifications to Dale on new lead.** The brief asks for lead capture and display, not notification delivery; wiring up something like SendGrid or Twilio was treated as a follow-up integration, not core to the estimator/panel loop.
- **Soft-delete / config version history UI.** Every save creates a new `Config` document and flips `is_active`, so version history technically exists in the database, but there's no Owner Panel screen to browse or roll back to a prior version yet.

## Seed Data Oddities Handled

- **String-typed multipliers.** The brief calls out `multiplier: "1.12"` as a possible legacy string. The Mongoose schema declares these fields as `Number`, so Mongoose coerces valid numeric strings on save; the calculator also explicitly wraps every rate/multiplier read in `Number(...)` as a second line of defense in case a future manual DB edit reintroduces a string.
- **Options with mismatched fields.** Not every option object has the same shape — a material option has `rate_per_sqft`, a pitch option has `multiplier`, a layers option has `tear_off_per_sqft`. Rather than forcing one flat "value" field, the schema keeps them as distinct optional fields, and the calculator's `getSelectedOption` helper only ever reads the field relevant to that question.
- **A question the owner isn't ready to launch (`gutters`).** Seeded with `active: false` so it exists in the database and is immediately toggleable from the Owner Panel, without needing a code change or redeploy to "launch" it later.

## Questions for Dale Before Production Launch

1. Should the **permit fee** vary by city/county, or is a single flat $350 accurate everywhere Northline operates?
2. Is the **12% spread** a fixed business rule, or should it tighten/widen based on job size (e.g., smaller jobs have more relative uncertainty)?
3. Who should receive an alert when a new lead comes in — Dale, Marcus, or both — and by what channel (email, SMS, both)?
4. Should submitted leads that never get a rate update still show their _original_ estimate, or would Dale want a way to see "what would this same job cost under today's rates"?
5. Are there compliance/record-retention requirements for storing customer contact info (name/phone/email) that should shape how long leads are kept?
