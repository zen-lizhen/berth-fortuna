# Fortuna by Berth — Household Finance Agent (Public Demo)

Fortuna, from Berth, is a financial specialist agent that keeps a household's tax, portfolio and benefits setup optimized before
the CPA or CFP® review. It checks continuously, shows its evidence and trade-offs, waits for the household's approval,
and hands their professionals a brief to confirm.

> **Public demo.** Fictional household (*Maya & Devon Patel*, married filing jointly, Colorado, tax year 2026). No
> login, no bank connections, nothing executed. Educational only; not tax, legal or investment advice.

**Scope:** v1 covers US households only (federal and state rules). Next: rule packs for other countries, starting with
US families living in the UAE.

## What the demo shows

A guided path through four alerts, ordered by deadline:

| Code | Alert | Headline figure |
| --- | --- | --- |
| PRT-03 | Tax-loss harvest with a wash-sale guard across 6 accounts and pending proposals | $852 tax saved in 2026 + $1,847 carryforward |
| BEN-01 | 401(k) employer match shortfall, with a take-home vs. cash-reserve simulator | +$3,550/yr employer match |
| TAX-02 | Unclaimed childcare credit, then a $7,500 Dependent Care FSA next plan year | +$1,200 on the 2026 return |
| PRT-04 | Hidden concentration inside funds (ETF look-through), with a two-phase plan | NVDA 11.3% → 5.0% after both phases |

Each alert has its evidence, impact on take-home pay, taxes, risk and future reserves, the steps, the questions for a
professional, and Approve / Dismiss with a journal entry. The brief exports as Markdown (copy or download).

### One source of truth

Every figure is computed once in [`src/lib/model.ts`](src/lib/model.ts) and reused by the alert, the KPI cards, the
goals, the brief and the journal. [`src/lib/model.test.ts`](src/lib/model.test.ts) pins the expected values and checks
the alerts use them.

### Simulator quarantine

The 401(k) slider is a preview. Headline figures, goals and the journal use the *applied* rate and change only when
you press **Apply** (or approve). **Reset preview** returns the slider to the applied rate; **Reset demo** restores
everything.

### Open files

- [`knowledge/us-tax-2026/irc-21-dependent-care.yaml`](knowledge/us-tax-2026/irc-21-dependent-care.yaml): sample tax rule
- [`skills/etf-xray/SKILL.md`](skills/etf-xray/SKILL.md) and [`skills/tlh-guard/SKILL.md`](skills/tlh-guard/SKILL.md): sample specialist skills

The ledger layer (mifo) is local-first; its open-source release is planned and not part of this repository.

## The film

The landing page plays a cartoon film of the Patels working with Fortuna, drawn in code with Remotion and voiced with
recorded Gemini text-to-speech takes (`scripts/voices/takes.json`, cut into clips by `scripts/split-voices.py`).

| Cut | Link | Length |
| --- | --- | --- |
| Full film | `/` | about 7 min |
| 2-minute demo (for the submission deck) | `/?cut=2min` | 1:59 |
| 1-minute cut | `/?cut=short` | about 1:15 |

Render a cut to an MP4 (1920×1080, H.264 + AAC) with the Google Chrome already installed; Remotion downloads no browser:

```bash
node scripts/render-video.mjs                                   # 2-minute demo → ~/Downloads/berth-fortuna-demo-2min.mp4
node scripts/render-video.mjs --composition FortunaFull --out ~/Downloads/berth-fortuna-full.mp4
node scripts/render-video.mjs --still 3300 --out frame.png      # one frame, for checking
```

## Local development

```bash
npm install
npm run dev
```

## Tests and production build

```bash
npm test
npm run build
npm run preview
```

## Deployment

- **Do not enable Vercel GitHub auto-deployment.**
- Deploy explicitly with the Vercel CLI after every PR merge into `main`:

```bash
vercel --prod
```

Live demo: https://berth-fortuna.vercel.app

## License

[MIT](LICENSE)
