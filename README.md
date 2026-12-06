# BTC Ledger: Trade 3 Assets, Keep the Most BTC

[![make.fun · u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![rank](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/fikhriari/makefun-btc-ledger/rank.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![reward](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/fikhriari/makefun-btc-ledger/reward.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)

A single-file trading bot for the BTC Ledger bounty: it reads the BTC-quoted ETH/SOL/RAY candles
the ledger streams at it and answers one order per line, holding at most one asset at a time.

## Run it

```sh
node cli/makefun.mjs grade-local --kit . --bot . --driver docker
```

## How it trades

* **Entry** — the asset with the strongest move against BTC over the last 96 closes (24 hours),
  if that move clears 2 per-mille. No clear trend means the balance simply stays in BTC.
* **Size** — each entry spends 60% of the total holdings, so a single wrong call cannot take the
  whole curve down with it.
* **Exit** — a trailing stop 60 per-mille below the best close seen while holding. The stop, not
  the entry signal, is what caps the worst drawdown the score punishes.

Local sweep on the kit's practice window (288 steps): final 1.0590 BTC, worst drawdown 2.87%,
score 1.0287e12 — against 1.0000e12 for sitting in BTC and 0.6209e12 for the kit's momentum baseline.

---

<sub>Entered on [make.fun](https://make.fun/?ref=f07rk5w6&utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4) ·
built in a Hermes Agent session, one commit after the bounty opened.</sub>
