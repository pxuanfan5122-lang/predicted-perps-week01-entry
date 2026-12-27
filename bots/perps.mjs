// Crypto perps bot — make.fun predicted-perps-week-01.
// Seven-day race, MPPM(gamma=10) over UTC-day splits; perp fills only
// (a spot fill is out of class). Symbols like BTC-PERP.HYPERLIQUID.
// Strategy: slow trend following (EMA cross + momentum confirmation),
// volatility-targeted sizing, funding-rate awareness (do not pay rich
// funding to hold a crowded side), tight gross cap, drawdown guard.
// No leverage targeting: weights are fractions of equity, gross <= 18%.

import { annVol, momentum, ema, volTargetWeight, capGross, drawdownScale, rebalanceOrders } from "../lib/risk.mjs";

export const CONFIG = {
  universe: ["BTC-PERP.HYPERLIQUID", "ETH-PERP.HYPERLIQUID", "SOL-PERP.HYPERLIQUID"],
  targetVol: 0.08,
  nameCap: 0.06,         // max 6% equity per perp
  grossCap: 0.18,        // max 18% gross; perps are volatile, MPPM punishes swings
  maxVol: 1.20,          // skip >120% annualised vol regimes
  fundingBlock: 0.0004,  // hourly funding above 0.04% blocks adding to the
                         // paying side (~35% annualised drag if held)
  fundingScale: 0.0002,  // start scaling down above 0.02%/h against us
  haltDrawdown: 0.035,
  minTradeFrac: 0.01,
  periodsPerYear: 24 * 365, // hourly closes
};

/**
 * @param series { SYMBOL: { closes: [hourly closes], fundingRate: hourly rate } }
 * Positive fundingRate = longs pay shorts.
 */
export function decide({ equity, series, positions = {}, drawdown = 0, commit8, seqStart = 0, config = CONFIG }) {
  const scale = drawdownScale(drawdown, config.haltDrawdown);
  let targets = {};
  const diagnostics = [];

  for (const symbol of config.universe) {
    const s = series[symbol];
    if (!s || s.closes.length < 60) continue;
    const closes = s.closes;
    const vol = annVol(closes.slice(-168), config.periodsPerYear);
    if (vol > config.maxVol) { diagnostics.push({ symbol, skip: "vol", vol }); continue; }

    const fast = ema(closes, 24);
    const slow = ema(closes, 96);
    const mom = momentum(closes, 48);
    let direction = 0;
    if (fast > slow && mom > 0) direction = 1;
    else if (fast < slow && mom < 0) direction = -1;
    if (direction === 0) { diagnostics.push({ symbol, skip: "no-trend" }); continue; }

    // Funding awareness: shrink (or block) when we'd pay rich funding.
    const fundingAgainst = direction * (s.fundingRate ?? 0); // >0 means we pay
    if (fundingAgainst > config.fundingBlock) {
      diagnostics.push({ symbol, skip: "funding", fundingRate: s.fundingRate });
      continue;
    }
    const fundingFactor = fundingAgainst > config.fundingScale
      ? Math.max(0.25, 1 - (fundingAgainst - config.fundingScale) / config.fundingBlock)
      : 1;

    const strength = Math.min(1, Math.abs(mom) / 0.05); // full size at 5% 48h move
    targets[symbol] =
      direction * volTargetWeight(vol, config.targetVol, config.nameCap) * strength * fundingFactor * scale;
    diagnostics.push({ symbol, direction, vol, mom, fundingFactor });
  }

  targets = capGross(targets, config.grossCap * scale);
  const orders = rebalanceOrders({
    equity, targets, positions, commit8, seqStart,
    minTradeFrac: config.minTradeFrac, assetClass: "crypto",
    type: "market", timeInForce: "gtc",
  });
  return { targets, orders, diagnostics };
}
