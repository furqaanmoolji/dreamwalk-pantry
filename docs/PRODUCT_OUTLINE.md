# Dreamwalk Pantry — Product Outline

## The Problem

The office runs a **weekly Coles order, delivered every Friday**, and the entire system for deciding what goes on it is **a whiteboard in the kitchen**. That produces seven distinct failures:

| # | Problem | What it costs |
|---|---|---|
| 1 | **You can only report a need while standing at the board.** You notice the coffee is low at your desk, in a meeting, or working from home — and by the time you're in the kitchen again, you've forgotten. | Requests silently never get made. |
| 2 | **Nobody knows what's needed without physically walking round and looking.** | The office manager does a manual audit every week to build an order. |
| 3 | **Things run out between deliveries.** Nothing looks at how fast anything is consumed, so an item that won't survive to Friday looks identical to one that will. | Out of milk on Tuesday; wait until Friday. |
| 4 | **A whiteboard has no memory and no demand signal.** It can't tell you three people wanted oat milk, that coffee runs out every single week, or that a name written on Monday was erased by Wednesday. | Chronic under-ordering, invisible and permanent. |
| 5 | **No spend visibility.** Nobody can answer what the office spends on groceries per month, what's driving it, or whether it's going up. | An unmanaged, unexamined recurring cost. |
| 6 | **Delivery gaps are invisible.** Coles substitutes and drops items. Nobody reconciles the delivery against the order. | You discover on Tuesday that the thing you ordered never came. |
| 7 | **The whole system lives in one person's head.** | When the office manager is on leave, it stops. |

**None of these are solved by "a nicer whiteboard."** They're solved by moving capture off the wall and onto a phone, by keeping a *history* rather than a current state, and by treating the weekly cycle as a real object with a deadline and a delivery.

---

## Overview

Dreamwalk Pantry is an internal office-supplies tool that replaces the kitchen whiteboard. Staff report what's running out from their desk or phone — via a short link they open on a phone or browser — and the office manager gets this week's order already built, a hand-off into the weekly Coles shop, and a running picture of what the office actually spends on groceries. The order isn't assembled from scratch each week: the office's ~10 staples are always on it at their standing quantities, and the app's job is to get the **quantities** right and surface the **exceptions**.

**The office already orders groceries weekly, delivered every Friday.** That existing rhythm is the backbone of the product, not an afterthought. The week has a shape — *requests accumulate → the order closes → the order is placed → Friday the delivery lands and stock resets* — and the app models that cycle explicitly. It gives the product a built-in deadline (which is what actually drives people to use it), makes the central question sharp and answerable — **"did we order enough to last until Friday?"** rather than a vague "running low" — and creates a natural weekly checkpoint when the delivery arrives.

The product is deliberately scoped as a **tool the office uses every week, forever** — not a demo. That distinction drives every decision in this document: the data model records *events* rather than snapshots so the numbers stay honest over time; the capture flow is two taps because anything slower gets abandoned within a fortnight; and there is a named owner, a backup story, and a review date, because the thing that kills internal tools is not bad code — it is nobody maintaining them.

### The real shape of this office (confirmed 2026-07-31)

Two facts that changed the design, and they matter more than anything else in this document:

**1. It's a standing order of ~10 items, not a catalogue.**

| # | Item | Type |
|---|---|---|
| 1 | Milk | staple |
| 2 | Protein milk (×3–4) | staple, **variable quantity** |
| 3 | Protein yogurt | staple |
| 4 | Banana bread | staple |
| 5 | Celsius *(Brodie)* | staple, named consumer |
| 6 | Red Bull | staple |
| 7 | Lipton iced tea | staple |
| 8 | Sparkling water | staple |
| 9 | Suntory Boss coffee | staple |
| 10 | Chips (Deli Rocks) | staple |

**Almost all of these go on every single order.** That inverts the product. The question is *not* "is this needed?" — it's **"how many this week?"** (protein milk ×3 or ×4). So the primary object is a **standing order with per-item default quantities**, requests are for *extras*, and the board's job is **quantity tuning plus exceptions**, not list-building.

**2. Nat is part-time: in the office Wednesday and Friday, 9am–2pm. She orders Wednesday.**

That is a five-hour window, twice a week, and it constrains everything:

- **The cutoff is Wednesday ~1pm**, not Thursday. Requests must be in by Tuesday night to make that week's order.
- **The digest must land Tuesday afternoon**, so there's time to act on it — not Wednesday morning when she's already ordering.
- **The Friday delivery may arrive when she isn't there** (after 2pm, or if a delivery window slips). So **delivery check-in cannot be Nat-only.** Whoever unpacks it must be able to confirm it — see Roles.

**3. Delivery lands around lunchtime, but the time varies.** Usually inside Nat's 9–2 window, sometimes not. So check-in stays a **no-login, any-staff-member** action rather than Nat's job — that decision is now confirmed rather than defensive.

**4. No Coles for Business account** *(unconfirmed but believed — worth a 2-minute check)*. Nothing else in the office reports grocery spend, so the spend tracking in Epic 7 is genuinely additive rather than duplicating a feature already paid for.

### Deferred: the cupboard QR code

**Decision (2026-07-31): ship v1 with a plain link, add the QR later.** The kitchen screen is unchanged — it's still mobile-first at `/r` — but instead of a printed code on the cupboard, the link gets pinned in the office chat and bookmarked on phones.

**Worth being clear about what this costs, because it isn't nothing.** The QR was never really about the image; it was about putting capture **at the point of need**. You take the last protein milk, you're standing at the cupboard, the code is right there. Without it, you have to *remember later* — which is failure mode #1 from The Problem section, the one this product exists to fix. So v1 partially re-creates the problem it's solving.

Two things make that acceptable:

1. **The weekly cycle is a second trigger.** The Tuesday digest and Wednesday last-call nudge prompt people to add things before the cutoff, so capture isn't purely spontaneous. **This makes Epic 9 (the emails) more important than it was, not less** — it moves from "nice reminder" to "the primary way people remember to report." If the QR stays deferred, build Chunk 8 sooner.
2. **Adding the QR later is ~30 minutes and needs no code change** — it's just the same URL encoded into an image and printed. Nothing in the architecture assumes it. It's a deployment artifact, not a feature.

**Recommendation:** ship the link, watch whether reports actually arrive, and if capture is thin after two weeks, print the QR — it's the cheapest possible fix and you'll then know it was needed.

It is built in the **Cortex design language** (React 18 + Vite + Tailwind v4) as a standalone app, so it can be absorbed into Cortex later without a rewrite.

---

## Technical Architecture

### Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Vite + React 18 + TailwindCSS v4 + TypeScript |
| Backend | Supabase (PostgreSQL + PostgREST/pg_graphql) |
| Database | PostgreSQL (Supabase, Sydney region) |
| API | Direct-from-client via `@supabase/supabase-js`, secured by Row Level Security |
| Server logic | Postgres functions for multi-write operations (`receive_order`); a scheduled Edge Function for the cycle emails |
| Auth | Supabase Auth — Google Workspace SSO (admins only); anonymous name-chip identity for requesters |
| Email | Mailjet (transactional — matches house usage in MediPocket) |
| Scheduling | `pg_cron` (Supabase) — hourly tick, fires whatever the `OrderCycle` says is due |
| Icons | lucide-react |
| State | React Context + hooks + Zustand (persisted local identity only) |
| Routing | react-router-dom v7 |
| Hosting | Cloudflare Pages (static SPA) + hosted Supabase — **$0/month on free tiers** |
| CI | GitHub Actions — typecheck, build, RLS test |

**A note on the stack choice, since it differs from MediPocket.** MediPocket runs Phoenix/Elixir because it handles encrypted health records, OCR pipelines, background jobs and compliance obligations. None of that applies here. This is a shared list for twenty people, and the house precedent that actually fits is **`canta-backend`** (Supabase + Postgres RLS), whose conventions are already written down in `docs/migration-guides.md` and `docs/rls-guides.md`. Choosing the smaller stack deliberately — and being able to say why — is the point.

