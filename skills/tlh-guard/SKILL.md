---
name: tlh-guard
description: Find tax-loss harvesting candidates and block wash sales across every household account and pending proposal.
version: 0.3.0
license: MIT
permissions: [ledger:read, prices:read]
writes_allowed: false
---

<!-- Groundwork sample skill (MIT License, see /LICENSE). Used by the public demo's PRT-03 alert. -->

## When to run

Weekly from October to December, and after any drop of 5% or more in a held fund.

## Procedure

1. List taxable lots with an unrealized loss above the household's threshold.
2. For each, scan all accounts of both spouses (IRAs, 401(k)s, HSA, taxable) for purchases of the
   same security in the 30 days before today, and for scheduled dividend reinvestment.
   A purchase inside an IRA permanently disallows the loss (Rev. Rul. 2008-5).
3. Scan pending proposals from other skills (for example `etf-xray`) for buys of the same security.
4. Suggest a replacement that tracks a different index, so it is not "substantially identical".
5. Split the benefit honestly: the part that offsets this year's gains or up to $3,000 of ordinary
   income, and the part carried forward.
6. Output the sell/buy pair, the no-rebuy date (sale date + 30 days), the accounts where
   reinvestment must be paused, and the questions for a CPA.

## Never

- Place trades or change reinvestment settings.
- Report the whole loss as this year's tax saving.
