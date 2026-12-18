---
name: etf-xray
description: Look through every fund a household holds and flag hidden single-company and sector concentration against its investment policy.
version: 0.4.2
license: MIT
permissions: [ledger:read, fund_constituents:read]
writes_allowed: false
---

<!-- Groundwork sample skill (MIT License, see /LICENSE). Used by the public demo's PRT-04 alert. -->

## When to run

Monthly, and whenever a new stock or fund lot appears in the ledger.

## Procedure

1. Read every holding across taxable accounts, 401(k)s, IRAs and HSAs.
2. Expand each fund (VTI, QQQ, VGT, VXUS…) into its constituent company weights.
3. Add direct stock to fund-held stock to get each company's real share of the portfolio, and each sector's.
4. Flag any company above the policy's single-company cap (default 6%) and any sector outside its target band.
5. Propose the lowest-tax fix first (swaps inside tax-advantaged accounts), then show what is still left over.
   Never present a partial fix as complete.
6. Before proposing any purchase, check pending proposals from other skills (for example `tlh-guard`)
   so that a buy here does not trigger a wash sale there.
7. Output: the evidence table, the plan's before/after figures, the estimated tax of each phase,
   and the questions for a CFP® professional.

## Never

- Place trades or move money.
- Claim a plan brings the portfolio "in policy" unless every flagged figure is inside its limit after the plan.
