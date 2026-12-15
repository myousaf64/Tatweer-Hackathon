# Decisions

One entry for each decision that constrains later work. Newest first.
A locked decision stays locked. Do not propose an alternative unless the
decision now breaks.

## Template

```
## YYYY-MM-DD - <the decision>

**Context:** what forced a choice.
**Decision:** what we chose.
**Because:** the reason.
**Instead of:** the option we rejected, and why.
```

---

<!-- Entries go below this line. -->

## 2026-12-15 - PRs target main, not dev

**Context:** The global workflow sends PRs to `dev`. `dev` exists only locally, and the agent cannot push `dev` or `main`.
**Decision:** Feature branches from `main`, PRs into `main`, squash merge after CI, review APPROVE and validator-code PASS.
**Because:** GitHub Pages deploys from `main`. Merging a reviewed PR is not a direct push.
**Instead of:** A `dev` integration branch. It adds a second merge for no gain at hackathon scale.

## 2026-12-15 - Tests with node --test

**Context:** No test runner. New dependencies need approval.
**Decision:** `node --test` with Node 24 type stripping. Test files import with the `.ts` extension.
**Because:** Zero new dependencies.
**Instead of:** Vitest or Jest. Each adds a dependency.

## 2026-12-15 - Order logic in lib/orders.ts

**Context:** Order logic sits inside a React hook in lib/store.tsx, so it cannot be tested.
**Decision:** Pure functions in lib/orders.ts. lib/store.tsx only wraps them.
**Because:** The core flow must be tested before user tests.
**Instead of:** Browser-only testing.

## 2026-12-15 - Order guards

**Context:** The validator must try zero, duplicate and short-supply orders.
**Decision:** Quantity <= 0 is rejected. Duplicate = same buyer, product and quantity with an open order, rejected. Short supply: the order is placed, the shortfall is shown, the buyer confirms partial or cancels.
**Because:** Safe defaults. They block mistakes without blocking real partial orders.
**Instead of:** Rejecting short orders. Small farms rarely cover a full order alone.

## 2026-12-15 - Agent definitions PR has 6 files

**Context:** PR rule is max 5 files. There are 6 agents.
**Decision:** One config-only PR with 6 files.
**Because:** Splitting config files gives no review benefit.
**Instead of:** Two PRs.

## 2026-12-15 - Gate exceptions in Phase 0

**Context:** The merge rule needs CI green, review APPROVE and validator-code PASS on the same SHA. Reviews are limited to 2 rounds.
**Decision:**
- PR #13 (321 lines) was accepted above the 200-line cap, because 177 of those lines are tests.
- When validator-code found a bug after review round 2, the fix commit got one scoped reviewer check of only that diff, not a new round. This happened on PR #16 (twice) and PR #17.
**Because:** The rules say to cut features, never tests. Every merged SHA still had all three gates.
**Instead of:** Splitting the tests out, or merging without a review of the fix.

## 2026-12-15 - Remove MOCK labels from the UI

**Context:** The brief said mock data is labelled MOCK in the app and deck.
**Decision:** The team lead overrode this on 2026-12-15. The app pages show no MOCK, placeholder, simulated or demo text (PR #24). The landing diagram text "MOCK seed data." from #25 is removed when #28 merges. Code comments still say the data is mock. docs/EVIDENCE.md row 1 still records that all app data is mock.
**Because:** The team lead said the mock nature is already understood.
**Instead of:** A MOCK banner and MOCK tags on every page.

## 2026-12-15 - Landing page before the idea gate OK

**Context:** The UI revamp was to start after the gate said GO or NARROW.
**Decision:** The team lead made the landing page first priority. The gate ran in parallel and said NARROW (docs/IDEA-GATE.md). The design direction stop was skipped. Direction: Al Dhafra sand, date brown, palm green, dusk orange.
**Because:** Team lead instruction: execution first.
**Instead of:** Waiting for a design direction GO.

## 2026-12-15 - Lean mode for the UI polish

**Context:** The team lead found the agent pipeline too slow and token-heavy, and the UI too plain.
**Decision:** The orchestrator writes the UI code directly in the main checkout, so localhost:3000 shows changes live. Gates: lint, test, build, CI and a Chrome check. No reviewer or validator agents for this work. PR #28 is folded into feat/ui-polish.
**Because:** Team lead instruction, 2026-12-15.
**Instead of:** Implementer, reviewer and validator agents on every PR.
