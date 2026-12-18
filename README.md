# PreAdvisor — Continuous Financial Setup Agent (Public Demo)

Public interactive prototype for **PreAdvisor**, a continuous financial specialist agent (pre-CPA / pre-CFP) optimizing household tax, portfolio, and benefits setup.

> **Public Demo Notice:** Uses fictional household data only (*Maya & Devon Patel*, Married Filing Jointly, Tax Year 2026). No login, no bank credentials, and approval-gated writes only.

## Highlights
- **Household Goals & Continuous Checklist:** Live-linked Tax, Portfolio, and Benefits diagnostic checks.
- **401(k) Match Shortfall Simulator:** Interactive trade-off model comparing biweekly take-home pay, marginal tax shield, captured employer match, 12-month cash runway, and 10-year retirement reserve delta.
- **Missed Tax Credit & Tax-Loss Harvesting:** Ledger-verified Form 2441 dependent care credit ($1,200) and wash-sale-cleared `VXUS` → `IXUS` harvest blueprint.
- **ETF Look-Through Concentration X-Ray:** Decomposes `VTI`, `QQQ`, `VGT`, and direct holdings to uncover hidden single-issuer and sector overlap, with a tax-aware rebalance preview.
- **Decision Journal & CPA / CFP Brief:** Human-approved journal entries (`mifo` audit trail) and a copyable Markdown handoff brief for human professionals.
- **Open & Private Architecture:** Open-source ledger (`mifo`), open financial knowledge, open context engineering skills, and isolated private / hosted / any-model runtime freedom.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deployment

- **Do not enable Vercel GitHub auto-deployment.**
- Trigger production deployments explicitly via the Vercel CLI after every PR merge:

```bash
vercel --prod
```

Live demo: https://preadvisor-demo.vercel.app

