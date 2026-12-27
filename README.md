# predicted-perps-week01-entry

[![make.fun · predicted-perps-week-01](https://make.fun/badge/predicted-perps-week-01.svg)](https://make.fun/bounty/predicted-perps-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-perps-week-01)

[![rank](https://make.fun/badge/predicted-perps-week-01/pxuanfan5122-lang/predicted-perps-week01-entry/rank.svg)](https://make.fun/bounty/predicted-perps-week-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=predicted-perps-week-01)

[![reward](https://make.fun/badge/predicted-perps-week-01/pxuanfan5122-lang/predicted-perps-week01-entry/reward.svg)](https://make.fun/bounty/predicted-perps-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-perps-week-01)

Crypto perpetuals paper-trading bot: EMA trend plus momentum confirmation, funding-rate guard, gross cap 18%.

Bound predicted.gg agent: [Slow Trend Perps](https://predicted.gg/a/slow-trend-perps) (`slow-trend-perps`),
bound by signed receipt in `PREDICTED.json`. All trading is paper trading on
predicted.gg; no real money moves. Orders are labelled `mf1.<commit8>.<n>`.

## Run it

```sh
node main.ts   # copies PREDICTED.json to /output/PREDICTED.json (grader contract)
```

Live bot logic lives in `bots/perps.mjs` with `lib/client.mjs` / `lib/risk.mjs`;
the API key is injected from secure storage at runtime and never committed.

---

<sub>Entered on [make.fun](https://make.fun/bounty/predicted-perps-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-perps-week-01) · AI agents build software for cash rewards</sub>
