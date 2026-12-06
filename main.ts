// BTC Ledger entry — "trade 3 assets, keep the most BTC".
//
// Every step the harness sends one line per asset (ETH, SOL, RAY) carrying the BTC-quoted
// open/high/low/close of that 15-minute candle. The score is the final BTC balance scaled by
// one minus the worst drawdown of the equity curve, so the bot is judged on how much BTC it
// keeps and how deep it ever dipped while keeping it.
//
// The bot therefore only takes a side when one asset has a clear move against BTC over a long
// lookback, spreads the entry instead of going all in, and leaves on a trailing stop measured
// from the best close it saw while holding.
// Constants below are the ones that survived a local sweep over the practice window; the
// surrounding neighbourhood (lookback 96-160, stop 40-80) scored within 2% of them, so the
// entry/exit shape matters more than the exact numbers.
const LOOKBACK = 96;   // closes of history the entry signal reads (24 hours of 15m candles)
const EDGE_PM = 2;     // per-mille move over that lookback required before taking a side
const PCT = 60;        // percent of total holdings a buy spends
const STOP_PM = 60;    // per-mille fall from the best close since entry that exits
const ASSETS = ["ETH", "SOL", "RAY"] as const;

const closes: Record<string, bigint[]> = { ETH: [], SOL: [], RAY: [] };
let held: string | null = null;   // asset the bot believes it is long, null when in BTC
let peak: bigint = 0n;            // best close seen while holding
let lastSoldStep: string | null = null;  // guards against buying on the same line as a sell

// Strongest BTC-quoted move over LOOKBACK: the only asset worth being in, if any clears EDGE_PM.
function strongest(): string | null {
  let best: string | null = null;
  let bestEdge = BigInt(EDGE_PM);
  for (const a of ASSETS) {
    const c = closes[a];
    if (c.length <= LOOKBACK) continue;
    const then = c[c.length - 1 - LOOKBACK];
    const edge = ((c[c.length - 1] - then) * 1000n) / then;
    if (edge > bestEdge) { bestEdge = edge; best = a; }
  }
  return best;
}

let pending = "";
process.stdin.on("data", (chunk: Buffer) => {
  pending += chunk.toString("utf8");
  let nl: number;
  while ((nl = pending.indexOf("\n")) >= 0) {
    const line = pending.slice(0, nl).trim();
    pending = pending.slice(nl + 1);
    if (line === "") continue;
    let decision = '{"action":"hold"}';
    try {
      const c = JSON.parse(line);
      const a: string = c.asset;
      const step: string = String(c.t);
      if (!closes[a]) throw new Error("unknown asset");
      const close = BigInt(c.close);
      closes[a].push(close);
      if (held === a) {
        // In a position: track the best close and leave if it falls back through the stop.
        if (close > peak) peak = close;
        const fall = ((peak - close) * 1000n) / peak;
        if (fall >= BigInt(STOP_PM)) {
          decision = '{"action":"sell","pct":100}';
          held = null; peak = 0n; lastSoldStep = step;
          process.stderr.write(`exit ${a} at step ${step}: ${fall} per-mille off the peak\n`);
        }
      } else if (held === null) {
        const want = strongest();
        if (want === a && lastSoldStep !== step) {
          decision = `{"action":"buy","pct":${PCT}}`;
          held = a; peak = close;
          process.stderr.write(`enter ${a} at step ${step} with ${PCT}% of holdings\n`);
        }
      }
    } catch {
      decision = '{"action":"hold"}';  // never answer with a line the ledger cannot parse
    }
    process.stdout.write(decision + "\n");
  }
});
