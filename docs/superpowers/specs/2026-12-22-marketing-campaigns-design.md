# Marketing campaigns

Approved in conversation on 2026-12-22.

## Why

Local Marketing was a dropdown in an upgrade card: a permanent, free boost to
one district. It asked for no decision, faded as a city grew, did nothing when
cars were short, and never showed what it brought in.

## What

The player launches campaigns that cost money, run for a while and report back.

| Campaign | Where | Effect | Length |
| --- | --- | --- | --- |
| Flyers | One district | 40% more requests | 1 day |
| Billboards | A district and its open neighbors | 25% more requests | 3 days |
| Free-ride weekend | One district | 150% more requests, fares 25% lower | 2 days |

- Launch from a Marketing page, reached from a district, the map or Upgrades.
  It shows the price, the length and the extra requests to expect.
- It warns before spending when cars already miss requests there.
- The map shows a pin with the time left.
- Campaigns run while the player is away and can repeat.
- Each ends with a result: extra riders, what they paid, what it cost.
- Each Local Marketing level allows one more campaign at once, up to five.
  Bought levels carry over. The permanent boost goes away.

## Not included

Campaigns across cities, rival companies, and any change to Brand Recognition,
Customer Loyalty or Event Partnerships.

## Approaches

1. **Campaigns the player launches (chosen).** A real decision with a visible
   result. Costs attention.
2. A stronger passive upgrade. Simple, but still nothing to decide.
3. An automatic marketing budget. Less tapping, but hides the choice of place.

## Rules decided while building

- Extra riders are counted against a second queue that receives only the
  requests the district would have had anyway. A booking counts as extra when
  that queue is empty. With too few cars it never empties, so the result is
  honestly zero.
- What a campaign earned is after company costs. A discount given to riders who
  would have come anyway counts against it.
- Prices follow local demand and current fares.
- The same campaign cannot run twice from one district. Different ones add up.
- A city's campaigns wait while a manager runs it, like the rest of its detailed
  simulation. The manager's income leaves out what campaigns brought in.
- A repeat that the balance cannot cover does not start.
- Marketing appears in the daily report as a cost.

## Files

`marketing.js` holds the rules, page and map pins. `demand()` in `game.js`
applies the boost. Booking, reports, the manager estimate, save checks and the
upgrade card each call into it. `tests/marketing.cjs` covers it.
