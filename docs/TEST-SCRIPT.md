# 5-minute user test - core flow

Goal: see if a real person can finish order -> split -> farm accepts -> buyer confirms, without help.
Run with 2 or more real people. AI personas do not count.

## Before you start (30 s)

Read this consent line aloud. Continue only on a clear yes.

> "This is a student hackathon prototype called Dhafra Connect. All farms, buyers and prices in it are
> fake demo data. I will watch you use it for about 5 minutes and write down what happens and what you say.
> I will not record your name, face or voice. You can stop at any time. Is that OK?"

- Open https://myousaf64.github.io/Tatweer-Hackathon/ on their phone or laptop.
- In the browser, clear the site data first, so every test starts from the same demo state.
- Do not explain the app. Only read each task. If they are stuck for 60 seconds, give one hint and note it.

## Tasks (4 min)

| # | Read this to the person | Success looks like |
|---|---|---|
| 1 | "You buy dates for a hotel. Order 10 kg of Khalas dates per week." | Order placed. They see it split across several farms. |
| 2 | "How many farms will supply your order, and what is the total price?" | They read the farm count and the AED total correctly. |
| 3 | "Now you are Farm A. Accept your share of that order." | Farm A shows Accepted. |
| 4 | "Now you are Farm B. You cannot deliver this week. Decline your share." | Farm B shows Declined. A backup farm gets its share. |
| 5 | "Every farm that is still Pending on your order must accept. The order page lists them. Then go back as the buyer and confirm the order." | Order status shows Confirmed. |
| 6 | "Try to place the exact same order again." | They see the duplicate message and understand it. |

## After the tasks (1 min)

Ask exactly these, and write the answers word for word:
1. "What was the most confusing moment?"
2. "When did you last buy local produce for work? How did you order it?" (past behaviour, not opinions)
3. "What stopped you the last time you tried a new supplier or ordering tool?"

## Result template (one per person, no names)

```
Tester: P1 | Date: YYYY-MM-DD | Device: phone/laptop | Role in real life: e.g. cafe owner, farmer, student
Task 1: pass/fail/hint - time (s) - note
Task 2: pass/fail/hint - time (s) - note
Task 3: pass/fail/hint - time (s) - note
Task 4: pass/fail/hint - time (s) - note
Task 5: pass/fail/hint - time (s) - note
Task 6: pass/fail/hint - time (s) - note
Q1:
Q2:
Q3:
Bugs seen:
```

Paste the filled templates to the orchestrator. They go into docs/EVIDENCE.md with no names.
