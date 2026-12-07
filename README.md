# Fraction Master — Энгийн бутархай

6-р ангийн математикийн энгийн бутархайн интерактив сургалт (Next.js).

- **Бодлого бодох** — practice problems with hints and scoring
- **Бутархай тоо** — step-by-step fraction calculator (+, −, ×, ÷, reciprocal)
- **30 онооны сорил** — 30-point assessment builder

## Structure

- `src/lib/math/fractionEngine.ts` — exact BigInt fraction engine
- `src/app/api/math/evaluate/route.ts` — `POST /api/math/evaluate` (`calculate` / `verify` modes)
- `src/components/*` — UI panels

## Development

```bash
pnpm install
pnpm dev
```

Pushing to `main` deploys production on Vercel; other branches get preview deployments.
