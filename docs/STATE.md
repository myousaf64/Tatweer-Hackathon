# State

Updated: 2026-12-15 by orchestrator. Max 30 lines.

## Phase
Phase 0: ship the core. Due 15 Dec 23:59 UAE (source: team lead brief, 2026-12-15).
Status: core flow merged and live. Waiting for 2+ real user tests (issue #4). STOP until results arrive.

## Live
- Demo: https://myousaf64.github.io/Tatweer-Hackathon/ (MOCK data)
- Repo: https://github.com/myousaf64/Tatweer-Hackathon (PRIVATE, must be public before submission)

## Done
- Order -> split -> farm accepts/declines (backup takes share) -> buyer confirms. PRs #13, #14, #16, #17.
- Guards: zero/negative qty, duplicate order, short supply (partial confirm or cancel). 14 node tests.
- CI on PRs (lint, test, build). MOCK banner on every page.

## Next
- docs/TEST-SCRIPT.md with 2+ real people. Paste results (no names).
- Phase 1 idea gate after results. Then CI/CD (dev branch, rulesets) after your GO.
- Queued after the gate: UI revamp + landing page.

## Blocked / needs human
- Issues labelled `human`: #4 user test (due tonight), #5 interviews, #6 partner letter, #7 video, #8 public + submit, #15 explain-back test.
