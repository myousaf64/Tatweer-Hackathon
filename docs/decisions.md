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