### High-Level Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    Cloudflare Pages (static)                 │
│                                                              │
│   ┌────────────────────┐      ┌────────────────────┐        │
│   │  /r  Kitchen       │      │  /  Board          │        │
│   │  (mobile, link)    │      │  (office manager)  │        │
│   │  no auth           │      │  Google SSO        │        │
│   └─────────┬──────────┘      └─────────┬──────────┘        │
└─────────────┼───────────────────────────┼───────────────────┘
              │      @supabase/supabase-js │
              └─────────────┬─────────────┘
                            ▼
        ┌───────────────────────────────────────┐
        │             Supabase                  │
        │  ┌─────────────────────────────────┐  │
        │  │ PostgreSQL + Row Level Security │  │
        │  │  · items / stock_events         │  │
        │  │  · requests (append-only)       │  │
        │  │  · orders / order_lines         │  │
        │  │  · views: v_this_week,           │  │
        │  │    v_qty_advice, v_spend        │  │
        │  └─────────────────────────────────┘  │
        │  ┌─────────────┐  ┌────────────────┐  │
        │  │  Auth       │  │ pg_cron →      │  │
        │  │  (Google)   │  │ Edge Function  │  │
        │  └─────────────┘  └───────┬────────┘  │
        └───────────────────────────┼───────────┘
                                    ▼
                          ┌──────────────────┐
                          │  Mailjet         │
                          │  weekly digest   │
                          └──────────────────┘

        Coles: NO integration. User-initiated deep links only.
        See ADR 0001.
```

---

## Design Principles (why this survives past week two)

Internal tools don't die of bad code. They die of six things, so each gets a countermeasure baked into the design:

| Failure mode | Countermeasure |
|---|---|
| **Capture is too slow**, so people go back to the whiteboard | Two taps from a cold phone. No login, no app install, no typing. Open the link → tap your name once ever → tap the item. |
| **The data goes stale**, so the board lies and people stop trusting it | Stock is driven by *observations people will actually report* (§ Domain Model, decision 1), never by inventory counts nobody logs. The board is derived, not hand-maintained. |
| **Nobody opens it** | A digest lands before the order cutoff, a last-call nudge before it closes, and a reminder on delivery day. The board is a link in the office channel. Nat's core journey starts *in her inbox*, not with her remembering. |
| **It becomes shadow IT** with no owner | Named owner in the README, `.env.template` tracked, backups on, and a **review date** — if it's unused by a set date, it gets switched off deliberately rather than rotting. |
| **It only ever equals the whiteboard** | **Quantity advice.** Because every stock signal is a timestamped event, the app can say *"protein milk ran out before Friday in 3 of the last 4 weeks — order 4, not 3."* A whiteboard structurally cannot do this, and it fixes the chronic under-ordering that makes people give up and buy their own. **This is the everyday reason to keep using it.** |
| **There's no deadline**, so requests trickle in after the order has gone | The weekly cycle *is* the deadline. The kitchen screen shows **"next delivery Friday · order closes Wed 1pm"**, the digest lands Tuesday afternoon while people can still act, and a last-call nudge goes out Wednesday 9:15am when Nat arrives. Deadlines create habits; open-ended tools don't. |

---

## Domain Model

### Core Entities

```
Staff
├── id, first_name, display_name
├── email: string (nullable — only admins need one)
├── is_admin: boolean (default false)
├── is_active: boolean (default true)
├── sort_order: integer (name-chip ordering on the kitchen screen)
└── timestamps

StaffPublic (VIEW — id, first_name, sort_order only)
└── the only staff data exposed to anonymous users

Category
├── id, name
├── lucide_icon: string (e.g. "Milk", "Coffee", "SprayCan")
├── accent: indigo | purple | emerald | amber | rose | blue | cyan
├── sort_order: integer
└── timestamps

Item
├── id, name
├── category_id (nullable — belongs_to Category; unused while the list is ~10 items)
├── unit: each | pack | kg | litre
├── pack_size: string (nullable — "1L", "6 pack"; display only)
├── is_staple: boolean (default true)      ← goes on EVERY order automatically
├── default_qty: decimal (default 1)       ← the standing quantity, e.g. protein milk = 3
├── stock_state: ok | low | out (derived cache, updated by stock events)
├── estimated_unit_price: decimal (nullable)
├── coles_search_term: string (nullable — the term that actually finds it)
├── for_staff_id (nullable — belongs_to Staff; e.g. Celsius → Brodie)
├── is_active: boolean (default true)
├── notes: text (nullable)
├── deleted_at: timestamptz (nullable — soft delete)
└── timestamps

StockEvent  ← the spine of the product
├── id, item_id (belongs_to Item)
├── staff_id (nullable — belongs_to Staff)
├── reported_by_name: string (denormalised, survives staff leaving)
├── event_type: running_low | took_last_one | restocked | correction
├── quantity_after: integer (nullable — set on restock/correction)
├── order_id (nullable — belongs_to Order, set on restock)
├── source: kitchen | board | delivery | admin
└── created_at

Request
├── id
├── item_id (nullable — belongs_to Item)
├── free_text: string (nullable — "Tim Tams", for things not in the catalogue)
├── staff_id (nullable), requested_by_name: string
├── urgency: nice_to_have | needed_soon | out_now
├── status: open | in_run | fulfilled | declined
├── note: text (nullable)
├── resolved_by_order_id (nullable — belongs_to Order)
└── created_at
    CHECK (item_id IS NOT NULL OR nullif(trim(free_text),'') IS NOT NULL)

OrderCycle (singleton settings row — the shape of the office week)
├── id
├── delivery_weekday: integer (0–6, default 5 = FRIDAY)
├── cutoff_weekday: integer (default 3 = WEDNESDAY — the day Nat orders)
├── cutoff_time: time (default 13:00 — she leaves at 2pm)
├── digest_at: (weekday 2 = TUESDAY, time 15:00)  ← lands while people can still act
├── last_call_at: (weekday 3 = WEDNESDAY, time 09:15) ← when Nat arrives
├── checkin_reminder_at: (weekday 5 = FRIDAY, time 12:00)
├── timezone: string (default "Australia/Melbourne")
└── timestamps
    -- Derived from Nat's actual hours: in office Wed & Fri 09:00–14:00, orders Wed.
    -- Absolute weekday/time, NOT lead-hours: her availability is fixed, so anchoring
    -- to "N hours before cutoff" would drift the emails outside her working window.

Order  (one per week, keyed to its delivery date)
├── id
├── status: open | closed | placed | delivered | cancelled
├── store: string (default "Coles")
├── channel: delivery | in_store (default delivery)
├── delivery_date: date          -- the Friday this order lands
├── cutoff_at: timestamptz       -- computed from OrderCycle at creation
├── opened_at, closed_at, placed_at, delivered_at
├── placed_by_id, received_by_id (nullable — belongs_to Staff)
├── estimated_total: decimal (nullable — snapshot at close)
├── actual_total: decimal (nullable — the invoice/receipt figure)
├── note: text (nullable)
└── timestamps
    UNIQUE (delivery_date)
    CHECK (status <> 'delivered' OR actual_total IS NOT NULL)

OrderLine
├── id, order_id (belongs_to Order)
├── item_id (nullable), free_text: string (nullable)
├── source: staple | request | qty_advice | manual | carried_over
├── qty_ordered: decimal (default 1)
├── qty_received: decimal (nullable — set at delivery check-in)
├── estimated_unit_price: decimal (nullable — SNAPSHOT at build time)
├── actual_line_price: decimal (nullable)
├── fulfilment: pending | received | substituted | unavailable | partial
├── substitute_note: string (nullable — what Coles sent instead)
├── carried_from_order_id (nullable — belongs_to Order)
├── position: integer
└── timestamps

