# Strategy note

## What the score rewards

The ledger scores `final BTC × (1 − worst drawdown)`, both taken from the equity curve of the
run. Holding BTC alone therefore scores exactly 1.0 — an entry has to beat that on *both* terms.
The practice window also shows how easy it is to lose the second term: the kit's own momentum
baseline trades 46 times and ends at 0.62, because each round trip pays 0.3% twice and the dips
along the way are what the drawdown term measures.

## What this bot does instead

1. **One position, long horizon.** Every line update keeps a rolling close history per asset and
   compares the current close with the close 96 steps (24 hours) back. Only an asset whose
   BTC-quoted move clears 2 per-mille is worth the fees; otherwise the balance stays in BTC.
2. **Partial entries.** A buy spends 60% of total holdings. Sweeping this on the practice window
   showed exposure mostly scales the drawdown term, so a full-size entry buys very little extra
   final BTC for a lot more drawdown.
3. **Trailing stop.** While holding, the bot remembers the best close it has seen and sells when
   price falls 60 per-mille below it. This is the part that keeps the drawdown near 3% instead of
   letting a trend that reverses ride the curve down.
4. **No same-line round trip.** After selling, the bot refuses to buy again on the same step, so a
   buy never races the sell that is supposed to fund it (the ledger fills both at the next step's
   open, in decision order, and would reject the buy if the cash has not landed yet).

## Sweep results (practice window, 288 steps)

| lookback | edge | pct | stop | final BTC | worst dd | score |
|---|---|---|---|---|---|---|
| 144 | 2 | 100 | – | 1.0076 | 5.17% | 0.9555e12 |
| 144 | 2 | 20 | – | 1.0017 | 1.05% | 0.9912e12 |
| 144 | 2 | 60 | 60 | 1.0477 | 2.85% | 1.0179e12 |
| 96 | 2 | 60 | 60 | 1.0590 | 2.87% | 1.0287e12 |
| 160 | 2 | 60 | 60 | 1.0509 | 2.32% | 1.0265e12 |
| – | – | – | – | 1.0000 | 0.00% | 1.0000e12 (BTC) |
| kit momentum baseline | | | | 0.7880 | 21.2% | 0.6209e12 |

Lookbacks from 96 to 160 and stops from 40 to 80 all land inside 2% of each other, so the shape
of the rule (long entry, trailing exit, partial size) carries the result rather than a single
tuned number.