DigestLog (so the weekly email can't double-send or silently stop)
├── id, sent_at, recipient_count
├── run_id (nullable), item_count
├── status: sent | failed | skipped
├── error: text (nullable)
└── timestamps
```

### Derived views

```
v_this_week       THE primary view — what goes on Wednesday's order:
                  (a) every active staple at its default_qty          [always]
                  (b) + qty bump where it ran out before last Friday  [suggestion]
                  (c) + open requests for non-staples (the extras)
                  (d) + carried over — ordered but never delivered
                  → item, qty_suggested, qty_reason, ran_out_last_week,
                    requester_names[], est_unit_price, coles_search_term

v_qty_advice      per staple: how often it ran out before delivery over the last
                  N cycles, current default_qty, suggested_qty, confidence
                  (low <3 cycles | medium 3–5 | high 6+)
                  → "protein milk ran out before Friday in 3 of the last 4 weeks;
                     try 4 instead of 3"

v_current_order   the open order + line count, estimated total, time to cutoff

v_spend_by_month  month, run_count, estimated_total, actual_total, variance,
                  variance_pct

v_spend_by_category   month, category, actual_total (apportioned from run lines)
```

### The five decisions that are genuinely non-obvious

**1. Stock is reported by observation, not counted.** This is the most important decision in the product and the one most likely to be got wrong.

The obvious move is to copy [grocy](https://github.com/grocy/grocy): give every item a real inventory count and decrement it on consumption. That works for grocy because grocy users scan items in *and out* — every consumption event is logged. **A twenty-person office will never do that.** Ship a numeric inventory that depends on consumption logging and it becomes fiction within four days — at which point the board recommends nonsense and everyone goes back to the whiteboard. A confidently wrong board is *worse* than a whiteboard.

So: keep grocy's **mechanic** (below threshold → appears automatically, no human remembering) and replace its **data source**. The kitchen screen offers exactly two one-tap actions per item:

- **"Getting low"** → `stock_state = 'low'`, writes a `running_low` StockEvent
- **"Took the last one"** → `stock_state = 'out'`, writes a `took_last_one` StockEvent

Both are a human reporting something they just observed, which people will actually do. Truth is re-established when Nat unpacks: completing a run writes `restocked` events and sets `stock_state = 'ok'`.

**2. `StockEvent` is the spine, not an audit log — and the weekly cycle turns it into a decision.** Storing only current state would be simpler and would throw away the entire long-term value. Because every signal is a timestamped row, the system can tell whether an item ran out *before* its delivery, cycle after cycle.

But raw burn rate ("milk runs out every 9 days") is trivia, and with a ~10-item standing order **"is it needed?" is trivia too — the answer is almost always yes.** The question that actually has a wrong answer is **how many**.

So the signal's real job is **quantity tuning**. Every `took_last_one` event carries a timestamp, so the system knows whether an item ran out *before* the Friday delivery. Do that over a few cycles and you get the sentence Nat has never been able to produce:

> **"Protein milk ran out before Friday in 3 of the last 4 weeks. You're ordering 3 — try 4."**

That is the everyday payoff. It is not a fancier whiteboard; it is the one thing a whiteboard structurally cannot do, and it directly fixes the chronic under-ordering that makes people give up on the office supply and buy their own.

**Note what this de-prioritises.** With ten staples ordered weekly, "predict when it'll run out and add it to the list" is mostly redundant — it's on the list regardless. Quantity advice replaces it as the headline feature. Building the run-out predictor first would have been a well-engineered answer to a question nobody was asking.

Use the **median**, not the mean, so one Christmas-party outlier doesn't poison the estimate, and expose a **confidence** level so the board never presents a two-datapoint guess as fact.

**6. Delivery is a distinct event from ordering, and things go missing.** This is the decision that only exists because it's delivery rather than an in-store shop, and it's easy to miss. **Coles substitutes and drops items.** If the model assumes ordered = received, then `stock_state` gets reset to `ok` for something that never arrived, the board goes quiet, and the office discovers on Tuesday that there's no oat milk — which is precisely the failure the product exists to prevent, now with the app's authority behind it.

So `Order` has a **`delivered`** state separate from **`placed`**, and every `OrderLine` carries a `fulfilment` outcome. At Friday check-in Nat marks anything that didn't arrive; those lines **carry over automatically** onto next week's order (`source = 'carried_over'`) and the item's stock state is *not* reset. Substitutions get a note, so "they keep sending us the wrong oat milk" becomes visible instead of folklore.

This costs one enum and one nullable FK, and it is the difference between a system people trust and one they stop believing.

**3. `Request` is an append-only event log, not a list.** Requests never mutate stock and are never deleted by staff — they get a `status` and a `resolved_by_run_id`. The needed-now board is a *derived view* over min-stock breaches ∪ open requests ∪ burn-rate predictions. If requests were rows-in-a-list, deduping "three people want oat milk" into one row would destroy the demand signal — and that signal is the single piece of information Nat has never had off a whiteboard. It is also what makes the product feel intelligent: *"3 people asked for this"* is a sentence a whiteboard cannot produce.

**4. `coles_search_term` is separate from `name`.** The office calls it "oat milk"; the search that actually returns the right product is `vitasoy oat milk 1l`. Without this column the deep link is wrong half the time and the only integration in the product collapses. One nullable text column.

**5. `OrderLine.estimated_unit_price` is snapshotted, not joined live.** Prices drift. An order's estimate must be reproducible six months later or the variance figure is meaningless. Same reason invoices snapshot line prices. Likewise `reported_by_name` and `requested_by_name` are denormalised alongside their FKs so history still reads correctly after someone leaves.

---

## User Roles & Permissions

| Role | Description | Key Permissions |
|------|-------------|-----------------|
| **Staff** | Anyone in the office | Report low/out, request extras, view this week's order (read-only), **and check in the Friday delivery** |
| **Office Manager** | Nat — in office **Wed & Fri, 9–2**; orders Wednesday | Everything staff can do, plus: manage items and default quantities, place the weekly order, enter spend, view spend reporting, manage the staff list |
| **Owner / Developer** | Named maintainer | Supabase project access, migrations, deploys, backups, the review date |

> **Why delivery check-in is a *staff* permission, not an admin one.** Nat is in the office Wed and Fri 9am–2pm. If the Coles delivery lands after 2pm on Friday — or the window slips — she is not there to receive it, and whoever unpacks it is just some person in the office with a phone. Putting check-in behind Google SSO would mean the single most data-critical step in the whole cycle can only be done by someone who might not be present. **So check-in is reachable from the kitchen screen with no login**, exactly like reporting. It's the same trust model (honour-system attribution, low-stakes data) applied to the same people.

### Access model

Two tiers, split on **what is actually at risk** — because the naive answers are both wrong. Full SSO for everyone kills adoption (nobody opens a link, hits an OAuth consent screen, and comes back). A shared PIN gives you the ceremony of auth with none of the safety.

- **Staff — no authentication.** The kitchen screen lives at `https://<host>/r`. First visit shows a grid of first-name chips: "Who are you?" One tap writes `localStorage['pantry.staff_id']`; a small "not you?" switches. Attribution is honour-system — worst case, someone falsely blames Dan for the Tim Tams.
- **Office Manager / Owner — Google Workspace SSO.** `signInWithOAuth({ provider: 'google' })`, allowlisted by `staff.is_admin` on the email. Every mutation beyond "report" and every spend figure sits behind it.

**Do not put a secret token in the URL.** It will be pasted into a group chat within a week, and anyone who receives it without the token hits a broken screen and never returns. Ship plain `/r`.

**And state the threat model in the README before anyone asks:** the request URL is not a secret. The risk is "someone finds the URL and adds 400 items," mitigated by an unguessable host, Supabase rate limits, and Nat's bulk delete — not by cryptography. That is acceptable **because the data is first names and snack preferences.** If it held invoices or personal data the answer would be different.

### RLS policy shape

Following `canta-backend/docs/rls-guides.md`: RLS enabled on every table, granular policies per operation per role, never `FOR ALL`, always `(select auth.uid())` wrapped.

| Table | `anon` | `authenticated` (admin) |
|---|---|---|
| `categories`, `items` | select where `deleted_at is null and is_active` | select, insert, update, delete |
| `staff_public` (view) | select | — |
| `staff` | **none** | select, update where `is_admin` |
| `stock_events` | insert only | select, insert, update, delete |
| `requests` | insert only | select, update, delete |
| `orders` | select + update **only** `status: placed → delivered` on the current order | select, insert, update, delete |
| `order_lines` | select + update **only** `qty_received`, `fulfilment`, `substitute_note` | select, insert, update, delete |
| `order_cycle` | select (to show the cutoff countdown) | select, update |
| `v_this_week` | select | select |
| `v_spend_*`, `digest_log` | **none** | select |

> **The trap, flagged early:** the name-chip picker needs `anon` SELECT on staff — but `staff` holds emails and `is_admin`. Granting that leaks it. Expose the `staff_public` view (id, first_name, sort_order) and grant on the view instead. This is exactly what canta's "every table MUST have RLS enabled, even for public access" rule exists to make you notice.

---

## User Journeys & Flows

Each role has one **core journey** — the reason they open the product at all — followed by the secondary journeys needed for it to actually work day to day.

### Role 1: Staff member

**Core Journey: "We're out of milk" → logged, in under ten seconds**

This is the journey the entire product lives or dies on. If it is not faster than writing on the whiteboard, nothing else matters.

1. **Trigger** — someone takes the last of something, standing at the cupboard with a phone in hand.
2. **Open the link** — `/r`, from the pinned message in the office chat or a phone bookmark. No app, no login. *(A QR on the cupboard is the intended fast-follow — see below.)*
3. **Identify (first visit only)** — a grid of first-name chips: "Who are you?" One tap, stored locally. On every later visit this is skipped entirely.
4. **Find the item** — **all ten items fit on one screen.** No search, no category grouping, no scrolling to speak of. This is a design consequence of the office actually having ten items, not fifty.
5. **Report** — two buttons per row: **"Getting low"** (amber) and **"Took the last one"** (rose).
6. **Confirmation** — emerald status card plus the row's border flashing; the row gains an "ON THE LIST" badge so the next person doesn't double-report. **Under one second, or the interaction feels broken.**

*Total: two taps, ~8 seconds, no typing.*

**Secondary journeys**
- **Ask for something not in the cupboard** — "Request something else" → modal → free text ("Tim Tams") + optional note. Creates a `Request` with `item_id = null`. When Nat promotes it into a real Item, the catalogue grows itself — the request table *is* the intake funnel.
- **Check whether it's already been reported** — open `/r`, see the "ON THE LIST" badges. Prevents six people reporting the same thing and makes the tool feel shared.
- **See what's coming** — read-only view of the current run: "milk is on this week's list."
- **New starter** — Nat adds them to the staff list; their chip appears. No account, no invite email, no onboarding.

### Role 2: Office Manager (Nat)

**Core Journey: placing Wednesday's order (in her 9am–2pm window)**

She has a five-hour window and this should take **ten minutes of it**.

1. **Tuesday 3pm — the digest lands.** This week's order: the ten staples at their standing quantities, any suggested quantity changes, extras people asked for, and the estimated total. Sent Tuesday, not Wednesday, so there is still time for people to add things.
2. **Wednesday 9:15am — last-call nudge** goes to the office: *"Nat's ordering this morning — anything else?"* linking to the kitchen screen.
3. **Open `/`** — she is not building a list. **The order already exists**, pre-filled with all ten staples. Her job is to *approve and adjust*. A banner shows the time remaining until 1pm cutoff.
4. **Act on the quantity advice** — the only genuinely new information on the screen: *"Protein milk ran out before Friday in 3 of the last 4 weeks — try 4 instead of 3."* Accept or dismiss in one tap.
5. **Scan the exceptions** — extras requested by name, and anything that didn't arrive last Friday (already carried over).
6. **Place it on Coles** — coles.com.au in the other tab. Per-line **search links** open the right product; **copy-as-text** gives the whole list. She builds the trolley and checks out.
7. **Mark it placed** + the Coles order total. Status → `placed`. **Stock is deliberately not reset** — nothing has arrived yet.

**Secondary: Friday 9–2, if she's there when the delivery lands** — she does the check-in herself (below). If it arrives after 2pm, whoever unpacks it does.

### Role 3: Whoever unpacks the Friday delivery

**Core Journey: delivery check-in (90 seconds, no login)**

The most data-critical step in the cycle, and it must work for *any* person in the office — because Nat leaves at 2pm.

1. **Delivery arrives around lunchtime** (time varies). Open the same `/r` link. A banner shows: **"Friday's delivery — did it all arrive?"**
2. **Confirm** — the ten-ish lines are listed, **everything marked received by default**. The common case is **one tap: "yes, all here."**
3. **Flag exceptions only** — tap a line to mark **didn't arrive**, **substituted** (with a note — "sent almond, not oat"), or **partial**.
4. **Submit** — in one transaction: order → `delivered`, restock events for received lines only, `stock_state` reset **only** for those, linked requests → `fulfilled`, and anything unavailable **carried onto next week's order automatically**.
5. **Variance appears** on the board for Nat — estimate vs actual, emerald under / rose over.

**Secondary journeys**
- **Tune standing quantities** — inline-edit `default_qty`, `estimated_unit_price` and `coles_search_term`. Untunable defaults are why auto-lists get ignored, so this must be reachable, not buried.
- **Promote a free-text request into a catalogue Item** — one action, pre-filled from the request text.
- **Monthly spend review** — spend by month and by category, with the variance trend.
- **Manage the staff list** — add a starter, deactivate a leaver (never delete — history references them).
- **Handle a mid-week emergency** — someone's out of coffee on Tuesday. She can open an ad-hoc `in_store` order without disturbing the weekly cycle. Nothing assumes exactly one order per week.
- **Adjust the cycle** — change the cutoff day/time or delivery day if the office routine shifts (public holidays, Christmas).

### Role 3: Owner / Developer

- **Monthly:** check the digest is still sending (`digest_log`), skim Supabase usage, confirm backups.
- **On request:** add a category, adjust a view, fix a bad search term.
- **At the review date:** look at usage. Keep it, hand it over, or switch it off deliberately.

---

## Epic 1: Foundation & Infrastructure

#### 1.1 Project Scaffolding
- **US-1.1.1**: As a developer, I can run `yarn dev` to start the frontend against a local Supabase instance
- **US-1.1.2**: As a developer, I have a Vite + React 18 + TypeScript project with TailwindCSS v4 configured
- **US-1.1.3**: As a developer, I have the Cortex design language theme system set up (dark/light CSS custom properties per DESIGN_LANGUAGE_SPEC §2 and §26)
- **US-1.1.4**: As a developer, I have `supabase/` with migrations managed by the Supabase CLI
- **US-1.1.5**: As a developer, I have environment-based configuration with a tracked `.env.template` and no hardcoded ports
- **US-1.1.6**: As a developer, I have generated TypeScript types from the database schema

#### 1.2 Database Schema
- **US-1.2.1**: As a developer, I have all core tables created with `created_at`/`updated_at` triggers and soft-delete columns
- **US-1.2.2**: As a developer, I have foreign keys enforcing integrity and indexes on every FK and RLS-filtered column
- **US-1.2.3**: As a developer, I have RLS enabled on every table with granular per-operation policies
- **US-1.2.4**: As a developer, I have partial indexes (`where deleted_at is null`, `where status = 'open'`) for the hot queries
- **US-1.2.5**: As a developer, I have seed data generated from the current whiteboard contents

---

## Epic 2: Identity & Access

#### 2.1 Staff identity (no auth)
- **US-2.1.1**: As a staff member, I see a grid of first-name chips on my first visit to `/r`
- **US-2.1.2**: As a staff member, my identity persists locally so I never pick my name twice on the same device
- **US-2.1.3**: As a staff member, I can change who I am via a "not you?" control
- **US-2.1.4**: As the system, anonymous users can read only `staff_public` (id, first_name), never emails or admin flags

#### 2.2 Admin authentication
- **US-2.2.1**: As Nat, I can sign in with my Dreamwalk Google Workspace account
- **US-2.2.2**: As the system, I grant admin access only to allowlisted `staff.is_admin` emails
- **US-2.2.3**: As an unauthenticated visitor, I am redirected from `/` to `/login` but can still use `/r`
- **US-2.2.4**: As Nat, I stay signed in across sessions on my own devices

---

## Epic 3: Item Catalogue & Categories

#### 3.1 Catalogue
- **US-3.1.1**: As Nat, I can create, edit, archive and reorder items
- **US-3.1.2**: As Nat, I can mark an item as a **staple** and set its **default weekly quantity**
- **US-3.1.3**: As Nat, I can set `estimated_unit_price` and `coles_search_term` per item
- **US-3.1.4**: As Nat, I can note that an item is for a specific person (e.g. Celsius → Brodie)
- **US-3.1.5**: As Nat, I can assign an item to a category *(deferred — unnecessary at ten items)*
- **US-3.1.6**: As Nat, I can archive an item without breaking historical orders or events (soft delete)
- **US-3.1.7**: As Nat, I can promote a free-text request into a catalogue item in one action

#### 3.2 Categories
- **US-3.2.1**: As Nat, I can manage categories with name, icon, accent and sort order
- **US-3.2.2**: As a staff member, I see items grouped by category on the kitchen screen

---

## Epic 4: Kitchen Capture

#### 4.1 The capture flow
- **US-4.1.1**: As a staff member, opening the `/r` link takes me straight to the request screen with no login and no app install
- **US-4.1.2**: As a staff member, I can report an item as "getting low" in one tap
- **US-4.1.3**: As a staff member, I can report "took the last one" in one tap
- **US-4.1.4**: As a staff member, I get visible confirmation within one second of tapping
- **US-4.1.5**: As a staff member, I can see which items are already on the list so I don't double-report
- **US-4.1.6**: As a staff member, I can search the item list when it gets long
- **US-4.1.7**: As the system, every report writes a timestamped `StockEvent` with the reporter's name

#### 4.2 Requests
- **US-4.2.1**: As a staff member, I can request an item that isn't in the catalogue via free text
- **US-4.2.2**: As a staff member, I can set urgency on a request
- **US-4.2.3**: As a staff member, I can add an optional note to a request
- **US-4.2.4**: As the system, multiple requests for the same item are preserved individually but shown as one row with a demand count

---

## Epic 5: The Board

#### 5.1 Needed now
- **US-5.1.1**: As Nat, I see one row per item needing attention, with the reason it's there
- **US-5.1.2**: As Nat, I see how many people asked and who they were
- **US-5.1.3**: As Nat, I see items flagged by min-stock even when no human reported them
- **US-5.1.4**: As Nat, I see an estimated price per row and an estimated total
- **US-5.1.5**: As Nat, I can open a Coles search for any item in a new tab
- **US-5.1.6**: As Nat, I can copy the whole list as plain text in one click
- **US-5.1.7**: As Nat, I see a genuinely pleasant empty state when nothing is needed

#### 5.2 Stat tiles
- **US-5.2.1**: As Nat, I see animated counters for needed-now, requests this week, spent this month, and estimate-vs-actual
- **US-5.2.2**: As Nat, the variance tile turns rose when we're over and emerald when we're under

---

## Epic 6: The Weekly Order Cycle

#### 6.1 The cycle
- **US-6.1.1**: As the system, I automatically open next week's order as soon as the current one is placed, so there is always somewhere for requests to land
- **US-6.1.2**: As the system, I compute `cutoff_at` and `delivery_date` from the configurable `OrderCycle` settings
- **US-6.1.3**: As Nat, I can change the delivery day, cutoff day and cutoff time without a code change
- **US-6.1.4**: As a staff member, I can see "next delivery Friday · order closes Wed 1pm" and how long is left
- **US-6.1.5**: As Nat, I can open an ad-hoc `in_store` order for a mid-week emergency without disturbing the weekly cycle

#### 6.2 Building and placing
- **US-6.2.1**: As Nat, this week's order is pre-populated with **every staple at its default quantity**, plus extras and carry-overs — I approve and adjust rather than build
- **US-6.2.2**: As Nat, I can add, remove and re-quantify lines before the cutoff
- **US-6.2.3**: As Nat, I see the estimated total for the order before I place it
- **US-6.2.4**: As Nat, I can mark the order **placed** and record the Coles order total
- **US-6.2.5**: As the system, placing an order does **not** reset stock — nothing has arrived yet

#### 6.3 Coles hand-off
- **US-6.3.1**: As Nat, each line links to a Coles product search using its configured search term, opening in a new tab
- **US-6.3.2**: As the system, all Coles URL construction lives in exactly one module (`src/lib/coles.ts`) and fetches nothing
- **US-6.3.3**: As Nat, I can copy the whole order as plain text for pasting anywhere
- **US-6.3.4**: As Nat, the order screen is usable side-by-side with the Coles site in another browser tab

#### 6.4 Delivery check-in *(Friday)*
- **US-6.4.1**: As **any staff member**, I can open Friday's delivery from the kitchen screen with no login and confirm what arrived, with everything received by default so the common case is one tap
- **US-6.4.2**: As Nat, I can mark a line **unavailable**, **substituted** (with a note) or **partial**
- **US-6.4.3**: As the system, only received lines write restock events and reset stock state
- **US-6.4.4**: As the system, unavailable lines carry over automatically onto next week's order with `source = 'carried_over'`
- **US-6.4.5**: As Nat, I can enter the final invoice total at check-in if it differs from the order total
- **US-6.4.6**: As Nat, I can reopen a delivery I closed by mistake
- **US-6.4.7**: As Nat, I can see which items are substituted most often

---

## Epic 7: Spend Tracking

- **US-7.1.1**: As Nat, I see spend by month with estimated vs actual and the variance
- **US-7.1.2**: As Nat, I see spend broken down by category
- **US-7.1.3**: As Nat, I see how much of the estimate is actually covered ("estimate covers 12 of 18 items") rather than a confident fake number
- **US-7.1.4**: As Nat, I can export a month's runs as CSV for the bookkeeper
- **US-7.1.5**: As the system, line prices are snapshotted at run-build time so historical variance stays reproducible

---

## Epic 8: Quantity Advice *(the everyday differentiator)*

- **US-8.1.1**: As the system, I calculate the median days between consecutive "took the last one" events per item
- **US-8.1.2**: As the system, I track whether each staple ran out **before** its delivery, per cycle
- **US-8.1.3**: As Nat, I get a concrete quantity suggestion — *"ran out before Friday in 3 of the last 4 weeks; try 4 instead of 3"* — that I can accept in one tap
- **US-8.1.4**: As Nat, I see a confidence level on every prediction (low / medium / high, based on event count)
- **US-8.1.5**: As the system, I never present a prediction from fewer than three events as fact
- **US-8.1.6**: As Nat, I can see which staples we chronically under-order
- **US-8.1.7**: As Nat, accepting a suggestion updates the item's `default_qty` for every future order
- **US-8.1.8**: As Nat, I can see items we consistently over-order (never run out, always leftovers)

---

## Epic 9: Weekly Digest & Nudges

- **US-9.1.1**: As Nat, I receive the order digest **Tuesday afternoon** (default 3pm — configurable by absolute weekday/time, not lead-hours), listing this week's staples and quantities, any quantity advice, extras people asked for, carry-overs, and the estimated total
- **US-9.1.2**: As the system, digest timing is derived from `OrderCycle`, so changing the cutoff automatically moves the email
- **US-9.1.3**: As Nat, the digest links straight into this week's order
- **US-9.1.4**: As a staff member, I receive a **last-call nudge** a few hours before cutoff — "order closes at 2pm, anything else?" — linking to the kitchen screen
- **US-9.1.5**: As the system, I skip the digest when nothing is needed rather than sending an empty email
- **US-9.1.6**: As Nat, I get a **Friday reminder** to do the delivery check-in if the order is still `placed` by the afternoon
- **US-9.1.7**: As the system, I log every send to `digest_log` so a silent failure is visible
- **US-9.1.8**: As the owner, I am alerted if the digest fails two weeks running
- **US-9.1.9**: As a staff member, I can opt out of the nudges

---

## Epic 10: Operations & Ownership

- **US-10.1.1**: As the owner, the repo has a `CLAUDE.md`, a README with a **named owner** and a **review date**, and a tracked `.env.template`
- **US-10.1.2**: As the owner, Supabase point-in-time backups are enabled and I have restored one once to prove it works
- **US-10.1.3**: As the owner, there is a one-page runbook: how to add a staff member, add an item, fix a bad search term, re-send a digest
- **US-10.1.4**: As the owner, CI runs typecheck, build and the RLS test on every PR
- **US-10.1.5**: As the owner, I can see basic usage (reports per week, distinct reporters) to judge adoption at the review date
- **US-10.1.6**: As the owner, there are ADRs recording the Coles decision and the stock-signal decision

---

## Epic 11: Design Language & Polish

- **US-11.1.1**: As a user, every surface uses Cortex theme tokens — no hardcoded colours
- **US-11.1.2**: As a user, page content animates in with staggered `fadeInUp` (100ms increments)
- **US-11.1.3**: As a user, dashboard stats use animated counters with `tabular-nums`
- **US-11.1.4**: As a user, every interactive control has a ≥44px touch target and a visible focus ring
- **US-11.1.5**: As a user, every list and page has a designed empty state, loading skeleton and error state
- **US-11.1.6**: As a user, all dropdowns are portal-rendered custom components — no native `<select>`
- **US-11.1.7**: As a user, the app works in both dark (default) and light mode
- **US-11.1.8**: As a user on a phone, the kitchen screen is fully usable one-handed with no horizontal scroll

---

## Epic 12: Testing

- **US-12.1.1**: As a developer, I have Vitest + React Testing Library configured
- **US-12.1.2**: As a developer, I have a test proving `anon` can insert a stock event but cannot select `orders` or spend views
- **US-12.1.3**: As a developer, I have tests for the burn-rate view against seeded event fixtures (including the outlier case)
- **US-12.1.4**: As a developer, I have a test for `receive_order` proving it is atomic
- **US-12.1.5**: As a developer, I have component tests for the kitchen capture flow

---

## Implementation Chunks

Chunks are ordered so that **the product is genuinely usable at the end of Chunk 5** — that is the line between "a thing the office uses" and "a demo." Everything after Chunk 5 makes it better, not functional.

---

### Chunk 1: Project Foundation
**Estimated effort: 0.5 day**

**Deliverables:**
- Vite + React 18 + TypeScript + Tailwind v4 (`@tailwindcss/vite`)
- `src/index.css` — Cortex theme tokens transcribed **verbatim** from DESIGN_LANGUAGE_SPEC §2, plus scrollbars (§11)
- `ThemeContext` (§26), router, `AppShell` (§24), `Sidebar` (§20)
- `src/components/ui/*` — Card (§21), StatCard (§18), Modal (§19), Buttons (§22), Inputs (§23), EmptyState/Skeleton/ErrorBanner (§25), `useAnimatedCounter` (§16)
- `.env.template`, README skeleton with owner + review date

> **Discipline rule that makes or breaks the Cortex look:** transcribe the component recipes *first*, then never write ad-hoc Tailwind again. Cortex-matched builds fail on inconsistency, not on wrong colours.

**User Stories:** US-1.1.1, US-1.1.2, US-1.1.3, US-1.1.5, US-11.1.1

---

### Chunk 2: Database Schema, RLS & Seed
**Estimated effort: 1 day**

**Deliverables:**
- Migration: enums, `staff`, `staff_public` view, `categories`, `items`, `stock_events`, `requests`
- `update_updated_at_column()` trigger, soft deletes, check constraints, FK + partial indexes
- Granular RLS policies per the table above; `(select auth.uid())` wrapped
- `seed.sql` built from the whiteboard photo
- Type generation → `src/lib/database.types.ts`
- **Tests:** RLS test — `anon` can insert a stock event, cannot read `staff` or `orders`

**User Stories:** US-1.2.1 – US-1.2.5, US-2.1.4, US-12.1.2

---

### Chunk 3: Kitchen Capture (`/r`)
**Estimated effort: 1 day**

**Deliverables:**
- Name-chip identity picker + persisted Zustand store + "not you?"
- Category-grouped item list, search input, "ON THE LIST" badges
- Two-tap report actions writing `StockEvent` rows
- Free-text request modal
- Confirmation: emerald status card + `flashBorder` animation on the row
- Mobile-first layout, 44px targets, `min-h-dvh`

**Verified on a real phone before this chunk is considered done.**

**User Stories:** US-2.1.1 – US-2.1.3, US-4.1.1 – US-4.1.7, US-4.2.1 – US-4.2.3, US-11.1.8

---

### Chunk 4: The Board (`/`)
**Estimated effort: 1 day**

**Deliverables:**
- Google SSO login + admin allowlist + protected routes
- `v_this_week` (staples at default_qty ∪ requests ∪ carry-overs; quantity advice added in Chunk 7)
- Four animated stat tiles, needed-now list with reason badges and demand counts
- Coles deep links via `src/lib/coles.ts`; "copy list as text" with a non-secure-context fallback
- Designed empty state

**User Stories:** US-2.2.1 – US-2.2.4, US-5.1.1 – US-5.1.7, US-5.2.1, US-6.3.1 – US-6.3.3

---

### Chunk 5: The Weekly Order Cycle — **the usable line**
**Estimated effort: 1.5 days**

**Deliverables:**
- `order_cycle` (singleton settings), `orders`, `order_lines` migration + RLS
- Auto-open next week's order; `cutoff_at` / `delivery_date` computed from settings
- Cutoff banner + countdown on both the board and the kitchen screen
- Order screen: quantity stepper, add/remove lines, estimated total, Coles links per line, copy-as-text
- **Mark placed** (records the Coles order total; deliberately does *not* touch stock)
- **Friday delivery check-in**: received-by-default, exception taps for unavailable / substituted / partial
- `receive_order(_order_id, _actual_total, _line_outcomes)` Postgres function — one transaction: order → `delivered`, restock events for received lines only, `stock_state` reset for those only, requests → fulfilled, unavailable lines carried over onto next week's order
- **Tests:** atomicity of `receive_order`; carry-over correctness; stock **not** reset for unavailable lines

**🚩 At the end of this chunk the office can use it for a full week end-to-end.** Deploy it and pin the link in the office chat. Everything below is genuine improvement, not completion — and it is fine for it to take weeks.

> **Why the delivery check-in is inside the usable line and not deferred:** without it, `stock_state` never resets and the board is permanently wrong after the first Friday. Capture → order → **delivery** is the loop; two-thirds of a loop is not a product.

**User Stories:** US-6.1.1 – US-6.1.5, US-6.2.1 – US-6.2.5, US-6.4.1 – US-6.4.6, US-5.2.2, US-12.1.4

---

### Chunk 6: Cycle Emails — Digest & Nudges
**Estimated effort: 0.5–1 day**

> **Promoted from Chunk 8 (2026-07-31).** With the cupboard QR deferred, these emails are no longer a convenience — they are **the primary way anyone remembers to report something before the cutoff.** Build them immediately after the usable line.

**Deliverables:**
- Supabase Edge Function rendering the digest from `v_this_week` + `v_current_order`
- Schedule **derived from `OrderCycle`**, not hardcoded: pre-cutoff digest, last-call nudge, Friday check-in reminder
- Mailjet send; `pg_cron` hourly tick that fires whatever is due; `digest_log` writes
- Skip-when-empty; owner alert after two consecutive failures
- Deep link into this week's order

**User Stories:** US-9.1.1 – US-9.1.9

---

### Chunk 7: Item & Staff Admin
**Estimated effort: 1 day**

**Deliverables:**
- `/items` — inline edit of `default_qty`, `is_staple`, price, search term; archive; reorder
- Promote free-text request → Item
- `/staff` — add, deactivate, reorder chips
- *(Category management deferred — unnecessary at ten items)*

*Until this ships, Supabase Studio covers it. Deferring this deliberately is the single largest scope saving available in the whole project.*

**User Stories:** US-3.1.1 – US-3.1.7, US-3.2.1 – US-3.2.2

---

### Chunk 8: Quantity Advice
**Estimated effort: 1 day**

**Deliverables:**
- `v_qty_advice` — per staple, how often it ran out before delivery over the last N cycles
- One-tap accept that writes the new `default_qty`
- Advice surfaced inline on the order screen, not on a separate analytics page
- Suggested `default_qty` where the data disagrees; chronic under/over-ordering report
- **Tests:** advice view against seeded fixtures — ran-out-before-delivery detection, and the boundary case of running out *on* delivery day

*Ordering is weekly, so **six weeks = six data points per item.** Expect `low` confidence for over a month and make the UI say so plainly. Build it early so the clock starts; don't expect it to be smart until roughly October.*

**User Stories:** US-8.1.1 – US-8.1.8, US-12.1.3

---

### Chunk 9: Spend Reporting
**Estimated effort: 0.5–1 day**

**Deliverables:**
- `v_spend_by_month`, `v_spend_by_category`
- Spend view with variance trend and estimate-coverage disclosure
- CSV export

**User Stories:** US-7.1.1 – US-7.1.5

---

### Chunk 10: Operations, Polish & Handover
**Estimated effort: 1 day**

**Deliverables:**
- Backups enabled + one restore rehearsed
- One-page runbook; README owner + review date
- GitHub Actions: typecheck, build, RLS test, with the house `concurrency` block
- Light-mode pass, focus rings, skeletons, portal dropdown audit
- ADR 0001 (no Coles integration) and ADR 0002 (stock signal), house template
- Basic adoption metrics view

**User Stories:** US-10.1.1 – US-10.1.6, US-11.1.2 – US-11.1.7

---

## Summary

| Epic | Chunks | Est. Days |
|------|--------|-----------|
| 1. Foundation & Infrastructure | 1–2 | 1.5 |
| 2. Identity & Access | 2–4 | (within) |
| 3. Item Catalogue | 7 | 1 |
| 4. Kitchen Capture | 3 | 1 |
| 5. The Board | 4 | 1 |
| 6. The Weekly Order Cycle (incl. delivery check-in) | 5 | 1.5 |
| 7. Spend Tracking | 9 | 0.5–1 |
| 8. Quantity Advice | 8 | 1 |
| 9. Cycle Emails & Nudges | 6 | 0.5–1 |
| 10. Operations & Ownership | 10 | 1 |
| 11. Design Language & Polish | 1, 10 | (within) |
| 12. Testing | (integrated) | (within) |
| **TOTAL** | **10 chunks** | **~9.5–10.5 days** |

**Read that total honestly.** ~9–10 focused days is **not** a weekend. Chunks 1–5 — the usable product — are ~5 days, which is a weekend *plus* a few evenings. The realistic plan is: **Chunks 1–5 over the first weekend and the following week, deploy, then one chunk per week** while it's already in use. A product that is live and improving beats one that is perfect and unreleased, and shipping at Chunk 5 is what makes it an everyday tool rather than a project.

---

## Design Language Reference

All UI follows the **Cortex Design Language Specification**. Key principles:

- **Dark mode default** with light mode toggle
- **CSS custom properties** for all theme values — no hardcoded colours
- **Glass card surfaces** with subtle gradients (`from-white/[0.05] to-white/[0.02]`)
- **Gradient accent buttons** with coloured shadows (`shadow-indigo-500/25`)
- **Staggered fadeInUp animations** on page load (100ms increments)
- **Rounded-2xl cards**, **rounded-xl buttons**, **rounded-lg inputs**
- **lucide-react** icons in gradient containers
- **Animated counters** for dashboard stats
- **Portal-based dropdowns everywhere** — no native `<select>`
- Solid high-contrast text for functional titles; gradient `bg-clip-text` **only** for the brand mark

Screen-by-screen recipe mapping:

| Screen | Cortex sections used |
|---|---|
| `/r` Kitchen | §10 grid + orb background, §22 pill buttons, §21 hoverable + status cards, §23 search input, §19 modal, §13 `flashBorder`, §25 empty state |
| `/` Board | §24 app shell, §20 sidebar, §18 stat cards + §16 counter, §21 cards, §22 primary/ghost buttons |
| `/runs/:id` | §21 cards, §23 numeric input, §19 modal, §22 success/destructive buttons |
| `/items`, `/staff` | §21 cards, §23 inputs, §19 modal, §22 destructive button |
| `/login` | §10 orbs, §25 full-screen spinner |

---

## Key Decisions (ADRs)

### ADR 0001 — No Coles integration

**Status:** Accepted · **Date:** 2026-07-30

**Context.** The brief asked for ordering from Coles. Findings, each verified on 2026-07-30:

- No Coles developer portal, partner API or published ordering API exists.
- `api.coles.com.au` has **no DNS A record** — tutorials citing it are stale.
- `robots.txt` disallows `/search/`, `/lists/`, `/account/` and `/checkout/*` — precisely the paths an integration would need.
- Website Terms §2 prohibit reproducing site Content.
- The site is behind an Imperva WAF.
- **However** — and this correction matters — with a normal browser User-Agent, `GET /search/products?q=milk` returns **HTTP 200 with real product data** server-rendered in the page. Scraping is therefore *not* technically impossible. An earlier investigation concluded it returned a bot challenge; that was an artifact of the tooling used, and it was wrong.
- The one thing that works cleanly and legitimately: `https://www.coles.com.au/search/products?q=<urlencoded>` returns 200 for a human click.

**Decision.** No Dreamwalk code will fetch coles.com.au programmatically. The only permitted integration is a **user-initiated deep link opened in a new tab**. All such URL construction lives in `src/lib/coles.ts`, which performs no network calls.

Note the reasoning: this is **not** "we can't." It is "we could, and we're choosing not to," because building a client-visible agency tool on a robots-disallowed, ToS-adverse, WAF-protected path is a liability we'd own forever for the sake of saving Nat sixty seconds a week. Being able to state that distinction is the whole point of the decision.

**Consequences.** Checkout stays manual (~60 seconds per shop). Forecloses auto-reorder and live pricing, so `estimated_unit_price` is hand-maintained — hence US-7.1.3's honesty about estimate coverage. **Revisit if:** Coles publishes a partner API, or the office moves to a Coles for Business account exposing ordering.

### ADR 0002 — Stock signal is two taps, not counts

**Status:** Accepted · **Date:** 2026-07-30

**Context.** grocy's min-stock auto-list is the right mechanic, but it assumes consumption is logged. A twenty-person office will not log consumption.

**Decision.** Keep the threshold mechanic; replace the data source with two one-tap human observations ("getting low", "took the last one"). Truth is re-established on restock. Store every signal as a timestamped `StockEvent`.

**Consequences.** `stock_level` is approximate by design and must never be presented as an inventory count. In exchange we get an event stream that yields burn-rate prediction (Epic 8) — the capability that makes this better than a whiteboard *every week*, not just once. **Revisit if:** the office ever adopts real receiving/scanning.

---

## Risks & Pre-Build De-risking

| # | Risk | Cheapest test, **before** writing code | Response if it fails |
|---|---|---|---|
| 1 | **Nobody opens the link.** Still the riskiest assumption — and **the QR deferral makes it riskier**, because there's no longer a trigger at the point of need. | Post a **Google Form link** in the office chat, pinned, for a week. Count submissions. **10 minutes, zero code.** If people don't use a link for a form, they won't use one for an app. | Print the QR (30 min, no code change) — that *is* the fix, and you'll have earned the knowledge that it was necessary. |
| 2 | **Nat won't use the board** — it has exactly one primary user. | 15-minute chat with the whiteboard photo: *"if this existed Monday, would you open it, or still walk round?"* | If lukewarm: build capture only, and have the digest email her the list. Skip the board entirely. |
| 3 | ~~**The office already has Coles for Business.**~~ **Believed not to be the case (2026-07-31)** — so nothing else reports grocery spend and Epic 7 is genuinely additive. | Still worth a 2-minute confirmation with Nat/finance before Chunk 7. | If it turns out CfB *is* in use, drop Epic 7 and reposition as a capture layer in front of it. |
| 4 | **Standing quantities are wrong**, so the order is consistently short or wasteful. | Seed `default_qty` from what Nat orders *today* (she already knows: protein milk ×3–4). | Ship Chunk 6 or give Nat Studio access. Quantity advice (Chunk 7) fixes it properly once there's data. |
| 5 | **Quantity advice produces nonsense** from thin data — at one order a week, six weeks is only six data points. | — | Confidence levels and the ≥3-cycle floor are in the design (US-8.1.5). Show it as a suggestion Nat accepts, never as an automatic change. |
| 6 | **It becomes shadow IT.** | Named owner + review date in the README from day one. | A stated review date makes this a bet rather than a liability — and makes it far easier for Dan to say yes. |
| 7 | **Estimated prices never get entered**, so variance is meaningless. | Seed prices for **all ten items** in one Coles session (~10 min) — doubles as deep-link verification. At this size there's no excuse for partial coverage. | US-7.1.3: show coverage, never a confident fake total. |
| 8 | **The Friday check-in gets skipped**, so stock never resets, quantity advice never learns, and the board goes stale. **The biggest ongoing risk in the product.** | **Resolved by design (2026-07-31):** delivery lands around lunchtime but varies, so check-in needs **no login** and is **one tap** for the all-arrived case — anyone unpacking can do it, Nat or not. | Friday-noon reminder (US-9.1.6). If still skipped after a month, auto-receive after 48h and let exceptions be reported from the kitchen screen. |
| 9 | **Nat is a single point of failure** — two days a week, five hours a day, and she's the only one who can place the order. | — | Partly why the tool exists (problem #7). Any admin can place the order; the order builds itself either way, so a stand-in doesn't need her knowledge. |
| 10 | **Coles substitutes or drops items** and the office doesn't notice until Tuesday. | — | Explicitly modelled: `fulfilment` outcomes + automatic carry-over (ADR-adjacent decision 6). Track repeat offenders via US-6.4.7. |

---

## Verification

Typecheck proves nothing here. The seams that break are all at the boundaries — a real phone, a real camera, the clipboard API, RLS under the `anon` key, and URL encoding. Run this walkthrough **alone first**, then **with Nat at the cupboard**:

1. **Open `/r` on a real phone** from a pasted link. Dark theme correct, no horizontal scroll, reachable one-handed.
2. **Identify** as yourself. Force-quit the browser, rescan — identity persists, no re-prompt.
3. **Report** "took the last one" on Oat Milk. Emerald confirmation + border flash + badge, **within one second.** Verify one `stock_events` row with the right `event_type` and name.
4. **Free text** — request "Tim Tams & Twinings". Deliberately ampersand-laden, to prove URL encoding survives.
5. **Second reporter** on a different phone → the board shows **one** row with a `2 REQUESTS` badge, not two rows. If it collapses to one request, the append-only design is broken.
6. **Min-stock with no human** — set an item's stock to 0 in Studio, refresh the board: it appears with no one having flagged it. *This is the whiteboard-killer moment.*
7. **Coles hand-off** — click through; confirm the **right products** load, not a challenge page and not zero results.
8. **Copy list** on the **deployed HTTPS URL** (`navigator.clipboard` silently fails on plain-http LAN IPs — keep a `<textarea>` fallback).
9. **Place the order** with a real total. Confirm stock is **not** reset — nothing has arrived yet. This is the step most likely to be implemented wrong.
10. **Check in the delivery**, marking one line **unavailable** and one **substituted**. Confirm: received items leave the board and reset to `ok`; the unavailable item **stays out and appears on next week's order** with a `DIDN'T ARRIVE LAST WEEK` badge; requests for received items are fulfilled; prices are snapshotted.
11. **Roll the week** — confirm next week's order was auto-opened with the correct `delivery_date` and `cutoff_at`, and that a new report from the kitchen lands on it rather than on the closed one.
12. **Cold-start regression** — private window: `/r` works, `/` redirects to `/login`. **This is the step that catches RLS mistakes**, because everything works in development while you're authenticated.

---

## House Conventions

- Repo in the **`dreamwalk-apps`** GitHub org
- Branch + PR, **never** direct to main; Conventional Commits with scopes (`feat(kitchen):`, `fix(rls):`)
- Root **`CLAUDE.md`** in canta's shape (Project Overview / Architecture / Critical Rules / Commands)
- **`.env.template`** tracked, `.env` gitignored; every port from an env var with a project-specific default
- `docs/` with `PRODUCT_OUTLINE.md` (this file), `pantry-erd.dbml`, `docs/adr/`, and an **`IMPLEMENTATION.md`** tracking chunk and user-story completion
- Migrations `YYYYMMDDHHmmss_short_description.sql`, lowercase SQL, immutable once pushed, RLS on every table
- One GitHub Actions workflow carrying the house `concurrency` + `cancel-in-progress` block

**Deliberately not copied:** the ECR → Elastic Beanstalk pipeline used in `canta-admin-backend`. A static SPA does not need a container registry, and the README says so — knowingly declining a house pattern is a stronger signal than cargo-culting it.

**In-house prior art worth citing:** `canta-backend` already ships a shared shopping list (`shopping_list_items` in `docs/canta-erd.dbml`, with `test/shopping-list.e2e-spec.ts`). The genuinely new things here are **the standing-order model, desk capture, quantity advice and delivery reconciliation** — not the list itself. That's a reuse argument, not a look-what-I-built argument.

---

## Phase 2 Roadmap (not in scope)

- **Cortex absorption** — same tokens and recipes, mount the router into Cortex
- **Multi-site** — add `site_id` when a second office exists, not before
- **Order-confirmation email parsing** — Coles emails an order confirmation and a delivery invoice; parsing the latter would auto-fill line prices and fulfilment outcomes, removing most of the Friday check-in. Highest-value Phase 2 item, but it needs a real sample email first
- **Barcode scanning** on restock (Open Food Facts has ~78k AU products; expect misses, so keep manual fallback)
- **Slack/Teams capture** as an alternative entry point
- **Budget alerts** — but check first whether Coles for Business already does this
- **Seasonal/burst handling** — Christmas, all-hands weeks and quiet periods skew the quantity advice; detect and exclude outlier cycles
- **Supplier comparison** — Woolworths' unauthenticated product search *does* return name, size, price and barcode, if the office ever switches
